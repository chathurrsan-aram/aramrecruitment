import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import Film from '@/components/site/Film';
import NextStory from '@/components/site/NextStory';
import Reveal from '@/components/site/Reveal';
import TripHistory from './TripHistory';
import styles from './trip.module.css';

export default function TripPage() {
  return (
    <>
      <section className={styles.open}>
        <div className={`wrap ${styles.intro}`}>
          <div>
            <p className="label">Sri Lanka · Since 2023</p>
            <h1 className="display">The<br/> Aram trip</h1>
            <p className="lead">Each year we travel to Sri Lanka to spend two weeks with students, teachers and local organisers.</p>
            <a href="#archive" className={styles.jump}>Explore four trips <ArrowDown size={18}/></a>
          </div>
          <Film poster="/field/tea-road.webp"/>
        </div>
      </section>
      <aside className={styles.closure} aria-label="Trip applications">
        <div className="wrap">
          <p><strong>The 2026 trip has finished.</strong> Applications are closed. We’ll share future dates here.</p>
          <Link className="text-link" href="/join">Volunteer year-round <ArrowRight size={18}/></Link>
        </div>
      </aside>
      <section className={`wrap ${styles.journal}`}>
        <header>
          <p className="label">4–19 July 2026</p>
          <h2 className="title">Two days in Nanu Oya</h2>
        </header>
        <div className={styles.feature}>
          <figure>
            <img loading="lazy" width="1680" height="946" src="/field/apprentice.webp"
              alt="Four people working through a plan during the Upcountry Apprentice challenge"/>
            <figcaption>Working out a business plan at Tea Leaf Trust.</figcaption>
          </figure>
          <Reveal className={styles.copy}>
            <h3>What would you sell?</h3>
            <p>At the Upcountry Apprentice, students had two days to take an idea from a sheet of paper to a business fair. First they had to decide who might buy their product and how much it would cost to make.</p>
            <p>Each team had a budget and a volunteer to ask for advice. The students made the decisions.</p>
          </Reveal>
        </div>
        <div className={styles.feature}>
          <figure>
            <img loading="lazy" width="1680" height="946" src="/field/joy.webp"
              alt="Students applauding at the end of the Apprentice challenge"/>
            <figcaption>Students and volunteers at the final presentations.</figcaption>
          </figure>
          <Reveal className={styles.copy}>
            <h3>Time to meet customers</h3>
            <p>On the second day the teams made or sourced what they needed, then sold to other students and volunteers. In the final round they had to explain the choices behind their business.</p>
            <Link className="text-link" href="/initiatives#apprentice">See the workshop plan <ArrowRight size={18}/></Link>
          </Reveal>
        </div>
      </section>
      <section className={styles.prep}>
        <div className={`wrap ${styles.prepGrid}`}>
          <div>
            <h2 className="title">What goes into a trip?</h2>
            <img loading="lazy" src="/field/team.webp" width="1680" height="946" alt="Two volunteers comparing notes under the trees in a park"/>
          </div>
          <div className={styles.steps}>
            <div>
              <h3>Before we leave</h3>
              <p>We select volunteers, talk to our partners and plan sessions around what they ask for. Teams agree who will lead, prepare materials and check what’s available locally.</p>
            </div>
            <div>
              <h3>In Sri Lanka</h3>
              <p>Some days start with a long drive. Others start in a classroom or on a football pitch. We work alongside local staff and change the plan when a session needs a different pace.</p>
              <Link href="/initiatives#activities" className="text-link">Browse the activities <ArrowRight size={18}/></Link>
            </div>
            <div>
              <h3>Back home</h3>
              <p>We compare our notes with the teams we visited. We write up what worked, follow up on outstanding questions and agree what we can keep doing together over the next year.</p>
              <Link href="/research" className="text-link">Open the field notes <ArrowRight size={18}/></Link>
            </div>
          </div>
        </div>
      </section>
      <TripHistory/>
      <NextStory label="Join Aram" href="/join" tone="sun">Get involved from home</NextStory>
    </>
  );
}
