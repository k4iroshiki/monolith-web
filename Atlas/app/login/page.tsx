import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form/LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sign In — Kairoshi Admin",
  description: "Administrator login for Kairoshi Portfolio dashboard.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className={styles.page}>
      {/* ── Background Decoratives ─────────────────────────────── */}

      {/* Large "ADMIN" watermark text */}
      <span className={styles.watermark} aria-hidden="true">ADMIN</span>

      {/* Geometric accent — top right */}
      <div className={styles.geomTopRight} aria-hidden="true">
        <div className={styles.geomSquare} />
        <div className={styles.geomSquare} />
        <div className={styles.geomSquare} />
      </div>

      {/* Ambient background glow — bottom left */}
      <div className={styles.ambientGlowBL} aria-hidden="true" />

      {/* Ambient background glow — top right */}
      <div className={styles.ambientGlowTR} aria-hidden="true" />

      {/* Grid dot pattern overlay */}
      <div className={styles.gridPattern} aria-hidden="true" />

      {/* ── Login Card ────────────────────────────────────────── */}
      <main className={styles.main}>
        <LoginForm />
      </main>
    </div>
  );
}
