import { SCENTS, WA } from '../content.js';
import { scentPath } from '../lib/scents.js';
import Picture from './Picture.jsx';

export default function House({ t, ar, dir, arrow }) {
  const sc = SCENTS[3];
  const wa = WA + encodeURIComponent(t.order.msgOne(sc.num, sc.name));
  return (
    <section id="house" className="house" aria-labelledby="house-title">
      <div className="house__feature">
        <div className="house__intro" dir={dir}>
          <div data-reveal className="kicker">{t.house.kicker}</div>
          <h2 id="house-title" data-reveal>
            <span dir="ltr" className="house__number">{sc.num}</span>
            <span lang={ar ? 'ar' : 'en'}>{ar ? sc.ar : sc.name}</span> <span lang={ar ? 'en' : 'ar'}>{ar ? sc.name : sc.ar}</span>
          </h2>
          <p data-reveal className="house__scent">{t.house.line}</p>
          <p data-reveal className="label house__size">{t.house.size}</p>
          <a className="link-u link-u--light" href={scentPath(sc) + '?lang=' + (ar ? 'ar' : 'en')}>{ar ? 'اكتشف نهرة' : 'Discover No. 04'} <span aria-hidden="true">{arrow}</span></a>
          {WA && <a data-reveal className="link-u link-u--light" href={wa} target="_blank" rel="noopener" aria-label={t.order.label(sc.num, sc.name)}>{t.four.order} <span aria-hidden="true">{arrow}</span></a>}
        </div>
        <div className="house__portrait">
          <Picture defer name="feature-04" sizes="(min-width: 1000px) 53vw, 88vw" alt={t.house.alt} loading="lazy" />
        </div>
      </div>
      <figure data-reveal className="house__macro">
        <Picture defer name="gallery-04-macro" sizes="(min-width: 1600px) 920px, (min-width: 1000px) 53vw, 88vw" alt={t.house.macroAlt} loading="lazy" />
      </figure>
    </section>
  );
}
