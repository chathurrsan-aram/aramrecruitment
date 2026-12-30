'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useInView } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import styles from './essay.module.css';

// A kulu is a group. The small circles come together around the Tamil word.
export default function FeaturedEssay() {
  const link = useRef(null);
  const visible = useInView(link, { once: true, amount: .25 });
  return (
    <aside className={styles.essay} aria-label="Featured essay" id="essay">
      <Link href="/research/insights" ref={link} className={'wrap ' + styles.cover} data-seen={visible}>
        <div className={styles.group}>
          <svg viewBox="0 0 260 260" aria-hidden="true" focusable="false">
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={'rotate(' + i * 30 + ' 130 130)'}>
                <circle cx="130" cy="22" r="7" style={{ '--step': i }} />
              </g>
            ))}
          </svg>
          <span lang="ta">குழு</span>
          <span>Tamil for “group”</span>
        </div>
        <div className={styles.copy}>
          <p className="label">Aram Research &amp; Insights</p>
          <h2>A quiet revolution</h2>
          <p>Who gets to borrow from a shared pot of savings? The women we met in Maskeliya and Mullaitivu decide together.</p>
          <span>Read the essay <ArrowRight size={19} aria-hidden="true" /></span>
        </div>
      </Link>
    </aside>
  );
}
