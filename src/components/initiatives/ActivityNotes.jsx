import { ArrowUpRight } from 'lucide-react';
import styles from './projects.module.css';

function Note({ title, children }) {
  return children ? (
    <div className={styles.note}>
      <h4>{title}</h4>
      <p>{children}</p>
    </div>
  ) : null;
}

export default function ActivityNotes({ activity }) {
  const { locations, duration, volunteerLead, whatIsIt, whatHappened, materialsNeeded, howToRunIt,
    followUpIdeas, resourceLink, photo } = activity;
  const details = [
    ['Where', locations.join(' · ')],
    ['Time', duration],
    ['Led by', volunteerLead],
  ];

  return (
    <div className={styles.notes}>
      <div>
        {photo && <img loading="lazy" width="640" height="360" src={`/field/${photo.src}.webp`} alt={photo.alt}/>}
        <dl>
          {details.filter(([, value]) => value).map(([title, text]) => (
            <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </div>
      <div>
        <Note title="The activity">{whatIsIt}</Note>
        <Note title="The aim">{whatHappened?.expected}</Note>
        <Note title="What we noticed">{whatHappened?.actual}</Note>
        <Note title="Materials">{materialsNeeded}</Note>
        <Note title="How to run it">{howToRunIt}</Note>
        {followUpIdeas?.length > 0 && (
          <div className={styles.note}>
            <h4>Ideas for next time</h4>
            <ul>{followUpIdeas.map(idea => <li key={idea}>{idea}</li>)}</ul>
          </div>
        )}
        {resourceLink && (
          <a className="text-link" href={resourceLink.url} target="_blank" rel="noopener noreferrer">
            {resourceLink.label} <ArrowUpRight size={17}/>
          </a>
        )}
      </div>
    </div>
  );
}
