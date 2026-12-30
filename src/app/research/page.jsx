import NextStory from '@/components/site/NextStory';
import Atlas from '@/components/atlas/Atlas';
import { districtPaths } from '@/components/ui/map-utils';
import geo from '../../../public/geo/gadm41_LKA_1.json';

const shapes = districtPaths(geo);

export default async function ResearchPage({ searchParams }) {
  const values = await searchParams;
  const query = new URLSearchParams();
  for (const key of ['view', 'type', 'district', 'place', 'region', 'id', 'q', 'sector']) {
    const first = Array.isArray(values[key]) ? values[key][0] : values[key];
    if (first) query.set(key, first.slice(0, 100));
  }
  return (
    <>
      <Atlas shapes={shapes} initialQuery={query.toString()} />
      <NextStory href="/initiatives" label="Between trips">Our projects in Sri Lanka</NextStory>
    </>
  );
}
