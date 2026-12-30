import WorkIndex from '@/components/initiatives/WorkIndex';
import NextStory from '@/components/site/NextStory';
import initiatives from '@/data/initiatives';
import activities from '@/data/tripActivities';
import styles from '@/components/initiatives/projects.module.css';

export default function InitiativesPage() {
  return (
    <>
      <header className={`wrap ${styles.intro}`}>
        <h1 className="display">Our initiatives</h1>
        <p className="lead">Some projects begin with a workshop in Sri Lanka. Others happen every week, across time zones. Here’s what we’ve tried and what we’re still working on.</p>
      </header>
      <WorkIndex projects={initiatives} activities={activities}/>
      <NextStory href="/join" label="Volunteer with us">Join a project team</NextStory>
    </>
  );
}
