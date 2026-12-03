import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { canStreamPortrait, streamPortrait } from '../lib/portraitFilm';

const wideHero = '(min-width: 1000px), (min-width: 640px) and (min-aspect-ratio: 20/23)';
const reducedMotion = '(prefers-reduced-motion: reduce)';
const asset = '/assets/hero/NAHRA_Hero_Web_';

function heroAsset(ratio, name, format) {
  return `${asset}${ratio}_${name}_v05.${format}`;
}

function watchFilmSettings(onChange) {
  const queries = [wideHero, reducedMotion].map(query => window.matchMedia(query));
  for (const query of queries) query.addEventListener('change', onChange);
  const root = document.documentElement;
  const intro = new MutationObserver(() => {
    if (root.classList.contains('intro-active')) return;
    intro.disconnect();
    onChange();
  });
  if (root.classList.contains('intro-active')) {
    intro.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  return () => {
    intro.disconnect();
    for (const query of queries) query.removeEventListener('change', onChange);
  };
}

function filmRatio() {
  if (window.matchMedia(reducedMotion).matches) return null;
  if (window.matchMedia(wideHero).matches) return '16x9';
  return document.documentElement.classList.contains('intro-active') ? null : '9x16';
}

function HeroFilm({ ratio, labels }) {
  const videoRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [streaming, setStreaming] = useState(() => ratio === '9x16' && canStreamPortrait());
  const formats = ['webm', 'mp4'];
  const playing = status === 'playing';
  const showingFrame = playing || status === 'paused';

  function fallBack() {
    setStatus('loading');
    setStreaming(false);
  }

  useEffect(() => {
    if (!streaming) return;
    return streamPortrait(videoRef.current, fallBack);
  }, [streaming]);

  if (status === 'failed') return null;

  function toggle() {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <>
      <video
        key={streaming ? 'stream' : 'file'}
        ref={videoRef}
        className={showingFrame ? 'hero__film hero__film--visible' : 'hero__film'}
        aria-hidden="true"
        autoPlay={!streaming}
        muted
        loop
        playsInline
        preload="none"
        disableRemotePlayback={streaming}
        onCanPlay={() => setStatus(current => current === 'loading' ? 'ready' : current)}
        onPlaying={() => setStatus('playing')}
        onPause={() => setStatus(current => current === 'playing' ? 'paused' : current)}
        onError={event => {
          if (event.target !== event.currentTarget) return;
          if (streaming) fallBack();
          else setStatus('failed');
        }}
      >
        {!streaming && formats.map((format, index) => (
          <source
            key={format}
            src={heroAsset(ratio, '15s', format)}
            type={'video/' + format}
            onError={index === formats.length - 1 ? () => setStatus('failed') : undefined}
          />
        ))}
      </video>
      {status !== 'loading' && (
        <button type="button" className="hero__film-toggle" onClick={toggle}>
          {playing ? labels.pauseFilm : labels.playFilm}
        </button>
      )}
    </>
  );
}

export default function Hero({ t, dir }) {
  const ratio = useSyncExternalStore(watchFilmSettings, filmRatio, () => null);

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <picture>
          <source media={wideHero} srcSet={heroAsset('16x9', 'Poster', 'webp')} />
          <source type="image/avif" srcSet={heroAsset('9x16', 'Poster', 'avif')} />
          <img src={heroAsset('9x16', 'Poster', 'webp')} className="hero__image" alt={t.hero.posterAlt} fetchpriority="high" />
        </picture>
        {ratio && <HeroFilm key={ratio} ratio={ratio} labels={t.hero} />}
        <div className="hero__anchor" data-river="hero" aria-hidden="true" />
      </div>
      <div className="hero__copy" dir={dir}>
        <div className="hero__intro hero__portrait-copy">
          <h1 id="hero-title" className="display hero__title">
            <span>{t.hero.l1}</span>
            <span><span className="u-river">{t.hero.l2}</span></span>
          </h1>
          <p className="hero__lead">{t.hero.sub}</p>
          <div className="ctas hero__actions">
            <a className="btn btn--solid" href="#scents">{t.hero.discover}</a>
          </div>
        </div>
      </div>
      <p className="label hero__caption" dir={dir}>{t.hero.caption}</p>
    </section>
  );
}
