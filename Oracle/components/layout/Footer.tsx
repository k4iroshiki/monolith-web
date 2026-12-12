import { Github, Linkedin, Twitter, ArrowUpRight } from "lucide-react";
import { Footer } from "@kairoshi/ui";
import type {
  FooterLinkGroup,
  FooterSocialItem,
  FooterStatus,
  FooterLinkItem,
} from "@kairoshi/ui";

// ── Static data ───────────────────────────────────────────────────────────────

const LINK_GROUPS: FooterLinkGroup[] = [
  {
    heading: "Explore",
    links: [
      { label: "Home",        href: "/" },
      { label: "Development", href: "/development" },
      { label: "Creativity",  href: "/creativity" },
      { label: "All Articles", href: "/articles" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "About Me",  href: "/about" },
      { label: "Portfolio", href: "https://kairoshi.dev" },
    ],
  },
];

const SOCIAL_ITEMS: FooterSocialItem[] = [
  {
    label: "GitHub",
    icon:  Github,
    href:  "https://github.com/yourhandle",
  },
  {
    label: "LinkedIn",
    icon:  Linkedin,
    href:  "https://linkedin.com/in/yourhandle",
  },
  {
    label: "Twitter / X",
    icon:  Twitter,
    href:  "https://twitter.com/yourhandle",
  },
];

const STATUS: FooterStatus = {
  variant: "open",
  label:   "Open for Work",
};

const LEGAL_LINKS: FooterLinkItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "RSS Feed",       href: "/feed.xml" },
];

// ── BlogFooter ────────────────────────────────────────────────────────────────

export function BlogFooter() {
  return (
    <Footer
      brandName="RellVerse"
      tagline="Tulisan, laporan, dan pemikiran dari Rellvasha — developer & designer."
      status={STATUS}
      linkGroups={LINK_GROUPS}
      socialItems={SOCIAL_ITEMS}
      copyrightName="Rellvasha"
      legalLinks={LEGAL_LINKS}
    />
  );
}
