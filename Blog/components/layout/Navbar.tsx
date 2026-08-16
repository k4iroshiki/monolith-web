"use client";

import { Code2, Palette, Github, Linkedin } from "lucide-react";
import { Navbar } from "@kairoshi/ui";
import type { NavItem, SocialItem, LanguageOption } from "@kairoshi/ui";

const BLOG_NAV_ITEMS: NavItem[] = [
  { type: "link", label: "Home", href: "/" },
  {
    type: "dropdown",
    label: "Articles",
    items: [
      {
        title: "Development",
        description: "Engineering notes, code, and technical breakdowns",
        icon: Code2,
        href: "/development",
      },
      {
        title: "Creativity",
        description: "Design decisions, process, and visual thinking",
        icon: Palette,
        href: "/creativity",
      },
    ],
    viewAllHref: "/articles",
    viewAllLabel: "View all articles",
  },
  { type: "link", label: "About", href: "/about" },
];

const BLOG_SOCIAL_ITEMS: SocialItem[] = [
  { label: "GitHub", icon: Github, href: "https://github.com/yourhandle" },
  { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com/in/yourhandle" },
];

const BLOG_LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "EN", label: "English" },
  { code: "ID", label: "Indonesia" },
];

export function BlogNavbar() {
  return (
    <Navbar
      navItems={BLOG_NAV_ITEMS}
      socialItems={BLOG_SOCIAL_ITEMS}
      languageOptions={BLOG_LANGUAGE_OPTIONS}
      defaultLanguage="EN"
      showThemeToggle={false}
      logoSlot={
        <span className="font-zzz text-white text-lg tracking-wide">
          RellVerse
        </span>
      }
    />
  );
}