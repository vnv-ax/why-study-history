'use client';

import { useEffect, useRef, useState } from 'react';
import startMotion from './motion';

/* Разделы одной страницы — они же пункты содержания на столе */
export const SECTIONS = [
  { id: 'proshloe', name: 'Прошлое' },
  { id: 'korni', name: 'Отрыва' },
  { id: 'vazhno', name: 'К важному' },
  { id: 'razval', name: 'Развал' },
  { id: 'spiral', name: 'Спираль' },
  { id: 'progress', name: 'Прогресс' },
  { id: 'preem', name: 'Преемственность' },
  { id: 'svo', name: 'СВО' },
];

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const MH = 47.12;                          // окружность r=7.5 → 47.12

/* ============================================================
   СКРОЛЛ КАК В ПРИЛОЖЕНИИ «ПИШИ» — точный порт
   ============================================================ */
class SheetScroll {
  constructor(el, ease = 0.16) {
    this.el = el; this.ease = ease;
    this.target = 0; this.cur = 0; this.raf = 0; this.last = 0;
    this.wheel = (e) => this.onWheel(e);
    el.addEventListener('wheel', this.wheel, { passive: false });
  }
  destroy() {
    this.el.removeEventListener('wheel', this.wheel);
    cancelAnimationFrame(this.raf);
  }
  get max() { return Math.max(0, this.el.scrollHeight - this.el.clientHeight); }
  onWheel(e) { if (e.ctrlKey) return; e.preventDefault(); this.nudge(e); }
  nudge(e) {
    if (e.ctrlKey) return;
    const cur = this.raf ? this.target : this.el.scrollTop;
    if ((e.deltaY < 0 && cur <= 0) || (e.deltaY > 0 && cur >= this.max)) return;
    const mult = e.deltaMode === 1 ? 38 : e.deltaMode === 2 ? this.el.clientHeight : 1;
    this.to(cur + e.deltaY * mult);
  }
  to(y) {
    if (!this.raf) { this.cur = this.el.scrollTop; this.last = performance.now(); }
    this.target = clamp(y, 0, this.max);
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.tick(t));
  }
  tick(now) {
    if (Math.abs(this.el.scrollTop - this.cur) > 1.5) { this.raf = 0; return; }
    const dt = Math.min(64, Math.max(0, now - this.last) || 16.7);
    this.last = now;
    const r = 1 - Math.pow(1 - this.ease, dt / 16.7);
    this.cur += (this.target - this.cur) * r;
    if (Math.abs(this.target - this.cur) < 0.25) {
      this.el.scrollTop = this.cur; this.raf = 0;
    } else { this.el.scrollTop = this.cur; this.raf = requestAnimationFrame((t) => this.tick(t)); }
  }
}

export default function SheetShell({ children }) {
  const sheetRef = useRef(null);
  const barRef = useRef(null);
  const topRef = useRef(null);
  const [mobile, setMobile] = useState(false);

  /* на узком экране прокручивается сама страница — так плавнее всего */
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 768px)').matches;
    const sheet = sheetRef.current;
    const box = narrow ? document.scrollingElement : sheet;
    const src = narrow ? window : sheet;
    const bar = barRef.current;
    const top = topRef.current;
    const stopMotion = startMotion(src);

    const links = new Map();
    document.querySelectorAll('.desknav a[data-section]').forEach((a) => {
      links.set(a.getAttribute('data-section'), a);
    });
    /* положение элемента внутри прокручиваемой области */
    const offset = (el) =>
      el.getBoundingClientRect().top + box.scrollTop - (narrow ? 0 : sheet.getBoundingClientRect().top);

    let pending = false;
    const update = () => {
      pending = false;
      const max = Math.max(0, box.scrollHeight - box.clientHeight);
      const p = max > 0 ? clamp(box.scrollTop / max, 0, 1) : 0;
      top.style.transform = `scaleX(${p})`;
      bar.style.strokeDasharray = `${Math.max(0.001, MH * p)} ${MH}`;
      bar.style.strokeOpacity = p > 0.005 ? '1' : '0';
      if (narrow) return;
      let cur = '';
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && offset(el) <= box.scrollTop + box.clientHeight * 0.42) cur = s.id;
      }
      links.forEach((a, id) => a.classList.toggle('active', id === cur));
    };
    const onScroll = () => { if (!pending) { pending = true; requestAnimationFrame(update); } };
    src.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    const t1 = setTimeout(update, 600);

    const KEY = 'why-history.sheet.scroll';
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) { box.scrollTop = +saved; update(); }
    } catch {}
    const save = () => { try { sessionStorage.setItem(KEY, String(box.scrollTop)); } catch {} };
    window.addEventListener('pagehide', save);

    /* колесо и клавиши с инерцией — только на большом экране */
    const scroller = narrow ? null : new SheetScroll(sheet);

    const onDocWheel = (e) => {
      if (e.ctrlKey) return;
      const t = e.target;
      if (t instanceof Element && t.closest('.sheet, .ring')) return;
      e.preventDefault();
      scroller.nudge(e);
    };

    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof Element && (t.closest('button, a') && e.key === ' ')) return;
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

    const go = (y) =>
      scroller ? scroller.to(y) : window.scrollTo({ top: y, behavior: 'smooth' });
    const onClick = (e) => {
      const a = e.target instanceof Element && e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = id !== 'top' && document.getElementById(id);
      if (id === 'top') go(0);
      else if (el) go(offset(el));
      else return;
      e.preventDefault();
    };
    document.addEventListener('click', onClick);

    const ring = document.getElementById('ring');
    const toTop = () => go(0);
    ring.addEventListener('dblclick', toTop);
    if (scroller) {
      document.addEventListener('wheel', onDocWheel, { passive: false });
      window.addEventListener('keydown', onKey);
    }

    return () => {
      stopMotion();
      scroller?.destroy();
      src.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('wheel', onDocWheel);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      ring.removeEventListener('dblclick', toTop);
      clearTimeout(t1);
    };
  }, [mobile]);

  return (
    <main id="desk">
      <div className="topbar" ref={topRef} aria-hidden="true" />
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

      <div className="desk-note" aria-hidden="true">
        <span className="q">«Настоящее есть результат прошлого. Всегда»</span>
        <span>эссе о законах истории · читается за 15 минут</span>
      </div>

      <section className="sheet" id="sheet" ref={sheetRef}>
        <div className="paper">
          <div className="text">{children}</div>
        </div>
      </section>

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