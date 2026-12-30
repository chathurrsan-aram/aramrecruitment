import Opening from '@/components/site/Opening';
import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { timelineEvents } from '@/data/timeline';
import NextStory from '@/components/site/NextStory';
import Reveal from '@/components/site/Reveal';
import styles from './about.module.css';

const approach = [
  {
    title: 'The trip',
    copy: 'Before each trip, we ask local teams what they are already working on. We plan workshops together, then spend time in the places where those plans have to work. That can mean sitting in on a class or following a student team as they test a business idea.',
    href: '/trip',
    action: 'Follow the trip',
  },
  {
    title: 'Research and insights',
    copy: 'Volunteers write down what they see and hear, including the questions they leave with. Our map connects those notes to places and partners. In our essays, we take a closer look at one subject, such as how women organise their own savings groups.',
    href: '/research',
    action: 'Read the field notes',
  },
  {
    title: 'Long-term initiatives',
    copy: 'A video call is only useful if somebody is there at both ends. Local staff get the room ready, volunteers prepare a session and students tell us what they want to cover next. We look for work that people on both sides can keep up.',
    href: '/initiatives',
    action: 'Our initiatives',
  },
];

export default function AboutPage() {
  return (
    <>
      <Opening title="Why Aram exists" image="dinner" focus="45% 45%"
        alt="Volunteers gather under the palms for a meal served on banana leaves at iGrow" jump="#story" action="How we got here" color="orchid">
        Our parents stayed connected to Sri Lanka through people they knew. We started Aram so our generation could build those relationships for ourselves.
      </Opening>
      <section id="story" className={`wrap ${styles.story}`}>
        <h2 className="title">The places our parents left</h2>
        <Reveal className={styles.storyCopy}>
          <p>Many of our parents left the North, the East and the Hill Country of Sri Lanka during the war and the Tamil genocide. They built lives abroad, kept in touch with family and sent money home.</p>
          <p>We grew up knowing the names of towns and villages. We could picture the roads our parents walked to school. But how many of us knew anyone our age walking those roads today?</p>
          <p>In January 2023, a group of us started planning a trip. We wanted to meet other young people, find out what they cared about and see what we could work on together.</p>
          <p>That group became the Aram Initiative, the youth arm of <a href="https://tamilaid.org/">Tamil Aid</a>, a registered UK charity. Today our community includes young people in Sri Lanka and across the Tamil diaspora.</p>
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
          <img loading="lazy" src="/field/smile.webp" alt="Two women share a smile during a workshop" width="1680" height="946"/>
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
      <NextStory href="/trip" label="The Aram trip" tone="purple">Follow our journey through Sri Lanka</NextStory>
    </>
  );
}
