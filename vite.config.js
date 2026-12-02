import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pagePaths, pageShare } from './src/lib/share.js';

function localizedHtml(template, lang, origin, path = '/') {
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
      this.emitFile({ type: 'asset', fileName: 'ar.html', source: localizedHtml(template, 'ar', origin) });
      for (const path of pagePaths) {
        for (const lang of ['en', 'ar']) {
          this.emitFile({ type: 'asset', fileName: path.slice(1) + '-' + lang + '.html', source: localizedHtml(template, lang, origin, path) });
        }
      }
      entry.source = localizedHtml(template, 'en', origin);
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/' && url.searchParams.get('lang') === 'ar') req.url = '/ar.html' + url.search;
        const path = url.pathname.replace(/\/$/, '');
        if (pagePaths.includes(path)) req.url = path + '-' + (url.searchParams.get('lang') === 'ar' ? 'ar' : 'en') + '.html' + url.search;
        next();
      });
    },
  };
}

export default defineConfig({ plugins: [react(), localizedPages()] });
