'use client';

import { usePathname } from 'next/navigation';
import { MotionConfig } from 'motion/react';
import Navbar from './nav';
import Footer from './footer';

export default function LayoutShell({ children }) {
  const pathname = usePathname();
  if (/^\/(members|p1)(\/|$)/.test(pathname)) return children;

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: .38, ease: [.2, .75, .17, 1] }}>
      <div className="public-site">
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
