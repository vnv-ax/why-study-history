'use client';

import { useEffect, useRef, useState } from 'react';

export default function Intro() {
  const [phase, setPhase] = useState('wait'); // wait | title1 | title1out | title2 | launching | gone
  const [open, setOpen] = useState(false);
  const openTimer = useRef(null);
  const timers = useRef([]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('why-history.intro3') === '1') {
        setPhase('gone');
        return;
      }
    } catch {}

    const t = (fn, ms) => {
      const id = setTimeout(fn, ms);
      timers.current.push(id);
      return id;
    };

    // показываем первый титр чуть после монтирования
    t(() => setPhase('title1'), 80);
    // "Зачем учить историю?" гаснет
    t(() => setPhase('title1out'), 2000);
    // появляется "Узнать" и папка
    t(() => setPhase('title2'), 2850);

    return () => {
      timers.current.forEach(clearTimeout);
      if (openTimer.current) clearTimeout(openTimer.current);
    };
  }, []);

  const onFolderClick = () => {
    if (phase === 'launching' || phase === 'gone') return;
    if (open) {
      setOpen(false);
      if (openTimer.current) {
        clearTimeout(openTimer.current);
        openTimer.current = null;
      }
      return;
    }
    setOpen(true);
    // если папка открыта секунду — вылетает лист
    openTimer.current = setTimeout(() => {
      setPhase('launching');
      // даём анимации листа отыграть, затем показываем статью
      setTimeout(() => {
        setPhase('gone');
        try { sessionStorage.setItem('why-history.intro3', '1'); } catch {}
      }, 1400);
    }, 1000);
  };

  if (phase === 'gone') return null;

  return (
    <div className={`intro intro-v2 ${phase === 'launching' ? 'intro-launching' : ''}`} aria-hidden={false}>
      <div className={`intro-stage intro-stage-title ${phase === 'title1' ? 'is-visible' : ''} ${phase === 'title1out' ? 'is-fading' : ''}`}>
        <h1 className="intro-hero">Зачем учить историю?</h1>
      </div>

      <div className={`intro-stage intro-stage-folder ${(phase === 'title2' || phase === 'launching') ? 'is-visible' : ''} ${phase === 'launching' ? 'is-launching' : ''}`}>
        <p className="intro-learn">Узнать</p>

        <button
          type="button"
          className={`folder-btn ${open ? 'is-open' : ''} ${phase === 'launching' ? 'is-launching' : ''}`}
          onClick={onFolderClick}
          aria-label="Открыть папку"
          aria-pressed={open}
        >
          <span className="folder">
            <span className="folder-back"></span>
            <span className="folder-paper"></span>
            <span className="folder-cover"></span>
          </span>
        </button>
      </div>
    </div>
  );
}
