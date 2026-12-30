import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import NextStory from '@/components/site/NextStory';
import Directory from './Directory';
import styles from './partners.module.css';

export default function PartnersPage() {
  return (
    <>
      <div className="wrap">
        <header className={styles.head}>
          <div>
            <p className="label">Working together</p>
            <h1 className="display">Our partners</h1>
            <p className="lead">Meet the organisations and community groups we’ve worked with or visited in Sri Lanka. Each profile opens alongside our field notes.</p>
            <Link className="text-link" href="/research">Explore the map <ArrowRight size={18}/></Link>
          </div>
          <figure>
            <img width="1680" height="946" fetchPriority="high" src="/field/judge.webp"
              alt="The group in discussion during the final day of the Apprentice challenge"/>
            <figcaption>With Tea Leaf Trust in Nanu Oya, 2026.</figcaption>
          </figure>
        </header>
        <Directory/>
      </div>
      <NextStory href="/initiatives" label="Our work" tone="purple">Explore the projects</NextStory>
    </>
  );
}
