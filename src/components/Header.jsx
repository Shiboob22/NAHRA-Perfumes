import { useEffect, useRef, useState } from 'react';

export default function Header({ t, ar, narrow, setLang, orderTitle, deliveryHref }) {
  const link = path => path + '?lang=' + (ar ? 'ar' : 'en');
  const homeAnchor = id => !deliveryHref ? '#' + id : link('/') + '#' + id;
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  useEffect(() => {
    if (!narrow) setOpen(false);
    if (!open || !narrow) return;
    const dismissOutside = event => {
      if (!headerRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = event => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, narrow]);
  return (
    <header dir="ltr" ref={headerRef} className="header">
      <a onClick={() => setOpen(false)} href={homeAnchor("top")} aria-label="NAHRA · نهرة" style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
        <img src="/assets/lockup-h-ink.svg" alt="NAHRA · نهرة" width="83" height="30" style={{ height: 30, width: 'auto' }} />
      </a>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(12px, 2.6vw, 40px)' }}>
        <button dir={ar ? 'rtl' : 'ltr'} ref={toggleRef} type="button" className="nav-link menu-toggle"
          aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {ar ? 'القائمة' : 'Menu'} <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
        <nav id="site-nav" className="site-nav" data-open={open}
          aria-label={ar ? 'التنقل الرئيسي' : 'Primary'}
          onClick={() => setOpen(false)}>
          <a dir={ar ? 'rtl' : 'ltr'} className="nav-link" href={link("/scents")}>{t.nav.scents}</a>
          <a dir={ar ? 'rtl' : 'ltr'} className="nav-link" href={homeAnchor("story")}>{t.nav.story}</a>
          <a dir={ar ? 'rtl' : 'ltr'} className="nav-link" href={homeAnchor("craft")}>{t.nav.craft}</a>
          <a dir={ar ? 'rtl' : 'ltr'} className="nav-link" href={deliveryHref || link("/delivery")}>{orderTitle}</a>
        </nav>
        <div role="group" aria-label={ar ? 'اللغة' : 'Language'} dir="ltr" style={{ display: 'flex', alignItems: 'center' }}>
          <button type="button" lang="en" className="lang-btn" aria-pressed={!ar} onClick={() => setLang('en')} style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: '0.08em' }}>EN</button>
          <span aria-hidden="true" style={{ color: 'var(--line)', fontSize: 13 }}>|</span>
          <button type="button" lang="ar" className="lang-btn" aria-pressed={ar} onClick={() => setLang('ar')} style={{ fontFamily: "'Reem Kufi Arabic', sans-serif", fontSize: 15, fontWeight: 500 }}>عربي</button>
        </div>
      </div>
    </header>
  );
}
