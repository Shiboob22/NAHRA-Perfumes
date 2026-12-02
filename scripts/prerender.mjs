import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { pagePaths } from '../src/lib/share.js';
import { SCENTS } from '../src/lib/scents.js';

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { renderPage } = await server.ssrLoadModule('/src/prerender.jsx');
  for (const path of ['/', ...pagePaths]) {
    const numbers = path === '/delivery' ? [null, ...SCENTS.map(scent => scent.num)] : [null];
    for (const lang of ['en', 'ar']) {
      const stem = path.slice(1);
      const file = path === '/' ? (lang === 'en' ? 'index.html' : 'ar.html') : stem + '-' + lang + '.html';
      const template = await readFile(new URL('../dist/' + file, import.meta.url), 'utf8');
      for (const number of numbers) {
        let html = template;
        for (const [slot, language] of [['primary', lang], ['alternate', lang === 'en' ? 'ar' : 'en']]) {
          const marker = '<!-- nahra:' + slot + ' -->';
          if (!html.includes(marker)) throw new Error(file + ' is missing ' + marker);
          html = html.replace(marker, () => renderPage(language, path, number));
        }
        const target = number ? stem + '-' + number + '-' + lang + '.html' : file;
        await writeFile(new URL('../dist/' + target, import.meta.url), html);
      }
    }
  }
  console.log('Prerendered all bilingual pages and selected Delivery variants.');
} finally {
  await server.close();
}
