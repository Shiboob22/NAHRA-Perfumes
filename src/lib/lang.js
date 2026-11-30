import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReduced } from './motion-preference.js';

const KEY = 'nahra-lang';

const useDocumentLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Returns [lang, setLang, fadeRef]. setLang fades the page out, swaps, fades back in. */
export function useLang(initialLang, requestedLang) {
  const [lang, setState] = useState(initialLang);
  const fadeRef = useRef(null);
  const pending = useRef(requestedLang);
  useDocumentLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  useEffect(() => { if (fadeRef.current) fadeRef.current.style.opacity = '1'; }, [lang]);
  const setLang = useCallback(l => {
    if (l === lang) return;
    try { localStorage.setItem(KEY, l); } catch {}
    const f = fadeRef.current;
    if (!f || prefersReduced()) return setState(l);
    f.style.opacity = '0';
    setTimeout(() => setState(l), 200);
  }, [lang]);
  useEffect(() => {
    const choice = pending.current;
    pending.current = null;
    if (choice) setLang(choice);
  }, [setLang]);
  return [lang, setLang, fadeRef];
}
