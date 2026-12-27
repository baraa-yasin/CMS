import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/source-serif-4';
import './globals.css';
import { SITE_URL } from '@/lib/config';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Academy',
  description: 'Courses, articles and news from our training academy.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
