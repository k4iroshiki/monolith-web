"use client";

import { Navbar } from "@kairoshi/ui";
import type { NavItem } from "@kairoshi/ui";

const NAV_ITEMS: NavItem[] = [
  { type: "link", label: "Home", href: "/" },
  { type: "link", label: "Work", href: "/projects" },
  { type: "link", label: "About", href: "/about" },
  { type: "link", label: "Contact", href: "/contact" },
];

export function AetherNavbar() {
  return <Navbar navItems={NAV_ITEMS} />;
}
