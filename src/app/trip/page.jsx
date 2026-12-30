import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Film from '@/components/site/Film';
import Opening from '@/components/site/Opening';
import NextStory from '@/components/site/NextStory';
import Journey from './Journey';
import TripHistory from './TripHistory';
import styles from './trip.module.css';

export default function TripPage() {
  return (
    <>
      <Opening title="The Aram trip" image="journey" film="/field/journey.mp4" label="journey film" focus="47% 60%" color="purple"
        alt="A motorbike passes at sunset. We see a lagoon from a tuk-tuk, volunteers walking in the hills, then the view from the coach."
        jump="#journey" action="Follow the 2026 journey"
        secondary={<a className="text-link" href="#archive">Past trips <ArrowRight size={18}/></a>}>
        Each year we spend two weeks with young people and local teams in Sri Lanka. We go to get to know one another and work out what we can keep doing together once we’re home.
      </Opening>
      <Journey/>
      <section className={`wrap ${styles.beyond}`}>
        <div>
          <h2 className="title">Between trips</h2>
          <p className="lead">Our first visit in 2023 left us wondering how we’d stay in touch with the students we’d met. A year later, we were back setting up projectors. Now we see each other every week by video.</p>
          <Link className="text-link" href="/initiatives/virtual-mentorship">How mentoring works <ArrowRight size={18}/></Link>
        </div>
        <Film/>
      </section>
      <aside className={styles.closure} aria-label="Trip applications">
        <div className="wrap">
          <p><strong>Applications for the 2026 trip have closed.</strong> We’ll share the next dates here.</p>
          <Link className="text-link" href="/join">Volunteer year-round <ArrowRight size={18}/></Link>
        </div>
      </aside>
      <TripHistory/>
      <NextStory label="Aram research" href="/research" tone="sun">What we learnt on the way</NextStory>
    </>
  );
}
