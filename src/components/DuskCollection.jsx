import { useState } from 'react';
import { SCENTS, scentPath } from '../lib/scents.js';
import './dusk.css';

export default function DuskCollection({ t, ar, lang, arrow }) {
  const [selected, setSelected] = useState(0);
  const scent = SCENTS[selected];
  const copy = ar ? scent.arT : scent.en;

  return <section id="scents" className="collection dusk" data-river="scents" aria-labelledby="scents-title">
    <div className="dusk__heading">
      <h2 id="scents-title" className="display">{t.four.title}</h2>
      <p>{ar ? 'اختر زجاجة لتكتشف عطرها.' : 'Choose a bottle to explore its scent.'}</p>
    </div>
    <div className="dusk__scene">
      <div className="dusk__shore" role="group" aria-labelledby="scents-title">
        {SCENTS.map((item, i) => <a key={item.num}
          className="dusk__choice" href={scentPath(item) + '?lang=' + lang}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(i); }}
          onFocus={() => setSelected(i)}>
          <span className="dusk__name"><small dir="ltr">{item.num}</small> {ar ? item.ar : item.name}</span>
          <img className="dusk__bottle" src={'/assets/gallery/' + item.slug + '-bottle-480.webp'} alt="" />
        </a>)}
      </div>
      <div className="dusk__water" aria-hidden="true" data-river="shore">
        <div className="dusk__mirrors">
          {SCENTS.map((item,i) => <div className="dusk__mirror" key={item.slug} data-active={i === selected}>
            <div className="dusk__texture" style={{backgroundImage: 'url(/assets/gallery/' + item.slug + '-campaign-960.webp)'}} />
            <img src={'/assets/gallery/' + item.slug + '-bottle-480.webp'} alt="" />
            {i === selected && <span className="dusk__ripple" />}
          </div>)}
        </div>
      </div>
    </div>
    <div className="dusk__details" id="scent-reflection">
      <div aria-live="polite" aria-atomic="true">
        <h3><bdi>{scent.num}</bdi> {ar ? scent.ar : scent.name}</h3>
        <p>{copy.notes}</p>
        <span className="dusk__price">{t.four.size} · {t.four.price}</span>
      </div>
      <a className="dusk__discover" href={scentPath(scent) + '?lang=' + lang}>
          {ar ? 'اكتشف ' + scent.ar : 'Discover ' + scent.name} {arrow}
      </a>
    </div>
    <a className="link-u collection__delivery" href="#order">{t.order.infoTitle} {arrow}</a>
  </section>;
}
