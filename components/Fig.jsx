import Reveal from './Reveal';

/* Фотография-вставка: отпечаток на фотобумаге с подписью и анимацией */
export default function Fig({ img, alt, tag, cap, delay = 0 }) {
  return (
    <Reveal as="figure" className="fig" delay={delay}>
      <div className="ph">
        <img src={img} alt={alt || ''} loading="lazy" />
      </div>
      {(tag || cap) && (
        <figcaption>
          {tag && <b>{tag}. </b>}
          {cap && <span>{cap}</span>}
        </figcaption>
      )}
    </Reveal>
  );
}