'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import Reveal from '@/components/site/Reveal';
import styles from './journey.module.css';

// This is a schematic of the main journey, not a GPS track. Some groups split
// up. The coastline uses the same projection as the field notes.
const stages = [
  {
    id: 'arrival', date: '4 July', pin: [203, 431], label: [10, 430], name: 'Colombo',
    title: 'First stop, Colombo',
    story: 'Thirty-three of us met in Colombo, piled onto the coach and headed for Nuwara Eliya. The next morning we’d be working with teams of students, each with three days to set up a business.',
    image: 'coach-window', alt: 'A volunteer looking out of a coach window',
  },
  {
    id: 'hills', date: '5–7 July', pin: [319, 429], label: [626, 480], name: 'Hill Country',
    title: 'Three days to start a business',
    story: 'In Nanu Oya, Ragala and Tawalantenne, Tea Leaf Trust students put together a budget. The next day, they had to find customers at a fair. Some made adverts, others put on little plays. On the third day, the finalists pitched their ideas to a panel.',
    line: 'M203 431 C220 411 230 417 254 406 S288 411 319 429',
    image: 'joy', alt: 'Students applauding beside their stall at the business fair',
    href: '/initiatives#apprentice', link: 'Inside the Apprentice challenge',
  },
  {
    id: 'batticaloa', date: '8–10 July', pin: [444, 327], label: [630, 350], name: 'Batticaloa',
    title: 'Down to the east coast',
    story: 'We left the hills for Batticaloa. In one session we used picture cards to help children put feelings into words. Elsewhere, women’s groups worked out how much to charge for products they could make locally. A third team tried out video consultations with two clinics.',
    line: 'M319 429 C345 398 383 421 396 379 S427 352 444 327',
    image: 'lagoon-ride', alt: 'A view across the water through the open side of a vehicle',
    extra: 'east-learning', secondAlt: 'Facilitators with picture cards during a play session in Batticaloa',
  },
  {
    id: 'trincomalee', date: '10–12 July', pin: [383, 212], label: [630, 196], name: 'Trincomalee',
    title: 'A weekend in Trincomalee',
    story: 'At the HOPE Autism Centre, local Leo Club volunteers paired up with children to practise everyday skills. One table was covered in paper cut-outs of food. At another, children went through the steps of washing their hands. Other volunteers joined women’s groups for a workshop under the trees.',
    line: 'M444 327 C394 310 416 272 390 248 Q369 228 383 212',
    image: 'village-circle', alt: 'An outdoor workshop with women seated in a circle in the shade',
  },
  {
    id: 'north', date: '13–15 July', pin: [287, 189], label: [10, 195], name: 'Vavuniya',
    title: 'Heading north',
    story: 'From Vavuniya we split up again. Some of us joined ORHAN and Serendip for sessions with children, parents and staff in Vavuniya and Kilinochchi. Others went to the iGrow farm in Mullaitivu. The next afternoon, we were out on the football pitch.',
    line: 'M383 212 C340 214 331 181 287 189',
    image: 'north-farm', alt: 'A volunteer crossing the farm at iGrow past coconut palms and a wheelbarrow',
    extra: 'football-pitch', secondAlt: 'A game of football on a red dirt pitch lined with palm trees',
  },
  {
    id: 'jaffna', date: '16–18 July', pin: [222, 67], label: [10, 65], name: 'Jaffna',
    title: 'Our last few days in Jaffna',
    story: 'With Jaffna as our base, we joined students in Chavakachcheri and Kilinochchi as they turned their ideas into working demos at two hackathons. At the University of Jaffna, we got talking about a question that had brought many of us here. What does being Tamil mean where you grew up?',
    line: 'M287 189 Q275 140 281 102 Q287 61 222 67',
    image: 'hackathon', alt: 'Students and an Aram volunteer working together around a laptop',
  },
  {
    id: 'return', date: '18–19 July', pin: [203, 431], label: [10, 573], name: 'Home',
    title: 'The overnight coach back',
    story: 'On the last night, we sat in a circle and told each other what we’d appreciated about our time together. Then it was back to Colombo. Two weeks had given us people to call and questions to pick up again once we got home.',
    line: 'M222 67 Q274 65 269 102 C240 174 316 254 261 315 S227 391 203 431',
    image: 'travel', alt: 'The sun setting behind the palm trees along the road',
  },
];

