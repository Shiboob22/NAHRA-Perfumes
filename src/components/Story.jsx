import { ROMAN, OFFS } from '../content.js';
import Picture from './Picture.jsx';

export default function Story({ t, narrow }) {
  return (
    <section id="story" data-river="story" aria-labelledby="story-title" style={{ padding: '12vh 6vw 8vh', scrollMarginTop: 72 }}>
      <div data-reveal className="kicker"><h2 id="story-title" style={{ color: 'var(--stone)' }}>{t.story.kicker}</h2></div>
      <figure data-clip style={{ position: 'relative', zIndex: 2, margin: 'clamp(32px, 6vh, 64px) -6vw 0', width: 'calc(100% + 12vw)', height: 'min(66.67vw, 88svh)', overflow: 'hidden', background: 'var(--photo-light)' }}>
        <Picture name="story-nile" sizes="100vw" data-par="0.14" alt={t.story.alt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 60%', willChange: 'transform' }} />
        <figcaption className="label" style={{ position: 'absolute', insetInlineStart: '6vw', bottom: 'clamp(16px, 3vh, 32px)', color: 'var(--paper)' }}>{t.story.caption}</figcaption>
      </figure>
      {t.story.beats.map((b, i) => (
        <article key={i} data-river="beat" style={{ paddingBlock: '10vh' }}>
          <div data-river="block" style={{ maxWidth: '36rem', marginInlineStart: narrow ? '0%' : OFFS[i] }}>
            <div data-num aria-hidden="true" style={{ fontFamily: "'Fraunces', serif", fontWeight: 300, fontSize: 'clamp(5rem, 12vw, 11rem)', lineHeight: 0.85, color: 'var(--stone)', fontVariationSettings: "'opsz' 144", letterSpacing: '-0.02em' }}>
              <span data-reveal style={{ display: 'block' }}>{ROMAN[i]}</span>
            </div>
            <h3 key={b.title} data-river="title" data-split="lines" style={{ display: 'inline-block', margin: 'clamp(16px, 3vh, 32px) 0 0', paddingBottom: 18, fontFamily: 'var(--fd)', fontWeight: 400, fontSize: 'calc(clamp(2rem, 4.4vw, 3.75rem) * var(--fs))', lineHeight: 1.1, letterSpacing: 'var(--dt)', fontVariationSettings: "'opsz' 144" }}>{b.title}</h3>
            <p data-reveal style={{ margin: '24px 0 0', maxWidth: '34ch', fontSize: 'calc(18px * var(--fs))', lineHeight: 'var(--lh)', textWrap: 'pretty' }}>{b.body}</p>
          </div>
        </article>
      ))}
      <blockquote key={t.story.quote} data-river="quote" data-split="words" data-scrub className="display" style={{ margin: '6vh 0 8vh', paddingInlineStart: 'clamp(0px, 8vw, 160px)', maxWidth: '20ch', fontSize: 'calc(clamp(2.25rem, 5.6vw, 5.5rem) * var(--fs))', lineHeight: 1.08, textWrap: 'balance' }}>{t.story.quote}</blockquote>
    </section>
  );
}
