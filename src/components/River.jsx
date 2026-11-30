import { useEffect, useRef } from 'react';
import { prefersReduced } from '../lib/motion-preference.js';
import { samplePath, progressAtY } from '../lib/river-geometry.js';

/**
 * The brass river: one SVG path through every section, drawn by scroll progress.
 * Anchors: elements tagged data-river="hero|scents|row|card|story|beat|block|title|quote|craft|craftimg|cols|faq|orderlink|footer|lockup".
 * Turns paper-coloured inside #craft via a clipPath. Mirrors for RTL.
 */
export default function River({ rootRef, contentRef, lang, refreshRef }) {
  const svgRef = useRef(null), pathRef = useRef(null), clipRef = useRef(null), washRef = useRef(null);

  useEffect(() => {
    const reduced = prefersReduced();
    const root = rootRef.current, content = contentRef.current;
    const svg = svgRef.current, path = pathRef.current, clip = clipRef.current;
    let previous, progress, rootTop, viewportHeight, scrollLimit;
    let rebuildFrame = 0, scrollFrame = 0, disposed = false;

    function build() {
      const rr = root.getBoundingClientRect(), W = root.clientWidth, H = content.offsetHeight;
      const vw = W / 100, vh = window.innerHeight / 100, ltr = lang !== 'ar', s = ltr ? 1 : -1;
      const xS = ltr ? 3 * vw : W - 3 * vw, xE = ltr ? W - 3 * vw : 3 * vw, mid = W / 2;
      const R = el => {
        const r = el.getBoundingClientRect();
        let translationY = 0;
        if (el.hasAttribute('data-reveal')) {
          const transform = getComputedStyle(el).transform;
          if (transform !== 'none') translationY = new DOMMatrixReadOnly(transform).m42;
        }
        const l = r.left - rr.left, t = r.top - rr.top - translationY;
        return { l, t, b: t + r.height, w: r.width, h: r.height, cx: l + r.width / 2, cy: t + r.height / 2, st: ltr ? l : l + r.width, en: ltr ? l + r.width : l };
      };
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
      }
      const fq = q('faq');
      if (fq) p(xS, fq.cy, Dn);
      const ol = q('orderlink');
      if (ol) { p(ol.st - s * 3 * vw, ol.t, Dn); p(ol.st, ol.b + 8, F); p(ol.en, ol.b + 8, F); p(xE, ol.b + 90, Dn); }
      const ft = q('footer'), lk = q('lockup');
      let tail = [];
      if (ft && lk && lk.w) {
        const k = lk.w / 106.3, M = (x, y) => [lk.l + x * k, lk.t + y * k];
        const m0 = M(53.15, 12);
        p(mid, ft.t + 4 * vh, Bk);
        p(m0[0], m0[1] - 50, Dn);
        const dl = Math.hypot(-3.22, 2.94);
        p(m0[0], m0[1], [-3.22 / dl, 2.94 / dl]);
        tail = [[49.93, 14.94], [56.37, 17.18], [53.15, 19.70], [49.93, 22.22], [56.37, 24.04], [53.15, 26.00]].map(([x, y]) => M(x, y));
      }
      if (P.length < 2) return;
      const roundedPoint = (x, y) => [Number(x.toFixed(1)), Number(y.toFixed(1))];
      const origin = roundedPoint(P[0].x, P[0].y);
      const curves = [];
      let last = origin;
      const addCurve = (firstControl, secondControl, end) => {
        const points = [firstControl, secondControl, end].map(([x, y]) => roundedPoint(x, y));
        curves.push([last, ...points]);
        last = points[2];
      };
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], k = Math.hypot(b.x - a.x, b.y - a.y) * 0.42;
        addCurve([a.x + a.t[0] * k, a.y + a.t[1] * k],
          [b.x - b.t[0] * k, b.y - b.t[1] * k], [b.x, b.y]);
      }
      if (tail.length) {
        addCurve(tail[0], tail[1], tail[2]);
        addCurve(tail[3], tail[4], tail[5]);
      }

      const d = `M ${origin.join(' ')}` + curves.map(([, ...points]) => ` C ${points.map(point => point.join(' ')).join(', ')}`).join('');
      const clipY = cr?.t ?? 0, clipHeight = cr?.h ?? 0;
      const key = [W, H, clipY.toFixed(1), clipHeight.toFixed(1), d].join('|');
      rootTop = rr.top + window.scrollY;
      viewportHeight = window.innerHeight;
      scrollLimit = rootTop + H - viewportHeight;
      if (previous === key) {
        update();
        return;
      }
      const pathChanged = path.getAttribute('d') !== d;
      previous = key;
      if (pathChanged) {
        if (!reduced) progress = samplePath(curves);
        path.setAttribute('d', d);
      } else if (!reduced && !progress) {
        progress = samplePath(curves);
      }
      clip.setAttribute('y', clipY);
      clip.setAttribute('width', W);
      clip.setAttribute('height', clipHeight);
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      update();
      refreshRef.current?.();
    }

    function update() {
      if (reduced) {
        path.setAttribute('stroke-dashoffset', '0');
        return;
      }
      const y = window.scrollY;
      const visible = y >= scrollLimit - 4
        ? 1
        : progressAtY(progress, y - rootTop + viewportHeight * 0.68);
      path.setAttribute('stroke-dashoffset', (1 - visible).toFixed(4));
      const x = 12 + 76 * Math.min(1, y / Math.max(1, scrollLimit));
      washRef.current.style.background = `radial-gradient(ellipse 70% 65% at ${x.toFixed(1)}% 35%, #FAF7F2 0%, #FAF7F2 30%, #F2EDE4 100%)`;
    }

    const rebuild = () => {
      if (disposed || rebuildFrame) return;
      rebuildFrame = requestAnimationFrame(() => {
        rebuildFrame = 0;
        build();
      });
    };
    const tick = () => {
      if (scrollFrame || !previous) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        update();
      });
    };
    const onToggle = event => { if (event.target.tagName === 'DETAILS') rebuild(); };
    const observer = new ResizeObserver(rebuild);
    observer.observe(content);
    if (!reduced) window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', rebuild);
    content.addEventListener('load', rebuild, true);
    content.addEventListener('toggle', onToggle, true);
    document.fonts?.addEventListener('loadingdone', rebuild);
    document.fonts?.ready.then(rebuild);
    rebuild();
    return () => {
      disposed = true;
      cancelAnimationFrame(rebuildFrame);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener('scroll', tick);
      window.removeEventListener('resize', rebuild);
      content.removeEventListener('load', rebuild, true);
      content.removeEventListener('toggle', onToggle, true);
      document.fonts?.removeEventListener('loadingdone', rebuild);
      observer.disconnect();
    };
  }, [rootRef, contentRef, lang, refreshRef]);

  return (
    <>
      <div ref={washRef} data-river-wash aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', background: 'radial-gradient(ellipse 70% 65% at 12% 35%, #FAF7F2 0%, #FAF7F2 30%, #F2EDE4 100%)' }} />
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
