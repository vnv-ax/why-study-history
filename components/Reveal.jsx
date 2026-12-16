'use client';

import { useEffect, useRef } from 'react';

/* Обёртка появления при прокрутке: добавляет класс .in, когда блок входит в кадр */
export default function Reveal({ children, className = '', anim, delay = 0, as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('in');
            io.disconnect();
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`${className} ${anim || ''} reveal`} style={{ '--d': `${delay}s` }} {...rest}>
      {children}
    </Tag>
  );
}
