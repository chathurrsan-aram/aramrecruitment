import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import TripAlbum from '@/components/site/TripAlbum';
import Masthead from '@/components/site/Masthead';
import NextStory from '@/components/site/NextStory';
import Reveal from '@/components/site/Reveal';
import { pageMeta } from '@/lib/site';
import { thoughtLeadership } from '@/data/community';
import styles from './home.module.css';

export const metadata = pageMeta('/', 'The Aram Initiative', 'Meet young people from the Tamil diaspora working with communities in Sri Lanka through weekly mentoring, research and annual trips.');

const places = [
  { id: 'northern', name: 'Northern Province', town: 'Jaffna' },
  { id: 'eastern', name: 'Eastern Province', town: 'Batticaloa' },
  { id: 'hill-country', name: 'Hill Country', town: 'Maskeliya' },
];

function Beginnings() {
  return (
    <section id="tagline" className={styles.begin}>
      <div className={`wrap ${styles.beginGrid}`}>
        <TripAlbum/>
        <Reveal className={styles.beginnings}>
          <h2 className={styles.opening}>Many of us grew up with our parents’ stories of Sri Lanka. We wanted to meet our own generation.</h2>
          <p className="lead">In 2023, twenty of us made the first trip. We spent two weeks with students, teachers and local organisers. On the way home, we had a question. How could we keep working together?</p>
          <div className={styles.routes}>
            <Link className="text-link" href="/trip">Inside the trip <ArrowRight size={19}/></Link>
            <Link className="text-link" href="/about">Our story <ArrowRight size={19}/></Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className={`wrap ${styles.work}`}>
      <div className={styles.intro}>
        <p className="label">What we do</p>
        <h2 className="title">Between trips</h2>
        <Link className="text-link" href="/initiatives">All initiatives <ArrowRight size={19}/></Link>
      </div>
      <div className={styles.projects}>
        <Reveal>
          <Link className={styles.feature} href="/initiatives/virtual-mentorship">
            <div><img loading="lazy" src="/field/mentorship.webp" width="886" height="568" alt="A volunteer setting up a projector for a virtual mentorship call"/></div>
            <span className="label">Weekly since 2024</span>
            <h3>Virtual Mentorship <ArrowUpRight aria-hidden="true"/></h3>
            <p>A laptop, a projector and a regular time to meet. Mentors in the diaspora run weekly sessions with young people in Sri Lanka.</p>
          </Link>
        </Reveal>
        <Reveal delay={.1}>
          <Link className={styles.feature} href="/initiatives/pen-pal-project">
            <div><img loading="lazy" src="/field/letters.webp" width="1248" height="702" alt="A blue pen moving across a fresh page in a notebook"/></div>
            <span className="label">Completed pilot · 2025</span>
            <h3>Pen Pal Project <ArrowUpRight aria-hidden="true"/></h3>
            <p>Children in Sri Lanka and the UK wrote to each other in Tamil. Practising the language meant writing to a friend.</p>
          </Link>
        </Reveal>
      </div>
      <Link className={styles.partner} href="/initiatives/microcredit-eastern-province">
        <span className="label">Partner programme</span>
        <h3>Vanni Hope’s revolving fund</h3>
        <ArrowUpRight size={30} strokeWidth={1.6} aria-hidden="true"/>
      </Link>
    </section>
  );
}

function Geography() {
  return (
    <section className={styles.geography}>
      <div className={`wrap ${styles.geoGrid}`}>
        <Reveal className={styles.geoCopy}>
          <p className="label">From our field notes</p>
          <h2 className="title">Where we work</h2>
          <p className="lead">We’ve worked in 16 locations across Sri Lanka. Find the organisations we’ve met and read what volunteers learnt from them.</p>
          <Link className="button light" href="/research">Explore the map <ArrowRight size={19}/></Link>
        </Reveal>
        <div className={styles.island}>
          <img src="/field/coast.svg" alt="" width="380" height="590" loading="lazy"/>
          {places.map(({id, name, town}, index) => (
            <Link key={id} href={`/research?view=map&region=${id}`} className={styles['place' + index]}>
              <span aria-hidden="true"/>
              <div><b>{town}</b><small>{name}</small></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Writing() {
  const article = thoughtLeadership[0];
  return (
    <section className={`wrap ${styles.writing}`}>
      <div className={styles.image}>
        <img loading="lazy" src="/field/hills.webp" width="1920" height="1080" alt="Clouds hanging above the forested hills in Sri Lanka"/>
      </div>
      <Reveal>
        <p className="label">Aram Research &amp; Insights</p>
        <h2 className="title">A quiet revolution</h2>
        <p className="lead">In Maskeliya and Mullaitivu, women meet each week to pool their savings. How do they decide what to lend, and to whom?</p>
        <p className={styles.byline}>By {article.authors.slice(0, 2).join(', ')} and {article.authors[2]}</p>
        <Link href="/research/insights" className="text-link">Read the story <ArrowRight size={19}/></Link>
      </Reveal>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Masthead/>
      <Beginnings/>
      <Work/>
      <Geography/>
      <Writing/>
      <NextStory href="/join" label="Join Aram" tone="sun">Volunteer with Aram</NextStory>
    </>
  );
}
