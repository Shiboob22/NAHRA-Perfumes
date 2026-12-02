import { useEffect, useRef, useState } from 'react';
import { shouldPlayIntro } from '../lib/intro.js';
import { prefersReduced } from '../lib/motion-preference.js';

export default function Intro() {
  const [visible, setVisible] = useState(false);
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current || location.hash || window.scrollY) return;
    checked.current = true;
    try { setVisible(shouldPlayIntro({ reduced: prefersReduced(), storage: sessionStorage })); } catch {}
  }, []);
  useEffect(() => {
    if (!visible) return;
    const finish = () => setVisible(false);
    const timer = setTimeout(finish, 1600);
    const events = ['pointerdown', 'wheel', 'keydown'];
    document.documentElement.classList.add('intro-active');
    for (const event of events) window.addEventListener(event, finish, { passive: true });
    return () => {
      clearTimeout(timer);
      document.documentElement.classList.remove('intro-active');
      for (const event of events) window.removeEventListener(event, finish);
    };
  }, [visible]);
  if (!visible) return null;
  return (
    <div className="intro" data-intro-overlay aria-hidden="true">
      <div className="intro__half intro__half--l" data-intro-half="l" />
      <div className="intro__half intro__half--r" data-intro-half="r" />
      <div className="intro__content" data-intro-content>
        <svg className="intro__line" viewBox="0 0 2 100" preserveAspectRatio="none">
          <path data-intro-line d="M1 0V100" pathLength="1" stroke="#9A6B2F" strokeWidth="1.5" vectorEffect="non-scaling-stroke" fill="none" strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <div className="intro__lockup">
          <div className="intro__en" lang="en" data-intro-en>
            {'NAHRA'.split('').map((c, i) => <span key={i}>{c}</span>)}
          </div>
          <span className="intro__ar" lang="ar" data-intro-ar>نهرة</span>
        </div>
      </div>
    </div>
  );
}
