'use client';

import { useEffect, useState } from 'react';

export default function Intro() {
  const [gone, setGone] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    // если уже видели интро в этой сессии — не показываем повторно
    try {
      if (sessionStorage.getItem('why-history.intro') === '1') {
        setGone(true);
        return;
      }
    } catch {}

    const prev = document.body.style.overflow;
    // скролл уже управляется листом, но на всякий случай фиксируем
    const t1 = setTimeout(() => setHide(true), 2600);
    const t2 = setTimeout(() => {
      setGone(true);
      try { sessionStorage.setItem('why-history.intro', '1'); } catch {}
    }, 3400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = prev;
    };
  }, []);

  const skip = () => {
    setHide(true);
    setTimeout(() => {
      setGone(true);
      try { sessionStorage.setItem('why-history.intro', '1'); } catch {}
    }, 450);
  };

  if (gone) return null;

  return (
    <div
      className={`intro ${hide ? 'intro-hide' : ''}`}
      onClick={skip}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && skip()}
      role="button"
      tabIndex={0}
      aria-label="Пропустить заставку"
    >
      <div className="intro-inner">
        <p className="intro-kicker">
          <span className="intro-word" style={{ '--d': '.05s' }}>эссе</span>
          <span className="intro-word intro-dot" style={{ '--d': '.18s' }}>·</span>
          <span className="intro-word" style={{ '--d': '.28s' }}>о{'\u00A0'}законах</span>
          <span className="intro-word" style={{ '--d': '.42s' }}>истории</span>
        </p>
        <h1 className="intro-title">
          <span className="intro-line">
            <span className="intro-word" style={{ '--d': '.35s' }}>Зачем</span>
            <span className="intro-word" style={{ '--d': '.5s' }}>учить</span>
          </span>
          <span className="intro-line intro-line-accent">
            <span className="intro-word intro-word-accent" style={{ '--d': '.72s' }}>историю</span>
            <span className="intro-q" style={{ '--d': '1.05s' }}>?</span>
          </span>
        </h1>
        <div className="intro-rule" aria-hidden="true">
          <span className="intro-rule-fill" />
        </div>
        <p className="intro-sub">
          <span className="intro-word" style={{ '--d': '1.15s' }}>Настоящее</span>
          <span className="intro-word" style={{ '--d': '1.28s' }}>есть</span>
          <span className="intro-word" style={{ '--d': '1.4s' }}>результат</span>
          <span className="intro-word" style={{ '--d': '1.55s' }}>прошлого.</span>
          <span className="intro-word" style={{ '--d': '1.72s' }}>Всегда.</span>
        </p>
      </div>
      <div className="intro-skip">нажмите, чтобы пропустить</div>
    </div>
  );
}
