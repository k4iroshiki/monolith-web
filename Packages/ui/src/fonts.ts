/**
 * fonts.ts — IBM Plex Mono reference config for MONOLITH apps
 *
 * ⚠️  next/font/google CANNOT accept arguments from an external variable.
 * It uses static analysis at build time, so arguments must be written as
 * inline object literals inside each app's layout.tsx.
 *
 * This file exists as a single source of truth for the intended values.
 * When wiring up a new app, copy the block below verbatim into its layout.tsx:
 *
 *   import { IBM_Plex_Mono } from "next/font/google";
 *
 *   const fontMono = IBM_Plex_Mono({
 *     subsets: ["latin"],
 *     weight: ["400", "500", "600"],
 *     variable: "--font-mono-loaded",
 *     display: "swap",
 *     preload: true,
 *     fallback: ["JetBrains Mono", "Fira Code", "ui-monospace", "monospace"],
 *   });
 *
 *   // in <html className>:
 *   className={`... ${fontMono.variable}`}
 *
 * Status:
 *   Oracle  — ✅ wired (Oracle/app/layout.tsx)
 *   Aether  — ⬜ pending
 *   Atlas   — ⬜ pending
 */

export {};
