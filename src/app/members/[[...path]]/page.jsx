import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './soon.module.css';

export const metadata = {
  title: 'Member dashboard coming soon',
  description: 'The Aram member dashboard is coming soon.',
  robots: { index: false, follow: false },
};

function Threads() {
  return (
    <svg className={styles.threads} viewBox="0 0 1440 720" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="silk">
          <stop stopColor="#ac86ff"/>
          <stop offset=".28" stopColor="#e4caff"/>
          <stop offset=".55" stopColor="#7755e1"/>
          <stop offset=".8" stopColor="#ffb594"/>
          <stop offset="1" stopColor="#f27cbb"/>
        </linearGradient>
      </defs>
      {[0, 1].map(layer => (
        <g key={layer} className={layer ? styles.back : styles.front} fill="none" stroke="url(#silk)">
          {Array.from({ length: 48 }, (_, i) => {
            const n = i / 47;
            return <path key={i} strokeOpacity={0.16 + n * 0.46}
              d={`M-80 ${215+n*270} C285 ${820-n*580} 405 ${438+n*300} 735 ${560+n*36} S1150 ${110+n*700} 1520 ${470-n*240}`} />;
          })}
        </g>
      ))}
    </svg>
  );
}

export default function ComingSoon() {
  return (
    <main className={styles.page}>
      <Threads />
      <Link href="/" className={styles.logo}>
        <Image src="/members/aram-logo.png" alt="Aram home" width={108} height={80} unoptimized />
      </Link>
      <div className={styles.copy}>
        <p>Member dashboard</p>
        <h1>Coming <em>soon</em><span>.</span></h1>
        <Link href="/" className={styles.home}><ArrowLeft size={16}/> Back to Aram</Link>
      </div>
    </main>
  );
}
