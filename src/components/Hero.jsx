import { srcSet } from './Picture.jsx';

const widePhoto = '(min-width: 1000px), (min-width: 640px) and (min-aspect-ratio: 20/23)';

export default function Hero({ t, dir, waMain }) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <picture>
          <source type="image/avif" media={widePhoto} srcSet={srcSet('hero-collection', 'avif')} sizes="100vw" />
          <source type="image/avif" srcSet={srcSet('hero-collection-portrait', 'avif')} sizes="100vw" />
          <source type="image/webp" media={widePhoto} srcSet={srcSet('hero-collection', 'webp')} sizes="100vw" />
          <source type="image/webp" srcSet={srcSet('hero-collection-portrait', 'webp')} sizes="100vw" />
          <source media={widePhoto} srcSet="/assets/hero-collection.png" />
          <img src="/assets/hero-collection-portrait.png" className="hero__image" data-par="0.08" data-par-hero alt={t.hero.alt} fetchpriority="high" />
        </picture>
        <div className="hero__anchor" data-river="hero" aria-hidden="true" />
      </div>
      <div className="hero__copy" dir={dir}>
        <div className="hero__intro">
          <h1 id="hero-title" className="display hero__title">
            <span>{t.hero.l1}</span>
            <span>{t.hero.l2}</span>
          </h1>
          <p className="hero__lead">{t.hero.sub}</p>
        </div>
        <div className="ctas hero__actions">
          <a className="btn btn--outline" href="#scents">{t.hero.discover}</a>
          <a className="btn btn--solid" href={waMain} target="_blank" rel="noopener">{t.order.wa}</a>
        </div>
      </div>
      <p className="label hero__caption" dir={dir}>{t.hero.caption}</p>
    </section>
  );
}
