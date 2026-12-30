import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './next-story.module.css';

export default function NextStory({ href, label, children, tone = 'lilac' }) {
  return (
    <nav className={`${styles.next} ${styles[tone]}`} aria-label={label}>
      <Link className={`wrap ${styles.inside}`} href={href}>
        <span className="label">{label}</span>
        <span className={`title ${styles.line}`}>{children}</span>
        <span className={styles.arrow}><ArrowRight strokeWidth={1.4} aria-hidden="true"/></span>
      </Link>
    </nav>
  );
}
