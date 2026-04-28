import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'People Directory — Find & Connect with People',
  description:
    'Browse and manage people listings. A simple, open directory where anyone can create, view, edit, and delete listings.',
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
