import Reveal from './Reveal';

/* Рисованные заставки глав. Движутся только transform / opacity / обводка,
   циклы идут лишь пока рисунок в кадре (класс .live ставит Motion). */

const f = (n) => +n.toFixed(1);
const polar = (cx, cy, r, a) => [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))];
const v = (o) => o; // css-переменные

function rays(cx, cy, n, r) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = a + Math.PI / n;
    d += `M${cx},${cy}L${polar(cx, cy, r, a)}L${polar(cx, cy, r, b)}Z`;
  }
  return d;
}

function gear(cx, cy, r, teeth) {
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const s = (Math.PI * 2) / teeth, a = i * s;
    pts.push(polar(cx, cy, r, a), polar(cx, cy, r * 1.18, a + s * 0.18),
      polar(cx, cy, r * 1.18, a + s * 0.45), polar(cx, cy, r, a + s * 0.63));
  }
  return `M${pts.join('L')}Z`;
}

/* 1. Песочные часы: прошлое перетекает в настоящее */
const Hourglass = () => (
  <>
    <path className="rays spin" d={rays(400, 220, 28, 520)} style={v({ transformOrigin: '400px 220px' })} />
    <path className="ink-fill" d="M300 60H500C500 150 420 190 415 220C420 250 500 290 500 380H300C300 290 380 250 385 220C380 190 300 150 300 60Z" />
    <path className="sand-top" d="M322 110H478C462 160 420 185 400 215C380 185 338 160 322 110Z" />
    <path className="sand-bot" d="M312 372C330 320 370 300 400 290C430 300 470 320 488 372Z" />
    <path className="stream" d="M400 215V300" />
    <path className="draw line" pathLength="1" d="M300 60H500C500 150 420 190 415 220C420 250 500 290 500 380H300C300 290 380 250 385 220C380 190 300 150 300 60" />
    <path className="caps" d="M278 46H522V62H278ZM278 378H522V394H278Z" />
  </>
);

/* 2. Дерево: корни глубже и шире кроны */
const Tree = () => (
  <>
    <circle className="sun pop" cx="400" cy="150" r="118" />
    <path className="draw line thick" pathLength="1" d="M400 250V150M400 200L340 140L330 90M340 140L290 120M400 175L465 125L470 75M465 125L520 105M400 150L380 90L395 55M400 150L430 85" />
    <path className="draw gold late" pathLength="1" d="M400 250V300L330 340L250 355L180 405M330 340L310 400L270 430M400 300L470 335L560 350L630 405M470 335L495 400L545 430M400 300L395 370L360 430M395 370L435 430M250 355L190 350L120 370M560 350L625 345L690 372" />
    <path className="ground" d="M60 250H740" />
    <path className="cut" d="M60 268H740" />
  </>
);

/* 3. Шестерни и трубы: экономика как предпосылка */
const Works = () => (
  <>
    <path className="rays spin" d={rays(250, 300, 24, 700)} style={v({ transformOrigin: '250px 300px' })} />
    <path className="wedge slide" d="M0 440L800 130V245L190 440Z" />
    <path className="ink-fill rise" d="M430 440V250H470V140H505V250H540V190H575V250H600V110H640V250H680V300L720 270V300L760 270V300L800 270V440Z" />
    <path className="gear spin" d={gear(230, 290, 92, 14)} style={v({ transformOrigin: '230px 290px' })} />
    <path className="gear g2 spin rev" d={gear(358, 205, 52, 9)} style={v({ transformOrigin: '358px 205px' })} />
    <circle className="hole" cx="230" cy="290" r="34" />
    <circle className="hole" cx="358" cy="205" r="18" />
    {[0, 1, 2].map((i) => <circle key={i} className="smoke" cx="620" cy="92" r="20" style={v({ '--i': i })} />)}
  </>
);

/* 4. Круг из 15 долей расходится */
const Shards = () => (
  <>
    {Array.from({ length: 15 }, (_, i) => {
      const s = (Math.PI * 2) / 15, a = i * s - Math.PI / 2, m = a + s / 2;
      const far = 34 + (i % 4) * 17;
      return (
        <path
          key={i}
          className={`shard${i % 5 === 0 ? ' alt' : ''}`}
          d={`M400 220L${polar(400, 220, 150, a)}A150 150 0 0 1 ${polar(400, 220, 150, a + s)}Z`}
          style={v({ '--x': `${f(Math.cos(m) * far)}px`, '--y': `${f(Math.sin(m) * far)}px`, '--r': `${(i % 2 ? 1 : -1) * (3 + (i % 3) * 3)}deg`, '--i': i })}
        />
      );
    })}
  </>
);

