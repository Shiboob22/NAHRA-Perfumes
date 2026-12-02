import Picture from './Picture.jsx';
const Title = ({ t, size }) => (
  <h1 id="hero-title" className="display" style={{ fontSize: `calc(${size} * var(--fs))` }}>
    <span key={t.hero.l1} data-split="chars" style={{ display: 'block' }}>{t.hero.l1}</span>
    <span key={t.hero.l2} data-split="chars" style={{ display: 'block', paddingInlineStart: 'var(--hero-indent, 0.9em)' }}>{t.hero.l2}</span>
  </h1>
);

const Ctas = ({ t, style }) => (
  <div data-reveal className="ctas" style={style}>
    <a className="btn btn--solid" href="#scents">{t.hero.discover}</a>
  </div>
);

/** mode: 'wide' (≥1000px) | 'mid' (640–999 landscape) | 'stack' (phone / portrait) */
export default function Hero({ t, dir, mode }) {
  return (
    <section id="top" aria-labelledby="hero-title" style={{ position: 'relative' }}>
      {mode === 'wide' && (
        <div style={{ position: 'relative', zIndex: 2, width: '100%', aspectRatio: '1672 / 941', maxHeight: 'calc(100svh - 72px)', minHeight: 520, overflow: 'hidden', background: 'var(--photo-light)' }}>
          <Picture name="hero-collection" sizes="100vw" data-par="0.08" data-intro className="parallax" alt={t.hero.alt} fetchpriority="high" style={{ objectPosition: '100% 60%' }} />
          <div data-river="hero" aria-hidden="true" style={{ position: 'absolute', left: '46%', width: '49%', top: '36%', height: '46%' }} />
          {/* stays physically left in RTL so it never covers the bottles */}
          <div dir={dir} style={{ position: 'absolute', left: '6vw', top: 0, bottom: 0, width: 'min(28vw, 520px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBlock: 'clamp(24px, 6vh, 64px)' }}>
            <Title t={t} size="clamp(2.5rem, 4.2vw, 6rem)" />
            <p data-reveal style={{ margin: 'clamp(16px, 3.5vh, 36px) 0 0', maxWidth: '34ch', fontSize: 'calc(18px * var(--fs))', lineHeight: 'var(--lh)', textWrap: 'pretty' }}>{t.hero.sub}</p>
            <Ctas t={t} style={{ marginTop: 'clamp(16px, 3.5vh, 36px)' }} />
          </div>
          <p data-reveal dir={dir} className="label" style={{ position: 'absolute', left: '6vw', bottom: 'clamp(16px, 4vh, 36px)' }}>{t.hero.caption}</p>
        </div>
      )}

      {mode === 'mid' && (
        <>
          <div dir={dir} style={{ padding: 'clamp(24px, 6vh, 56px) 6vw clamp(24px, 4vh, 40px)' }}>
            <Title t={t} size="clamp(3rem, 9vw, 6rem)" />
            <p data-reveal style={{ margin: '20px 0 0', maxWidth: '34ch', fontSize: 'calc(17px * var(--fs))', lineHeight: 'var(--lh)', color: 'var(--stone)', textWrap: 'pretty' }}>{t.hero.sub}</p>
            <Ctas t={t} style={{ marginTop: 24 }} />
          </div>
          <div style={{ position: 'relative', zIndex: 2, width: '100%', aspectRatio: '4 / 3', overflow: 'hidden', background: 'var(--photo-light)' }}>
            <Picture name="hero-collection" sizes="100vw" alt={t.hero.alt} fetchpriority="high" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '100% 60%' }} />
            <div data-river="hero" aria-hidden="true" style={{ position: 'absolute', left: '4%', width: '92%', top: '36%', height: '46%' }} />
          </div>
          <p data-reveal dir={dir} className="label" style={{ padding: '16px 6vw 0', color: 'var(--stone)' }}>{t.hero.caption}</p>
        </>
      )}

      {mode === 'stack' && (
        <>
          <div style={{ position: 'relative', zIndex: 2, width: '100%', aspectRatio: '941 / 1672', maxHeight: 'calc(100svh - 72px)', minHeight: 'min(560px, 150vw)', overflow: 'hidden', background: 'var(--photo-light)' }}>
            <Picture name="hero-collection-portrait" sizes="100vw" data-par="0.08" data-intro className="parallax" alt={t.hero.alt} fetchpriority="high" style={{ objectPosition: '50% 72%' }} />
            <div data-river="hero" aria-hidden="true" style={{ position: 'absolute', left: '8%', width: '84%', bottom: '22%', height: '24%' }} />
            <div className="hero__portrait-copy" dir={dir} style={{ position: 'absolute', insetInline: '6vw', top: 'var(--hero-copy-top, clamp(20px, 4vh, 40px))' }}>
              <Title t={t} size="var(--hero-phone-size, clamp(2.75rem, 12vw, 5.5rem))" />
              <p data-reveal style={{ margin: 'var(--hero-copy-gap, clamp(14px, 2.5vh, 24px)) 0 0', maxWidth: '30ch', fontSize: 'calc(16px * var(--fs))', lineHeight: 'var(--lh)', textWrap: 'pretty' }}>{t.hero.sub}</p>
              <Ctas t={t} style={{ marginTop: 'var(--hero-copy-gap, 16px)' }} />
            </div>
          </div>
          <div dir={dir} style={{ padding: '24px 6vw 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p data-reveal className="label" style={{ color: 'var(--stone)' }}>{t.hero.caption}</p>
          </div>
        </>
      )}
    </section>
  );
}
