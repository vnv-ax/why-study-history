/* Один лёгкий «дирижёр» на всю страницу:
   .live — элемент в кадре (циклы идут только тогда),
   [data-parallax] — мягкое отставание снимков, только transform. */
export default function startMotion(src) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const visible = new Set();
  let raf = 0;
  const frame = () => {
    raf = 0;
    const vh = window.innerHeight;
    const moves = [];
    visible.forEach((el) => {
      const m = el.querySelector('[data-parallax]');
      if (!m) return;
      const r = el.getBoundingClientRect();
      const k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2)));
      moves.push([m, k * r.height * -0.045]);
    });
    moves.forEach(([m, y]) => { m.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`; });
  };
  const queue = () => { if (!raf && !reduce) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      e.target.classList.toggle('live', e.isIntersecting);
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    });
    queue();
  });
  document.querySelectorAll('.fig, .plate, .title-page').forEach((el) => io.observe(el));
  src.addEventListener('scroll', queue, { passive: true });
  return () => { io.disconnect(); src.removeEventListener('scroll', queue); cancelAnimationFrame(raf); };
}
