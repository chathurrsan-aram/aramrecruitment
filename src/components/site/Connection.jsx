'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import styles from './connection.module.css';

// Each section owns its stretch of the route. The two ends meet even if
// a heading wraps, an image changes shape or the reader enlarges the text.
const curve = 'M50 0 C50 180 5 220 32 354 C58 483 76 518 73 634 C68 824 50 868 50 1000';

export default function Connection({ children }) {
  const section = useRef(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start 59%', 'end 59%'] });
  const rays = useTransform(scrollYProgress, [.46, .58, .77, .95], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [.36, .56, .70], [.75, 1.15, 1]);

  return (
    <section ref={section} className={styles.row}>
      <div aria-hidden="true" className={styles.path}>
        <svg viewBox="0 0 100 1000" fill="none" preserveAspectRatio="none">
          <path d={curve} stroke="#c1addb" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
          <motion.path d={curve} className={styles.trail} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke"
            style={{ pathLength: scrollYProgress }}/>
        </svg>
        <motion.span style={{ scale }}>
          <motion.svg className={styles.rays} viewBox="0 0 40 20" fill="none" strokeLinecap="round"
            strokeWidth="4" style={{ opacity: rays }}>
            <path d="M4 10L10 15" stroke="#eb246c"/>
            <path d="M18 3L19 10" stroke="#309ce1"/>
            <path d="M35 7L30 13" stroke="#09ad8b"/>
          </motion.svg>
        </motion.span>
      </div>
      {children}
    </section>
  );
}
