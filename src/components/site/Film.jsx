'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import styles from './Film.module.css';

export default function Film({ poster = '/field/tea-road.webp' }) {
  const video = useRef(null);
  const playButton = useRef(null);
  const description = useId();
  const [showControls, setShowControls] = useState(false);
  const [error, setError] = useState(false);

  useLayoutEffect(() => {
    if (!showControls && document.activeElement === video.current) {
      playButton.current?.focus({ preventScroll: true });
    }
  }, [showControls, error]);

  function reset(failed) {
    const player = video.current;
    if (!player) return;
    setShowControls(false);
    setError(failed);
    if (!failed) player.load();
  }

  async function play() {
    const player = video.current;
    if (error) player.load();
    player.focus({ preventScroll: true });
    setShowControls(true);
    setError(false);
    try {
      await player.play();
    } catch (reason) {
      if (reason.name !== 'AbortError') reset(true);
    }
  }

  return (
    <figure className={styles.film}>
      <div className={styles.frame}>
        <video
          ref={video}
          controls={showControls}
          src="/field/aram.mp4"
          playsInline
          muted
          tabIndex={showControls ? 0 : -1}
          preload="none"
          poster={poster}
          width="1280"
          height="720"
          aria-label="Aram in Sri Lanka, a silent film"
          aria-describedby={description}
          onEnded={() => reset(false)}
          onError={() => reset(true)}
        />
        {!showControls && (
          <button ref={playButton} type="button" onClick={play} aria-describedby={description}>
            <span>
              <Play size={15} fill="currentColor" aria-hidden />
              Play film
              <span aria-hidden>0:20</span>
              <span className="sr-only">20 seconds, silent</span>
            </span>
          </button>
        )}
      </div>
      <noscript><a href="/field/aram.mp4">Watch the silent film (20 seconds)</a></noscript>
      {error && <p role="alert">The film couldn’t play. <a href="/field/aram.mp4">Open the video directly</a> or read the description below.</p>}
      <figcaption>
        <details>
          <summary>Supported by Tamil Aid <span>Film description</span></summary>
          <p id={description}>In this silent film, mist hangs over a river in Sri Lanka. Volunteers walk through tea fields. A group gathers for a workshop, then young people sit together around laptops. Outside, a group waves up at the camera. Two friends chat on a rooftop.</p>
        </details>
      </figcaption>
    </figure>
  );
}
