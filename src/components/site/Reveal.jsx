'use client';

import { useRef } from 'react';
import { motion, useInView } from 'motion/react';

export default function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -4% 0px' });
  return (
    <motion.div ref={ref} className={className} initial={false}
      animate={{ y: seen ? [16, 0] : 0 }} transition={{ duration: .65, delay, ease: [.16, 1, .3, 1] }}>
      {children}
    </motion.div>
  );
}
