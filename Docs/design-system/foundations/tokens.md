# Foundations — Token & Grid

> Sumber utama: `Packages/ui/src/styles/theme.css` (shared), `Client/styles/globals.css`,
> `Blog/styles/globals.css`, `Admin/app/globals.css`. Semua nilai di bawah
> ditarik langsung dari file-file tersebut kecuali diberi catatan lain.

## 1. Arsitektur token

- `Packages/ui/src/styles/theme.css` — blok `@theme` berisi seluruh token shared. Di-import oleh **Blog** dan **Admin** lewat `@import "../../Packages/ui/src/styles/theme.css"`.
- `Client/styles/globals.css` — punya blok `@theme` sendiri yang **menduplikasi sebagian token** theme.css, plus token tambahan (keyframes, font ZZZ/Metropolis).
- Konsekuensi: nilai bisa berbeda antara Client dan Blog/Admin. Selisih yang terdeteksi dicatat di `TODO-KONFIRMASI.md`.

## 2. Warna — token shared (`theme.css`)

### Background & teks

| Token | Nilai | Keterangan |
|---|---|---|
| `--color-base` / `--color-background` | `#111216` | Background utama halaman |
| `--color-background-deep` | `#050505` | Level paling gelap |
| `--color-background-surface` / `--color-surface` | `#1A1B20` / `#17171B` | Dua token "surface" berbeda nilai → lihat TODO #4 |
| `--color-background-elevated` | `#22242A` | Permukaan paling tinggi |
| `--color-muted` | `#FD8A34` | ⚠️ di kode = oranye prima, **bukan** abu `#27272A` → lihat TODO #2 |
| `--color-muted-hover` | `#323238` | Hover state muted |
| `--color-warm-silver` | `#E4E0DC` | Teks pendukung (39+ pemakaian di Blog/Packages-ui) |
| `--color-text-primary/secondary/muted/disabled` | `#FFFFFF` / `#E0E0E0` / `#9CA3AF` / `#4B5563` | Skala teks |

### Prima — oranye signature (Admin & Blog)

| Token | Nilai |
|---|---|
| `--color-prima` | `#FD8A34` |
| `--color-prima-hover` | `#FC7A1E` |
| `--color-prima-muted` | `rgba(253,138,52,0.12)` |
| `--color-prima-border` | `rgba(253,138,52,0.25)` |
| `--color-prima-glow` | `rgba(253,138,52,0.20)` |

Dipakai: selection color Blog & Admin, scrollbar, radial-gradient halaman Admin,
aksen UI utama Admin. Blog memakai `#FD8A34` di ±97 titik CSS.

### Accent — teal/cyan (Client, dipertahankan di theme.css "NOT for Admin primary")

| Token | Nilai |
|---|---|
| `--color-accent` | `#14B8A6` |
| `--color-accent-bright` | `#00F5FF` |
| `--color-accent-muted` | `#0D8A7D` |
| `--color-accent-glow` | `#14B8A620` |

Client memakai teal/cyan di ±91 titik; indigo `#5C6BC0`/`#8676D9`/`#F5B942`
hanya ±12 titik. → Konflik dengan dokumen lama "satu aksen Slate Indigo": TODO #1.

### Status & badge (dua set token berbeda)

| Token | Nilai |
|---|---|
| `--color-status-active` | `#22C55E` (hijau) |
| `--color-status-resolved` / `--color-badge-completed` / `--color-development` | `#5C6BC0` (Slate Indigo) |
| `--color-status-ongoing` / `--color-badge-active` | `#F5B942` (Amber) |
| `--color-status-archived` | `#6B7280` |
| `--color-status-critical` / `--color-badge-alert` | `#EF4444` |
| `--color-design` | `#8676D9` (Soft Violet-Indigo) |
| `--color-badge-featured` | `#8676D9` |

Dua nama token untuk konsep yang sama (mis. `status-active` hijau vs
`badge-active` amber) → TODO #3.

### Border

`--color-border: #2A2D35` · `--color-border-subtle: #1E2028` · `--color-border-accent: rgba(253,138,52,0.25)`

## 3. Tipografi

| Peran | Font | Sumber |
|---|---|---|
| Heading | `var(--font-heading-loaded)`, fallback Impact / Arial Narrow | theme.css |
| Body | Inter, system-ui | theme.css |
| Monospace | JetBrains Mono / Fira Code | theme.css |
| Identitas | **ZZZ** (custom TTF, weight 400–900) — body font di Blog & Admin | theme.css, `Blog/styles/globals.css` |
| Display bold | Metropolis-Bold (OTF) | theme.css |

Font face ZZZ & Metropolis dideklarasikan di theme.css dan globals.css Client.
Pemakaian ZZZ sebagai body Blog/Admin → TODO #5.

Ukuran display: `2xl 4.5rem` · `xl 3.75rem` · `lg 3rem` · `md 2.25rem` · `sm 1.875rem`.
Judul wajib fluid: `font-size: clamp(2.5rem, 8vw, 6rem);` (spec lama, tetap berlaku).

## 4. Spacing & grid

- Skala: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 px (8pt makro, 4pt mikro).
- Extra token Tailwind: `--spacing-18: 4.5rem`, `--spacing-22: 5.5rem`, `--spacing-container: 1280px`.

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
- Shadow: `--shadow-glow-prima` (orange), `--shadow-glow-accent` (teal), `--shadow-glow-cyan`, `--shadow-inner-subtle`, `--shadow-panel: 0 4px 24px 0 rgba(0,0,0,0.6)`.

## 7. Aturan styling per AGENTS.md (berlaku)

- Tailwind v4 hanya untuk token warna & tipografi dasar.
- Layout, spacing custom, posisi, animasi/transform, breakpoint custom → **CSS Modules** (`*.module.css`).
- Bila ragu sesuatu "token" atau "layout", default ke CSS Modules.

> ⚠️ `Client/tailwind.config.ts` masih ada (dipakai via `@config` di globals.css
> Client) meski AGENTS.md menyatakan tidak perlu config file → TODO #7.
