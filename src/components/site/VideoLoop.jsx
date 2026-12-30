'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import styles from './video-loop.module.css';

/** Silent, decorative footage. A pause is remembered when the clip leaves the screen. */
export default function VideoLoop({ src, mobileSrc, poster, label, description, start = 0, className = '' }) {
  const player = useRef(null);
  const detail = useId();
  const progress = useRef(null);
  const toggle = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = player.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = mobileSrc && window.matchMedia('(max-width: 740px) and (orientation: portrait)').matches;
    // The portrait rendition already excludes the letterbox and opens at the same frame.
    media.toggleAttribute('data-portrait', Boolean(mobile));
    const offset = mobile ? 0 : start;
    let visible = false;
    let choice = null;
    media.defaultMuted = media.muted = true;

    function update() {
      const autoplay = !motion.matches && !navigator.connection?.saveData;
      if (visible && !document.hidden && (choice ?? autoplay)) {
        if (!media.hasAttribute('src')) media.src = mobile ? mobileSrc : src;
        media.play().catch(() => { /* A gesture can still start the video. */ });
      } else {
        media.pause();
      }
    }

    function restart() {
      media.currentTime = offset;
      update();
    }
    function setProgress() {
      if (media.duration > offset && progress.current) {
        const ratio = Math.max(0, (media.currentTime - offset) / (media.duration - offset));
        progress.current.style.strokeDashoffset = String(1 - ratio);
      }
    }
    function preferenceChanged() {
      choice = null;
      update();
    }

    toggle.current = () => {
      choice = media.paused;
      visible = true;
      update();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .18;
      update();
    }, { threshold: .18 });
    observer.observe(media.parentElement);
    media.addEventListener('loadedmetadata', restart);
    media.addEventListener('ended', restart);
    media.addEventListener('timeupdate', setProgress);
    motion.addEventListener('change', preferenceChanged);
    document.addEventListener('visibilitychange', update);

    return () => {
      observer.disconnect();
      media.pause();
      media.removeEventListener('loadedmetadata', restart);
      media.removeEventListener('ended', restart);
      media.removeEventListener('timeupdate', setProgress);
      motion.removeEventListener('change', preferenceChanged);
      document.removeEventListener('visibilitychange', update);
    };
  }, [src, mobileSrc, start]);

  return (
    <div className={`${styles.frame} ${className}`}>
      <video ref={player} aria-hidden="true" playsInline muted preload="none" poster={poster}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setFailed(true)} />
      {description && <span className="sr-only" id={detail}>{description}</span>}
      {!failed && (
        <button type="button" aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}
          aria-describedby={description ? detail : undefined} className={styles.control} onClick={() => toggle.current?.()}>
          <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={styles.clock}>
            <circle cx="26" cy="26" r="24.5" stroke="currentColor" strokeOpacity=".45"/>
            {start > 0 && <circle cx="26" cy="26" r="24.5" stroke="currentColor" strokeWidth="2" pathLength="1"
              strokeDasharray="1" strokeDashoffset="1" ref={progress}/> }
          </svg>
          {playing ? <Pause size={15} fill="currentColor" aria-hidden="true"/> : <Play size={15} fill="currentColor" aria-hidden="true"/>}
        </button>
      )}
    </div>
  );
}
