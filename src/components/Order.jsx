import { IG } from '../content.js';

export default function Order({ t, waMain, orderTitle }) {
  return (
    <section id="order" data-river="order" className="order" aria-labelledby="order-title">
      <h2 id="order-title" className="display">{orderTitle}</h2>
      <div className="order__details">
        <p className="order__price">{t.order.volume} · {t.four.price}</p>
        {waMain && <a id="order-action" className="btn btn--solid" href={waMain} target="_blank" rel="noopener">{t.order.wa}</a>}
        <p className="order__terms"><span>{t.order.delivery}</span><span>{t.order.pay}</span></p>
        {!waMain && <p className="order__terms">{t.order.availability}</p>}
        {IG && <a className="link-u" href={`https://instagram.com/${IG}`} target="_blank" rel="noopener">{t.order.ig.replace('{instagram}', IG)}</a>}
      </div>
    </section>
  );
}
