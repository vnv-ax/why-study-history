'use client';

import { useEffect, useRef, useState } from 'react';

/* Листы стопки: мини-первополосы разделов эссе */
const SHEETS = [
  {
    id: 'proshloe',
    rub: 'Постановка вопроса',
    title: 'Историю пишут победители?',
    line: '«История — своего рода политика, обращённая в прошлое».',
    sk: [92, 78, 85, 60],
  },
  {
    id: 'korni',
    rub: 'Проверка реальностью',
    title: 'Иллюзия отрыва от корней',
    line: 'Сколько нам втемяшивали либерализм и антисоветизм. Сработало?',
    sk: [88, 70, 90, 48],
  },
  {
    id: 'vazhno',
    rub: 'Разбор на примере',
    title: 'К важному: 1917',
    line: 'Большевистская программа встала на предпосылки, зревшие задолго до революции.',
    sk: [90, 74, 82, 55],
  },
  {
    id: 'razval',
    rub: 'Урок 1990-х',
    title: 'Развал, а не «распад»',
    line: 'Объективных условий для западного капитализма в России никогда не существовало.',
    sk: [86, 78, 64, 72],
  },
  {
    id: 'spiral',
    rub: 'Закон движения',
    title: 'Спираль, а не линия',
    line: 'История идёт зигзагами, но каждый раз — на новом уровне.',
    sk: [92, 66, 84, 52],
  },
  {
    id: 'svo',
    rub: 'Сегодняшний день',
    title: 'Что такое СВО',
    line: 'Прямая линия от развала СССР к сегодняшней трагедии.',
    sk: [88, 76, 70, 58],
  },
];

const N = SHEETS.length;

export default function PaperStack() {
  const [order, setOrder] = useState([0, 1, 2, 3, 4, 5]);
  const [fly, setFly] = useState(null);      // лист, улетающий в конец стопки
  const [noTr, setNoTr] = useState(null);    // лист, который переставили без анимации
  const [pop, setPop] = useState(null);      // лист, вставший наверх
  const busy = useRef(false);
  const drag = useRef(null);
  const cardRefs = useRef({});
  const [cnt, setCnt] = useState(1);

  useEffect(() => setCnt(order[0] + 1), [order]);

  /* лист i улетает в конец стопки; dir: 'R' | 'L' */
  const sendBack = (dir = 'R') => {
    if (busy.current) return;
    busy.current = true;
    const top = order[0];
    setFly({ idx: top, dir });
    setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
      setFly(null);
      setNoTr(top);
      setTimeout(() => setNoTr(null), 80);
      busy.current = false;
    }, 430);
  };

  /* лист с конца встаёт наверх */
  const bringTop = () => {
    if (busy.current) return;
    busy.current = true;
    const last = order[N - 1];
    setPop({ idx: last, phase: 'up' });
    setTimeout(() => {
      setOrder((o) => [o[N - 1], ...o.slice(0, N - 1)]);
      setPop(null);
      setNoTr(last);
      setPop({ idx: last, phase: 'settle' });
      setTimeout(() => { setNoTr(null); setPop(null); }, 400);
      busy.current = false;
    }, 430);
  };

  const next = () => sendBack('R');
  const prev = () => bringTop();

  /* клавиатура */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* перетаскивание верхнего листа */
  const onPointerDown = (e) => {
    if (busy.current) return;
    drag.current = { x0: e.clientX, dx: 0, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || busy.current) return;
    d.dx = e.clientX - d.x0;
    if (Math.abs(d.dx) > 6) d.moved = true;
    const el = cardRefs.current[order[0]];
    if (el && d.dx < 0) {
      el.style.transform = `translateX(${d.dx}px) rotate(${d.dx * 0.03}deg)`;
    }
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || busy.current) return;
    const el = cardRefs.current[order[0]];
    if (el) el.style.transform = '';
    if (d.dx < -70) sendBack('L');
    else if (d.dx > 70) next();
    else if (!d.moved) next();
  };

  const posStyle = (k) => {
    const rot = k % 2 ? 0.7 : -0.45;
    return {
      transform: `translateY(${-k * 10}px) scale(${1 - k * 0.014}) rotate(${rot}deg)`,
      zIndex: 20 - k,
    };
  };

  return (
    <div className="stackwrap">
      <div
        className="stack"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {order.map((idx, k) => {
          const s = SHEETS[idx];
          const cls = [
            'pcard',
            k === 0 ? 'top' : '',
            fly && fly.idx === idx ? (fly.dir === 'L' ? 'fly flyL' : 'fly') : '',
            noTr === idx ? 'no-tr' : '',
            pop && pop.idx === idx && pop.phase === 'settle' ? 'pop' : '',
            pop && pop.idx === idx && pop.phase === 'up' ? 'back' : '',
          ].join(' ');
          return (
            <div
              key={idx}
              ref={(el) => { cardRefs.current[idx] = el; }}
              className={cls}
              style={posStyle(k)}
            >
              <div className="pcard-head">
                <span className="pcard-brand">Зачем учить историю?</span>
                <span className="pcard-no">лист {idx + 1} из {N}</span>
              </div>
              <div className="pcard-rub">{s.rub}</div>
              <h3 className="pcard-title">{s.title}</h3>
              <p className="pcard-line">{s.line}</p>
              <div className="skl" style={{ width: s.sk[0] + '%' }} />
              <div className="skl" style={{ width: s.sk[1] + '%' }} />
              <div className="skl" style={{ width: s.sk[2] + '%' }} />
              <div className="skl" style={{ width: s.sk[3] + '%' }} />
              <div className="pcard-foot">
                <a className="pcard-go" href={`#${s.id}`} onClick={(e) => e.stopPropagation()}>
                  К разделу ↓
                </a>
                <span className="pcard-pg">— {idx + 1} —</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="stack-hint">
        <span>Нажмите или потяните лист — стопка перелистнётся</span>
        <span className="cnt"><b>{String(cnt).padStart(2, '0')}</b> / {N}</span>
        <div className="stack-nav">
          <button aria-label="Предыдущий лист" onClick={(e) => { e.stopPropagation(); prev(); }}>←</button>
          <button aria-label="Следующий лист" onClick={(e) => { e.stopPropagation(); next(); }}>→</button>
        </div>
      </div>
    </div>
  );
}
