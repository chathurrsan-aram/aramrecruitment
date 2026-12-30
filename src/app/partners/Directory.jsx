'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import { partners } from '@/data/partners';
import { regions } from '@/data/regions';
import { sectors } from '@/data/sectors';
import styles from './partners.module.css';

const names = Object.fromEntries(regions.flatMap(area => [area, ...area.subRegions]).map(item => [item.id, item.name]));
const subjects = Object.fromEntries(sectors.map(item => [item.id, item.name]));
const normalise = text => text.toLowerCase().replace(/[’']/g, '').replaceAll('-', ' ').trim();
const records = partners.map(partner => {
  const places = partner.subRegions.map(id => names[id]).join(', ');
  const subject = partner.sectors.map(id => subjects[id]).join(', ');
  const searchable = normalise([partner.name, names[partner.region], places, subject,
    partner.oneLiner, partner.description].join(' '));
  return { ...partner, places, subject, searchable };
});

function Filter({ name, items, value, onChange }) {
  return (
    <label className={styles.filter}>
      <span className="sr-only">Filter by {name}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        <option value="">All {name}s</option>
        {items.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
      </select>
      <ChevronDown aria-hidden="true" size={18}/>
    </label>
  );
}

export default function Directory() {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('');
  const [topic, setTopic] = useState('');
  const matches = records.filter(partner =>
    (!area || partner.region === area) &&
    (!topic || partner.sectors.includes(topic)) &&
    partner.searchable.includes(normalise(query)));
  function reset() {
    setQuery('');
    setArea('');
    setTopic('');
  }

  return (
    <section aria-label="Partner directory" className={styles.directory}>
      <div className={styles.tools}>
        <label className={styles.search}>
          <Search aria-hidden="true" size={20}/>
          <input value={query} type="search" aria-label="Search partners" placeholder="Search by name, place or work"
            onChange={event => setQuery(event.target.value)}/>
        </label>
        <Filter name="region" items={regions} value={area} onChange={setArea}/>
        <Filter name="sector" items={sectors} value={topic} onChange={setTopic}/>
      </div>
      <div className={styles.results}>
        <p role="status">{matches.length} {matches.length === 1 ? 'partner' : 'partners'}</p>
        {(query || area || topic) && <button onClick={reset}>Clear filters</button>}
      </div>
      <ul>
        {matches.map(partner => (
          <li key={partner.id}>
            <Link className={styles.row} href={`/research?view=cards&type=partners&id=${partner.id}#entry-${partner.id}`} prefetch={false}>
              <div className={styles.place}>
                <p>{partner.places}</p>
                <p>{names[partner.region]}</p>
              </div>
              <div className={styles.data}>
                <h2>{partner.name}</h2>
                <p>{partner.oneLiner}</p>
              </div>
              <p className={styles.subject}>{partner.subject}</p>
              <ArrowUpRight size={27} strokeWidth={1.6} aria-hidden="true"/>
            </Link>
          </li>
        ))}
      </ul>
      {!matches.length && (
        <div className={styles.noMatch}>
          <h2>No partners match these filters.</h2>
          <p>Try a place name or clear one of the filters.</p>
          <button type="button" className="button" onClick={reset}>Show all partners</button>
        </div>
      )}
    </section>
  );
}
