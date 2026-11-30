export default function Footer({ t, narrow, waMain }) {
  return (
    <>
      <footer data-river="footer" style={{ padding: '12vh 6vw 6vh', borderTop: '1px solid var(--line)', display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 40 }}>
        <img data-river="lockup" src="/assets/lockup-stacked-ink.svg" alt="NAHRA · نهرة" width="1063" height="874" loading="lazy" style={{ width: 'clamp(150px, 14vw, 200px)', height: 'auto' }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 40px', fontSize: 'calc(12px * var(--fs))', fontWeight: 600, letterSpacing: 'var(--ls)', textTransform: 'uppercase', color: 'var(--stone)' }}>
          <span>{t.foot.made}</span>
          <span>© 2026 NAHRA · نهرة</span>
        </div>
      </footer>
      {narrow && (
        <>
          <div style={{ height: 84 }} />
          <div style={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 30, padding: '12px 16px calc(12px + env(safe-area-inset-bottom))', background: 'var(--paper)', borderTop: '1px solid var(--line)' }}>
            <a className="btn btn--solid" href={waMain} target="_blank" rel="noopener" style={{ display: 'flex', justifyContent: 'center', fontSize: 'calc(15px * var(--fs))' }}>{t.order.wa}</a>
          </div>
        </>
      )}
    </>
  );
}
