"use client";

import { Navbar } from "@kairoshi/ui";
import { BLOG_NAV_ITEMS, BLOG_SOCIAL_ITEMS, BLOG_LANGUAGE_OPTIONS } from "@/app/config/navbar-config";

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