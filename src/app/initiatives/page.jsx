import Opening from '@/components/site/Opening';
import WorkIndex from '@/components/initiatives/WorkIndex';
import NextStory from '@/components/site/NextStory';
import initiatives from '@/data/initiatives';
import activities from '@/data/tripActivities';

export default function InitiativesPage() {
  return (
    <>
      <Opening title="Our initiatives" image="apprentice" focus="66% 44%" jump="#projects" action="Our projects"
        alt="Students and an Aram volunteer work out a budget at Tea Leaf Trust" color="gold">
        A conversation on a trip can turn into a weekly video call, a letter across the world or a project led by a local team.
      </Opening>
      <WorkIndex projects={initiatives} activities={activities}/>
      <NextStory href="/community/events" label="Aram community">Meet people between trips</NextStory>
    </>
  );
}
