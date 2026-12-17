import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono } from "next/font/google";
import { BlogNavbar } from "@/components/layout/Navbar";
import { BlogFooter } from "@/components/layout/Footer";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { AnimationProvider } from "@/components/layout/AnimationProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { UI_COLOR_FALLBACKS } from "@/lib/design/tokens";
import "../styles/globals.css";

// ── Font Loaders ──────────────────────────────────────────────────────────────

const fontHeading = localFont({
  src: "../../Packages/fonts/ZZZ.ttf",
  variable: "--font-heading-loaded",
  display: "swap",
  preload: true,
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});

const fontMontserrat = localFont({
  src: "../../Packages/fonts/Montserrat-VariableFont_wght.ttf",
  variable: "--font-montserrat-loaded",
  weight: "100 900",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "sans-serif"],
});

const fontBody = localFont({
  src: "../../Packages/fonts/Metropolis-Bold.woff2",
  variable: "--font-body-loaded",
  display: "swap",
  preload: true,
  fallback: ["Inter", "system-ui", "sans-serif"],
});

// next/font/google requires inline literals — arguments cannot come from an external variable.
// When wiring up Aether and Atlas, copy this block verbatim into their layout.tsx.
const fontMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-loaded",
  display: "swap",
  preload: true,
  fallback: ["JetBrains Mono", "Fira Code", "ui-monospace", "monospace"],
});

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: "Oracle",
    template: "%s | Oracle",
  },
  description:
    "Tulisan, laporan, dan pemikiran dari Kairoshiki — developer & designer.",
  authors: [{ name: "Kairoshiki" }],
  creator: "Kairoshiki",
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/assets/logo/Oracle - Icon - Light.svg",
  },
};

export const viewport: Viewport = {
  themeColor: UI_COLOR_FALLBACKS.bgCanvas,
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
      className={`${fontHeading.variable} ${fontMontserrat.variable} ${fontBody.variable} ${fontMono.variable}`}
    >
      <body>
        <LanguageProvider defaultLocale="id">
          <VisitTracker site="ORACLE" />
          <BlogNavbar />
          <main>
            <AnimationProvider>{children}</AnimationProvider>
          </main>
          <BlogFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
