'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import FundCycle from '@/components/initiatives/FundCycle';
import Reveal from '@/components/site/Reveal';
import styles from './story.module.css';

function LetterRoute() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 540 295" className={styles.letter} role="img" aria-label="Handwritten Tamil letters travelled from Sri Lanka to a school in the UK. The pupils wrote back.">
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M84 120Q245 -44 462 119" />
        <path d="M442 120L465 121L458 100"/>
        <path d="M462 190Q285 327 84 190" strokeDasharray="5 9"/>
        <path d="M105 188L82 189L89 211"/>
      </g>
      <g fill="currentColor" fontWeight="630" fontSize="30" textAnchor="middle" letterSpacing="-1">
        <text x="84" y="166">Sri Lanka</text>
        <text x="462" y="166">UK</text>
      </g>
      <g transform="translate(263 39)">
        <motion.g initial={false} viewport={{ once: true, amount: .25 }}
          whileInView={reduced ? undefined : {
            x: [-177, -94, 0, 94, 188, 188, 94, 0, -94, -177, -177, -94, 0],
            y: [78, 20, 0, 18, 75, 155, 202, 219, 204, 154, 78, 20, 0],
            rotate: [-30, -16, 0, 16, 30, -20, -16, 0, 16, 24, -30, -16, 0],
            scale: [.5, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1],
          }} transition={{ duration: 3.6, ease: 'easeInOut' }}>
          <rect x="-34" y="-23" width="68" height="46" rx="2" fill="#ffc34d" stroke="currentColor" strokeWidth="2.4"/>
          <path d="M-33 -22 L0 4 L33 -22 M-33 22L-8 -2 M33 22L8 -2" fill="none" stroke="currentColor" strokeWidth="2.4"/>
        </motion.g>
      </g>
    </svg>
  );
}

function FundProgress({ list }) {
  const [stage, setStage] = useState(0);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 58%', 'end 58%'] });
  useMotionValueEvent(scrollYProgress, 'change', progress => {
    if (reduce) return;
    const current = progress < .25 ? 0 : progress < .75 ? 1 : 2;
    setStage(current);
  });
  return (
    <div className={styles.progress}>
      <FundCycle active={stage}/>
    </div>
  );
}

export default function Process({ kind, title, steps }) {
  const list = useRef(null);
  return (
    <section className={styles.process} data-kind={kind}>
      <div className={`wrap ${styles.steps}`}>
        <div>
          <div className={styles.key}>
            <h2 className="title">{title}</h2>
            {kind === 'pen-pal' && <LetterRoute/>}
            {kind === 'microcredit' && <FundProgress list={list}/>}
          </div>
        </div>
        <ol ref={list}>
          {steps.map(([step, explanation], i) => (
            <li key={step}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <Reveal><h3>{step}</h3><p>{explanation}</p></Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
