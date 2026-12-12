# DECISIONS — Final Decisions (Protected)

> This list is derived from `AGENTS.md` (root) and verified conventions.
> **Do not reverse any entry without explicit user confirmation.**

## Styling stack

1. Tailwind v4 for color tokens and basic typography only. No `tailwind.config.ts` — CSS-first via `@theme {}` in globals.css.
2. Layout, custom spacing, positioning, animations/transforms, custom breakpoints → **CSS Modules** (`*.module.css`).
3. When in doubt whether something is a "token" or "layout", default to CSS Modules.

## Motion stack

4. Framer Motion — React-state animation; GSAP — complex timeline/scroll-linked; CSS native — lightweight micro-interactions.
5. Dropdown/popover: `AnimatePresence` + hover delay ±150ms + `padding-top` hover bridge (not `margin-top`).

## Content & architecture

6. **Reports removed from Aether** — only Development & Design. Do not add back `reports`/`cardVariants` variant.
7. **Oracle comment system removed entirely** — Oracle is a pure article publication portal.
8. **Oracle & Aether never connect directly to the database** — all data via Server API.
9. **i18n (next-intl) for Aether only** — Oracle operates single-language.
10. **Aether showcases only `DEVELOPMENT` and `DESIGN` projects.**
11. Reports (bug reports) are managed in Atlas — internal entity, not a public card category.
12. Docker multi-stage + Nginx; workspace folders are case-sensitive — never rename without updating `workspaces` and docker config.

## Design

13. ~~**No HUD/military/sci-fi themes** on any visual elements or microcopy.~~ *(diganti 2026-12-12, lihat #27)*
14. Next.js/React/Tailwind version changes must be synchronized across all workspaces.

## Token decisions (2026-12-11)

15. ~~**Aether identity aligned to prima orange + ZZZ font** — teal/cyan accent (`#14B8A6`, `#00F5FF`) and all CRT keyframes (`crt-on`, `scan-line`, `glitch`) removed from Aether. All apps now share prima orange `#FD8A34` as primary accent.~~ *(diganti 2026-12-12, lihat #24)*
16. **`--color-muted` = abu `#27272A`** — the orange pill token is renamed to `--color-prima-pill: #FD8A34`. They are distinct: muted = neutral secondary bg, prima-pill = interactive accent.
17. **Badge ACTIVE/ONGOING = Amber `#F5B942`** — `--color-status-active: #22C55E` (green) deleted. Active state uses `--color-badge-active: #F5B942`.
18. **Surface = `#1A1B20` (single value)** — `--color-surface` aligned to `--color-background-surface`. The old `#17171B` value is removed.
19. ~~**ZZZ font as body for Oracle & Atlas is intentional identity** — not an experiment. Do not replace or restrict to headings only.~~ *(diganti 2026-12-12, lihat #25)*
20. **`Aether/tailwind.config.ts` deleted** — Tailwind v4 CSS-first does not need a config file. `@config` directive removed from `Aether/styles/globals.css`.

## Navigation & routing (2026-12-11)

21. **Navbar = glassmorphism capsule with moving pill indicator.** A single pill/indicator inside the navbar capsule animates to follow the active route (or hovered item) using Framer Motion `layoutId`. Compact style — not a full-width bar. Hide-on-scroll-down is confirmed behavior. The existing `Navbar` component in `Packages/ui/src/Navbar/` needs to be rebuilt to match this spec.
22. **Project detail = `[slug]` full page.** Split master-detail view is dropped. Consistent with Oracle's approach. Route `Aether/app/(main)/projects/[slug]/` is the final pattern.

## MONOLITH design system (2026-12-12)

23. **Nama ekosistem MONOLITH** dengan app ATLAS, ORACLE, AETHER. Acuan: dokumen di folder ini.
24. **Satu palet global:** charcoal + electric blue/cyan, menggantikan prima orange.
25. **Tipografi:** Manrope (body), Cormorant Garamond (editorial), IBM Plex Mono (metadata), ZZZ hanya display.
26. **Bahasa simbol** dari `NEW-CONCEPT.md` diadopsi; paletnya tidak.
27. **Anotasi teknis diizinkan** bila berisi informasi nyata. Tema HUD/militer, glitch, scan-line, dan boot-up tetap dilarang.

## Log

- 2026-12-12 — Decisions #23–27; #13, #15, #19 diganti.

- 2026-12-04 — Design-system docs restructured to modular format; legacy docs archived to `archive/` (not deleted).
- 2026-12-11 — Decisions #15–20 added based on user confirmations in `TODO-KONFIRMASI.md` items #1–#7. Token cleanup executed in Blok A (branch `fix/token-cleanup`).
- 2026-12-11 — Decisions #21–22 added (navbar capsule + moving pill, slug full page).
