# Komponen Shared (`Packages/ui`)

| Komponen | Status | Perubahan |
|---|---|---|
| Button | Ada | Token baru, radius 0/2px, Manrope |
| Input | Ada | `border-control`, state error |
| Badge | Ada | Token status |
| Card | Ada | Lihat `card.md` |
| Navbar | Ada | Sesuai Decision #21 |
| Footer | Ada | Token dan font |
| Skeleton | Ada | Token |
| Select, Dialog, Toast, Link | Belum ada | Dibuat saat dibutuhkan |
| Aurora, GlassPanel, LiquidButton | Belum ada | Folder `effects/` |

## Button

| Varian | Tampilan |
|---|---|
| primary | Latar `accent`, teks `text-primary`, hover `accent-hover` |
| secondary / outline | Border `border-control`, latar transparan |
| ghost | Tanpa border, hover `bg-surface` |
| liquid | Khusus CTA unggulan |

State wajib: default, hover, focus-visible (outline 2px `focus-ring`), active, disabled, loading.

## Input

Label selalu terlihat. State: default, focus, error (teks `danger` dengan `aria-describedby`), disabled.

## Komponen khusus app

- **ATLAS:** Sidebar, DataTable, StatPanel, Chart.
- **ORACLE:** ArticleCard, ArticleBody, TableOfContents, CodeBlock.
- **AETHER:** HeroSplit, ProjectBento, SectionIndex.

Komponen baru masuk `Packages/ui` hanya jika dipakai minimal dua app.
