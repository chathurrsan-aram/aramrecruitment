import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { heroVideos } from '@/lib/cloudinary';
import VideoLoop from './VideoLoop';
import styles from './masthead.module.css';

export default function Masthead() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <VideoLoop className={styles.scene} src={heroVideos.home} mobileSrc="/field/hero-mobile.mp4"
        start={4.5} poster="/field/hero.webp" label="Aram film"/>
      <div className={`wrap ${styles.words}`}>
        <p className={styles.motto} lang="ta">அறம் செய விரும்பு</p>
        <h1 id="hero-title">Closer to home.</h1>
        <p className={styles.copy}>We’re the Aram Initiative. We connect young people in the Tamil diaspora with communities in Sri Lanka through mentoring, research and annual trips.</p>
        <Link className="button light" href="/initiatives">Explore our work <ArrowRight size={20} aria-hidden="true"/></Link>
      </div>
    </section>
  );
}
