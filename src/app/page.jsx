import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import TripAlbum from '@/components/site/TripAlbum';
import Masthead from '@/components/site/Masthead';
import Connection from '@/components/site/Connection';
import Places from '@/components/site/Places';
import VideoLoop from '@/components/site/VideoLoop';
import Reveal from '@/components/site/Reveal';
import { pageMeta } from '@/lib/site';
import styles from './home.module.css';

export const metadata = pageMeta('/', 'The Aram Initiative', 'Meet young people from the Tamil diaspora working with communities in Sri Lanka through weekly mentoring, research and annual trips.');

const story = [
  {
    label: 'The trip', title: 'We knew the places our parents came from.',
    text: 'We wanted to meet the people our age growing up there. In 2023, twenty of us went to Sri Lanka. We spent two weeks with students, teachers and local organisers. We’ve been back every year since.',
    href: '/trip', link: 'Come along on the trip', media: <TripAlbum/>,
  },
  {
    label: 'Research', title: 'How could we stay in touch?',
    text: 'Students asked us that on our first trip. A video call sounded simple. Then a student told us her tablet had broken after two months. Who would be there to help if the equipment stopped working?',
    href: '/research', link: 'Read our field notes',
    image: 'planning', alt: 'Aram volunteers comparing notes at a planning session in London',
  },
  {
    label: 'Initiatives', title: 'Now we meet every week.',
    text: 'We went back with projectors and set up video calls with local staff. Students pick the topics. A mentor might help someone practise a presentation, then hear how it went the following week.',
    href: '/initiatives', link: 'See what we’re working on',
    media: <VideoLoop src="/field/mentorship.mp4" poster="/field/mentorship.webp" label="mentorship clip"
      description="A volunteer tests the projector for a mentoring call in Sri Lanka." className={styles.loop}/>,
  },
  {
    label: 'Community', title: 'Some of us first met in London.',
    text: 'In Jaffna we talked about what being Tamil means to us. In London, we got together with Debatable to ask the same question. You can come along to a gathering even if you’ve never been on a trip.',
    href: '/community/events', link: 'Meet the community',
    image: 'debate', alt: 'A small group around a table at the London workshop on Tamil identity',
  },
  {
    label: 'Media and education', title: 'What can we learn from each other?',
    text: 'In Mullaitivu, women who pool their savings showed us how they decide who can borrow. That conversation became part of our first essay. Our films and writing are another way to get to know Sri Lanka.',
    href: '/learn', link: 'Watch and read', image: 'hills', alt: 'Clouds moving through the hills in Sri Lanka',
  },
];

const paths = [
  ['/learn#watch', 'I’m curious about Sri Lanka', 'Watch a short film'],
  ['/community/events', 'I’d like to meet people', 'Find a gathering'],
  ['/join#roles', 'I have a few hours a week', 'See volunteer roles'],
  ['mailto:hello@aram.org.uk?subject=Working%20with%20Aram', 'I work with a local group', 'Get in touch'],
];

function Routes() {
  return (
    <section className={styles.start}>
      <div className={`wrap ${styles.options}`}>
        <h2 className="title">Where can I start?</h2>
        <div>
          {paths.map(([href, name, action]) =>
            <Link key={href} href={href} className={styles.option}>
              <span>{name}</span>
              <span>{action}{href.startsWith('mailto:') ? <ArrowUpRight/> : <ArrowRight/>}</span>
            </Link>)}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Masthead/>
      <div className={styles.flow} id="tagline">
        <div className="wrap">
          {story.map(({label, title, text, href, link, media, image, alt}) => (
            <Connection key={label}>
              {media || <div className={styles.picture}><img src={'/field/' + image + '.webp'} width="1680" height="945" loading="lazy" alt={alt}/></div>}
              <Reveal className={styles.chapter}>
                <p className="label">{label}</p>
                <h2>{title}</h2>
                <p className="lead">{text}</p>
                <Link className="text-link" href={href}>{link}<ArrowRight size={19}/></Link>
              </Reveal>
            </Connection>
          ))}
        </div>
      </div>
      <Places/>
      <Routes/>
    </>
  );
}
