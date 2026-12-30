'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowDownToLine, Plus } from 'lucide-react';
import { files } from '@/data/publications';
import styles from './trip.module.css';

const trips = [
  {
    year: '2026',
    title: 'From the hills to the coast',
    text: 'From 4 to 19 July, 33 volunteers worked with partners across Sri Lanka. Teams visited Tea Leaf Trust centres in Nanu Oya, Batticaloa, Trincomalee, Kilinochchi and Jaffna. Students developed business ideas in the Upcountry Apprentice challenge and took part in an AI hackathon.',
    note: 'The guide is an archive of the original plans. Applications have closed.',
    report: files.guide2026,
    label: '2026 trip guide (PDF)',
    image: 'cohort26',
    alt: 'Students and volunteers gathering for a photograph after the Apprentice challenge',
  },
  {
    year: '2025',
    title: 'Two teams, seven districts',
    text: 'Over 15 days, 45 volunteers travelled in two groups. Sessions ranged from building robots to drawing a Tree of Life. Students also wrote letters for pupils at a Tamil school in the UK, starting the Pen Pal pilot.',
    href: '/initiatives/pen-pal-project',
    label: 'Follow the letters',
    image: 'letters',
    alt: 'Writing a letter for the Pen Pal exchange',
  },
  {
    year: '2024',
    title: 'Staying in touch',
    text: 'The 2024 trip brought volunteers back to seven of the organisations we met in 2023 and introduced us to seven more. Teams ran health camps and career conversations, and set up video links so students and mentors could meet throughout the year.',
    report: files.report2024,
    label: '2024 trip report (PDF)',
    image: 'mentorship',
    alt: 'Preparing a projector for virtual mentorship',
  },
  {
    year: '2023',
    title: 'Our first two weeks',
    text: 'With the support of Tamil Aid, 20 volunteers made the first trip. Teachers and local teams showed us around their classrooms and centres. We ran workshops, helped with equipment and returned home with a list of things to follow up.',
    report: files.report2023,
    label: '2023 trip report (PDF)',
  },
];

export default function TripHistory() {
  const history = useRef(null);
  useEffect(() => {
    function openYear() {
      const year = document.getElementById(location.hash.slice(1));
      if (year?.tagName === 'DETAILS' && history.current?.contains(year)) {
        year.open = true;
        year.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    window.addEventListener('hashchange', openYear);
    openYear();
    return () => window.removeEventListener('hashchange', openYear);
  }, []);

  return (
    <section ref={history} className={`wrap ${styles.archive}`} id="archive">
      <div className={styles.archiveHead}>
        <h2 className="title">Past trips</h2>
        <Link className="text-link" href="/reports">Reports and resources <ArrowRight size={19}/></Link>
      </div>
      {trips.map(({ year, title, text, report, href, label, image, alt, note }, index) => (
        <details key={year} id={`trip-${year}`} open={index === 0} className={styles.year}>
          <summary><time dateTime={year}>{year}</time><h3>{title}</h3><Plus aria-hidden="true" strokeWidth={1.5}/></summary>
          <div className={styles.yearContent}>
            <div>
              <p className="lead">{text}</p>
              {note && <p>{note}</p>}
              {report
                ? <a className="text-link" href={report} download>{label} <ArrowDownToLine size={18}/></a>
                : <Link className="text-link" href={href}>{label} <ArrowRight size={18}/></Link>}
            </div>
            {image && <img src={`/field/${image}.webp`} alt={alt} width="720" height="405" loading="lazy"/>}
          </div>
        </details>
      ))}
    </section>
  );
}
