import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BlogNavbar } from "@/components/layout/Navbar";
import { BlogFooter } from "@/components/layout/Footer";
import { AnimationProvider } from "@/components/layout/AnimationProvider";
import "../styles/globals.css";

// ── Local Font Loaders ────────────────────────────────────────────────────────

/**
 * ZZZ — font heading bold/condensed (ZZZ.ttf)
 * Dipakai untuk judul, hero headline, dan elemen display
 */
const fontHeading = localFont({
  src: "../../../Packages/fonts/ZZZ.ttf",
  variable: "--font-heading-loaded",
  display: "swap",
  preload: true,
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});

/**
 * Metropolis Bold — font body clean (Metropolis-Bold.woff2)
 * Dipakai untuk body text, label, dan elemen UI umum
 */
const fontBody = localFont({
  src: "../../../Packages/fonts/Metropolis-Bold.woff2",
  variable: "--font-body-loaded",
  display: "swap",
  preload: true,
  fallback: ["Inter", "system-ui", "sans-serif"],
});

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: "RellVerse",
    template: "%s | RellVerse",
  },
  description:
    "Tulisan, laporan, dan pemikiran dari Rellvasha — developer & designer.",
  authors: [{ name: "Rellvasha" }],
  creator: "Rellvasha",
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
        <main>
          <AnimationProvider>{children}</AnimationProvider>
        </main>
        <BlogFooter />
      </body>
    </html>
  );
}