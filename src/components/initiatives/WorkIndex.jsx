'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ChevronDown, Plus, Search } from 'lucide-react';
import { sectors } from '@/data/sectors';
import ActivityNotes from './ActivityNotes';
import ProjectMedia from './ProjectMedia';
import styles from './projects.module.css';

const subject = Object.fromEntries(sectors.map(({ id, name }) => [id, name]));
const choices = [
  ['all', 'All sectors'], ['education', 'Education'], ['wellbeing', 'Wellbeing'],
  ['economic-dev', 'Economic development'], ['healthcare', 'Healthcare'],
  ['sen', 'Special educational needs'], ['technology', 'Technology'],
];

function Projects({ projects }) {
  if (!projects.length) return null;
  return (
    <section className={styles.list} aria-label="Projects">
      {projects.map((project, index) => (
        <article key={project.slug} id={project.anchor} className={styles.project}>
          <div className={styles.picture}>
            <ProjectMedia project={project} priority={index === 0}/>
          </div>
          <div className={styles.blurb}>
            <span className="label">{subject[project.sector]} · {project.status}</span>
            <h2>{project.title}</h2>
            <p>{project.summary}</p>
            <Link className="text-link" href={`/initiatives/${project.slug}`}>
              <span>Read the story<span className="sr-only"> of {project.title}</span></span>
              <ArrowRight size={19}/>
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

function Activities({ activities }) {
  const [query, setQuery] = useState('');
  const matches = activities.filter(activity =>
    [activity.title, ...activity.locations, activity.whatIsIt, subject[activity.sector]]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    function openActivity() {
      const node = document.getElementById(location.hash.slice(1));
      if (node?.matches('details[name="workshop"]')) {
        node.open = true;
        node.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    openActivity();
    window.addEventListener('hashchange', openActivity);
    return () => window.removeEventListener('hashchange', openActivity);
  }, []);

  return (
    <section className={styles.activities} id="activities" aria-labelledby="activities-title">
      <div className={styles.heading}>
        <div>
          <h2 className="title" id="activities-title">Trip activities</h2>
          <p>Open an activity to see who led it, what to bring and what the team learnt. Some entries are short notes from the trip.</p>
        </div>
        <label className={styles.search}>
          <Search size={21} aria-hidden="true"/>
          <input type="search" placeholder="Search workshops or places" aria-label="Search activities by workshop or place" value={query}
            onChange={event => setQuery(event.target.value)}/>
        </label>
      </div>
      <p className={styles.count} role="status">{matches.length} {matches.length === 1 ? 'activity' : 'activities'}</p>
      {!matches.length && (
        <div className={styles.noResult}>
          <p>No activities match your search in this sector.</p>
          <button className="text-link" onClick={() => setQuery('')}>Clear search <ArrowRight size={18}/></button>
        </div>
      )}
      {matches.map(activity => (
        <details key={activity.id} id={activity.id} name="workshop" className={styles.activity}>
          <summary>
            <span>{subject[activity.sector]}</span>
            <h3>{activity.title}</h3>
            <Plus size={25} strokeWidth={1.6} aria-hidden="true"/>
          </summary>
          <ActivityNotes activity={activity}/>
        </details>
      ))}
    </section>
  );
}

export default function WorkIndex({ projects, activities }) {
  const [sector, setSector] = useState('all');
  const visible = item => sector === 'all' || item.sector === sector;
  const selected = projects.filter(visible);
  const workshops = activities.filter(visible);
  return (
    <div className="wrap">
      <div id="projects" className={styles.filters}>
        <label>
          <span className="sr-only">Filter by sector</span>
          <select value={sector} onChange={event => setSector(event.target.value)}>
            {choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true"/>
        </label>
        {sector !== 'all' && <button type="button" className={styles.reset} onClick={() => setSector('all')}>Reset</button>}
        <div className={styles.results} role="status">
          {selected.length > 0 && <span>{selected.length} {selected.length === 1 ? 'project' : 'projects'}</span>}
          {workshops.length > 0 && <a href="#activities">{workshops.length} trip activities <ArrowDown size={16} aria-hidden="true"/></a>}
        </div>
      </div>
      <Projects projects={selected}/>
      {workshops.length > 0 && <Activities key={sector} activities={workshops}/>}
    </div>
  );
}
