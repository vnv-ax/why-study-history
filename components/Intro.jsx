'use client';

import { useEffect, useState } from 'react';

const P = '/why-study-history/photos/';

/* Спираль заставки (считается один раз) */
const SPIRAL = (() => {
  let d = '';
  for (let a = 0; a <= Math.PI * 7; a += 0.12) {
    const r = 8 + a * 21;
    d += `${d ? 'L' : 'M'}${(500 + r * Math.cos(a)).toFixed(1)},${(500 + r * Math.sin(a)).toFixed(1)}`;
  }
  return d;
})();

/* Заставка целиком на CSS: идёт плавно ещё до загрузки скриптов.
   Показывается раз за сеанс (класс intro-seen ставит скрипт в layout). */
export default function Intro() {
  const [gone, setGone] = useState(false);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains('intro-seen')) { setGone(true); return; }
    try { sessionStorage.setItem('why-history.intro', '1'); } catch {}
    const onKey = () => setSkip(true);
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => setGone(true), 5200);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    if (!skip) return;
    document.documentElement.classList.add('intro-skipped');
    const t = setTimeout(() => setGone(true), 450);
    return () => clearTimeout(t);
  }, [skip]);

  if (gone) return null;

  return (
    <div className={`intro${skip ? ' is-skip' : ''}`} onClick={() => setSkip(true)}>
      <svg className="intro-spiral" viewBox="0 0 1000 1000" aria-hidden="true">
        <path d={SPIRAL} pathLength="1" />
      </svg>

      <div className="intro-beat b1" aria-hidden="true">
        <img src={`${P}lev-lenin-1920-640.webp`} alt="" />
        <span>1917</span>
      </div>
      <div className="intro-beat b2" aria-hidden="true">
        <img src={`${P}ussr-dneproges-640.webp`} alt="" />
        <span>1932</span>
      </div>
      <div className="intro-beat b3" aria-hidden="true">
        <img src={`${P}ussr-magnitka-640.webp`} alt="" />
        <span>1991</span>
      </div>

      <div className="intro-final">
        <p>Зачем учить<br />историю?</p>
        <i />
      </div>

      <div className="intro-wipe" aria-hidden="true"><b /><b /></div>
      <button type="button" className="intro-skip">Пропустить</button>
    </div>
  );
}
