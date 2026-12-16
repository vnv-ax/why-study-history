'use client';

import { useEffect, useRef } from 'react';

/* Счётчик: цифра вырастает до значения при появлении на экране */
export default function Counter({ to, suffix = '', prefix = '', dur = 1600, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = Number(to);
    let raf;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          const t0 = performance.now();
          const step = (t) => {
            const k = Math.min((t - t0) / dur, 1);
            const eased = 1 - Math.pow(1 - k, 3);
            const cur = Math.round(target * eased);
            el.textContent = prefix + cur.toLocaleString('ru-RU') + suffix;
            if (k < 1) raf = requestAnimationFrame(step);
          };
          raf = requestAnimationFrame(step);
        });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, dur, suffix, prefix]);
  return <span ref={ref} className={className}>{prefix + '0' + suffix}</span>;
}
