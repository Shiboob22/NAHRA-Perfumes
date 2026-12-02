import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { SCENTS, scentPath } from '../src/lib/scents.js';

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { renderPage } = await server.ssrLoadModule('/src/prerender.jsx');
  for (const path of ['/', ...SCENTS.map(scentPath)]) {
    const pages = Object.fromEntries(['en', 'ar'].map(lang => [lang, renderPage(lang, path)]));
    for (const lang of ['en', 'ar']) {
      const file = path === '/' ? (lang === 'en' ? 'index.html' : 'ar.html') : path.slice(1) + '-' + lang + '.html';
      const target = new URL('../dist/' + file, import.meta.url);
      let html = await readFile(target, 'utf8');
      for (const [slot, page] of [['primary', pages[lang]], ['alternate', pages[lang === 'en' ? 'ar' : 'en']]]) {
        const marker = '<!-- nahra:' + slot + ' -->';
        if (!html.includes(marker)) throw new Error(file + ' is missing ' + marker);
        html = html.replace(marker, () => page);
      }
      await writeFile(target, html);
    }
  }
  console.log('Prerendered the homepage and all four scent pages in English and Arabic.');
} finally {
  await server.close();
}
