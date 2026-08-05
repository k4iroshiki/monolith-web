import type { LucideIcon } from "lucide-react";

export interface DropdownMenuItem {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
}

export interface NavLinkItem {
  type: "link";
  label: string;
  href: string;
}

export interface NavDropdownItemData {
  type: "dropdown";
  label: string;
  items: DropdownMenuItem[];
  viewAllHref?: string;
  viewAllLabel?: string;
}

export type NavItem = NavLinkItem | NavDropdownItemData;

export interface SocialItem {
  label: string;
  icon: LucideIcon;
  href: string;
}

export interface LanguageOption {
  code: string;
  label: string;
}

export interface NavbarProps {
  navItems: NavItem[];
  socialItems?: SocialItem[];
  languageOptions?: LanguageOption[];
  defaultLanguage?: string;
  showThemeToggle?: boolean;
}