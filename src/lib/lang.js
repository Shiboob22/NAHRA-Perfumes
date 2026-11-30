import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReduced } from './motion.js';

const KEY = 'nahra-lang';

export function applyLang(l) {
  const ar = l === 'ar', d = document.documentElement, set = (k, v) => d.style.setProperty(k, v);
  d.lang = l; d.dir = ar ? 'rtl' : 'ltr';
  set('--fd', ar ? "'Reem Kufi', sans-serif" : "'Fraunces', Georgia, serif");
  set('--fb', ar ? "'Reem Kufi', sans-serif" : "'Inter', system-ui, sans-serif");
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
    try { const l = localStorage.getItem(KEY); if (l === 'en' || l === 'ar') return l; } catch {}
    return defaultLang;
  });
  const fadeRef = useRef(null);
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
