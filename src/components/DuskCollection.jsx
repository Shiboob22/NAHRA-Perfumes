import { useEffect, useRef, useState } from 'react';
import { SCENTS, scentPath } from '../lib/scents.js';
const bottleSizes = '(max-width: 400px) min(160px, calc(44vw - 8px)), (max-width: 650px) calc(44vw - 8px), clamp(140px, 19vw, 275px)';
function Bottle({ slug, nearby, className, loading }) {
  const base = '/assets/gallery/' + slug + '-bottle-';
  return <img className={className} alt="" width="480" height="480" decoding="async" loading={loading} sizes={bottleSizes}
    srcSet={nearby ? [160, 224, 256, 320, 480, 960].map(w => base + w + '.webp ' + w + 'w').join(', ') : undefined}
    src={nearby ? base + '480.webp' : undefined} />;
}

export default function DuskCollection({ t, ar, lang, arrow }) {
  const [selected, setSelected] = useState(0);
  const scene = useRef(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setNearby(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNearby(true); observer.disconnect(); }
    });
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);
  const scent = SCENTS[selected];
  const copy = ar ? scent.arT : scent.en;

  return <section id="scents" className="collection dusk" data-river="scents" aria-labelledby="scents-title">
    <div className="dusk__heading">
      <h2 id="scents-title" data-split="lines" className="display">{t.four.title}</h2>
      <p>{ar ? 'اختر زجاجة لتكتشف عطرها.' : 'Choose a bottle to explore its scent.'}</p>
    </div>
    <div className="dusk__scene" ref={scene} data-nearby={nearby}>
      <div className="dusk__shore" role="group" aria-labelledby="scents-title">
        {SCENTS.map((item, i) => <a key={item.num}
          className="dusk__choice" aria-labelledby={'scent-name-' + item.slug} aria-describedby={'scent-notes-' + item.slug}
          href={scentPath(item) + '?lang=' + lang}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(i); }}
          onFocus={() => setSelected(i)}>
          <span className="dusk__name" id={'scent-name-' + item.slug}><small dir="ltr">{item.num}</small> {ar ? item.ar : item.name}</span>
          <Bottle className="dusk__bottle" slug={item.slug} nearby={nearby} />
          <span className="dusk__card-notes" id={'scent-notes-' + item.slug}>{(ar ? item.arT : item.en).notes}</span>
        </a>)}
      </div>
      <div className="dusk__water" aria-hidden="true" data-river="shore">
        <div className="dusk__mirrors">
          {SCENTS.map((item,i) => <div className="dusk__mirror" key={item.slug} data-active={i === selected}>
            <div className="dusk__texture" style={{backgroundImage: nearby && selected === i ? 'url(/assets/gallery/' + item.slug + '-campaign-960.webp)' : undefined}} />
            <Bottle slug={item.slug} nearby={nearby} loading="lazy" />
            {i === selected && <span className="dusk__ripple" />}
          </div>)}
        </div>
      </div>
      <div className="dusk__descriptors">
        {SCENTS.map((item, i) => <button type="button" key={item.slug}
          id={'note-' + item.slug} aria-pressed={selected === i} aria-controls="scent-reflection"
          aria-label={(ar ? item.ar : item.name) + ' · ' + (ar ? item.arT : item.en).descriptor}
          onClick={() => setSelected(i)}>{(ar ? item.arT : item.en).descriptor}</button>)}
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
    <a className="link-u collection__delivery" href={'/delivery?lang=' + lang + '&scent=' + scent.num}>
      {t.order.infoTitle} · {ar ? scent.ar : scent.name} <span aria-hidden="true">{arrow}</span></a>
  </section>;
}
