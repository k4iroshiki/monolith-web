# Foundations — Token & Grid

> Sumber utama: `Packages/ui/src/styles/theme.css` (shared), `Aether/styles/globals.css`,
> `Oracle/styles/globals.css`, `Atlas/app/globals.css`. Semua nilai di bawah
> ditarik langsung dari file-file tersebut.
>
> **Update 2026-12-11** — Token teal/cyan dan CRT dihapus dari Aether. Semua
> app kini memakai identitas prima orange + indigo. Lihat `DECISIONS.md` untuk
> log keputusan.

## 1. Arsitektur token

- `Packages/ui/src/styles/theme.css` — blok `@theme` berisi seluruh token shared. Di-import oleh **Oracle** dan **Atlas** lewat `@import "../../Packages/ui/src/styles/theme.css"`.
- `Aether/styles/globals.css` — blok `@theme` sendiri yang mencerminkan token shared plus token tambahan (keyframes, font ZZZ/Metropolis). Sejak 2026-12-11, nilainya selaras dengan theme.css.
- `Aether/tailwind.config.ts` **sudah dihapus** — Tailwind v4 CSS-first tidak memerlukan config file.

## 2. Warna — token shared (`theme.css`)

### Background

| Token | Nilai | Keterangan |
|---|---|---|
| `--color-base` / `--color-background` | `#111216` | Background utama halaman/section |
| `--color-background-deep` | `#050505` | Level paling gelap |
| `--color-background-surface` / `--color-surface` | `#1A1B20` | Background card/panel/dropdown — **satu nilai** |
| `--color-background-elevated` | `#22242A` | Permukaan paling tinggi (modal, drawer) |

### Teks

| Token | Nilai |
|---|---|
| `--color-text-primary` | `#FFFFFF` |
| `--color-text-secondary` | `#E0E0E0` |
| `--color-text-muted` | `#9CA3AF` |
| `--color-text-disabled` | `#4B5563` |
| `--color-warm-silver` | `#E4E0DC` |

### Prima — oranye signature (semua app)

| Token | Nilai |
|---|---|
| `--color-prima` | `#FD8A34` |
| `--color-prima-hover` | `#FC7A1E` |
| `--color-prima-muted` | `rgba(253, 138, 52, 0.12)` |
| `--color-prima-border` | `rgba(253, 138, 52, 0.25)` |
| `--color-prima-glow` | `rgba(253, 138, 52, 0.20)` |
| `--color-prima-pill` | `#FD8A34` | aksen interaktif / CTA pill |

Dipakai: selection color, scrollbar, radial-gradient Atlas, aksen UI utama, hover border.

### Surface & muted

| Token | Nilai | Keterangan |
|---|---|---|
| `--color-muted` | `#27272A` | Background pill/button sekunder (abu) |
| `--color-muted-hover` | `#323238` | Hover state muted |

### Intent — kategori proyek

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--color-development` | `#5C6BC0` | Slate Indigo — kategori Development |
| `--color-design` | `#8676D9` | Soft Violet-Indigo — kategori Design |

### Status & badge

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--color-badge-active` | `#F5B942` | Amber — badge ACTIVE / ONGOING |
| `--color-badge-completed` | `#5C6BC0` | Slate Indigo — badge COMPLETED / RESOLVED |
| `--color-badge-featured` | `#8676D9` | Violet — badge FEATURED |
| `--color-badge-alert` | `#EF4444` | Red — badge ALERT / CRITICAL |
| `--color-status-resolved` | `#5C6BC0` | Status resolved |
| `--color-status-ongoing` | `#F5B942` | Status ongoing |
| `--color-status-archived` | `#6B7280` | Status archived |
| `--color-status-critical` | `#EF4444` | Status critical |

> `--color-status-active: #22C55E` (hijau) **sudah dihapus**. Badge ACTIVE memakai
> `--color-badge-active: #F5B942` (amber).

### Border

| Token | Nilai |
|---|---|
| `--color-border` | `#2A2D35` |
| `--color-border-subtle` | `#1E2028` |
| `--color-border-accent` | `rgba(253, 138, 52, 0.25)` |

## 3. Tipografi

| Peran | Font | Sumber |
|---|---|---|
| Heading | `var(--font-heading-loaded)`, fallback Impact / Arial Narrow | theme.css |
| Body | Inter, system-ui | theme.css |
| Monospace | JetBrains Mono / Fira Code | theme.css |
| **Identitas (ZZZ)** | ZZZ (custom TTF, weight 400–900) — body font di Oracle & Atlas | theme.css |
| Display bold | Metropolis-Bold (OTF) | theme.css |

Font ZZZ sebagai body font Oracle & Atlas adalah **keputusan identitas yang disengaja**, bukan eksperimen. Jangan diganti.

Ukuran display: `2xl 4.5rem` · `xl 3.75rem` · `lg 3rem` · `md 2.25rem` · `sm 1.875rem`.
Judul wajib fluid: `font-size: clamp(2.5rem, 8vw, 6rem)`.

## 4. Spacing & grid

- Skala: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 px (8pt makro, 4pt mikro).
- Extra token: `--spacing-18: 4.5rem`, `--spacing-22: 5.5rem`, `--spacing-container: 1280px`.

### Breakpoints

| Breakpoint | Kolom | Gutter | Margin | Max-width konten |
|---|---|---|---|---|
| `sm` <640px | 4 | 16px | 16px | fluid |
| `md` 768px | 8 | 24px | 32px | fluid |
| `lg` 1024px | 12 | 24px | 48px | 960px |
| `xl` 1280px | 12 | 32px | 64px | 1200px |
| `2xl` 1536px+ | 12 | 32px | 80px | 1440px |

Plus `xs 480px` dan `3xl 1920px` di theme.css.

### Break the grid (elemen dekoratif menembus frame)

- Container grid `relative overflow-visible`.
- Safe-zone padding minimal 1 unit spacing di kolom yang bersebelahan.
- Kunci absolut terhadap parent (`left-[-24px]`, `w-[calc(100%+48px)]`).
- Elemen dekoratif wajib `pointer-events-none`.
- Mobile (`sm`): nilai negatif absolut dihapus; bentuk dipertahankan lewat `clip-path` atau parent `overflow-x: hidden`.

## 5. Z-index layering

| Layer | Nilai |
|---|---|
| `z-bottom` (latar dekoratif) | -10 |
| `z-base` (konten) | 0 |
| `z-sticky` (navbar) | 100 |
| `z-overlay` (detail panel) | 200 |
| `z-modal` (dialog kritis) | 300 |
| `z-cursor` (custom cursor) | 9999 |

Kelas `.z-bottom` s.d. `.z-cursor` sudah terdefinisi di theme.css.

## 6. Radius & shadow

- Radius: `xs 0.125rem` · `2xl 1rem` · `3xl 1.5rem`.
- Shadow:
  - `--shadow-glow-prima: 0 0 20px 4px rgba(253, 138, 52, 0.20)`
  - `--shadow-glow-prima-lg: 0 0 40px 8px rgba(253, 138, 52, 0.25)`
  - `--shadow-inner-subtle: inset 0 1px 0 0 rgba(255,255,255,0.05)`
  - `--shadow-panel: 0 4px 24px 0 rgba(0,0,0,0.6)`

## 7. Aturan styling (berlaku)

- Tailwind v4 hanya untuk token warna & tipografi dasar. Tidak ada `tailwind.config.ts`.
- Layout, spacing custom, posisi, animasi/transform, breakpoint custom → **CSS Modules** (`*.module.css`).
- Bila ragu sesuatu "token" atau "layout", default ke CSS Modules.
