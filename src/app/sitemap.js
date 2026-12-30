import initiatives from '@/data/initiatives';
import { origin, navigation, resources } from '@/lib/site';

export default function sitemap() {
  const paths = [
    '/', ...[...navigation, ...resources].map(({ href }) => href), '/research/insights', '/join',
    ...initiatives.map(({ slug }) => '/initiatives/' + slug),
  ];
  return paths.map(path => ({ url: new URL(path, origin).href }));
}
