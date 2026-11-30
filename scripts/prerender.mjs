import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const index = new URL('../dist/index.html', import.meta.url);
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { renderPage } = await server.ssrLoadModule('/src/prerender.jsx');
  let html = await readFile(index, 'utf8');
  for (const lang of ['en', 'ar']) {
    const placeholder = `<!-- nahra:${lang} -->`;
    if (!html.includes(placeholder)) throw new Error(`Missing prerender placeholder for ${lang}`);
    html = html.replace(placeholder, () => renderPage(lang));
  }
  await writeFile(index, html);
  console.log('Prerendered English and Arabic landing pages.');
} finally {
  await server.close();
}
