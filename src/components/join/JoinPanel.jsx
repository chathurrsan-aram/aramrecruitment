'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, X } from 'lucide-react';
import styles from '@/app/join/join.module.css';

export function JoinPanel({ open, onDismiss, label, title, onBack, action, children }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const scrollArea = useRef(null);
  const titleId = useId();
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    if (!open) return;
    if (!dialog.current.open) dialog.current.showModal();
    scrollArea.current.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [open, title]);

  function finish() {
    if (!open && dialog.current?.open) {
      dialog.current.querySelector('video')?.pause();
      dialog.current.close();
    }
  }

  return (
    <motion.dialog
      ref={dialog}
      className={styles.panel}
      aria-labelledby={titleId}
      data-active={open}
      initial={false}
      animate={{ x: open ? 0 : 18, opacity: open ? 1 : 0 }}
      transition={{ duration: reduce ? 0 : open ? .36 : .24, ease: [.2, .75, .17, 1] }}
      onAnimationComplete={finish}
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}
    >
      <div className={styles.panelBar}>
        {onBack ? (
          <button type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden /> Back to role</button>
        ) : <span className="label">{label}</span>}
        <button type="button" onClick={onDismiss}>Close <X size={19} aria-hidden /></button>
      </div>
      <div className={styles.panelBody} ref={scrollArea}>
        <h2 className={styles.panelHeading} id={titleId} ref={heading} tabIndex={-1}>{title}</h2>
        {children}
      </div>
      {action && <div className={styles.panelAction}>{action}</div>}
    </motion.dialog>
  );
}

export function NoteButton({ children }) {
  const [status, setStatus] = useState('unopened');
  return (
    <>
      <button
        type="button"
        className="text-link"
        aria-haspopup="dialog"
        onClick={event => { event.currentTarget.focus({ preventScroll: true }); setStatus('open'); }}
      >
        Read our note <ArrowUpRight size={18} aria-hidden />
      </button>
      <JoinPanel open={status === 'open'} onDismiss={() => setStatus('closed')} label="How we work" title="A note from the team">
        {status !== 'unopened' && children}
      </JoinPanel>
    </>
  );
}
