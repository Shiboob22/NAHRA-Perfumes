import { S, SCENTS, WA } from '../content.js';
import { scentPath, bottleAlt } from '../lib/scents.js';
import { useLang } from '../lib/lang.js';
import { useBreakpoints } from '../lib/useBreakpoints.js';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Picture from './Picture.jsx';
import ScentGallery from './ScentGallery.jsx';
import Scents from './Scents.jsx';

function ScentLead({ t, ar, link, scent }) {
  const copy = ar ? scent.arT : scent.en;
  const base = '/assets/gallery/' + scent.slug + '-lead';
  const purchaseInHeading = scent.slug === 'zahr';
  const purchase = <div className="scent-purchase product-copy">
    {!purchaseInHeading && <p>{copy.notes}</p>}
    <p>{t.house.size} · {t.four.price}</p>
    <a className="btn btn--solid" href={link('/delivery') + '&scent=' + scent.num}>{t.order.infoTitle} {ar ? '←' : '→'}</a>
    {purchaseInHeading && !WA && <p className="scent-availability">{t.order.availability}</p>}
  </div>;
  return <div className={'scent-lead scent-lead--' + scent.slug}>
    <header className="scent-heading">
      <a className="journey-back" href={link('/') + '#scents'}>{ar ? '→' : '←'} {t.four.title}</a>
      {scent.house && <div className="kicker">{t.house.kicker}</div>}
      <h1 className="display"><small dir="ltr">{scent.num}</small> {ar ? scent.ar : scent.name}</h1>
      <p>{scent.house ? t.house.line : copy.line}</p>
      {purchaseInHeading && purchase}
    </header>
    <img className="scent-campaign" width="960" height="888" src={base + '-960.webp'}
      srcSet={base + '-480.webp 480w, ' + base + '-960.webp 960w'}
      sizes="(min-width:820px) 53vw, 100vw" alt={copy.campaignAlt} />
    {!purchaseInHeading && purchase}
  </div>;
}

function Product({ t, ar, link, scent }) {
  return <article className="product-page">
    <ScentLead t={t} ar={ar} link={link} scent={scent} />
    {scent.house && <figure className="house__macro"><Picture name="gallery-04-macro" sizes="88vw" alt={t.house.macroAlt} loading="lazy" /><figcaption className="label">{t.house.macro}</figcaption></figure>}
    <ScentGallery scent={scent} ar={ar} />
  </article>;
}

function Delivery({ t, ar, link, selected }) {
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
        {WA ? <a className="btn btn--solid" href={WA + encodeURIComponent(message)}>{t.order.wa}</a> : <div className="availability"><p>{t.order.availability}</p><a className="link-u" href={link('/scents')}>{t.hero.discover} {ar ? '←' : '→'}</a></div>}
      </div>
    </div>
  </section>;
}

export default function Journey({ path, initialLang, requestedLang, scentNumber }) {
  const [lang, setLang, fadeRef] = useLang(initialLang, requestedLang);
  const ar = lang === 'ar', t = S[lang];
  const { narrow } = useBreakpoints();
  const scent = SCENTS.find(item => scentPath(item) === path);
  const selected = scent || SCENTS.find(item => item.num === scentNumber);
  const link = route => route + '?lang=' + lang;
  return <div className="root journey" lang={lang} dir={ar ? 'rtl' : 'ltr'}>
    <a className="skip" href="#main">{t.skip}</a>
    <Header t={t} ar={ar} narrow={narrow} setLang={setLang} orderTitle={t.order.infoTitle} deliveryHref={link('/delivery') + (selected ? '&scent=' + selected.num : '')} />
    <main id="main" ref={fadeRef}>
      {path === '/scents' && <Scents standalone t={t} ar={ar} arrow={ar ? '←' : '→'} narrow={false} />}
      {scent && <Product scent={scent} t={t} ar={ar} link={link} />}
      {path === '/delivery' && <Delivery selected={selected} t={t} ar={ar} link={link} />}
    </main>
    <Footer t={t} collectionHref={link('/scents')} />
  </div>;
}
