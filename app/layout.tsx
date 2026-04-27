import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JobBoard — Find Your Next Opportunity',
  description:
    'Browse and post job listings. A simple, open job board where anyone can post and discover jobs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
