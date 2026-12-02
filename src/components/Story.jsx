import { ROMAN, OFFS } from '../content.js';
import Picture from './Picture.jsx';

export default function Story({ t, narrow }) {
  return (
    <section id="story" data-river="story" aria-labelledby="story-title" className="story">
      <div className="story__opening">
        <header>
          <div className="kicker"><span>{t.story.kicker}</span></div>
          <h2 className="display" id="story-title">{t.story.opening}</h2>
        </header>
        <figure>
          <Picture name="story-nile" sizes="(min-width: 820px) 54vw, 88vw" alt={t.story.alt} loading="lazy" />
          <figcaption className="label">{t.story.caption}</figcaption>
        </figure>
      </div>
      {t.story.beats.map((b, i) => (
        <article key={i} className="story__passage" style={{ marginInlineStart: narrow ? 0 : OFFS[i] }}>
          <span className="label" aria-hidden="true">{ROMAN[i]}</span>
          <h3 key={b.title} data-split="lines" className="display">{b.title}</h3>
          <p>{b.body}</p>
        </article>
      ))}
      <blockquote key={t.story.quote} data-river="quote" data-split="words" data-scrub className="display" style={{ margin: '6vh 0 8vh', paddingInlineStart: 'clamp(0px, 8vw, 160px)', maxWidth: '20ch', fontSize: 'calc(clamp(2.25rem, 5.6vw, 5.5rem) * var(--fs))', lineHeight: 1.08, textWrap: 'balance' }}>{t.story.quote}</blockquote>
    </section>
  );
}
