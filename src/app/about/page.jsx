import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { timelineEvents } from '@/data/timeline';
import NextStory from '@/components/site/NextStory';
import Reveal from '@/components/site/Reveal';
import styles from './about.module.css';

const approach = [
  {
    title: 'Discovery',
    copy: 'Before each trip, we ask local teams what they are already working on. We plan workshops together, then spend time in the places where those plans have to work. That can mean sitting in on a class or following a student team as they test a business idea.',
    href: '/trip',
    action: 'Join us on the road',
  },
  {
    title: 'Research and insights',
    copy: 'Volunteers write down what they see and hear, including the questions they leave with. Our map connects those notes to places and partners. In our essays, we take a closer look at one subject, such as how women organise their own savings groups.',
    href: '/research',
    action: 'Explore the field notes',
  },
  {
    title: 'Long-term initiatives',
    copy: 'A video call is only useful if somebody is there at both ends. Local staff get the room ready, volunteers prepare a session and students tell us what they want to cover next. We look for work that people on both sides can keep up.',
    href: '/initiatives',
    action: 'See our initiatives',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className={`wrap ${styles.intro}`}>
        <div>
          <p className="label">About Aram</p>
          <h1 className="display">It started in a group chat.</h1>
        </div>
        <p className="lead">A few friends in the UK wanted to get to know Sri Lanka for themselves. Four trips later, our group includes students and young professionals across the Tamil diaspora.</p>
      </section>
      <div className={styles.pair}>
        <img src="/field/smile.webp" alt="Two women sharing a smile during an Aram workshop" fetchPriority="high" width="1280" height="720"/>
        <img src="/field/road.webp" alt="Students walking uphill together on a road in Nanu Oya" width="1680" height="946"/>
      </div>
      <section className={`wrap ${styles.story}`}>
        <h2 className="title">The places our parents left</h2>
        <Reveal className={styles.storyCopy}>
          <p>Many of our parents left the North, the East and the Hill Country of Sri Lanka during the war. They built lives abroad, kept in touch with family and sent money home.</p>
          <p>We grew up knowing the names of towns and villages. We could picture the roads our parents walked to school. But how many of us knew anyone our age walking those roads today?</p>
          <p>In January 2023, a group of us started planning a trip. We wanted to meet other young people, find out what they cared about and see what we could work on together.</p>
          <p>That group became the Aram Initiative, the youth arm of <a href="https://tamilaid.org/">Tamil Aid</a>, a registered UK charity. Today Aram has about 150 members and more than 600 people have donated to our work.</p>
        </Reveal>
      </section>
      <section className={styles.name}>
        <div className={`wrap ${styles.nameGrid}`}>
          <p className="label">Our name</p>
          <div>
            <h2 lang="ta">அறம் செய விரும்பு</h2>
            <p>Aram Seya Virumbu</p>
            <p>The desire to do good.</p>
          </div>
          <p>We take our name from the opening line of the Tamil poet Avvaiyar’s <cite>Aathichoodi</cite>. Many of us learnt it as children. Aram is our way of putting it into practice.</p>
        </div>
      </section>
      <section className={`wrap ${styles.approach}`}>
        <div>
          <h2 className="title">How we work</h2>
          <img loading="lazy" src="/field/planning.webp" alt="Volunteers talking through a proposal at a planning session in London" width="1680" height="946"/>
        </div>
        <div className={styles.methods}>
          {approach.map(({title, copy, href, action}, i) => (
            <details key={title} open={i === 0} name="approach">
              <summary>{title} <Plus aria-hidden="true"/></summary>
              <div>
                <p>{copy}</p>
                <Link className="text-link" href={href}>{action} <ArrowRight size={18}/></Link>
              </div>
            </details>
          ))}
        </div>
      </section>
      <section className={styles.history}>
        <div className={`wrap ${styles.timeline}`}>
          <div><h2 className="title">Our story so far</h2></div>
          <ol>
            {timelineEvents.map(({date, title, description, href, link}) => (
              <li key={date}>
                <time dateTime={date}>{date}</time>
                <Reveal>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  {href && <Link className="text-link" href={href}>{link} <ArrowRight size={18}/></Link>}
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <NextStory href="/partners" label="Our partners" tone="purple">Meet the teams in Sri Lanka</NextStory>
    </>
  );
}
