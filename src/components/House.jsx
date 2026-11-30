import { SCENTS, WA } from '../content.js';
import Picture from './Picture.jsx';

export default function House({ t, ar, dir, arrow }) {
  const sc = SCENTS[3], c = ar ? sc.arT : sc.en;
  const wa = WA + encodeURIComponent(t.order.msgOne(sc.num, sc.name));
  const label = t.order.label(sc.num, sc.name);

  return (
    <section id="house" aria-labelledby="house-title" style={{ position: 'relative', zIndex: 2, background: 'var(--ink)', color: 'var(--paper)' }}>
      <div className="house__panel">
        <div className="house__photo">
          <Picture defer name="feature-04" sizes="100vw" data-par="0.1" data-par-wide className="house__image" alt={t.house.alt} loading="lazy" />
        </div>
        <div className="house__copy" dir={dir}>
          <div data-reveal className="kicker"><span style={{ color: 'var(--sand)' }}>{t.house.kicker}</span></div>
          <h2 id="house-title" data-reveal className="house__title">
            <span className="house__number">04</span>
            <span className="house__name" lang="en">NAHRA</span>
            <span className="house__arabic" lang="ar">نهرة</span>
          </h2>
          <p data-reveal className="house__lead">{t.house.line}</p>
          <p data-reveal className="label" style={{ color: 'var(--line)', lineHeight: 1.6 }}>{c.notes} · {t.four.size}</p>
          <a data-reveal className="link-u link-u--light" href={wa} target="_blank" rel="noopener" aria-label={label}>{t.four.order} <span aria-hidden="true">{arrow}</span></a>
        </div>
      </div>
      <div style={{ padding: 'clamp(16px, 4vh, 40px) 6vw clamp(56px, 12vh, 120px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 520px), 1fr))', gap: 'clamp(16px, 2vw, 32px)' }}>
        <figure data-reveal style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ width: '100%', aspectRatio: '3 / 2', overflow: 'hidden', background: 'var(--photo-dark)' }}>
            <Picture defer name="gallery-04-macro" sizes="(max-width: 1200px) 88vw, 44vw" alt={t.house.macroAlt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <figcaption dir={dir} className="label" style={{ color: 'var(--line)' }}>{t.house.macro}</figcaption>
        </figure>
      </div>
    </section>
  );
}
