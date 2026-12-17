/**
 * Login route layout. Menimpa root layout hanya untuk /login.
 * Kontainer full-screen polos, tanpa shell dashboard.
 */
import type { Metadata } from "next";
import "../../app/globals.css";

export const metadata: Metadata = {
  title: "Sign In · Kairoshi Admin",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
