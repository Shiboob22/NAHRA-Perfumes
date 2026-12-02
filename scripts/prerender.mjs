import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';


const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { renderPage } = await server.ssrLoadModule('/src/prerender.jsx');
  const pages = Object.fromEntries(['en', 'ar'].map(lang => [lang, renderPage(lang)]));
  for (const file of ['index.html', 'ar.html']) {
    const target = new URL('../dist/' + file, import.meta.url);
    let html = await readFile(target, 'utf8');
    for (const [lang, page] of Object.entries(pages)) {
      const marker = '<!-- nahra:' + lang + ' -->';
      if (!html.includes(marker)) throw new Error('Missing prerender placeholder ' + marker);
      html = html.replace(marker, () => page);
    }
    await writeFile(target, html);
  }
  console.log('Prerendered English and Arabic landing pages.');
} finally {
  await server.close();
}
