import { useEffect, useRef, useState } from 'react';
import { SCENTS, WA } from '../content.js';
import { scentPath } from '../lib/scents.js';
import Picture from './Picture.jsx';

export default function Scents({ t, ar, arrow, narrow, standalone = false }) {
  const Heading = standalone ? 'h1' : 'h2';
  const lang = ar ? 'ar' : 'en';
  const rowRef = useRef(null);
  const [active, setActive] = useState(0);
  const count = SCENTS.length;

  useEffect(() => {
    const row = rowRef.current;
    row.scrollLeft = 0;
    setActive(0);
    if (!narrow) return;
    function sync() {
      const cards = Array.from(row.children);
      const first = cards[0].getBoundingClientRect();
      const edge = ar ? 'right' : 'left';
      const origin = first[edge] + row.scrollLeft;
      const distance = card => Math.abs(card.getBoundingClientRect()[edge] - origin);
      const closest = cards.reduce((best, card) => distance(card) < distance(best) ? card : best);
      setActive(cards.indexOf(closest));
    }
    row.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      row.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [ar, narrow]);

  function move(step) {
    const row = rowRef.current;
    const edge = ar ? 'right' : 'left';
    const first = row.children[0].getBoundingClientRect()[edge];
    const next = row.children[active + step];
    if (next) row.scrollTo({
      left: next.getBoundingClientRect()[edge] - first,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <section id="scents" className="collection" data-river="scents" aria-labelledby="scents-title">
      <div className="collection__header">
        <Heading key={t.four.title} id="scents-title" data-split={standalone ? undefined : 'lines'} className="display">{t.four.title}</Heading>
        {narrow && <div className="collection__controls">
          <button type="button" aria-controls="scent-row" aria-label={ar ? 'العطر السابق' : 'Previous scent'} disabled={active === 0} onClick={() => move(-1)}>{ar ? '→' : '←'}</button>
          <span role="status">{ar ? `${(active + 1).toLocaleString('ar-EG')} من ${count.toLocaleString('ar-EG')}` : `${active + 1} of ${count}`}</span>
          <button type="button" aria-controls="scent-row" aria-label={ar ? 'العطر التالي' : 'Next scent'} disabled={active === count - 1} onClick={() => move(1)}>{arrow}</button>
        </div>}
      </div>
      <div ref={rowRef} id="scent-row" data-river="row" className="scent-row">
        {SCENTS.map((sc, index) => {
          const c = ar ? sc.arT : sc.en;
          const alt = ar ? `زجاجة ${sc.ar} رقم ${sc.num}، ٥٠ مل، على حجر جيري` : `No. ${sc.num} ${sc.name}, 50 ml bottle on a limestone slab`;
          return (
            <article id={standalone ? `scent-${sc.num}` : undefined} key={sc.num} data-river="card" data-reveal className="card">
              <div className="card__media">
                <Picture name={`scent-${sc.num}`} sizes={standalone ? '(max-width: 819px) 33.5vw, 23vw' : 'auto, (max-width: 819px) 88vw, 23vw'} alt={alt}
                  loading={standalone && index === 0 ? 'eager' : 'lazy'} fetchpriority={standalone && index === 0 ? 'high' : undefined} />
                <svg className="card__arch" aria-hidden="true" viewBox="0 0 300 400" preserveAspectRatio="none">
                  <path d="M0.75 400 L0.75 150 A149.25 149.25 0 0 1 299.25 150 L299.25 400 Z" fill="none" stroke="#9A6B2F" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1 1" />
                </svg>
              </div>
              <div className="card__identity">
                <span dir="ltr" className="card__number">{sc.num}</span>
                <h3><span lang={ar ? 'ar' : 'en'}>{ar ? sc.ar : sc.name}</span> <span lang={ar ? 'en' : 'ar'}>{ar ? sc.name : sc.ar}</span></h3>
              </div>
              <p className="card__notes">{c.notes}</p>
              <p className="card__line">{sc.house && <span className="label">{t.four.house} · </span>}{c.line}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--line)', fontSize: 'calc(14px * var(--fs))', color: 'var(--stone)' }}>
                <span>{t.four.size}</span>
                <span>{t.four.price}</span>
              </div>
              <a className="link-u" href={scentPath(sc) + '?lang=' + lang}>{ar ? 'اكتشف ' + sc.ar : 'Discover No. ' + sc.num + ' ' + sc.name} {arrow}</a>
              {WA && <a className="link-u" style={{ marginTop: 6 }} href={WA + encodeURIComponent(t.order.msgOne(sc.num, sc.name))} target="_blank" rel="noopener" aria-label={t.order.label(sc.num, sc.name)}>
                {t.four.order} <span aria-hidden="true">{arrow}</span>
              </a>}
            </article>
          );
        })}
      </div>
      <a className="link-u collection__delivery" href={standalone ? `/delivery?lang=${lang}` : "#order"}>
        {t.order.infoTitle} <span aria-hidden="true">{arrow}</span>
      </a>
    </section>
  );
}
