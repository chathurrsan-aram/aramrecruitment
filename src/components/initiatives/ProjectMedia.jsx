import VideoLoop from '@/components/site/VideoLoop';
import FundCycle from './FundCycle';
import styles from './projects.module.css';

export default function ProjectMedia({ project, priority = false, story = false }) {
  if (!project.image) return <FundCycle/>;
  if (story && project.image === 'mentorship') {
    return <VideoLoop label="mentorship film" description={project.alt} className={styles.loop}
      src="/field/mentorship.mp4" poster="/field/mentorship.webp"/>;
  }
  if (project.image === 'letters') {
    return <VideoLoop label="letter writing" description={project.alt} className={styles.loop}
      src="/field/letters.mp4" poster="/field/letters.webp"/>;
  }
  return <img src={`/field/${project.image}.webp`} width="886" height="568" alt={project.alt}
    className={styles.image} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}/>;
}
