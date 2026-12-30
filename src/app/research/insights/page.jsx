import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { thoughtLeadership } from '@/data/community';
import { pageMeta } from '@/lib/site';
import NextStory from '@/components/site/NextStory';
import styles from './insights.module.css';

const article = thoughtLeadership[0];

export const metadata = pageMeta('/research/insights', 'A quiet revolution', 'An Aram Research & Insights essay about the women who organise their own savings and lending groups in Maskeliya and Mullaitivu.');

const locations = [
  { name: 'Maskeliya', district: 'NW', area: 'Hill Country', text: 'Women on the tea estates fit group meetings and small businesses around their work on the estates.' },
  { name: 'Mullaitivu', district: 'MP', area: 'Northern Province', text: 'In the North, women organise self-help groups with The Economic Nest and use small loans to finance their work.' },
];

export default function InsightsPage() {
  return (
    <>
      <article>
        <header className={`wrap ${styles.heading}`}>
          <Link href="/research" className={styles.back}><ArrowLeft size={17}/> Research and field notes</Link>
          <div className={styles.mast}>
            <p>{article.publication}</p>
            <time dateTime={article.publishedAt}>26 December 2024</time>
          </div>
          <h1 className="display">A quiet revolution</h1>
          <p className={styles.standfirst}>How women in Maskeliya and Mullaitivu decide what to save, who can borrow and how to keep track of every rupee.</p>
          <p className={styles.authors}>By {article.authors[0]}, {article.authors[1]} and {article.authors[2]}</p>
        </header>
        <div className={styles.landscape}>
          <img src="/field/hills.webp" alt="Mist above the river and forested slopes in Sri Lanka’s Hill Country"
            width="1920" height="1080" fetchPriority="high"/>
        </div>
        <div className={`wrap ${styles.excerpt}`}>
          <aside>
            <p lang="ta">குழு</p>
            <p>Kulu</p>
            <p>Tamil for “group”</p>
          </aside>
          <div>
            <p>A woman adds her savings to the pot. The amount goes into her own book, then into the group’s ledger. Everyone in the room can follow the transaction.</p>
            <p>In 2024, three Aram writers visited women who meet every week to save together. The bookkeeping is part of a bigger story about who decides how money moves through a community.</p>
            <p>Their essay follows two groups in different parts of Sri Lanka and looks at how women share responsibility for decisions, from leading a meeting to approving a loan.</p>
            <a href={article.url} className="button">Read the full essay on Substack <ArrowUpRight size={19}/></a>
          </div>
        </div>
        <section className={`wrap ${styles.locations}`}>
          <h2>Places in the essay</h2>
          {locations.map(({name, district, area, text}) => (
            <Link key={district} href={`/research?view=map&district=${district}&place=${encodeURIComponent(name)}`}>
              <div><span className="label">{area}</span><h3>{name}</h3></div>
              <p>{text}</p>
              <ArrowRight aria-hidden="true" size={28} strokeWidth={1.55}/>
            </Link>
          ))}
          <a href="https://aramresearchinsights.substack.com/" className="text-link">
            More from Aram Research &amp; Insights <ArrowUpRight size={18}/>
          </a>
        </section>
      </article>
      <NextStory href="/research?view=cards" label="Research index">Browse our field notes</NextStory>
    </>
  );
}
