import { SCENTS, WA } from '../content.js';
import Picture from './Picture.jsx';

// Fallback for browsers without auto-sizes. Wide cards divide the available
// row width using their flex-grow values, one per scent and 1.22 for the house.
const extraWidth = 'max(0px, 88vw - 1050px - 3 * clamp(16px, 2vw, 32px))';
const scentSizes = `auto, (min-width: 1200px) calc(250px + ${extraWidth} / 4.22), min(74vw, 250px)`;
const houseSizes = `auto, (min-width: 1200px) calc(300px + ${extraWidth} * 1.22 / 4.22), min(78vw, 300px)`;

export default function Scents({ t, ar, arrow }) {
  return (
    <section id="scents" data-river="scents" aria-labelledby="scents-title" style={{ padding: '18vh 6vw 10vh', scrollMarginTop: 72 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px 6vw', marginBottom: 'clamp(40px, 8vh, 88px)' }}>
        <div>
          <div data-reveal className="kicker" style={{ marginBottom: 24 }}><span style={{ color: 'var(--stone)' }}>{t.four.kicker}</span></div>
          <h2 id="scents-title" data-reveal className="display" style={{ fontSize: 'calc(clamp(2.75rem, 6.5vw, 6rem) * var(--fs))' }}>{t.four.title}</h2>
        </div>
        <p data-reveal style={{ margin: 0, maxWidth: '36ch', fontSize: 'calc(17px * var(--fs))', lineHeight: 'var(--lh)', color: 'var(--stone)', textWrap: 'pretty' }}>{t.four.intro}</p>
      </div>

      <div data-river="row" className="scent-row">
        {SCENTS.map(sc => {
          const c = ar ? sc.arT : sc.en;
          const alt = ar ? `زجاجة ${sc.ar} رقم ${sc.num}، ٥٠ مل، على حجر جيري` : `No. ${sc.num} ${sc.name}, 50 ml bottle on a limestone slab`;
          return (
            <article key={sc.num} data-river="card" data-reveal className="card" style={{ flex: sc.house ? '1.22 0 min(78vw, 300px)' : '1 0 min(74vw, 250px)' }}>
              <div className="card__media">
                <Picture name={`scent-${sc.num}`} sizes={sc.house ? houseSizes : scentSizes} alt={alt} loading="lazy" />
                <svg className="card__arch" aria-hidden="true" viewBox="0 0 300 400" preserveAspectRatio="none">
                  <path d="M0.75 400 L0.75 150 A149.25 149.25 0 0 1 299.25 150 L299.25 400 Z" fill="none" stroke="#9A6B2F" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1 1" />
                </svg>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: 24 }}>
                <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 300, fontSize: 'clamp(3rem, 4.6vw, 4.5rem)', lineHeight: 0.9, color: 'var(--terra)', fontVariationSettings: "'opsz' 144" }}>{sc.num}</span>
                {sc.house && <span className="label" style={{ border: '1px solid var(--brass)', padding: '6px 10px' }}>{t.four.house}</span>}
              </div>
              <h3 style={{ margin: '16px 0 0', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <span lang="en" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400, fontSize: 'clamp(1.6rem, 2.2vw, 2rem)', letterSpacing: '0.06em' }}>{sc.name}</span>
                <span lang="ar" style={{ fontFamily: "'Reem Kufi', sans-serif", fontWeight: 500, fontSize: 'clamp(1.5rem, 2vw, 1.85rem)' }}>{sc.ar}</span>
              </h3>
              <p style={{ margin: '10px 0 0', fontFamily: 'var(--fd)', fontStyle: 'italic', fontSize: 'calc(18px * var(--fs))', lineHeight: 1.4 }}>{c.line}</p>
              <p className="label" style={{ marginTop: 14, color: 'var(--stone)', lineHeight: 1.6 }}>{c.notes}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--line)', fontSize: 'calc(14px * var(--fs))', color: 'var(--stone)' }}>
                <span>{t.four.size}</span>
                <span>{t.four.price}</span>
              </div>
              <a className="link-u" style={{ marginTop: 6 }} href={WA + encodeURIComponent(t.order.msgOne(sc.num, sc.name))} target="_blank" rel="noopener" aria-label={t.order.label(sc.num, sc.name)}>
                {t.four.order} <span aria-hidden="true">{arrow}</span>
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
