'use client';

import { useEffect, useState, Suspense, lazy } from 'react';
import { ArrowRight } from 'lucide-react';
import styles from './ideas.module.css';

const Hub = lazy(() => import('./Hub'));
const PASSWORD = 'aram2026';

function PasswordGate({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (password === PASSWORD) {
      sessionStorage.setItem('ideas-auth', 'true');
      onSuccess();
    } else {
      setError(true);
    }
  }

  return (
    <section className={styles.gate}>
      <div className={`wrap ${styles.grid}`}>
        <div>
          <p className="label">Aram volunteers</p>
          <h1 className="display">Ideas Hub</h1>
          <p className="lead">Use the password shared with your team to explore the ideas from the 2026 trip.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="pass">Team password</label>
            <input id="pass" type="password" autoComplete="current-password" value={password}
              required aria-invalid={error} aria-describedby={error ? 'pass-error' : undefined}
              onChange={(event) => { setPassword(event.target.value); setError(false); }}/>
            {error && <p role="alert" id="pass-error">Incorrect password. Check the one shared by your team and try again.</p>}
            <button type="submit" className="button">Open Ideas Hub <ArrowRight size={19}/></button>
          </form>
        </div>
        <img src="/field/tea-road.webp" alt="" width="1280" height="720"/>
      </div>
    </section>
  );
}

export default function IdeasPage() {
  const [authed, setAuthed] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Read browser-only session state after hydration.
    if (sessionStorage.getItem('ideas-auth') === 'true') setAuthed(true);
  }, []);

  if (!authed) return <PasswordGate onSuccess={() => setAuthed(true)}/>;
  return (
    <Suspense fallback={<p className="wrap" role="status">Loading ideas…</p>}>
      <Hub/>
    </Suspense>
  );
}
