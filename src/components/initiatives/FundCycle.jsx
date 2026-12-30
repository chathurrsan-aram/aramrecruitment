'use client';

import { motion, useReducedMotion } from 'motion/react';
import styles from './cycle.module.css';

const segments = [
  { path: 'M359 95 Q505 155 430 280', head: 'M430 257 L428 283 L453 270' },
  { path: 'M367 342 Q300 382 228 342', head: 'M253 338 L225 340 L239 364' },
  { path: 'M169 278 Q94 155 241 95', head: 'M215 90 L243 94 L227 116' },
];

export default function FundCycle({ active = null }) {
  const reduced = useReducedMotion();
  return (
    <div className={styles.diagram} role="img" aria-label="Community funds become loans for members. Repayments make the money available to lend again.">
      <svg viewBox="0 0 600 420" fill="none" aria-hidden="true">
        {segments.map(({ path, head }, index) => (
          <g key={path} stroke="currentColor" strokeWidth={active === index ? 5 : 3.5}
            opacity={active == null || active === index ? 1 : .38}
            strokeLinecap="round" strokeLinejoin="round">
            <path d={path} opacity=".35"/>
            <motion.path d={path} initial={false} whileInView={{ pathLength: reduced ? 1 : [.03, 1] }}
              viewport={{ once: true, amount: .6 }} transition={{ duration: .62, delay: index * .5 }}/>
            <path d={head}/>
          </g>
        ))}
        {active != null && <motion.circle
          r="8" fill="currentColor" stroke="#ffc34d" strokeWidth="4" initial={false}
          animate={{ cx: [186, 377, 59][active], cy: [56, 321, 321][active] }}
          transition={{ duration: .44 }}/>
        }
        <g fill="currentColor" textAnchor="middle" fontSize="26" fontWeight="600" letterSpacing="-.7">
          <text x="300" y="65">Community fund</text>
          <text x="426" y="330">Loan</text>
          <text x="150" y="330">Repayment</text>
        </g>
        <circle cx="300" cy="225" r="65" fill="#ffc34d"/>
        <g stroke="#32164f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="300" cy="211" rx="27" ry="10"/>
          <path d="M273 211v30c0 14 54 14 54 0v-30M273 221c0 14 54 14 54 0M273 231c0 14 54 14 54 0"/>
        </g>
      </svg>
    </div>
  );
}
