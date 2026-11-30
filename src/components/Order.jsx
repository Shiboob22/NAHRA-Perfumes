import { IG } from '../content.js';

export default function Order({ t, arrow, waMain }) {
  return (
    <section id="order" aria-labelledby="order-title" style={{ padding: '12vh 6vw 14vh', scrollMarginTop: 72 }}>
      <div data-reveal className="kicker" style={{ marginBottom: '4vh' }}><h2 id="order-title" style={{ color: 'var(--stone)' }}>{t.order.kicker}</h2></div>
      <a data-reveal className="order-link" href={waMain} target="_blank" rel="noopener">
        <span data-river="orderlink" className="display" style={{ fontSize: 'calc(clamp(2.6rem, 8.4vw, 8.5rem) * var(--fs))', lineHeight: 1 }}>{t.order.wa}</span>
        <span aria-hidden="true" className="order-link__arrow">{arrow}</span>
      </a>
      <div data-reveal style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 48px', marginTop: '4vh', fontSize: 'calc(15px * var(--fs))', color: 'var(--stone)' }}>
        {IG && <a className="link-u" style={{ fontSize: 'inherit', color: 'var(--ink)' }} href={`https://instagram.com/${IG}`} target="_blank" rel="noopener">{t.order.ig.replace('{instagram}', IG)}</a>}
        <span style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>{t.order.delivery}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>{t.order.pay}</span>
      </div>
    </section>
  );
}
