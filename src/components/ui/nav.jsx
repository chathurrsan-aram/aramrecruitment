'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { navigation, resources } from '@/lib/site';
import DesignSwitch from './DesignSwitch';
import styles from './chrome.module.css';

const extras = [
  ...resources,
  { href: '/research/insights', label: 'Writing' },
  { href: '/members', label: 'Members · Coming soon' },
];

function Logo() {
  return (
    <Link href="/" className={styles.logo} aria-label="Aram Initiative home">
      <img src="/field/logo.webp" width="365" height="299" alt="Aram Initiative" />
    </Link>
  );
}

function Menu() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const node = dialog.current;
    const breakpoint = window.matchMedia('(min-width: 1000px)');
    function closeOnDesktop() {
      if (breakpoint.matches) node.close();
    }
    breakpoint.addEventListener('change', closeOnDesktop);
    return () => breakpoint.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <>
      <button type="button" className={styles.toggle} aria-label="Open menu" aria-expanded={open}
        aria-haspopup="dialog" aria-controls="site-menu" onClick={() => {
          dialog.current.showModal();
          setOpen(true);
        }}>
        <span/><span/>
      </button>
      <dialog className={styles.menu} ref={dialog} aria-label="Site menu"
        id="site-menu" onClose={() => setOpen(false)} onClick={event => {
          if (event.target.closest('a')) dialog.current.close();
        }}>
        <div className={styles.menuTop}>
          <Logo/>
          <button type="button" onClick={() => dialog.current.close()} aria-label="Close menu">
            <X size={30} strokeWidth={1.6}/>
          </button>
        </div>
        <nav aria-label="Mobile navigation">
          {[...navigation, { href: '/join', label: 'Join Aram' }].map(({href, label}, i) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
              style={{ '--order': i }}>{label}<ArrowRight size={23}/></Link>
          ))}
        </nav>
        <div className={styles.menuMore}>
          {extras.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </div>
      </dialog>
    </>
  );
}

export default function Navbar({ review }) {
  const pathname = usePathname();
  const overlay = review !== 'v2' && ['/', ...navigation.map(item => item.href), '/join', '/partners', '/reports'].includes(pathname);
  const bar = useRef(null);

  useEffect(() => {
    if (!overlay) return undefined;
    const header = bar.current;
    const update = () => header.toggleAttribute('data-scrolled', window.scrollY > 36);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      header.removeAttribute('data-scrolled');
    };
  }, [overlay]);

  return (
    <header ref={bar} className={`${styles.header} ${overlay ? styles.overlay : ''}`}>
      <div className={`wrap ${styles.bar}`} data-review={review ? true : undefined}>
        <div className={styles.brand}>
          <Logo />
          <DesignSwitch mode={review} />
        </div>
        <nav aria-label="Main navigation" className={styles.desktop}>
          {navigation.map(({ href, label }) => (
            <Link key={href} href={href}
              aria-current={pathname === href ? 'page' : pathname.startsWith(href + '/') ? 'location' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <Link href="/join" className={`button ${styles.join}`} aria-label="Join Aram" aria-current={pathname === '/join' ? 'page' : undefined}>
            <span>Join<span className={styles.name}> Aram</span></span> <ArrowRight size={18} aria-hidden="true"/>
          </Link>
          <Menu key={pathname}/>
        </div>
      </div>
    </header>
  );
}
