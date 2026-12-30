import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { communityEvents, upcomingEvents, eventDate } from '@/data/community';
import { pageMeta, social } from '@/lib/site';
import NextStory from '@/components/site/NextStory';
import Reveal from '@/components/site/Reveal';
import styles from './events.module.css';

export const dynamic = 'force-dynamic';
export const metadata = pageMeta('/community/events', 'Community events', 'Find upcoming Aram events and look back at our workshop on Tamil identity with Debatable in London.');

export default function EventsPage() {
  // eslint-disable-next-line react-hooks/purity -- This dynamic server page filters events at request time.
  const events = upcomingEvents(communityEvents, Date.now());
  const instagram = social.find(item => item.label === 'Instagram');
  return (
    <>
      <header className={styles.hero}>
        <div className={`wrap ${styles.head}`}>
          <h1 className="display">Aram community</h1>
          <p className="lead">Meet other people in the Tamil diaspora, talk about what connects us to Sri Lanka and bring an idea of your own.</p>
        </div>
        <img fetchPriority="high" src="/field/workshop-table.webp" width="1454" height="582"
          alt="Small groups talking around a table at Aram’s London workshop on Tamil identity"/>
      </header>
      <section className={`wrap ${styles.upcoming}`} data-empty={!events.length} id="upcoming">
        <h2>Upcoming events</h2>
        {events.length ? (
          <div>
            {events.map(event => (
              <article key={event.id}>
                <time dateTime={event.startsAt}>{eventDate(event)}</time>
                <h3>{event.title}</h3>
                <p>{event.location}</p><p>{event.description}</p>
                <a className="text-link" href={event.url}>Event details and booking <ArrowUpRight size={17}/></a>
              </article>
            ))}
          </div>
        ) : (
          <div>
            <p className="lead">We’ll post our next date here and on Instagram once it’s confirmed.</p>
            <a className="text-link" href={instagram.href}>Follow @aram.initiative <ArrowUpRight size={18}/></a>
          </div>
        )}
      </section>
      <section className={styles.past}>
        <div className={`wrap ${styles.workshop}`}>
          <figure>
            <img loading="lazy" width="1680" height="946" src="/field/identity.webp"
              alt="Heritage and inheritance, the opening theme on the workshop screen"/>
            <figcaption>Aram × Debatable · London · <time dateTime="2026-11-15">15 November 2026</time></figcaption>
          </figure>
          <Reveal>
            <p className="label">Past event</p>
            <h2 className="title">What does being Tamil mean to you?</h2>
            <p>In November we got together with Debatable in London for a debate and workshop on Tamil identity. We started with heritage and inheritance.</p>
            <p>For some of us, our first connection to Sri Lanka was a language we spoke at home. For others it was through relatives, stories or a visit. What do we choose to pass on?</p>
            <Link className="text-link" href="/about">How Aram started <ArrowRight size={18}/></Link>
          </Reveal>
        </div>
      </section>
      <NextStory href="/join#events-lead" label="Volunteer as Events Lead">Help plan the next event</NextStory>
    </>
  );
}
