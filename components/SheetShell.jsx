'use client';

import { useEffect, useRef } from 'react';

/* Разделы одной страницы — они же пункты содержания на столе */
export const SECTIONS = [
  { id: 'proshloe', name: 'Прошлое и настоящее' },
  { id: 'korni', name: 'Иллюзия отрыва' },
  { id: 'vazhno', name: 'К важному: 1917' },
  { id: 'razval', name: 'Развал, а не «распад»' },
  { id: 'spiral', name: 'Спираль истории' },
  { id: 'progress', name: 'Движение прогресса' },
  { id: 'preem', name: 'Преемственность' },
  { id: 'svo', name: 'Что такое СВО' },
];

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/* ============================================================
   СКРОЛЛ КАК В ПРИЛОЖЕНИИ «ПИШИ» — точный порт класса Ff
   ============================================================ */
class SheetScroll {
  constructor(el, ease = 0.16) {          // ease .16 за кадр ~16.7мс
    this.el = el;
    this.ease = ease;
    this.target = 0;
    this.cur = 0;
    this.raf = 0;
    this.last = 0;
    el.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
  }
  get max() { return Math.max(0, this.el.scrollHeight - this.el.clientHeight); }
  onWheel(e) {
    if (e.ctrlKey) return;                // ctrl+wheel — зум браузера не перехватываем
    e.preventDefault();                   // нативный скролл отключён
    this.nudge(e);
  }
  nudge(e) {
    if (e.ctrlKey) return;
    const cur = this.raf ? this.target : this.el.scrollTop;
    if ((e.deltaY < 0 && cur <= 0) || (e.deltaY > 0 && cur >= this.max)) return;
    const mult = e.deltaMode === 1 ? 38 : e.deltaMode === 2 ? this.el.clientHeight : 1;
    this.to(cur + e.deltaY * mult);
  }
  to(y) {                                 // программная прокрутка («в начало», оглавление)
    if (!this.raf) { this.cur = this.el.scrollTop; this.last = performance.now(); }
    this.target = clamp(y, 0, this.max);
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.tick(t));
  }
  tick(now) {
    if (Math.abs(this.el.scrollTop - this.cur) > 1.5) { this.raf = 0; return; } // внешнее вмешательство
    const dt = Math.min(64, Math.max(0, now - this.last) || 16.7);
    this.last = now;
    const r = 1 - Math.pow(1 - this.ease, dt / 16.7);   // экспоненциальное сглаживание
    this.cur += (this.target - this.cur) * r;
    if (Math.abs(this.target - this.cur) < 0.25) {
      this.cur = this.target;
      this.el.scrollTop = this.cur;
      this.raf = 0;
    } else {
      this.el.scrollTop = this.cur;
      this.raf = requestAnimationFrame((t) => this.tick(t));
    }
  }
}

const MH = 47.12;                          // окружность r=7.5 → 47.12

