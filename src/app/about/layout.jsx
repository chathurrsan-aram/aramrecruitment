import { pageMeta } from '@/lib/site';

export const metadata = pageMeta('/about', 'About Aram', 'How a group of young people in the Tamil diaspora started visiting Sri Lanka together and built a year-round programme with local partners.');

export default function Layout({ children }) {
  return children;
}
