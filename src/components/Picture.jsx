import { useEffect, useRef, useState } from 'react';

// Widths produced by scripts/optimize-images.sh (largest = original width). Keep in sync.
const WIDTHS = {
  'hero-collection': [480, 768, 1024, 1280, 1672],
  'hero-collection-portrait': [480, 768, 941],
  'scent-01': [256, 320, 400, 480, 512, 640, 768, 1024, 1122],
  'scent-02': [256, 320, 400, 480, 512, 640, 768, 1024, 1122],
  'scent-03': [256, 320, 400, 480, 512, 640, 768, 1024, 1122],
  'scent-04': [256, 320, 400, 480, 512, 640, 768, 1024, 1122],
  'feature-04': [480, 768, 1024, 1280, 1536],
  'gallery-04-macro': [480, 768, 1024, 1280, 1536],
  'story-nile': [480, 768, 1024, 1280, 1536],
  'craft-batch-label': [480, 768, 1024, 1122],
};

export const srcSet = (name, ext) => WIDTHS[name].map(w => `/assets/${name}-${w}.${ext} ${w}w`).join(', ');

/**
 * AVIF → WebP → PNG. <picture> is display:contents (styles.css), so the <img> keeps
 * its layout, className, style (object-position crops) and data-* motion attributes.
 */
export default function Picture({ name, sizes, defer = false, ...img }) {
  const imageRef = useRef(null);
  const [nearby, setNearby] = useState(!defer);

  useEffect(() => {
    if (nearby) return;
    if (!('IntersectionObserver' in window)) {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: '400px 0px' });
    observer.observe(imageRef.current);
    return () => observer.disconnect();
  }, [nearby]);

  return (
    <picture>
      {nearby && (
        <>
          <source type="image/avif" srcSet={srcSet(name, 'avif')} sizes={sizes} />
          <source type="image/webp" srcSet={srcSet(name, 'webp')} sizes={sizes} />
        </>
      )}
      <img ref={imageRef} src={nearby ? `/assets/${name}.png` : undefined} {...img} />
    </picture>
  );
}
