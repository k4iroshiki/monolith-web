import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const fontZZZ = localFont({
  src: '../../Packages/fonts/ZZZ.ttf',
  variable: '--font-heading-loaded',
  display: 'swap',
  preload: false,
  fallback: ['Impact', 'Arial Narrow', 'sans-serif'],
});

const fontBody = localFont({
  src: '../../Packages/fonts/Metropolis-Bold.woff2',
  variable: '--font-body-loaded',
  display: 'swap',
  preload: true,
  fallback: ['Inter', 'system-ui', 'sans-serif'],
});

const fontMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono-loaded',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kairoshi Admin',
  description: 'Admin dashboard for Kairoshi Portfolio',
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontZZZ.variable} ${fontBody.variable} ${fontMono.variable}`}>
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
