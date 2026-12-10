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

6. **Reports removed from Client** — only Development & Design. Do not add back `reports`/`cardVariants` variant.
7. **Blog comment system removed entirely** — Blog is a pure article publication portal.
8. **Blog & Client never connect directly to the database** — all data via Server API.
9. **i18n (next-intl) for Client only** — Blog operates single-language.
10. **Client showcases only `DEVELOPMENT` and `DESIGN` projects.**
11. Reports (bug reports) are managed in Admin — internal entity, not a public card category.
12. Docker multi-stage + Nginx; workspace folders are case-sensitive — never rename without updating `workspaces` and docker config.

## Design

13. **No HUD/military/sci-fi themes** on any visual elements or microcopy.
14. Next.js/React/Tailwind version changes must be synchronized across all workspaces.

## Token decisions (2026-12-11)

15. **Client identity aligned to prima orange + ZZZ font** — teal/cyan accent (`#14B8A6`, `#00F5FF`) and all CRT keyframes (`crt-on`, `scan-line`, `glitch`) removed from Client. All apps now share prima orange `#FD8A34` as primary accent.
16. **`--color-muted` = abu `#27272A`** — the orange pill token is renamed to `--color-prima-pill: #FD8A34`. They are distinct: muted = neutral secondary bg, prima-pill = interactive accent.
17. **Badge ACTIVE/ONGOING = Amber `#F5B942`** — `--color-status-active: #22C55E` (green) deleted. Active state uses `--color-badge-active: #F5B942`.
18. **Surface = `#1A1B20` (single value)** — `--color-surface` aligned to `--color-background-surface`. The old `#17171B` value is removed.
19. **ZZZ font as body for Blog & Admin is intentional identity** — not an experiment. Do not replace or restrict to headings only.
20. **`Client/tailwind.config.ts` deleted** — Tailwind v4 CSS-first does not need a config file. `@config` directive removed from `Client/styles/globals.css`.

## Log

- 2026-12-04 — Design-system docs restructured to modular format; legacy docs archived to `archive/` (not deleted).
- 2026-12-11 — Decisions #15–20 added based on user confirmations in `TODO-KONFIRMASI.md` items #1–#7. Token cleanup executed in Blok A (branch `fix/token-cleanup`).
