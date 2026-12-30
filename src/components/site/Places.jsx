'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { places } from '@/data/places';
import { project } from '@/components/ui/map-utils';
import styles from './places.module.css';

const towns = places.map(place => {
  const [x, y] = project([place.lon, place.lat]);
  return {
    ...place, x, y,
    href: '/research?view=map&district=' + place.district + '&place=' + encodeURIComponent(place.name),
  };
});
const regions = ['North', 'East', 'Hill Country'];

export default function Places() {
  const [selected, select] = useState(towns[0]);

  return (
    <section className={styles.places} aria-labelledby="where" id="where-we-work">
      <div className={`wrap ${styles.grid}`}>
        <header>
          <h2 id="where" className="title">Where we work</h2>
          <p className="lead">We’ve spent time in these {towns.length} places across Sri Lanka. Pick a place to see who we met and what we did together.</p>
        </header>
        <figure className={styles.figure}>
          <svg aria-hidden="true" viewBox="130 10 380 590">
            <image href="/field/coast.svg" x="130" y="10" width="380" height="590"/>
            {towns.map(({ name, x, y }) =>
              <circle key={name} cx={x} cy={y} r="4.8" fill="white" stroke="#32164f" strokeWidth="1.5"/>)}
            <g key={selected.name} transform={`translate(${selected.x},${selected.y})`}>
              <circle r="15" className={styles.ring} fill="none" stroke="#ffc34d" strokeWidth="2"/>
              <circle r="7" fill="#ffc34d" stroke="#32164f" strokeWidth="2"/>
            </g>
          </svg>
          <figcaption>
            <span>{selected.name}</span>
            <p>{selected.note}</p>
            <Link href={selected.href} prefetch={false}>On the map <ArrowRight size={17}/></Link>
          </figcaption>
        </figure>
        <div className={styles.list}>
          {regions.map(group => (
            <div key={group} className={styles.region}>
              <h3 className="label">{group}</h3>
              <ul>
                {towns.filter(town => town.group === group).map(town => (
                  <li key={town.name}>
                    <Link href={town.href} prefetch={false} data-active={selected.name === town.name}
                      onFocus={() => select(town)} onPointerEnter={event => {
                        if (event.pointerType === 'mouse') select(town);
                      }}>
                      {town.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className={styles.links}>
            <Link className="text-link" href="/partners">Meet our partners <ArrowRight size={18}/></Link>
            <Link className="text-link" href="/research?view=map">Explore all districts <ArrowRight size={18}/></Link>
          </div>
        </div>
        <p className={styles.source}>Town locations from <a href="https://www.geonames.org/">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
      </div>
    </section>
  );
}
