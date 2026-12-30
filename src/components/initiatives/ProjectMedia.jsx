import VideoLoop from '@/components/site/VideoLoop';
import FundCycle from './FundCycle';
import styles from './projects.module.css';

const films = {
  travel: 'Aram Bridge road clip',
  letters: 'letter writing',
  mentorship: 'mentorship film',
};

export default function ProjectMedia({ project, priority = false, story = false }) {
  if (!project.image) return <FundCycle/>;
  const src = '/field/' + project.image;
  if (story || project.image !== 'mentorship') {
    return <VideoLoop label={films[project.image]} description={project.alt} className={styles.loop}
      src={src + '.mp4'} poster={src + '.webp'}/>;
  }
  return <img src={src + '.webp'} width="886" height="568" alt={project.alt}
    className={styles.image} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}/>;
}
