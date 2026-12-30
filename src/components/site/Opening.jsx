import { ArrowDown } from 'lucide-react';
import VideoLoop from './VideoLoop';
import styles from './opening.module.css';

export default function Opening({ title, children, image, alt, focus = '50% 48%', film, label, jump, action, secondary, align, color }) {
  const poster = '/field/' + image + '.webp';
  return (
    <header className={styles.opening} data-align={align} data-color={color}
      style={{ '--focus': focus }}>
      {film
        ? <VideoLoop className={styles.media} src={film} poster={poster} label={label || 'background film'} description={alt}/>
        : <div className={styles.media}><img src={poster} alt={alt} width="1680" height="946" fetchPriority="high"/></div>}
      <div className={`wrap ${styles.front}`}>
        <div className={styles.copy}>
          <h1 className="display">{title}</h1>
          <p className="lead">{children}</p>
          {(jump || secondary) && <div className={styles.actions}>
            {jump && <a className={styles.jump} href={jump}><ArrowDown size={18} aria-hidden/>{action}</a>}
            {secondary}
          </div>}
        </div>
      </div>
    </header>
  );
}
