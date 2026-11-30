import { SCENTS, WA } from '../content.js';
import Picture from './Picture.jsx';

export default function House({ t, ar, dir, arrow, narrow }) {
  const sc = SCENTS[3], c = ar ? sc.arT : sc.en;
  const wa = WA + encodeURIComponent(t.order.msgOne(sc.num, sc.name));
  const label = t.order.label(sc.num, sc.name);
  const kicker = <div data-reveal className="kicker"><span style={{ color: 'var(--sand)' }}>{t.house.kicker}</span></div>;
  const rest = (
    <>
      <p data-reveal style={{ margin: 0, maxWidth: '30ch', fontFamily: 'var(--fd)', fontStyle: 'italic', fontSize: `calc(${narrow ? '1.25rem' : 'clamp(1.25rem, 1.8vw, 1.6rem)'} * var(--fs))`, lineHeight: 1.4, color: 'var(--sand)', textWrap: 'pretty' }}>{t.house.line}</p>
      <p data-reveal className="label" style={{ color: 'var(--line)', lineHeight: 1.6 }}>{c.notes} · {t.four.size}</p>
      <a data-reveal className="link-u link-u--light" href={wa} target="_blank" rel="noopener" aria-label={label}>{t.four.order} <span aria-hidden="true">{arrow}</span></a>
    </>
  );

  return (
    <section id="house" aria-labelledby="house-title" style={{ position: 'relative', zIndex: 2, background: 'var(--ink)', color: 'var(--paper)' }}>
      {!narrow ? (
        <div style={{ position: 'relative', width: '100%', height: 'min(66.67vw, 92svh)', minHeight: 520, overflow: 'hidden' }}>
          <Picture name="feature-04" sizes="100vw" data-par="0.1" className="parallax" alt={t.house.alt} loading="lazy" style={{ objectPosition: '70% 50%' }} />
          <div dir={dir} style={{ position: 'absolute', left: '6vw', top: 0, bottom: 0, width: 'min(32vw, 520px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 'clamp(14px, 2.6vh, 24px)' }}>
            {kicker}
            <h2 id="house-title" data-reveal style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 400, fontSize: 'clamp(3rem, 4.6vw, 4.5rem)', lineHeight: 0.9, color: 'var(--terra-light)', fontVariationSettings: "'opsz' 144" }}>04</span>
              <span lang="en" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400, fontSize: 'clamp(2.6rem, 5vw, 5rem)', lineHeight: 1, letterSpacing: '0.06em' }}>NAHRA</span>
              <span lang="ar" style={{ fontFamily: "'Reem Kufi', sans-serif", fontWeight: 500, fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', lineHeight: 1.3 }}>نهرة</span>
            </h2>
            {rest}
          </div>
        </div>
      ) : (
        <>
          <div style={{ width: '100%', aspectRatio: '4 / 5', overflow: 'hidden' }}>
            <Picture name="feature-04" sizes="100vw" alt={t.house.alt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '55% 50%' }} />
          </div>
          <div dir={dir} style={{ padding: '40px 6vw 64px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {kicker}
            <h2 id="house-title" data-reveal style={{ margin: 0, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px 16px' }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 400, fontSize: '3rem', lineHeight: 0.9, color: 'var(--terra-light)' }}>04</span>
              <span lang="en" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400, fontSize: '2.4rem', letterSpacing: '0.06em' }}>NAHRA</span>
              <span lang="ar" style={{ fontFamily: "'Reem Kufi', sans-serif", fontWeight: 500, fontSize: '1.9rem' }}>نهرة</span>
            </h2>
            {rest}
          </div>
        </>
      )}
      <div style={{ padding: 'clamp(16px, 4vh, 40px) 6vw clamp(56px, 12vh, 120px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 520px), 1fr))', gap: 'clamp(16px, 2vw, 32px)' }}>
        <figure data-reveal style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ width: '100%', aspectRatio: '3 / 2', overflow: 'hidden', background: 'var(--photo-dark)' }}>
            <Picture name="gallery-04-macro" sizes="(max-width: 1200px) 88vw, 44vw" alt={t.house.macroAlt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <figcaption dir={dir} className="label" style={{ color: 'var(--line)' }}>{t.house.macro}</figcaption>
        </figure>
      </div>
    </section>
  );
}
