export const origin = 'https://www.aram.org.uk';

export const navigation = [
  { href: '/about', label: 'About' },
  { href: '/trip', label: 'The trip' },
  { href: '/research', label: 'Research' },
  { href: '/initiatives', label: 'Initiatives' },
  { href: '/community/events', label: 'Community' },
  { href: '/learn', label: 'Learn' },
];

export const resources = [
  { href: '/partners', label: 'Partners' },
  { href: '/reports', label: 'Reports' },
];

export const social = [
  { label: 'Instagram', href: 'https://www.instagram.com/aram.initiative/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@aram.initiative' },
  { label: 'Substack', href: 'https://aramresearchinsights.substack.com/' },
];

export function pageMeta(path, title, description) {
  return {
    title: path === '/' ? { absolute: 'The Aram Initiative | Tamil diaspora and Sri Lanka' } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: 'The Aram Initiative',
      locale: 'en_GB',
      url: path,
      title: path === '/' ? title : title + ' | Aram',
      description,
      images: [{ url: '/field/aram-initiative.jpg', width: 1200, height: 630, alt: 'The Aram Initiative' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/field/aram-initiative.jpg'] },
  };
}
