'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import styles from './design-switch.module.css';

const key = 'aram-design-review';
const reviewEvent = 'aram-design';
const known = value => value === 'v1' || value === 'v2';

function subscribe(update) {
  window.addEventListener(reviewEvent, update);
  window.addEventListener('popstate', update);
  return () => {
    window.removeEventListener(reviewEvent, update);
    window.removeEventListener('popstate', update);
  };
}

function currentReview() {
  const requested = new URLSearchParams(location.search).get('design');
  if (known(requested)) return requested;
  try { return sessionStorage.getItem(key); } catch { return null; }
}

function choose(version) {
  const url = new URL(location.href);
  if (known(version)) url.searchParams.set('design', version);
  else url.searchParams.delete('design');
  try { sessionStorage.setItem(key, version); } catch { /* URL still works. */ }
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(reviewEvent));
}

// Only review links and preview builds show the switch. The choice lasts
// for this browser tab. Ordinary visitors see the film-led layout.
export function useDesign(preview) {
  const mode = useSyncExternalStore(subscribe, currentReview, () => null);
  useEffect(() => {
    if (!known(mode)) return;
    try { sessionStorage.setItem(key, mode); } catch { /* Review links still work. */ }
  }, [mode]);
  return known(mode) ? mode : mode !== 'off' && preview ? 'v1' : null;
}

export default function DesignSwitch({ mode }) {
  if (!mode) return null;
  return (
    <div className={styles.switch} role="group" aria-label="Compare page designs">
      <button aria-label="V1 — Full-width photography" aria-pressed={mode === 'v1'}
        title="Full-width photography" onClick={() => choose('v1')}>V1</button>
      <button aria-label="V2 — Compact layout" aria-pressed={mode === 'v2'}
        title="Compact layout" onClick={() => choose('v2')}>V2</button>
      <button aria-label="Close design comparison" onClick={() => choose('off')}><X aria-hidden size={17}/></button>
    </div>
  );
}
