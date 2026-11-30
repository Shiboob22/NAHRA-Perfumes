import { useEffect, useLayoutEffect } from 'react';
import { useBreakpoints } from './useBreakpoints.js';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Lenis smooth scroll, driven by the GSAP ticker so ScrollTrigger stays in sync. */
function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = time => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onAnchor = e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href^="#"]');
      const href = a?.getAttribute('href');
      if (!href || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -24 });
      // move focus too, so the skip link and nav work for keyboard / screen-reader users
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onAnchor);
    return () => {
      document.removeEventListener('click', onAnchor);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}

/**
 * Scroll-linked motion. Rebuilt when the language or layout changes so
 * swapped-in elements get triggers. Revealed elements are flagged data-shown and
 * stay visible across rebuilds.
 */
function useScrollMotion(rootRef, lang, narrow, mid) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const hero = root.querySelector('#top');
    const ctx = gsap.context(() => {
      root.querySelectorAll('[data-par]').forEach(img => {
        if (narrow && img.hasAttribute('data-par-wide')) return;
        if (mid && img.hasAttribute('data-par-hero')) return;
        const k = parseFloat(img.dataset.par) || 0.1;
        // <picture> is display:contents (no box), so trigger on the real image wrapper
        const wrap = img.closest('picture')?.parentElement ?? img.parentElement;
        gsap.fromTo(img,
          { yPercent: -k * 45, scale: 1 + k * 1.4 },
          { yPercent: k * 45, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      root.querySelectorAll('[data-clip]').forEach(fig => {
        gsap.fromTo(fig,
          { clipPath: 'inset(6% 22% 0% 22% round 50vw 50vw 0vw 0vw)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'top 12%', scrub: 0.6 } });
      });
      root.querySelectorAll('[data-num]').forEach(n => {
        gsap.fromTo(n, { yPercent: 18 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      const pending = [...root.querySelectorAll('[data-reveal]')].filter(el => !hero?.contains(el) && !el.dataset.shown);
      const els = pending.filter(el => {
        if (el.getBoundingClientRect().top >= window.innerHeight) return true;
        // A visitor can reach this content before the enhancement finishes loading.
        el.dataset.shown = '1';
        return false;
      });
      gsap.set(els, { opacity: 0, y: 28 });
      ScrollTrigger.batch(els, {
        start: 'top 92%',
        once: true,
        onEnter: batch => {
          batch.forEach(el => { el.dataset.shown = '1'; });
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true });
        },
      });
    }, root);
    return () => ctx.revert();
  }, [rootRef, lang, narrow, mid]);
}

export default function Motion({ rootRef, lang, refreshRef }) {
  const { narrow, stack, portrait } = useBreakpoints();
  useSmoothScroll();
  useScrollMotion(rootRef, lang, narrow, stack && !portrait);

  useEffect(() => {
    const wash = rootRef.current.querySelector('[data-river-wash]');
    const entrance = gsap.from(wash, { opacity: 0.6, duration: 0.8, clearProps: 'opacity' });
    return () => entrance.revert();
  }, [rootRef]);

  useLayoutEffect(() => {
    refreshRef.current = () => ScrollTrigger.refresh();
    return () => { refreshRef.current = null; };
  }, [refreshRef]);

  return null;
}
