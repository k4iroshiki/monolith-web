import { Code2, Palette, Github, Linkedin } from "lucide-react";
import type { NavItem, SocialItem, LanguageOption } from "@kairoshi/ui";

export const BLOG_NAV_ITEMS: NavItem[] = [
  { type: "link", label: "Home", href: "/" },
  {
    type: "dropdown",
    label: "Articles",
    items: [
      {
        title: "Development",
        description: "Engineering notes, code, and technical breakdowns",
        icon: Code2,
        href: "/articles?category=development",
      },
      {
        title: "Creativity",
        description: "Design decisions, process, and visual thinking",
        icon: Palette,
        href: "/articles?category=creativity",
      },
    ],
    viewAllHref: "/articles",
    viewAllLabel: "View all articles",
  },
  {
    type: "dropdown",
    label: "Series",
    items: [
      {
        title: "Development",
        description: "Multi-part engineering deep dives and case studies",
        icon: Code2,
        href: "/series?category=development",
      },
      {
        title: "Creativity",
        description: "Sequential design explorations and visual walkthroughs",
        icon: Palette,
        href: "/series?category=creativity",
      },
    ],
    viewAllHref: "/series",
    viewAllLabel: "View all series",
  },
  { type: "link", label: "About", href: "/about" },
];

export const BLOG_SOCIAL_ITEMS: SocialItem[] = [
  { label: "GitHub", icon: Github, href: "https://github.com/yourhandle" },
  { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com/in/yourhandle" },
];

export const BLOG_LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "EN", label: "English" },
  { code: "ID", label: "Bahasa Indonesia" },
];