function RouteMap({ active }) {
  return (
    <nav aria-label="2026 journey stops" id="route" className={styles.map}>
      <svg aria-hidden="true" viewBox="0 0 640 620" fill="none">
        <image href="/field/coast.svg" x="130" y="10" width="380" height="590"/>
        {stages.slice(1).map(({ id, line }) =>
          <path key={id} d={line} stroke="#eadcff" strokeWidth="4.5" strokeDasharray="4 10" strokeLinecap="round"/>)}
        {stages.slice(1).map(({ id, line }, i) =>
          <path key={id} d={line} pathLength={1} className={styles.motion} data-drawn={active > i}/>)}
        {stages.slice(0, -1).map(({ id, pin: [x, y] }, i) =>
          <circle key={id} cx={x} cy={y} r="9.5" fill={i <= active ? '#ffc34d' : 'white'} stroke="#32164f" strokeWidth="4"/>)}
        <circle r="17" cx={stages[active].pin[0]} cy={stages[active].pin[1]} fill="none" stroke="#ffb839" strokeWidth="4"/>
        <path d="M200 450 Q189 490 109 517 m10 -21 -10 21 22 4" stroke="#653e9e" strokeWidth="3" strokeLinecap="round"/>
      </svg>
      {stages.map(({ id, name, label: [x, y] }, i) => (
        <a key={id} href={'#' + id} aria-current={active === i ? 'step' : undefined}
          style={{ [x < 320 ? 'left' : 'right']: (x < 320 ? x : 640 - x) / 6.4 + '%', '--offset': (y - 310) / 6.2 + '%' }}>
          <span>{i + 1}</span>{name}
        </a>
      ))}
    </nav>
  );
}

export default function Journey() {
  const chapters = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sections = [...chapters.current.children];
    let frame;
    function read() {
      frame = undefined;
      const line = window.innerHeight * .48;
      const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
      setActive(Math.max(0, index));
    }
    function schedule() {
      frame ??= requestAnimationFrame(read);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(chapters.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    read();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <section id="journey" className={styles.journey} aria-labelledby="route-title">
      <header className={`wrap ${styles.intro}`}>
        <div>
          <p className="label">4–19 July 2026</p>
          <h2 className="title" id="route-title">16 days on the road</h2>
        </div>
        <p className="lead">From Colombo we climbed into the hills, crossed to the east coast and travelled north to Jaffna. Along the way, we split into smaller groups to spend time with different communities.</p>
      </header>
      <div className={`wrap ${styles.grid}`}>
        <RouteMap active={active}/>
        <div ref={chapters} className={styles.chapters}>
          {stages.map(({ id, title, date, name, image, alt, story, href, link, extra, secondAlt }, i) => (
            <article key={id} id={id} aria-labelledby={id + '-title'} tabIndex={-1}>
              <Reveal className={styles.photo}>
                <img loading="lazy" width="1680" height="946" src={'/field/' + image + '.webp'} alt={alt}/>
                {extra && <img loading="lazy" width="1122" height="1680" src={'/field/' + extra + '.webp'} alt={secondAlt}/>}
              </Reveal>
              <div className={styles.meta}>
                <p><span>{i + 1}</span>{name} · {date}</p>
                <a href="#route">Map <ArrowUp size={15} aria-hidden/></a>
              </div>
              <h3 id={id + '-title'}>{title}</h3>
              <p>{story}</p>
              {href && <Link className="text-link" href={href}>{link}<ArrowRight size={18}/></Link>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
