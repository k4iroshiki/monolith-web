// app/layout.tsx
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const fontHeading = localFont({
  src: '../../../Packages/fonts/ZZZ.ttf',
  variable: '--font-heading-loaded',
  display: 'swap',
  preload: true,
  fallback: ['Impact', 'Arial Narrow', 'sans-serif'],
});

const fontBody = localFont({
  src: '../../../Packages/fonts/Metropolis-Bold.woff2',
  variable: '--font-body-loaded',
  display: 'swap',
  preload: true,
  fallback: ['Inter', 'system-ui', 'sans-serif'],
});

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
    <html lang="en" className={`${fontHeading.variable} ${fontBody.variable}`}>
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}