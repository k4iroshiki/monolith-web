# Pages — Aether (Public Portfolio)

> Route structure verified: `Aether/app/(main)/` — home, about, contact,
> projects (development, design, [slug]).
> i18n: `Aether/messages/en.json` & `id.json` (next-intl, Aether only).
>
> **Implementation status** noted per section. Spec sections marked
> `[NOT YET IMPLEMENTED]` describe the target — do not treat as done.

---

## Arah visual — The Personal Realm (target)

- Technical grid berpadu storytelling sinematik; hero split asimetris.
- Proyek diperlakukan sebagai pameran: bento dengan border bersama dan imagery kuat.
- Aurora ekspresif, liquid glass pada CTA utama.
- ZZZ untuk headline identitas, InstrumentSerif untuk narasi, Metropolis-bold untuk isi. font pendukung yang diambil dari api google font adalah monsterrat untuk isi.

---

## Navbar (Shared — all pages)

**Current state:** `Packages/ui/src/Navbar/Navbar.tsx` exists with pill navigation,
dropdown menus, language switcher, social links, theme toggle, and mobile menu.
The navbar has scroll detection (`isScrolled` state) but **no hide-on-scroll behavior yet**.
No glassmorphism or moving pill indicator implemented.

**Target spec (Decision #21):**

```
┌─────────────────────────────────────────────────────────────┐
│  [LOGO]          ┌──────────────────────────┐   [LANG] [⊕] │
│                  │  ● HOME  WORK  ABOUT  ... │               │
│                  └──────────────────────────┘               │
└─────────────────────────────────────────────────────────────┘
                   └── capsule with moving pill inside ──┘
```

- **Capsule container** — single rounded pill wrapping all nav links. Background: `rgba(17,17,17,0.6)`, `backdrop-filter: blur(20px)`, border `rgba(255,255,255,0.08)`. Compact padding.
- **Moving pill** — a filled pill (`bg-elevated` or accent-tinted) that animates to the active/hovered link using Framer Motion `layoutId="nav-pill"`. The text sits above it via `position: relative`.
- **Hide on scroll down** — navbar translates out (`translateY(-100%)`) when scrolling down past threshold (~60px), returns on scroll up. Transition: `300ms ease`.
- **Glassmorphism** applies to the capsule container, not the full header bar.
- Right side: icon buttons (language, social, theme toggle) — existing pattern retained.
- Mobile: hamburger → slide-in panel (existing `NavbarMobile` retained).

**Files to update:** `Packages/ui/src/Navbar/Navbar.tsx` and `Navbar.module.css`.

---

## HOME

**Implemented:**
- `Hero` — `Aether/components/sections/home/hero/Hero.tsx`. Large typographic hero with decorative frame images top/bottom, 3-line title (KAIROSHI, DESIGN ENGINEER, CREATIVE DEVELOPER), description block, VIEW PROJECT CTA, scroll-down button.

**Not yet implemented:**
- Featured Projects (2–3 projects, status badge + view count)
- About Preview
- Core Expertise (bento, 3–4 domains)
- Tech Stack (icon grid)
- Selected Experience (timeline)
- Contact CTA
- Footer

---

## ABOUT ("Profile")

**Not yet implemented.**

Target section order:
```
Introduction → Philosophy → Mission → Workflow (numbered checklist)
→ Skills (grid, popover "Skill Detail") → Tools & Stack
→ Experience Timeline → Achievements → FAQ → Contact CTA
```

---

## CONTACT ("Get in Touch")

**Not yet implemented.**

Target:
```
Introduction → Contact Form (quick-select chips → animated reply text
→ name/email/message fields) → Social Links → Availability badge → FAQ → Footer
```

---

## PROJECTS ("Project Archive")

**Implemented (stub):**
- `/projects` — `Aether/app/(main)/projects/page.tsx`. Two category links: Development and Design.
- `/projects/development` — stub page, grid not yet built.
- `/projects/design` — stub page, grid not yet built.

**Not yet implemented:**
- Project card grid using `<Card intent="development|design">` from `@kairoshi/ui`
- Filter / sort
- View count label on cards

**Project detail:**
- Route: `Aether/app/(main)/projects/[slug]/page.tsx` — full page (Decision #22).
- Split panel dropped. Consistent with Oracle.
- Not yet implemented.

---

## Responsive rules

- Fluid headings via `clamp()`.
- 12-column bento → `grid-cols-1` on mobile.
- Skills: hover parallax on desktop → tap-to-expand (accordion) on mobile.
- Break-the-grid neutralized at `sm` (see `foundations/tokens.md` §4).

---

## i18n

- `en` / `id`, files in `Aether/messages/*.json`, locale prefix routing, `hreflang`.
- Status badges translated (`AKTIF`, `SELESAI`, etc.).
- Fallback locale → English. Dates via `Intl.DateTimeFormat`.
- **Aether only.** Oracle is single-language.
