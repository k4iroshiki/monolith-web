import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BlogNavbar } from "@/components/layout/Navbar";
import "../styles/globals.css";

// ── Local Font Loaders ────────────────────────────────────────────────────────

/**
 * ZZZ — font heading bold/condensed (ZZZ.ttf)
 * Dipakai untuk judul, hero headline, dan elemen display
 */
const fontHeading = localFont({
  src: "../assets/fonts/ZZZ.ttf",
  variable: "--font-heading-loaded",
  display: "swap",
  preload: true,
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});

/**
 * Metropolis Bold — font body clean (Metropolis-Bold.otf)
 * Dipakai untuk body text, label, dan elemen UI umum
 */
const fontBody = localFont({
  src: "../assets/fonts/Metropolis-Bold.otf",
  variable: "--font-body-loaded",
  display: "swap",
  preload: true,
  fallback: ["Inter", "system-ui", "sans-serif"],
});

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: "KAIROSHI — Blog",
    template: "%s | KAIROSHI Blog",
  },
  description:
    "Tulisan, laporan, dan pemikiran dari Kairoshi — developer & designer.",
  authors: [{ name: "Kairoshi" }],
  creator: "Kairoshi",
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#111216",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// ── Root Layout ───────────────────────────────────────────────────────────────

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${fontHeading.variable} ${fontBody.variable}`}
    >
      <body>
        <BlogNavbar />
        <main>{children}</main>
      </body>
    </html>
  );
}