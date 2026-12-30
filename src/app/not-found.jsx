import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './not-found.module.css';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <div className={`wrap ${styles.lost}`}>
      <div>
        <p className="label">Error 404</p>
        <h1 className="title">We couldn’t find that page.</h1>
        <p className="lead">The link may be out of date. Try the homepage or find a place on our map of Sri Lanka.</p>
        <div>
          <Link className="button" href="/">Back home <ArrowRight size={19}/></Link>
          <Link className="text-link" href="/research">Explore the map <ArrowRight size={19}/></Link>
        </div>
      </div>
      <img src="/field/walk.webp" alt="A group following a narrow path between trees in Sri Lanka" width="1920" height="1080"/>
    </div>
  );
}
