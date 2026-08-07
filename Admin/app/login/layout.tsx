/**
 * Login Route Layout
 * ─────────────────────────────────────────────────────────────────
 * Overrides the root layout for /login only.
 * No TopNav — just a bare full-screen container.
 */
import type { Metadata } from "next";
import "../../app/globals.css";

export const metadata: Metadata = {
  title: "Sign In — Kairoshi Admin",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
