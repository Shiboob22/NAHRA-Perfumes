import { useEffect, useState } from 'react';
import { prefersReduced } from './motion-preference.js';

const navigationEvents = ['pointerdown', 'keydown', 'scroll'];

export function useDeferredMotion() {
  const [Motion, setMotion] = useState(null);

  useEffect(() => {
    if (prefersReduced()) return;
    let disposed = false;

    function removeListeners() {
      for (const event of navigationEvents) window.removeEventListener(event, enhance);
    }

    async function enhance() {
      removeListeners();
      if (prefersReduced()) return;

      try {
        const { default: MotionEnhancement } = await import('./motion.js');
        if (!disposed && !prefersReduced()) setMotion(() => MotionEnhancement);
      } catch {
        // The page keeps native navigation if the optional enhancement cannot load.
      }
    }

    if (window.nahraInteracted || window.scrollY > 0) enhance();
    else for (const event of navigationEvents) window.addEventListener(event, enhance, { passive: true });

    return () => {
      disposed = true;
      removeListeners();
    };
  }, []);

  return Motion;
}
