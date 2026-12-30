import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Atlas from '@/components/atlas/Atlas';
import { districtPaths } from '@/components/ui/map-utils';
import geo from '../../../public/geo/gadm41_LKA_1.json';
import styles from './atlas.module.css';

const shapes = districtPaths(geo);

export default async function ResearchPage({ searchParams }) {
  const values = await searchParams;
  const query = new URLSearchParams();
  for (const key of ['view', 'type', 'district', 'region', 'id', 'q', 'sector']) {
    const first = Array.isArray(values[key]) ? values[key][0] : values[key];
    if (first) query.set(key, first.slice(0, 100));
  }
  return (
    <>
      <Atlas shapes={shapes} initialQuery={query.toString()} />
      <nav className={'wrap ' + styles.more} aria-label="Further reading">
        <Link className="text-link" href="/research/insights">Research essays <ArrowRight size={19}/></Link>
        <Link className="text-link" href="/partners">Partner directory <ArrowRight size={19}/></Link>
        <Link className="text-link" href="/reports">Reports &amp; resources <ArrowRight size={19}/></Link>
      </nav>
    </>
  );
}
