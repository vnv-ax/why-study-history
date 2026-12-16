'use client';

import { useEffect, useRef } from 'react';

/* Схема «история — спираль»: витки циклов, отметки эпох, движение вперёд */
const CX = 320, CY = 318;
const T0 = 0.6;          // стартовый угол
const STEPS = 2.42;      // число витков
const R0 = 30, KB = 15.2; // внутренний радиус и шаг спирали

function spiralPoint(th) {
  const r = R0 + KB * th;
  return { x: CX + r * Math.cos(th), y: CY + r * Math.sin(th), r };
}

function buildPath() {
  const pts = [];
  const thMax = T0 + STEPS * Math.PI * 2;
  const step = 0.03;
  for (let th = T0; th <= thMax + 1e-9; th += step) pts.push(spiralPoint(th));
  pts.push(spiralPoint(thMax));
  return { pts, thMax };
}

const EVENTS = [
  { th: 2.15, year: '1917', sub: 'революция', red: false },
  { th: 5.2,  year: '1920–30-е', sub: 'индустриализация', red: false },
  { th: 8.25, year: '1991', sub: 'развал Союза', red: false },
  { th: 11.3, year: '1990-е', sub: 'реформы', red: false },
  { th: 14.35, year: 'сегодня', sub: 'продолжение', red: true },
];

export default function Spiral() {
  const rootRef = useRef(null);
  const runRef = useRef(null);

  useEffect(() => {
    // точная длина траектории для анимации прорисовки
    const el = runRef.current;
    if (el) {
      const len = el.getTotalLength();
      el.style.setProperty('--len', len.toFixed(0));
    }
    const root = rootRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            root.classList.add('in');
            io.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const { pts, thMax } = buildPath();
  const d = 'M' + pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L');
  const end = pts[pts.length - 1];
  const before = pts[pts.length - 6];
  // касательная в конце — направление стрелки
  const tx = end.x - before.x, ty = end.y - before.y;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl, uy = ty / tl;
  const px = -uy, py = ux; // перпендикуляр
  const A = 13, B = 8;
  const arrow = [
    `${end.x + ux * A},${end.y + uy * A}`,
    `${end.x - ux * B + px * B},${end.y - uy * B + py * B}`,
    `${end.x - ux * B - px * B},${end.y - uy * B - py * B}`,
  ].join(' ');

  return (
    <div className="chart reveal" ref={rootRef}>
      <div className="chart-title">Спираль, а не прямая линия</div>
      <div className="chart-note">
        История движется повторяющимися циклами — зигзагами, но каждый раз на новом уровне.
        Виток нельзя прервать идеологическими манипуляциями: циклы объективны.
      </div>
      <div className="spiral-box">
        <svg viewBox="0 0 640 640" role="img" aria-label="Схема: история как спираль — 1917, 1920–30-е, 1991, 1990-е, сегодня">
          <path className="spiral-path" d={d} />
          <path className="spiral-run" ref={runRef} d={d} />
          <text x={CX} y={CY - 6} textAnchor="middle" className="spiral-sub" style={{ '--dd': '0.15s' }}>
            каждый виток —
          </text>
          <text x={CX} y={CY + 12} textAnchor="middle" className="spiral-sub" style={{ '--dd': '0.25s' }}>
            новый уровень
          </text>
          {EVENTS.map((ev, i) => {
            const p = spiralPoint(ev.th);
            const cos = Math.cos(ev.th), sin = Math.sin(ev.th);
            const lx = p.x + cos * 16, ly = p.y + sin * 16;
            const anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle';
            const dy = sin > 0.35 ? 18 : sin < -0.35 ? -6 : 5;
            return (
              <g key={ev.year}>
                <circle
                  cx={p.x} cy={p.y} r={ev.red ? 7 : 5.5}
                  className={`spiral-dot ${ev.red ? 'r' : ''}`}
                  style={{ '--dd': `${0.5 + i * 0.55}s` }}
                />
                <text
                  x={lx} y={ly + dy} textAnchor={anchor}
                  className="spiral-lb"
                  style={{ '--dd': `${0.6 + i * 0.55}s` }}
                >
                  {ev.year}
                </text>
                <text
                  x={lx} y={ly + dy + 16} textAnchor={anchor}
                  className="spiral-sub"
                  style={{ '--dd': `${0.75 + i * 0.55}s` }}
                >
                  {ev.sub}
                </text>
              </g>
            );
          })}
          <polygon className="spiral-arr" points={arrow} />
          <text
            x={end.x + ux * 24} y={end.y + uy * 24 + 5}
            textAnchor={ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle'}
            className="spiral-arr-lb"
          >
            вперёд
          </text>
        </svg>
      </div>
      <div className="chart-src">
        Схема условна — иллюстрация к тезису эссе: циклы повторяются, но каждый раз на новом уровне.
      </div>
    </div>
  );
}
