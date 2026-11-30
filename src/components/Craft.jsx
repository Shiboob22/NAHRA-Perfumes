import Picture from './Picture.jsx';
export default function Craft({ t }) {
  return (
    <section id="craft" data-river="craft" aria-labelledby="craft-title" style={{ background: 'var(--ink)', color: 'var(--paper)', padding: '18vh 6vw 16vh', scrollMarginTop: 72 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8vh 6vw' }}>
        <div style={{ flex: '1 1 480px', minWidth: 0 }}>
          <div data-reveal className="kicker" style={{ marginBottom: 28 }}><span style={{ color: 'var(--line)' }}>{t.craft.kicker}</span></div>
          <h2 key={t.craft.title} id="craft-title" data-split="lines" className="display" style={{ maxWidth: '12ch', fontSize: 'calc(clamp(2.75rem, 6.4vw, 6rem) * var(--fs))' }}>{t.craft.title}</h2>
          <p data-reveal style={{ margin: '32px 0 0', fontFamily: 'var(--fd)', fontStyle: 'italic', fontSize: 'calc(clamp(1.25rem, 2vw, 1.6rem) * var(--fs))', lineHeight: 1.4, color: 'var(--sand)' }}>{t.craft.sub}</p>
        </div>
        <figure data-river="craftimg" data-reveal style={{ position: 'relative', zIndex: 2, flex: '0 1 clamp(220px, 28vw, 420px)', margin: 0, aspectRatio: '4 / 5', borderRadius: '999px 999px 0 0', overflow: 'hidden', background: 'var(--photo-dark)' }}>
          <Picture name="craft-batch-label" sizes="clamp(220px, 28vw, 420px)" data-par="0.08" className="parallax" alt={t.craft.photo} loading="lazy" style={{ objectPosition: '42% 50%' }} />
        </figure>
      </div>
      <div data-river="cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '40px 4vw', marginTop: '14vh' }}>
        {t.craft.cols.map((c, i) => (
          <div key={i} data-reveal style={{ borderTop: '1px solid var(--brass)', paddingTop: 24 }}>
            <h3 style={{ margin: 0, fontFamily: 'var(--fd)', fontWeight: 400, fontSize: 'calc(1.5rem * var(--fs))', lineHeight: 1.2 }}>{c.h}</h3>
            <p style={{ margin: '12px 0 0', maxWidth: '30ch', fontSize: 'calc(16px * var(--fs))', lineHeight: 'var(--lh)', color: 'var(--line)' }}>{c.p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
