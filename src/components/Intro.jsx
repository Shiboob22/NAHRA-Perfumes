import { useRef } from 'react';
import { useIntro } from '../lib/motion.js';

export default function Intro({ onEnd }) {
  const ref = useRef(null);
  useIntro(ref, onEnd);
  return (
    <div ref={ref} className="intro" data-intro-overlay aria-hidden="true">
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
