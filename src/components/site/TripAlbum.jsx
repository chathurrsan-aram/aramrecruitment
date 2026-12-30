'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import styles from './album.module.css';

const frames = [
  { file: 'road', caption: 'Nanu Oya, Hill Country', alt: 'A group walks together on a winding green road in the hills', position: '63%' },
  { file: 'judge', caption: 'Tea Leaf Trust, Nanu Oya', alt: 'Students discussing their business plan with an Aram volunteer', position: '63%' },
  { file: 'meal', caption: 'Setting out lunch, 2026', alt: 'Serving a shared meal on a long banana leaf', position: '30%' },
  { file: 'friends', caption: 'After the presentations', alt: 'Friends celebrating together in a classroom', position: '50%' },
];

export default function TripAlbum() {
  const [[index, direction], setSlide] = useState([0, 1]);
  const album = useRef(null);
  const start = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: album, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-3.4%', '3.4%']);
  const photo = frames[index];

  function step(dir) {
    setSlide(([current]) => [(current + dir + frames.length) % frames.length, dir]);
  }

  function swipe(event) {
    if (start.current?.id !== event.pointerId) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.4)) step(dx < 0 ? 1 : -1);
  }

  return (
    <section className={styles.album} ref={album} aria-label="Photographs from Aram" aria-roledescription="carousel"
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <div className={styles.print} onPointerDown={event => {
        if (!event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }} onPointerCancel={() => { start.current = null; }} onPointerUp={swipe}>
        <motion.div className={styles.layer} style={{ '--album-offset': y }}>
          <AnimatePresence initial={false}>
            <motion.img key={photo.file} src={`/field/${photo.file}.webp`} width="1680" height="946" draggable={false}
              loading="lazy" alt={photo.alt} style={{ objectPosition: photo.position + ' center' }}
              initial={reduced ? false : { clipPath: direction > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', scale: 1.04 }}
              animate={{ clipPath: 'inset(0 0% 0 0%)', scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : .54, ease: [.2, .75, .17, 1] }}/>
          </AnimatePresence>
        </motion.div>
      </div>
      <div className={styles.controls}>
        <p aria-live="polite" aria-atomic="true">
          <span>{index + 1} <span aria-hidden="true">/</span><span className="sr-only">of</span> {frames.length}</span>
          {photo.caption}
        </p>
        <button type="button" aria-label="Previous photograph" onClick={() => step(-1)}><ArrowLeft size={22}/></button>
        <button type="button" aria-label="Next photograph" onClick={() => step(1)}><ArrowRight size={22}/></button>
      </div>
    </section>
  );
}
