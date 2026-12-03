import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SCENTS } from './src/lib/scents.js';
import { pagePaths, pageShare } from './src/lib/share.js';

const introLogo = readFileSync(new URL('./public/assets/lockup-stacked-ink.svg', import.meta.url), 'utf8');

function localizedHtml(template, lang, origin, path = '/', fonts = {}) {
  const { title, description, locale, imageAlt, image } = pageShare(path, lang);
  const metadata = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:locale" content="${locale}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:image" content="${origin}/assets/${image}.png">`,
    `<meta property="og:image:alt" content="${imageAlt}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ];
  if (pagePaths.includes(path)) template = template.replace(/<link rel="preload" as="image"[\s\S]*?\/>/gs, '');
  if (pagePaths.includes(path)) {
    template = template.replace(/<!-- homepage intro -->[\s\S]*?<!-- end homepage intro -->/, '');
  } else {
    template = template.replace('<!-- stacked NAHRA logo -->', () => introLogo);
    metadata.push('<link rel="preload" as="image" type="image/avif" fetchpriority="high" media="(max-width: 639.98px)" href="/assets/hero/NAHRA_Hero_Web_9x16_Poster_v05.avif">');
    const name = lang === 'ar' ? 'reem-kufi-arabic' : 'fraunces-latin-site';
    const href = Object.keys(fonts).find(file => file.startsWith('assets/' + name + '-') && !file.includes('italic') && file.endsWith('.woff2'));
    metadata.push(`<link rel="preload" as="font" type="font/woff2" crossorigin media="(max-width: 650px)" href="/${href || 'src/assets/fonts/' + name + '.woff2'}">`);
  }
  return template.replace('<html lang="en" dir="ltr">', `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`)
    .replace('<!-- localized share metadata -->', metadata.join('\n    '));
}

function localizedPages() {
  return {
    name: 'localized-share-pages',
    enforce: 'post',
    transformIndexHtml(html, context) {
      if (!context.server) return html;
      const origin = context.server.resolvedUrls?.local[0] || 'http://localhost:5174';
      const url = new URL(context.originalUrl || context.path, origin);
      return localizedHtml(html, url.searchParams.get('lang') === 'ar' ? 'ar' : 'en', url.origin, url.pathname.replace(/\/$/, ''));
    },
    generateBundle(_, bundle) {
      const entry = bundle['index.html'];
      const template = entry.source;
      const host = process.env.VERCEL_URL;
      const origin = process.env.VITE_SITE_ORIGIN || (host ? 'https://' + host : '');
      this.emitFile({ type: 'asset', fileName: 'ar.html', source: localizedHtml(template, 'ar', origin, '/', bundle) });
      for (const path of pagePaths) {
        for (const lang of ['en', 'ar']) {
          this.emitFile({ type: 'asset', fileName: path.slice(1) + '-' + lang + '.html', source: localizedHtml(template, lang, origin, path) });
        }
      }
      entry.source = localizedHtml(template, 'en', origin, '/', bundle);
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/' && url.searchParams.get('lang') === 'ar') req.url = '/ar.html' + url.search;
        const path = url.pathname.replace(/\/$/, '');
        if (pagePaths.includes(path)) {
          const number = path === '/delivery' && SCENTS.find(scent => scent.num === url.searchParams.get('scent'))?.num;
          const lang = url.searchParams.get('lang') === 'ar' ? 'ar' : 'en';
          req.url = path + (number ? '-' + number : '') + '-' + lang + '.html' + url.search;
        }
        next();
      });
    },
  };
}

export default defineConfig({ plugins: [react(), localizedPages()] });
