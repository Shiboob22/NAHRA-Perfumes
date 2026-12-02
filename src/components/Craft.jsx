import Picture from './Picture.jsx';

export default function Craft({ t }) {
  return (
    <section id="craft" className="craft" data-river="craft" aria-labelledby="craft-title">
      <div className="craft__layout">
        <div className="craft__copy">
          <div data-reveal className="kicker"><span>{t.craft.kicker}</span></div>
          <h2 key={t.craft.title} id="craft-title" data-split="lines" className="display">{t.craft.title}</h2>
          <p data-reveal className="craft__description">{t.craft.sub}</p>
          <p data-reveal className="label">{t.craft.detail}</p>
        </div>
        <figure data-reveal className="craft__photo">
          <Picture defer name="craft-batch-label" sizes="(min-width: 820px) 45vw, 88vw" alt={t.craft.photo} loading="lazy" />
        </figure>
      </div>
    </section>
  );
}
