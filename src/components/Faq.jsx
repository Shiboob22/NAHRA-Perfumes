const FATWA = 'https://www.dar-alifta.org/ar/fatwa/details/11368/';

export default function Faq({ t, arrow }) {
  return (
    <section id="faq" data-river="faq" aria-labelledby="faq-title" className="faq">
      <h2 key={t.faq.title} id="faq-title" data-split="lines" className="display">{t.faq.title}</h2>
      <div className="faq__items">
        {t.faq.items.map((f, i) => (
          <details key={i} suppressHydrationWarning style={{ borderTop: '1px solid var(--line)' }}>
            <summary style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, minHeight: 80, paddingBlock: 18, cursor: 'pointer', fontFamily: 'var(--fd)', fontWeight: 400, fontSize: 'calc(clamp(1.25rem, 2vw, 1.6rem) * var(--fs))', lineHeight: 1.3 }}>
              <span>{f.q}</span>
              <span aria-hidden="true" style={{ position: 'relative', flex: '0 0 16px', width: 16, height: 16 }}>
                <span style={{ position: 'absolute', left: 0, top: 7.5, width: 16, height: 1, background: 'var(--ink)' }} />
                <span className="faq__bar" style={{ position: 'absolute', left: 7.5, top: 0, width: 1, height: 16, background: 'var(--ink)' }} />
              </span>
            </summary>
            <div style={{ padding: '0 0 32px', maxWidth: '60ch', fontSize: 'calc(17px * var(--fs))', lineHeight: 'var(--lh)', color: 'var(--stone)' }}>
              <p style={{ margin: 0, textWrap: 'pretty' }}>{f.a}</p>
              {f.link && <a className="link-u" style={{ marginTop: 8, color: 'var(--ink)' }} href={FATWA} target="_blank" rel="noopener">{f.link} <span aria-hidden="true">{arrow}</span></a>}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
