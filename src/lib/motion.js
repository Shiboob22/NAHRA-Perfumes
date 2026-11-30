import { useEffect, useLayoutEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lenis smooth scroll, driven by the GSAP ticker so ScrollTrigger stays in sync. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReduced()) return;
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

/** One-time hero entrance: image wipes in, then headline / sub / CTAs rise out of a blur. */
export function useHeroIntro(rootRef) {
  useLayoutEffect(() => {
    if (prefersReduced()) return;
    const hero = rootRef.current?.querySelector('#top');
    if (!hero) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      const img = hero.querySelector('[data-intro]');
      if (img) tl.from(img, { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.4, duration: 1.6, ease: 'power4.inOut', clearProps: 'clipPath,opacity' }, 0);
      tl.from(hero.querySelectorAll('[data-reveal]'), { opacity: 0, y: 36, filter: 'blur(8px)', duration: 1.2, stagger: 0.11, clearProps: 'filter' }, 0.35);
    }, hero);
    return () => ctx.revert();
  }, [rootRef]);
}

/**
 * Scroll-linked motion. Rebuilt when layoutKey changes (language / breakpoint) so
 * swapped-in elements get triggers. Revealed elements are flagged data-shown and
 * stay visible across rebuilds.
 */
export function useScrollMotion(rootRef, layoutKey) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReduced()) return;
    const hero = root.querySelector('#top');
    const ctx = gsap.context(() => {
      root.querySelectorAll('[data-par]').forEach(img => {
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
      const els = [...root.querySelectorAll('[data-reveal]')].filter(el => !hero?.contains(el) && !el.dataset.shown);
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
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [rootRef, layoutKey]);
}

export { gsap, ScrollTrigger };
