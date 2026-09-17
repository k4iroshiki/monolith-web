import type { LucideIcon } from "lucide-react";

// ── Footer Link ───────────────────────────────────────────────────────────────

export interface FooterLinkItem {
  label: string;
  href: string;
}

// ── Footer Link Group (column) ────────────────────────────────────────────────

export interface FooterLinkGroup {
  heading: string;
  links: FooterLinkItem[];
}

// ── Footer Social Link ────────────────────────────────────────────────────────

export interface FooterSocialItem {
  label: string;
  icon: LucideIcon;
  href: string;
}

// ── Footer Status Badge ───────────────────────────────────────────────────────

export type FooterStatusVariant = "open" | "limited" | "closed";

export interface FooterStatus {
  variant: FooterStatusVariant;
  label: string;
}

// ── Footer Props ──────────────────────────────────────────────────────────────

export interface FooterProps {
  /** Brand name displayed in the wordmark column. */
  brandName: string;

  /** Short tagline / description under the brand name. */
  tagline?: string;

  /** Availability badge shown next to brand. */
  status?: FooterStatus;

  /** Grouped link columns (max ~3 is recommended for layout). */
  linkGroups?: FooterLinkGroup[];

  /** Social icon links (GitHub, LinkedIn, etc.). */
  socialItems?: FooterSocialItem[];

  /** Copyright holder name. Defaults to brandName if not provided. */
  copyrightName?: string;

  /** Extra legal / secondary links at the very bottom. */
  legalLinks?: FooterLinkItem[];
}
