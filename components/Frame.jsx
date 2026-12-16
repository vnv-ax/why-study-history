'use client';

import { useEffect, useState } from 'react';

/* Разделы одной страницы — они же точки бокового индекса */
export const SECTIONS = [
  { id: 'proshloe', name: 'Прошлое и настоящее' },
  { id: 'korni', name: 'Иллюзия отрыва' },
  { id: 'vazhno', name: 'К важному: 1917' },
  { id: 'razval', name: 'Развал, а не «распад»' },
  { id: 'spiral', name: 'Спираль истории' },
  { id: 'progress', name: 'Движение прогресса' },
  { id: 'preem', name: 'Закон преемственности' },
  { id: 'svo', name: 'Что такое СВО' },
];

export default function Frame({ children }) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? h.scrollTop / max : 0);
      // активный раздел: тот, чей заголовок ближе к верхней трети экрана
      let cur = '';
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.42) cur = s.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const Item = ({ s }) => (
    <li key={s.id}>
      <a
        href={`#${s.id}`}
        className={active === s.id ? 'active' : ''}
        onClick={() => setOpen(false)}
      >
        {s.name}
      </a>
    </li>
  );

  return (
    <>
      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <aside className="index">
        <div className="index-brand">
          <a href="#top">Зачем учить <span className="r">историю?</span></a>
        </div>
        <div className="index-label">Содержание страницы</div>
        <ul className="index-list">
          {SECTIONS.map((s) => <Item key={s.id} s={s} />)}
        </ul>
        <div className="index-foot">
          Эссе о том, почему <b>настоящее — результат прошлого</b>.<br /><br />
          Другой выпуск:<br /><a href="https://bratiki-sssr-ci4x.zai-ai.site" target="_blank" rel="noreferrer">Братики и Советский Союз</a>
        </div>
      </aside>

      <button className="m-burger" aria-label="Содержание" onClick={() => setOpen(true)}>
        <span /><span /><span />
      </button>
      {open && (
        <div className="m-overlay">
          <button className="m-close" onClick={() => setOpen(false)} aria-label="Закрыть">×</button>
          <div className="m-title">Содержание страницы</div>
          <ul>
            <li><a href="#top" onClick={() => setOpen(false)}>Титульный лист</a></li>
            {SECTIONS.map((s) => <Item key={s.id} s={s} />)}
            <li><a href="https://bratiki-sssr-ci4x.zai-ai.site" target="_blank" rel="noreferrer">Братики и Советский Союз</a></li>
          </ul>
        </div>
      )}

      <div className="pagein">{children}</div>
    </>
  );
}
