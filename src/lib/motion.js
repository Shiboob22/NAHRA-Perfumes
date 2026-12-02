import { useEffect, useLayoutEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { splitMode } from './split.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pre-hide split headings until they are split (see .is-split in styles.css); never under reduced motion.
if (typeof document !== 'undefined' && !prefersReduced()) document.documentElement.classList.add('js-split');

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

    // Native fragment navigation preserves the URL, focus, and browser history.
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}

/** Split one [data-split] element; autoSplit re-runs `animate` after fonts load / resize. Arabic never splits to chars. */
function splitEl(el, lang, animate) {
  const kind = splitMode(lang, el.dataset.split);
  const show = () => el.classList.add('is-split');
  try {
    return SplitText.create(el, {
      // mask:'lines' only wraps when 'lines' is in type
      type: kind === 'chars' ? 'lines,words,chars' : kind === 'words' ? 'lines,words' : 'lines',
      mask: 'lines', linesClass: 'sp-line', wordsClass: 'sp-word', charsClass: 'sp-char',
      aria: 'auto', autoSplit: true,
      onSplit: self => { try { return animate(self, kind); } finally { show(); } }, // from-state is set by now
    });
  } catch (e) { show(); console.error(e); } // never leave a headline hidden
}

let heroImgPlayed = false; // the image wipe runs once per page load, not on language switch

/** Hero entrance: waits for the intro; image wipes in (once), headline rises out of its mask, then sub / CTAs. */
export function useHeroIntro(rootRef, lang, heroMode) {
  useLayoutEffect(() => {
    if (prefersReduced()) return;
    const hero = rootRef.current?.querySelector('#top');
    if (!hero) return;
    let ctx, dead = false;
    document.fonts.ready.then(() => {
      if (dead) return;
      const first = !heroImgPlayed;
      heroImgPlayed = true;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        const img = hero.querySelector('[data-intro]');
        if (first && img) tl.from(img, { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.4, duration: 1.6, ease: 'power4.inOut', clearProps: 'clipPath,opacity' }, 0);
        if (first) tl.from(hero.querySelectorAll('[data-reveal]'), { opacity: 0, y: 36, duration: 1.2, stagger: 0.11 }, 0.35);
        const lines = [...hero.querySelectorAll('[data-split]')];
        lines.forEach((el, i) => splitEl(el, lang, (s, kind) => {
          if (i === lines.length - 1) {
            const river = s.words[s.words.length - 1];
            river?.classList.add('u-river');
            gsap.delayedCall(0.35 + 0.4, () => river?.classList.add('is-drawn'));
          }
          return gsap.from(kind === 'chars' ? s.chars : s.words, {
            yPercent: 110, duration: 1.1, ease: 'expo.out', delay: 0.35 + i * 0.1,
            stagger: kind === 'chars' ? 0.035 : 0.08,
          });
        }));
      }, hero);
    });
    return () => { dead = true; ctx?.revert(); };
  }, [rootRef, lang, heroMode]);
}

/**
 * Scroll-linked motion. Rebuilt when layoutKey changes (language / breakpoint) so
 * swapped-in elements get triggers. Revealed elements are flagged data-shown and
 * stay visible across rebuilds.
 */
export function useScrollMotion(rootRef, layoutKey, lang) {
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
    let dead = false;
    document.fonts.ready.then(() => {
      if (dead) return;
      ctx.add(() => {
        root.querySelectorAll('[data-split]').forEach(el => {
          if (hero?.contains(el)) return;
          if (el.hasAttribute('data-scrub')) {
            splitEl(el, lang, s => gsap.fromTo(s.words, { opacity: 0.15 }, {
              opacity: 1, stagger: 0.1, ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 20%', scrub: true },
            }));
          } else {
            splitEl(el, lang, s => gsap.from(s.lines, {
              yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            }));
          }
        });
      });
      ScrollTrigger.refresh();
    });
    return () => { dead = true; ctx.revert(); };
  }, [rootRef, layoutKey, lang]);
}

export { gsap, ScrollTrigger };

export default function Motion({ rootRef, lang, refreshRef }) {
  useSmoothScroll();
  useHeroIntro(rootRef, lang);
  useScrollMotion(rootRef, lang, lang);
  useLayoutEffect(() => {
    refreshRef.current = () => ScrollTrigger.refresh();
    return () => { refreshRef.current = null; };
  }, [refreshRef]);
  return null;
}
