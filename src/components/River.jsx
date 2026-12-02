import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReduced } from '../lib/motion.js';

/**
 * The brass river: one SVG path through every section, drawn by scroll progress.
 * Anchors: elements tagged data-river="hero|scents|row|card|story|beat|block|title|quote|craft|faq|order|footer|lockup".
 * Turns paper-coloured inside #craft via a clipPath. Mirrors for RTL.
 */
export default function River({ rootRef, lang, layoutKey }) {
  const svgRef = useRef(null), pathRef = useRef(null), clipRef = useRef(null);

  useEffect(() => {
    const reduced = prefersReduced();
    const path = pathRef.current;
    const pen = { offset: 1 };
    const paint = () => path.setAttribute('stroke-dashoffset', pen.offset.toFixed(6));
    const easeTo = reduced ? null : gsap.quickTo(pen, 'offset', {
      duration: 0.24, ease: 'power2.out', onUpdate: paint,
    });
    let samples, rootTop, disposed = false;

    function build() {
        const root = rootRef.current, path = pathRef.current, svg = svgRef.current;
        if (!root || !path) return;
        // collapse first: root.scrollHeight includes this SVG, so a stale height would never shrink
        svg.setAttribute('width', 1); svg.setAttribute('height', 1);
        const rr = root.getBoundingClientRect(), W = root.clientWidth, H = root.scrollHeight;
        const vw = W / 100, ltr = lang !== 'ar', s = ltr ? 1 : -1;
        const xS = ltr ? 3 * vw : W - 3 * vw, xE = ltr ? W - 3 * vw : 3 * vw, mid = W / 2;
        const R = el => { const r = el.getBoundingClientRect(), l = r.left - rr.left, t = r.top - rr.top;
          return { l, t, r: l + r.width, b: t + r.height, w: r.width, h: r.height, cx: l + r.width / 2, cy: t + r.height / 2, st: ltr ? l : l + r.width, en: ltr ? l + r.width : l }; };
        const qe = n => root.querySelector('[data-river="' + n + '"]');
        const q = n => { const e = qe(n); return e ? R(e) : null; };
        const qa = n => [...root.querySelectorAll('[data-river="' + n + '"]')].map(R);
        const Dn = [0, 1], F = [s, 0], P = [];
        const p = (x, y, t) => P.push({ x, y, t });

        const f = q('hero');
        if (f) { p(f.cx, f.t + f.h * 0.45, Dn); p(f.cx, f.b + 30, Dn); }
        const shore = q('shore');
        const sc = q('scents'), rowEl = qe('row'), cards = qa('card');
        if (sc && shore) {
          p(xS, sc.t, Dn);
          p(xS, shore.t - 24, Dn);
          p(shore.st + s * 32, shore.t, F);
          p(shore.en - s * 32, shore.t, F);
          p(xE, shore.t + 24, Dn);
        }
        if (sc && rowEl && cards.length) {
          const row = R(rowEl), cb = Math.max(...cards.map(c => c.b));
          p(xS, sc.t, Dn);
          p(xS, row.t + 40, Dn);
          if (rowEl.scrollWidth > rowEl.clientWidth + 4) {
            p(xS, cb + 24, Dn); p(mid, cb + 56, F); p(xE, cb + 30, F);
          } else {
            p(xS, cb + 20, Dn);
            cards.forEach((c, i) => {
              p(c.cx, cb + 50, F);
              if (i < cards.length - 1) p((c.en + cards[i + 1].st) / 2, cb + 28, F);
            });
            p(xE, cb + 36, F);
          }
          p(xE, cb + 110, Dn);
        }
        const st = q('story'), qt = q('quote');
        if (st) {
          p(xS, st.t - 32, Dn);
          p(xS, st.t + 32, Dn);
        }
        if (st && qt) {
          p(xS + s * vw, (st.t + qt.b) / 2, Dn);
          p(xS, qt.b, Dn);
        }
        const cr = q('craft');
        if (cr) {
          p(xS, cr.t, Dn);
          p(xS, cr.b, Dn);
          const c = clipRef.current;
          if (c) { c.setAttribute('y', cr.t); c.setAttribute('width', W); c.setAttribute('height', cr.h); }
        }
        const fq = q('faq');
        if (fq) p(xS, fq.b, Dn);
        const order = q('order');
        if (order) p(xS, order.b, Dn);
        const ft = q('footer'), lk = q('lockup');
        let tail = '';
        if (ft && lk && lk.w) {
          const k = lk.w / 106.3, M = (x, y) => [lk.l + x * k, lk.t + y * k];
          const m0 = M(53.15, 12);
          p(m0[0], m0[1] - 50, Dn);
          const dl = Math.hypot(-3.22, 2.94);
          p(m0[0], m0[1], [-3.22 / dl, 2.94 / dl]);
          const c = [[49.93, 14.94], [56.37, 17.18], [53.15, 19.70], [49.93, 22.22], [56.37, 24.04], [53.15, 26.00]].map(a => M(a[0], a[1]).map(v => v.toFixed(1)).join(' '));
          tail = ` C ${c[0]}, ${c[1]}, ${c[2]} C ${c[3]}, ${c[4]}, ${c[5]}`;
        }
        if (P.length < 2) return;
        const n = v => v.toFixed(1);
        let d = `M ${n(P[0].x)} ${n(P[0].y)}`;
        for (let i = 1; i < P.length; i++) {
          const a = P[i - 1], b = P[i], k = Math.hypot(b.x - a.x, b.y - a.y) * 0.42;
          d += ` C ${n(a.x + a.t[0] * k)} ${n(a.y + a.t[1] * k)}, ${n(b.x - b.t[0] * k)} ${n(b.y - b.t[1] * k)}, ${n(b.x)} ${n(b.y)}`;
        }
        path.setAttribute('d', d + tail);
        svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        rootTop = rr.top + window.scrollY;
        if (reduced) {
          path.setAttribute('stroke-dashoffset', '0');
          return;
        }
        const length = path.getTotalLength();
        const steps = Math.ceil(length / 12);
        samples = new Float32Array(steps + 1);
        // Give horizontal bends scroll distance of their own, including upstream turns.
        const minRise = length / steps * 0.24;
        samples[0] = path.getPointAtLength(0).y;
        for (let i = 1; i <= steps; i++) {
          const y = path.getPointAtLength(length * i / steps).y;
          samples[i] = Math.max(y, samples[i - 1] + minRise);
        }
    }

    function offsetAt(scroll) {
      const last = samples.length - 1;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const lead = innerHeight * 0.68;
      // Ease the remaining distance to the lockup into the final viewport of scrolling.
      const finish = Math.max(0, 1 - (maxScroll - scroll) / innerHeight);
      const target = scroll - rootTop + lead +
        finish * Math.max(0, samples[last] - (maxScroll - rootTop + lead));
      if (target <= samples[0]) return 1;
      if (target >= samples[last] || scroll >= maxScroll) return 0;
      let low = 0, high = last;
      while (high - low > 1) {
        const mid = (high + low) >>> 1;
        if (samples[mid] <= target) low = mid;
        else high = mid;
      }
      const fraction = (target - samples[low]) / (samples[high] - samples[low]);
      return 1 - (low + fraction) / last;
    }

    function syncGeometry() {
      build();
      if (samples && easeTo) {
        easeTo.tween.pause();
        pen.offset = offsetAt(window.scrollY);
        paint();
      }
    }

    let rb;
    const rebuild = () => {
      if (disposed) return;
      clearTimeout(rb);
      rb = setTimeout(() => { syncGeometry(); ScrollTrigger.refresh(); }, 60);
    };
    const onToggle = e => { if (e.target.tagName === 'DETAILS') rebuild(); };
    const root = rootRef.current;
    syncGeometry();
    const trigger = reduced ? null : ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: self => easeTo(offsetAt(self.scroll()), pen.offset),
    });
    window.addEventListener('resize', rebuild);
    window.addEventListener('load', rebuild);
    root.addEventListener('toggle', onToggle, true);
    const ro = new ResizeObserver(rebuild);
    ro.observe(root.querySelector('main'));
    document.fonts?.ready.then(rebuild).catch(() => {});

    return () => {
      disposed = true;
      clearTimeout(rb);
      trigger?.kill();
      easeTo?.tween.kill();
      window.removeEventListener('resize', rebuild);
      window.removeEventListener('load', rebuild);
      root.removeEventListener('toggle', onToggle, true);
      ro.disconnect();
    };
  }, [rootRef, lang, layoutKey]);

  return (
    <>
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: 'radial-gradient(ellipse 70% 65% at 12% 35%, #FAF7F2 0%, #FAF7F2 30%, #F2EDE4 100%)' }} />
      <svg ref={svgRef} aria-hidden="true" width="1" height="1" style={{ position: 'absolute', top: 0, left: 0, zIndex: 1, pointerEvents: 'none', overflow: 'visible' }}>
        <defs>
          <linearGradient id="nahra-brass" x1={lang === 'ar' ? '100%' : '0%'} x2={lang === 'ar' ? '0%' : '100%'} y1="0%" y2="0%">
            <stop stopColor="#967047" />
            <stop offset="48%" stopColor="#C39861" />
            <stop offset="100%" stopColor="#8B603B" />
          </linearGradient>
          <path ref={pathRef} id="nahra-river" fill="none" pathLength="1" strokeDasharray="1 1" strokeDashoffset="1" strokeLinecap="round" strokeLinejoin="round" />
          <clipPath id="nahra-night"><rect ref={clipRef} x="0" y="0" width="0" height="0" /></clipPath>
        </defs>
        <use href="#nahra-river" stroke="url(#nahra-brass)" strokeWidth="1.25" />
        <use href="#nahra-river" stroke="#D9C19B" strokeWidth="1.25" clipPath="url(#nahra-night)" />
      </svg>
    </>
  );
}
