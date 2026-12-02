import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReduced } from './motion.js';

import { pageShare } from './share.js';

const KEY = 'nahra-lang';

export function applyLang(l) {
  const ar = l === 'ar', d = document.documentElement, set = (k, v) => d.style.setProperty(k, v);
  const url = new URL(window.location.href);
  if ((ar || url.searchParams.has('lang')) && url.searchParams.get('lang') !== l) {
    url.searchParams.set('lang', l);
    window.history.replaceState(window.history.state, '', url);
  }
  const meta = pageShare(location.pathname.replace(/\/$/, ''), l);
  document.title = meta.title;
  for (const [selector, value] of [
    ['meta[name="description"]', meta.description],
    ['meta[property="og:title"]', meta.title],
    ['meta[property="og:description"]', meta.description],
    ['meta[property="og:locale"]', meta.locale],
    ['meta[property="og:image:alt"]', meta.imageAlt],
  ]) document.querySelector(selector)?.setAttribute('content', value);
  d.lang = l; d.dir = ar ? 'rtl' : 'ltr';
  set('--fd', ar ? "'Reem Kufi', sans-serif" : "'Fraunces', Georgia, serif");
  set('--fb', ar ? "Tahoma, Arial, sans-serif" : "'Inter', system-ui, sans-serif");
  set('--fs', ar ? '1.1' : '1');
  set('--ls', ar ? '0' : '0.14em');
  set('--lh', ar ? '1.8' : '1.6');
  set('--dt', ar ? '0' : '-0.025em');
  set('--dlh', ar ? '1.4' : '0.98');
  set('--dw', ar ? '400' : '300');
}

/** Returns [lang, setLang, fadeRef]. setLang fades the page out, swaps, fades back in. */
export function useLang(defaultLang = 'en') {
  const [lang, setState] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('lang');
    if (requested === 'en' || requested === 'ar') return requested;
    try { const l = localStorage.getItem(KEY); if (l === 'en' || l === 'ar') return l; } catch {}
    return defaultLang;
  });
  const fadeRef = useRef(null);
  useEffect(() => {
    const restore = () => {
      const language = new URLSearchParams(location.search).get('lang');
      if (language === 'en' || language === 'ar') setState(language);
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  useLayoutEffect(() => applyLang(lang), [lang]);
  useEffect(() => { if (fadeRef.current) fadeRef.current.style.opacity = '1'; }, [lang]);
  const setLang = useCallback(l => {
    if (l === lang) return;
    try { localStorage.setItem(KEY, l); } catch {}
    const f = fadeRef.current;
    if (!f || prefersReduced()) return setState(l);
    f.style.opacity = '0';
    setTimeout(() => setState(l), 200);
  }, [lang]);
  return [lang, setLang, fadeRef];
}