export default function SheetShell({ children }) {
  const sheetRef = useRef(null);
  const barRef = useRef(null);
  const scrollerRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.add('js');

    const sheet = sheetRef.current;
    const bar = barRef.current;
    const scroller = new SheetScroll(sheet);
    scrollerRef.current = scroller;

    /* Кольцо-прогресс + активный раздел (один обработчик на rAF) */
    const links = new Map();
    document.querySelectorAll('.desknav a[data-section]').forEach((a) => {
      links.set(a.getAttribute('data-section'), a);
    });
    let pending = false;
    const update = () => {
      pending = false;
      const max = Math.max(0, sheet.scrollHeight - sheet.clientHeight);
      const p = max > 0 ? Math.min(1, Math.max(0, sheet.scrollTop / max)) : 0;
      bar.style.strokeDasharray = `${Math.max(0.001, MH * p)} ${MH}`;
      bar.style.strokeOpacity = p > 0.005 ? '1' : '0';
      let cur = '';
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        if (el.offsetTop <= sheet.scrollTop + sheet.clientHeight * 0.42) cur = s.id;
      }
      links.forEach((a, id) => a.classList.toggle('active', id === cur));
    };
    const onScroll = () => {
      if (!pending) { pending = true; requestAnimationFrame(update); }
    };
    sheet.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    /* контент догружается (картинки) — перепроверить через паузу */
    const t1 = setTimeout(update, 600);
    const t2 = setTimeout(update, 1800);

    /* Колесо в любом месте окна (не только над листом) крутит лист */
    const onDocWheel = (e) => {
      if (e.ctrlKey) return;
      const t = e.target;
      if (t instanceof Element && t.closest('.sheet, .ring')) return;
      e.preventDefault();
      scroller.nudge(e);
    };
    document.addEventListener('wheel', onDocWheel, { passive: false });

    /* Клавиатура: стрелки, PgUp/PgDn, пробел, Home/End */
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof Element && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const step = sheet.clientHeight * 0.85;
      switch (e.key) {
        case 'ArrowDown': scroller.to(sheet.scrollTop + 60); break;
        case 'ArrowUp': scroller.to(sheet.scrollTop - 60); break;
        case 'PageDown': case ' ': scroller.to(sheet.scrollTop + step); break;
        case 'PageUp': scroller.to(sheet.scrollTop - step); break;
        case 'Home': scroller.to(0); break;
        case 'End': scroller.to(Infinity); break;
        default: return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);

    /* Плавный переход по якорям (содержание, «в начало») */
    const onClick = (e) => {
      const a = e.target instanceof Element && e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      if (id === 'top') { scroller.to(0); e.preventDefault(); return; }
      const el = document.getElementById(id);
      if (el) { scroller.to(el.offsetTop); e.preventDefault(); }
    };
    document.addEventListener('click', onClick);

    /* Двойной щелчок по кольцу — в начало листа */
    const ring = document.getElementById('ring');
    const onDbl = () => scroller.to(0);
    ring.addEventListener('dblclick', onDbl);

    /* Позиция прокрутки сохраняется между перезагрузками (sessionStorage) */
    try {
      const saved = sessionStorage.getItem('why-history.sheet.scroll');
      if (saved) { sheet.scrollTop = +saved; update(); }
      const save = () => {
        try { sessionStorage.setItem('why-history.sheet.scroll', String(sheet.scrollTop)); } catch {}
      };
      sheet.addEventListener('scroll', save, { passive: true });
    } catch {}

    return () => {
      sheet.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('wheel', onDocWheel);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      ring.removeEventListener('dblclick', onDbl);
      clearTimeout(t1); clearTimeout(t2);
    };
  }, []);

  return (
    <main id="desk">
      {/* содержание на столе слева (широкие экраны) */}
      <nav className="desknav" aria-label="Содержание страницы">
        <p className="desknav-brand">Зачем учить историю?</p>
        <ul>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} data-section={s.id}>{s.name}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* афоризм на столе справа */}
      <div className="desk-note" aria-hidden="true">
        <span className="q">«Настоящее есть результат прошлого. Всегда»</span>
        <span>эссе о законах истории · читается за 15 минут</span>
      </div>

      {/* лист */}
      <section className="sheet" id="sheet" ref={sheetRef}>
        <div className="paper">
          <div className="text">{children}</div>
        </div>
      </section>

      {/* кольцо-прогресс: как в ленте приложения */}
      <div className="ring" id="ring" title="Прокрутка. Двойной щелчок — в начало листа" aria-label="Прокрутка">
        <svg viewBox="0 0 20 20" width="18" height="18">
          <defs>
            <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b8945b" />
              <stop offset="1" stopColor="#e6d2a6" />
            </linearGradient>
          </defs>
          <circle cx="10" cy="10" r="7.5" className="ring__track" />
          <circle cx="10" cy="10" r="7.5" className="ring__bar" id="ring-bar" ref={barRef} />
        </svg>
      </div>
    </main>
  );
}
