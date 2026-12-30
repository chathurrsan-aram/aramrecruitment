'use client';

import Link from 'next/link';
import { ArrowDown, Map as MapIcon } from 'lucide-react';
import VideoLoop from '@/components/site/VideoLoop';
import Search from './Search';
import styles from './opening.module.css';

export default function ResearchOpening({ navigate }) {
  function jump(event, view, section) {
    event.preventDefault();
    navigate({ view, q: null, sector: null, id: null, region: null, district: null, type: null }, section);
  }

  return (
    <section className={styles.opening} aria-labelledby="research-title">
      <div className={styles.parallax}>
        <VideoLoop className={styles.film} src="/field/research.mp4" mobileSrc="/field/research-mobile.mp4"
          label="Hill Country film" poster="/field/hills.webp"
          description="Mist drifts over a river between forested slopes in Sri Lanka’s Hill Country." />
      </div>
      <div className={'wrap ' + styles.intro}>
        <h1 id="research-title">Research <span>&amp; Insights</span></h1>
        <p>On trips to Sri Lanka, we ask people what they’d like to change. Their answers shape the projects we work on together.</p>
        <Search opening navigate={navigate} />
      </div>
      <div className={styles.ways}>
        <Link className="button" prefetch={false} href="/research?view=map#district-map"
          onNavigate={event => jump(event, 'map', 'district-map')}>
          <MapIcon size={19} aria-hidden="true" /> Explore the map <ArrowDown size={18} aria-hidden="true"/>
        </Link>
        <Link prefetch={false} href="/research?view=cards#research-index"
          onNavigate={event => jump(event, 'cards', 'research-index')}>
          Read field notes <ArrowDown size={18} aria-hidden="true"/>
        </Link>
      </div>
    </section>
  );
}
