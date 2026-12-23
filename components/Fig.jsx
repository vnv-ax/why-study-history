import Reveal from './Reveal';

const BASE = '/why-study-history/photos/';

/* Фотография: шторка открывается, снимок «дышит» и чуть отстаёт при прокрутке */
export default function Fig({ name, w, h, alt, tag, cap, delay = 0 }) {
  const small = Math.min(640, w);
  const big = Math.min(1200, w);
  return (
    <Reveal as="figure" className="fig" delay={delay}>
      <div className="ph" style={{ aspectRatio: `${w} / ${h}` }}>
        <div className="ph-move" data-parallax="">
          <img
            src={`${BASE}${name}-1200.webp`}
            srcSet={`${BASE}${name}-640.webp ${small}w, ${BASE}${name}-1200.webp ${big}w`}
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 50vw"
            width={w} height={h} alt={alt || ''} loading="lazy" decoding="async"
          />
        </div>
        <span className="ph-shutter" aria-hidden="true" />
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
