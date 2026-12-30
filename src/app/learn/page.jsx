import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { pageMeta, social } from '@/lib/site';
import Opening from '@/components/site/Opening';
import Film from '@/components/site/Film';
import NextStory from '@/components/site/NextStory';
import styles from './learn.module.css';

export const metadata = pageMeta('/learn', 'Learn with Aram', 'Watch short films from Sri Lanka, learn how local groups work and read lessons from Aram volunteers and their partners.');

const questions = [
  {
    title: 'Who decides how savings are spent?',
    text: 'In a group we visited in Mullaitivu, women pooled small sums of money. To borrow from the pot, a member had to explain what she needed to the other women. The group knew the family and could weigh up the request together.',
    href: '/research/insights', link: 'Read A Quiet Revolution',
  },
  {
    title: 'What happens when a donated tablet breaks?',
    text: 'A student told us hers stopped working after two months. There was nobody nearby to fix it. When we talk about equipment now, we ask who will show people how to use it and where they can take it for repairs.',
    href: '/research?id=i-012', link: 'Read the field note',
  },
  {
    title: 'What makes a video call a conversation?',
    text: 'With a whole room sharing one microphone, it’s easy to sit quietly at the back. A smaller group gives everyone a turn. A mentor can also come back the following week and pick up where a student left off.',
    href: '/initiatives/virtual-mentorship', link: 'How mentoring works',
  },
];

export default function LearnPage() {
  return (
    <>
      <Opening title="Learn with Aram" image="walk" alt="Volunteers walking with children on a path through the hills" focus="52% 46%" jump="#watch" action="Watch the film" color="purple">
        You can get to know a place before you travel there. Our films, field notes and essays share what people in Sri Lanka have taught us.
      </Opening>
      <section className={styles.watch} id="watch">
        <div className={`wrap ${styles.spread}`}>
          <Film/>
          <div>
            <p className="label">On film · 20 seconds</p>
            <h2 className="title">On the road</h2>
            <p className="lead">An early start in the hills, a room full of students and a wave from the courtyard. A few moments from our trips to Sri Lanka.</p>
            <div className={styles.links}>
              {social.filter(link => link.label !== 'Substack').map(({ label, href }) =>
                <a key={href} className="text-link" href={href} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={18}/></a>)}
            </div>
          </div>
        </div>
      </section>
      <section className={`wrap ${styles.read}`} id="lessons">
        <div>
          <p className="label">Lessons from the trip</p>
          <h2 className="title">Questions we brought back</h2>
        </div>
        <div className={styles.lessons}>
          {questions.map(({title, text, href, link}, i) => (
            <details key={title} name="lesson" open={i === 0}>
              <summary><h3>{title}</h3><Plus aria-hidden size={26}/></summary>
              <div>
                <p>{text}</p>
                <Link className="text-link" href={href}>{link} <ArrowRight size={18}/></Link>
              </div>
            </details>
          ))}
        </div>
      </section>
      <section className={styles.shelf}>
        <div className="wrap">
          <h2 className="title">Keep reading</h2>
          <div className={styles.links}>
            <Link className="text-link" href="/research?view=cards">All field notes <ArrowRight size={18}/></Link>
            <Link className="text-link" href="/reports">Trip reports and guides <ArrowRight size={18}/></Link>
            <a className="text-link" href={social.find(link => link.label === 'Substack').href} target="_blank" rel="noopener noreferrer">
              Aram on Substack <ArrowUpRight size={18}/>
            </a>
          </div>
        </div>
      </section>
      <NextStory href="/join" label="Volunteering" tone="purple">What could I do from home?</NextStory>
    </>
  );
}
