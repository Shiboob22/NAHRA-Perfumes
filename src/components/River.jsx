import { useEffect, useRef } from 'react';
import { ScrollTrigger, prefersReduced } from '../lib/motion.js';

/**
 * The brass river: one SVG path through every section, drawn by scroll progress.
 * Anchors: elements tagged data-river="hero|scents|row|card|story|beat|block|title|quote|craft|craftimg|cols|faq|orderlink|footer|lockup".
 * Turns paper-coloured inside #craft via a clipPath. Mirrors for RTL.
 */
export default function River({ rootRef, lang, layoutKey }) {
  const svgRef = useRef(null), pathRef = useRef(null), clipRef = useRef(null), washRef = useRef(null), samples = useRef(null);

  useEffect(() => {
    const reduced = prefersReduced();

    function build() {
        const root = rootRef.current, path = pathRef.current, svg = svgRef.current;
        if (!root || !path) return;
        // collapse first: root.scrollHeight includes this SVG, so a stale height would never shrink
        svg.setAttribute('width', 1); svg.setAttribute('height', 1);
        const rr = root.getBoundingClientRect(), W = root.clientWidth, H = root.scrollHeight;
        const vw = W / 100, vh = window.innerHeight / 100, ltr = lang !== 'ar', s = ltr ? 1 : -1;
        const xS = ltr ? 3 * vw : W - 3 * vw, xE = ltr ? W - 3 * vw : 3 * vw, mid = W / 2;
        const R = el => { const r = el.getBoundingClientRect(), l = r.left - rr.left, t = r.top - rr.top;
          return { l, t, r: l + r.width, b: t + r.height, w: r.width, h: r.height, cx: l + r.width / 2, cy: t + r.height / 2, st: ltr ? l : l + r.width, en: ltr ? l + r.width : l }; };
        const qe = n => root.querySelector('[data-river="' + n + '"]');
        const q = n => { const e = qe(n); return e ? R(e) : null; };
        const qa = n => [...root.querySelectorAll('[data-river="' + n + '"]')].map(R);
        const Dn = [0, 1], F = [s, 0], Bk = [-s, 0], P = [];
        const p = (x, y, t) => P.push({ x, y, t });

        const f = q('hero');
        if (f) { p(f.cx, f.t + f.h * 0.45, Dn); p(f.cx, f.b + 30, Dn); }
        const sc = q('scents'), rowEl = qe('row'), cards = qa('card');
        if (sc && rowEl && cards.length) {
          const row = R(rowEl), cb = Math.max(...cards.map(c => c.b));
          p(mid, sc.t + 7 * vh, Bk);
          p(xS, row.t + 40, Dn);
          if (rowEl.scrollWidth > rowEl.clientWidth + 4) {
            p(xS, cb + 24, Dn); p(mid, cb + 56, F); p(xE, cb + 30, F);
          } else {
            p(xS, cb + 20, Dn);
            cards.forEach((c, i) => {
              p(c.cx, cb + 58, F);
              if (i < cards.length - 1) p((c.en + cards[i + 1].st) / 2, cb + 18, F);
            });
            p(xE, cb + 36, F);
          }
          p(xE, cb + 110, Dn);
        }
        const st = q('story'), beats = qa('beat'), blocks = qa('block'), titles = qa('title');
        if (st && titles.length) {
          p(mid, st.t + 5 * vh, Bk);
          titles.forEach((T, i) => {
            const Bt = beats[i], bl = blocks[i];
            const pre = bl.st - s * 3 * vw, post = bl.en + s * 3 * vw;
            if (i > 0) p(pre, Bt.t + 2 * vh, Dn);
            p(pre, T.t - 6, Dn);
            p(T.st, T.b, F);
            p(bl.en, T.b, F);
            p(post, T.b + 70, Dn);
            p(post, Bt.b - 5 * vh, Dn);
            if (i < titles.length - 1) p(mid, Bt.b - 1 * vh, Bk);
          });
        }
        const qt = q('quote');
        if (qt) { p(xE, qt.t, Dn); p(xE, qt.b, Dn); }
        const cr = q('craft'), img = q('craftimg'), cols = q('cols');
        if (cr && img && cols) {
          p(xE, cr.t + 4 * vh, Dn);
          p(img.cx, img.cy, Dn);
          p(mid, cols.t - 5 * vh, Bk);
          p(xS, cols.t + 30, Dn);
          p(xS, cr.b - 4 * vh, Dn);
          const c = clipRef.current;
          if (c) { c.setAttribute('y', cr.t); c.setAttribute('width', W); c.setAttribute('height', cr.h); }
        }
        const fq = q('faq');
        if (fq) p(xS, fq.cy, Dn);
        const ol = q('orderlink');
        if (ol) { p(ol.st - s * 3 * vw, ol.t, Dn); p(ol.st, ol.b + 8, F); p(ol.en, ol.b + 8, F); p(xE, ol.b + 90, Dn); }
        const ft = q('footer'), lk = q('lockup');
        let tail = '';
        if (ft && lk && lk.w) {
          const k = lk.w / 106.3, M = (x, y) => [lk.l + x * k, lk.t + y * k];
          const m0 = M(53.15, 12);
          p(mid, ft.t + 4 * vh, Bk);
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
        const L = path.getTotalLength(), N = 700, ys = new Float32Array(N + 1);
        let mx = -Infinity;
        for (let i = 0; i <= N; i++) { mx = Math.max(mx, path.getPointAtLength(L * i / N).y); ys[i] = mx; }
        samples.current = ys;
    }

    function update() {
        const root = rootRef.current, path = pathRef.current;
        if (!root || !path) return;
        const y = window.scrollY, ih = window.innerHeight;
        let off = 0;
        if (!reduced && samples.current) {
          const ys = samples.current, N = ys.length - 1, target = -root.getBoundingClientRect().top + ih * 0.68;
          const atEnd = y + ih >= document.documentElement.scrollHeight - 4;
          let lo = 0, hi = N;
          while (lo < hi) { const m = (lo + hi) >> 1; if (ys[m] < target) lo = m + 1; else hi = m; }
          off = atEnd ? 0 : 1 - lo / N;
        }
        path.setAttribute('stroke-dashoffset', off.toFixed(4));
        const w = washRef.current;
        if (w && !reduced) {
          const max = Math.max(1, document.documentElement.scrollHeight - ih), x = 12 + 76 * Math.min(1, y / max);
          w.style.background = `radial-gradient(ellipse 70% 65% at ${x.toFixed(1)}% 35%, #FAF7F2 0%, #FAF7F2 30%, #F2EDE4 100%)`;
        }
    }

    let rb, raf = 0;
    const rebuild = () => { clearTimeout(rb); rb = setTimeout(() => { build(); update(); ScrollTrigger.refresh(); }, 30); };
    const tick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
    const onToggle = e => { if (e.target.tagName === 'DETAILS') rebuild(); };
    const root = rootRef.current;
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', rebuild);
    window.addEventListener('load', rebuild);
    root.addEventListener('toggle', onToggle, true);
    const ro = new ResizeObserver(rebuild);
    ro.observe(root);
    document.fonts?.ready.then(rebuild).catch(() => {});
    build(); update(); rebuild();
    const late = setTimeout(rebuild, 600);
    return () => {
      clearTimeout(rb); clearTimeout(late); cancelAnimationFrame(raf);
      window.removeEventListener('scroll', tick);
      window.removeEventListener('resize', rebuild);
      window.removeEventListener('load', rebuild);
      root.removeEventListener('toggle', onToggle, true);
      ro.disconnect();
    };
  }, [rootRef, lang, layoutKey]);

  return (
    <>
      <div ref={washRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: 'radial-gradient(ellipse 70% 65% at 12% 35%, #FAF7F2 0%, #FAF7F2 30%, #F2EDE4 100%)' }} />
      <svg ref={svgRef} aria-hidden="true" width="1" height="1" style={{ position: 'absolute', top: 0, left: 0, zIndex: 1, pointerEvents: 'none', overflow: 'visible' }}>
        <defs>
          <path ref={pathRef} id="nahra-river" fill="none" pathLength="1" strokeDasharray="1 1" strokeDashoffset="1" strokeLinecap="round" strokeLinejoin="round" />
          <clipPath id="nahra-night"><rect ref={clipRef} x="0" y="0" width="0" height="0" /></clipPath>
        </defs>
        <use href="#nahra-river" stroke="#9A6B2F" strokeWidth="1" />
        <use href="#nahra-river" stroke="#FAF7F2" strokeWidth="1" clipPath="url(#nahra-night)" />
      </svg>
    </>
  );
}
