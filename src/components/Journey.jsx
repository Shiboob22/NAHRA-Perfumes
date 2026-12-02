import { S, SCENTS, WA } from '../content.js';
import { scentPath, bottleAlt } from '../lib/scents.js';
import { useLang } from '../lib/lang.js';
import { useBreakpoints } from '../lib/useBreakpoints.js';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Picture from './Picture.jsx';
import ScentGallery from './ScentGallery.jsx';
import Scents from './Scents.jsx';

function Product({ t, ar, link, scent }) {
  const copy = ar ? scent.arT : scent.en;
  return <article className="product-page">
    <div className="product-lead">
      <div className="product-copy">
        <a className="journey-back" href={link('/scents') + '#scent-' + scent.num}>{ar ? '→' : '←'} {t.four.title}</a>
        <p className="kicker">{scent.house ? t.house.kicker : t.four.title}</p>
        <h1 className="display"><small dir="ltr">{scent.num}</small> {ar ? scent.ar : scent.name}</h1>
        <p className="product-other" lang={ar ? 'en' : 'ar'}>{ar ? scent.name : scent.ar}</p>
        <p className="product-impression">{scent.house ? t.house.line : copy.line}</p>
        {!scent.house && <p className="product-notes">{copy.notes}</p>}
        <p>{t.house.size} · {t.four.price}</p>
        <a className="btn btn--solid" href={link('/delivery') + '&scent=' + scent.num}>{t.order.infoTitle} {ar ? '←' : '→'}</a>
      </div>
      <Picture className={scent.house ? undefined : 'collection-portrait'} name={scent.house ? 'feature-04' : 'scent-' + scent.num} sizes="(min-width: 820px) 54vw, 100vw" alt={scent.house ? t.house.alt : bottleAlt(scent, ar)} />
    </div>
    {scent.house && <figure className="house__macro"><Picture name="gallery-04-macro" sizes="88vw" alt={t.house.macroAlt} loading="lazy" /><figcaption className="label">{t.house.macro}</figcaption></figure>}
    <ScentGallery scent={scent} ar={ar} />
  </article>;
}

function Delivery({ t, ar, link }) {
  const selected = SCENTS.find(scent => scent.num === new URLSearchParams(location.search).get('scent'));
  const message = selected ? t.order.msgOne(selected.num, ar ? selected.ar : selected.name) : t.order.msg;
  return <section className="delivery-page">
    <h1 className="display">{t.order.infoTitle}</h1>
    <div className="delivery-grid">
      <div className="delivery-bottle">
        <Picture name={selected ? 'scent-' + selected.num : 'hero-collection'} sizes="(min-width: 820px) 28vw, 38vw" alt={selected ? bottleAlt(selected, ar) : t.hero.alt} />
        <div>{selected && <a className="link-u" href={link(scentPath(selected))}>{ar ? selected.ar : selected.name} <bdi>{selected.num}</bdi></a>}
        <p>{t.four.size}</p><strong>{t.four.price}</strong></div>
      </div>
      <div className="delivery-terms">
        <h2>{ar ? 'التوصيل' : 'Delivery'}</h2><p>{t.order.delivery}</p>
        <h2>{ar ? 'طريقة الدفع' : 'Payment'}</h2><p>{t.order.pay}</p>
        {WA ? <a className="btn btn--solid" href={WA + encodeURIComponent(message)}>{t.order.wa}</a> : <p className="availability">{t.order.availability}</p>}
      </div>
    </div>
  </section>;
}

export default function Journey({ path, initialLang, requestedLang }) {
  const [lang, setLang, fadeRef] = useLang(initialLang, requestedLang);
  const ar = lang === 'ar', t = S[lang];
  const { narrow } = useBreakpoints();
  const scent = SCENTS.find(item => scentPath(item) === path);
  const selected = scent || SCENTS.find(item => item.num === new URLSearchParams(location.search).get('scent'));
  const link = route => route + '?lang=' + lang;
  return <div className="root journey" lang={lang} dir={ar ? 'rtl' : 'ltr'} ref={fadeRef}>
    <a className="skip" href="#main">{t.skip}</a>
    <Header t={t} ar={ar} narrow={narrow} setLang={setLang} orderTitle={t.order.infoTitle} deliveryHref={link('/delivery') + (selected ? '&scent=' + selected.num : '')} />
    <main id="main">
      {path === '/scents' && <Scents standalone t={t} ar={ar} arrow={ar ? '←' : '→'} narrow={false} />}
      {scent && <Product scent={scent} t={t} ar={ar} link={link} />}
      {path === '/delivery' && <Delivery t={t} ar={ar} link={link} />}
    </main>
    <Footer t={t} collectionHref={link('/scents')} />
  </div>;
}