/* 6. От одиночек к связям */
const NODES = [[400, 220], [290, 140], [515, 135], [270, 300], [525, 305], [400, 75], [400, 370], [150, 205], [655, 215], [170, 85], [640, 75], [150, 370], [655, 370]];
const LINKS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 6], [1, 7], [3, 7], [2, 8], [4, 8], [1, 9], [5, 9], [2, 10], [5, 10], [3, 11], [6, 11], [4, 12], [6, 12], [7, 9], [8, 10], [7, 11], [8, 12]];
const Web = () => (
  <>
    {LINKS.map(([a, b], i) => (
      <path key={i} className="draw link" pathLength="1" d={`M${NODES[a]}L${NODES[b]}`} style={v({ '--i': i })} />
    ))}
    {NODES.map(([x, y], i) => (
      <circle key={i} className={`node pop${i === 0 ? ' core' : ''}`} cx={x} cy={y} r={i === 0 ? 24 : i < 7 ? 15 : 10} style={v({ '--i': i, transformOrigin: `${x}px ${y}px` })} />
    ))}
    {LINKS.slice(0, 8).map(([a, b], i) => (
      <circle key={i} className="pulse" r="4" style={v({ '--x1': `${NODES[a][0]}px`, '--y1': `${NODES[a][1]}px`, '--x2': `${NODES[b][0]}px`, '--y2': `${NODES[b][1]}px`, '--i': i })} />
    ))}
  </>
);

/* 7. Матрёшки: новое вырастает из старого */
const Dolls = () => (
  <>
    <circle className="sun pop" cx="190" cy="200" r="150" />
    {[[175, 1], [345, 0.82], [485, 0.66], [595, 0.52], [682, 0.4]].map(([x, s], i) => (
      <g key={x} transform={`translate(${x} 390) scale(${s})`}>
        <g className="doll" style={v({ '--i': i, '--from': `${i ? -90 : 0}px` })}>
          <path className="doll-body" d="M0 -330C58 -330 72 -275 62 -232C55 -205 100 -170 100 -95C100 -30 72 0 45 0H-45C-72 0 -100 -30 -100 -95C-100 -170 -55 -205 -62 -232C-72 -275 -58 -330 0 -330Z" />
          <circle className="doll-face" cx="0" cy="-260" r="40" />
          <path className="doll-hair" d="M-36 -270Q-12 -312 0 -292Q12 -312 36 -270Q10 -288 0 -282Q-10 -288 -36 -270Z" />
          <path className="doll-eyes" d="M-19 -258h9M10 -258h9M-8 -240q8 6 16 0" />
          <ellipse className="doll-apron" cx="0" cy="-105" rx="62" ry="80" />
          <path className="doll-flower" d="M0 -130c18-30 42 4 12 18c32 10 8 44-12 16c-20 28-44-6-12-16c-30-14-6-48 12-18Z" />
        </g>
      </g>
    ))}
    <path className="ground" d="M40 392H760" />
  </>
);

/* 8. Домино: следствие тянется за причиной */
const Domino = () => (
  <>
    <path className="rays spin" d={rays(690, 370, 24, 760)} style={v({ transformOrigin: '690px 370px' })} />
    {Array.from({ length: 7 }, (_, i) => {
      const x = 90 + i * 92, h = 110 + i * 34;
      return (
        <rect key={i} className={`tile${i === 0 ? ' first' : ''}`} x={x} y={370 - h} width="34" height={h} rx="3"
          style={v({ '--i': i, '--a': `${[48, 41, 34, 27, 20, 12, 0][i]}deg`, transformOrigin: `${x + 34}px 370px` })} />
      );
    })}
    <path className="ground" d="M40 372H760" />
    <text className="domino-year" x="107" y="412" textAnchor="middle">1991</text>
  </>
);

const PLATES = {
  time: [Hourglass, 'Песочные часы: прошлое перетекает в настоящее'],
  roots: [Tree, 'Дерево, корни которого шире кроны'],
  works: [Works, 'Шестерни и заводские трубы'],
  shards: [Shards, 'Круг из пятнадцати долей расходится на части'],
  web: [Web, 'Точки соединяются в сеть связей'],
  dolls: [Dolls, 'Матрёшки одна из другой'],
  domino: [Domino, 'Цепочка падающего домино, начинающаяся с 1991 года'],
};

export default function Plate({ kind }) {
  const [Art, label] = PLATES[kind];
  return (
    <Reveal as="div" className={`plate plate-${kind}`}>
      <svg viewBox="0 0 800 440" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
        <Art />
      </svg>
    </Reveal>
  );
}
