import Opening from '@/components/site/Opening';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import NextStory from '@/components/site/NextStory';
import Archive from './Archive';
import styles from './reports.module.css';

export default function ReportsPage() {
  return (
    <>
      <Opening title="Reports and resources" image="planning" focus="54% 48%" jump="#library" action="Browse the archive"
        alt="Volunteers sitting together to plan a visit" color="orchid">
        Read what each team set out to do, where the money went and what they wanted the next group to know.
      </Opening>
      <div className="wrap" id="library">
        <Archive/>
        <aside className={styles.note}>
          <h2>About the archive</h2>
          <div>
            <p>We’ve prepared public editions of our trip reports and guides. We’ve left out personal details and selected photographs to protect the people who took part. The figures and plans reflect the year of each publication.</p>
            <p>The 2026 trip has finished. The guide and framework are here as a record of how we planned it.</p>
            <Link className="text-link" href="/trip#archive">Look back at all four trips <ArrowRight size={18}/></Link>
          </div>
        </aside>
      </div>
      <NextStory href="/research/insights" label="Research and insights" tone="purple">Read our work on savings groups</NextStory>
    </>
  );
}
