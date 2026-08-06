import type { Metadata } from 'next';
import './globals.css';
import { TopNav } from '../components/top-nav/TopNav';

export const metadata: Metadata = {
  title: 'Kairoshi Admin Dashboard',
  description: 'Admin dashboard for Kairoshi Portfolio',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <TopNav />
        <main>{children}</main>
      </body>
    </html>
  );
}
