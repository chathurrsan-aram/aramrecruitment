'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownToLine, ArrowRight, ArrowUpRight } from 'lucide-react';
import { files } from '@/data/publications';
import styles from './reports.module.css';

const publications = [
  {
    id: 'report2024', year: '2024', type: 'Annual report', title: '2024 trip report',
    text: 'From Colombo to Jaffna, the team returned to seven partners and met seven more. Read about the visits, projects and spending.',
    pages: 35, size: '1.7 MB',
  },
  {
    id: 'report2023', year: '2023', type: 'Annual report', title: '2023 trip report',
    text: 'Twenty volunteers, two weeks and the first conversations with local partners. Includes the funding breakdown and plans for a return visit.',
    pages: 29, size: '779 KB',
  },
  {
    id: 'roles', year: '2026', type: 'Volunteering', title: 'Volunteer roles for 2026–27',
    text: 'Compare the responsibilities, skills and weekly commitments for all twelve open roles.',
    pages: 14, size: '347 KB',
  },
  {
    id: 'impact', year: '2026', type: 'Trip archive', title: 'How we organise our impact',
    text: 'The six teams behind the 2026 trip explain their aims, previous work and ideas for new projects.',
    pages: 8, size: '474 KB',
  },
  {
    id: 'guide2026', year: '2026', type: 'Trip archive', title: '2026 trip guide and FAQ',
    text: 'The original plans for selection, travel and costs. Applications closed on 19 January 2026.',
    pages: 6, size: '324 KB',
  },
  {
    id: 'letters', year: '2025', type: 'Project story', title: 'Letters from the 2025 trip',
    text: 'Follow the Pen Pal exchange between a children’s home in Sri Lanka and a Tamil school in the UK.',
    href: '/initiatives/pen-pal-project',
  },
];
const years = ['All years', '2026', '2025', '2024', '2023'];

export default function Archive() {
  const [year, setYear] = useState(years[0]);
  const [current, setCurrent] = useState(null);
  const list = publications.filter(item => year === years[0] || item.year === year);
  const preview = list.find(item => item.id === current) || list[0];

  return (
    <section className={styles.collection} aria-label="Publications">
      <div className={styles.filters} role="group" aria-label="Filter by year">
        {years.map(item => (
          <button type="button" key={item} aria-pressed={item === year}
            onClick={() => { setYear(item); setCurrent(null); }}>
            {item}
          </button>
        ))}
        <span role="status">{list.length} {list.length === 1 ? 'resource' : 'resources'}</span>
      </div>
      <div className={styles.body}>
        <div className={styles.preview} aria-hidden="true">
          <motion.img src={`/field/${preview.id}.webp`} key={preview.id} alt=""
            initial={{ opacity: .7, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}/>
        </div>
        <ul>
          {list.map(({ id, year, type, title, text, pages, size, href }, i) => (
            <li key={id} onMouseEnter={() => setCurrent(id)} onFocus={() => setCurrent(id)}>
              <article>
                <div className={styles.pub}>
                  <img src={`/field/${id}.webp`} alt="" loading={i < 2 ? 'eager' : 'lazy'}/>
                  <div>
                    <span className="label">{year} · {type}</span>
                    <h2>
                      {href ? <Link href={href}>{title} <ArrowRight aria-hidden="true"/></Link>
                        : <a href={files[id]}>{title} <ArrowUpRight aria-hidden="true"/><span className="sr-only"> (PDF)</span></a>}
                    </h2>
                  </div>
                </div>
                <p>{text}</p>
                {href ? <Link className="text-link" href={href}>Read the story <ArrowRight size={17}/></Link> : (
                  <div className={styles.actions}>
                    <a className="text-link" href={files[id]} download>
                      <span>Download PDF<span className="sr-only">, {title}</span></span> <ArrowDownToLine size={17}/>
                    </a>
                    <span>{pages} pages · {size}</span>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
