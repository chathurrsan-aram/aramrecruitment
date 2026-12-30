import { pageMeta } from '@/lib/site';

export const metadata = pageMeta('/reports', 'Reports and resources', 'Read about each Aram trip and download reports, workshop resources and volunteer role descriptions.');

export default function Layout({ children }) {
  return children;
}
