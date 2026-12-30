import initiatives from '@/data/initiatives';
import { origin, navigation } from '@/lib/site';

export default function sitemap() {
  const paths = [
    '/', ...navigation.map(({ href }) => href), '/research/insights', '/join',
    ...initiatives.map(({ slug }) => '/initiatives/' + slug),
  ];
  return paths.map(path => ({ url: new URL(path, origin).href }));
}
