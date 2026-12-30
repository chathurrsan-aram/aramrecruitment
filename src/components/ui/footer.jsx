import Link from 'next/link';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { navigation, resources, social } from '@/lib/site';
import styles from './chrome.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.footHeading}>
          <Link href="/" aria-label="Aram Initiative home">
            <img loading="lazy" src="/field/logo.webp" alt="Aram Initiative" width="365" height="299" />
          </Link>
          <a href="#main" className={styles.top}>Back to top <ArrowUp aria-hidden="true" size={18}/></a>
        </div>
        <div className={styles.footBody}>
          <div className={styles.invite}>
            <p lang="ta">அறம் செய விரும்பு</p>
            <p>The desire to do good.</p>
            <a href="mailto:hello@aram.org.uk">hello@aram.org.uk <ArrowUpRight size={18}/></a>
          </div>
          <nav aria-label="Explore">
            <p className="label">Explore</p>
            {[...navigation, ...resources].map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </nav>
          <nav aria-label="Get involved">
            <p className="label">Get involved</p>
            <Link href="/join">Join Aram</Link>
            <Link href="/initiatives/virtual-mentorship">Mentorship</Link>
            <Link href="/research/insights">Writing</Link>
            <Link href="/members">Members <small>Coming soon</small></Link>
          </nav>
          <nav aria-label="Social media">
            <p className="label">Follow</p>
            {social.map(({ href, label }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                {label} <ArrowUpRight aria-hidden="true" size={15}/>
              </a>
            ))}
          </nav>
        </div>
        <div className={styles.colophon}>
          <p>© {new Date().getFullYear()} The Aram Initiative</p>
          <div className={styles.support}>
            <a href="https://tamilaid.org/">
              <img loading="lazy" src="/field/tamil-aid.webp" width="87" height="44" alt="Tamil Aid"/>
            </a>
            <a href="https://register-of-charities.charitycommission.gov.uk/en/charity-search/-/charity-details/4014211/charity-overview">
              Supported by Tamil Aid <span>UK charity 1108660</span> <ArrowUpRight size={15}/>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
