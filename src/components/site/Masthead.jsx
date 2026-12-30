import { ArrowDown } from 'lucide-react';
import { heroVideos } from '@/lib/cloudinary';
import VideoLoop from './VideoLoop';
import styles from './masthead.module.css';

export default function Masthead() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <VideoLoop className={styles.scene} src={heroVideos.home} mobileSrc="/field/hero-mobile.mp4"
        start={4.5} poster="/field/hero.webp" label="Aram film"
        description="From the Aram trip in Sri Lanka. A group waves from a courtyard, volunteers meet students in a classroom, and the team walks through the hills."/>
      <div className={`wrap ${styles.words}`}>
        <p className={styles.motto} lang="ta">அறம் செய விரும்பு</p>
        <h1 id="hero-title">The Aram Initiative</h1>
        <p className={styles.copy}>Our generation of Tamils grew up all over the world. We want to know each other and help shape Sri Lanka’s future together.</p>
        <a className={styles.follow} href="#tagline">Our story <ArrowDown size={20} aria-hidden="true"/></a>
      </div>
    </section>
  );
}
