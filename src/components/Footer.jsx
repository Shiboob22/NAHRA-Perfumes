import { useEffect, useState } from 'react';

export default function Footer({ t, narrow, waMain, collectionHref = "#scents" }) {
  const [pastHero, setPastHero] = useState(false);
  const [orderVisible, setOrderVisible] = useState(false);
  useEffect(() => {
    if (!narrow || !waMain) return;
    const hero = document.getElementById('top');
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(entry.boundingClientRect.bottom <= 72);
    }, { rootMargin: '-72px 0px 0px 0px' });
    observer.observe(hero);
    const action = document.getElementById('order-action');
    const actionObserver = new IntersectionObserver(([entry]) => setOrderVisible(entry.isIntersecting), {
      rootMargin: '-72px 0px 0px 0px',
    });
    actionObserver.observe(action);
    return () => {
      observer.disconnect();
      actionObserver.disconnect();
    };
  }, [narrow, waMain]);

  return (
    <>
      <footer data-river="footer" className="site-footer">
        <img data-river="lockup" className="site-footer__mark" src="/assets/lockup-stacked-ink.svg" alt="NAHRA · نهرة" width="1063" height="874" loading="lazy" />
        <a href={collectionHref} className="site-footer__link">{t.hero.discover}</a>
        <div className="site-footer__meta">
          <span>{t.foot.made}</span>
          <span>© 2026 NAHRA · نهرة</span>
        </div>
      </footer>
      {narrow && waMain && pastHero && !orderVisible && (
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
