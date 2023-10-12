import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Based Account Abstraction',
  description: 'Based Account Abstraction',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
