import { useEffect, useState } from 'react';

export default function Header({ t, ar, narrow, setLang }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={'header' + (scrolled ? ' is-scrolled' : '')}>
      <a href="#top" aria-label="NAHRA · نهرة" style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
        <img src="/assets/lockup-h-ink.svg" alt="NAHRA · نهرة" width="83" height="30" style={{ height: 30, width: 'auto' }} />
      </a>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(12px, 2.6vw, 40px)' }}>
        {!narrow && (
          <nav aria-label="Primary" style={{ display: 'flex', gap: 'clamp(16px, 2.4vw, 36px)' }}>
            <a className="nav-link" href="#scents">{t.nav.scents}</a>
            <a className="nav-link" href="#story">{t.nav.story}</a>
            <a className="nav-link" href="#craft">{t.nav.craft}</a>
            <a className="nav-link" href="#order">{t.nav.order}</a>
          </nav>
        )}
        <div role="group" aria-label="Language" dir="ltr" style={{ display: 'flex', alignItems: 'center' }}>
          <button type="button" lang="en" className="lang-btn" aria-pressed={!ar} onClick={() => setLang('en')} style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: '0.08em' }}>EN</button>
          <span aria-hidden="true" style={{ color: 'var(--line)', fontSize: 13 }}>|</span>
          <button type="button" lang="ar" className="lang-btn" aria-pressed={ar} onClick={() => setLang('ar')} style={{ fontFamily: "'Reem Kufi', sans-serif", fontSize: 15, fontWeight: 500 }}>عربي</button>
        </div>
      </div>
    </header>
  );
}
