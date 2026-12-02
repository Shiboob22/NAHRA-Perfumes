import { useEffect, useState } from 'react';

const read = () => {
  const w = window.innerWidth, h = window.innerHeight;
  return { narrow: w < 820, stack: w < 1000, portrait: w < 640 || h > w * 1.15 };
};

export function useBreakpoints() {
  const [bp, setBp] = useState({ narrow: false, stack: false, portrait: false });
  useEffect(() => {
    const on = () => setBp(prev => {
      const n = read();
      return n.narrow === prev.narrow && n.stack === prev.stack && n.portrait === prev.portrait ? prev : n;
    });
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return bp;
}
