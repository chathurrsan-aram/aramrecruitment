import './globals.css';
import LayoutShell from '@/components/ui/layout-shell';
import { origin } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(origin),
  description: 'The Aram Initiative connects young people in the Tamil diaspora with communities in Sri Lanka.',
  title: { default: 'The Aram Initiative | Tamil diaspora and Sri Lanka', template: '%s | Aram' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB" data-scroll-behavior="smooth">
      <body className="bg-aram-warm-50 text-aram-warm-500 antialiased">
        <LayoutShell preview={process.env.VERCEL_ENV === 'preview'}>{children}</LayoutShell>
      </body>
    </html>
  );
}
