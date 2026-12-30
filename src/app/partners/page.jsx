import Opening from '@/components/site/Opening';
import NextStory from '@/components/site/NextStory';
import Directory from './Directory';

export default function PartnersPage() {
  return (
    <>
      <Opening title="Our partners" image="judge" focus="60% 45%" jump="#directory" action="Find a partner"
        alt="Students presenting a plan at Tea Leaf Trust in Nanu Oya" color="purple">
        These are the people who know their communities best. We’ve worked with some of them for years. Others have welcomed us for a visit.
      </Opening>
      <div className="wrap" id="directory">
        <Directory/>
      </div>
      <NextStory href="/initiatives" label="Our work" tone="purple">Explore the projects</NextStory>
    </>
  );
}
