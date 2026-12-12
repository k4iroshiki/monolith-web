# Component — Card

> Warna dan font di bawah adalah **target**; API mengikuti komponen yang ada.
>
> Sumber kebenaran: `Packages/ui/src/Card/Card.tsx` + `Card.module.css`
> (`@kairoshi/ui`). Dipakai di Aether, Oracle, dan Atlas via shared package.
>
> **Update 2026-12-11** — Spec ditulis ulang mengikuti komponen nyata
> (bukan spec lama yang belum terimplementasi). Lihat TODO #10.

## API Komponen

```tsx
import { Card } from "@kairoshi/ui";

<Card intent="development" layout="grid">
  <Card.Header>...</Card.Header>
  <Card.Body>...</Card.Body>
  <Card.Footer>...</Card.Footer>
</Card>
```

Sub-komponen `Card.Header`, `Card.Body`, `Card.Footer` adalah wrapper div
dengan styling dasar dari `Card.module.css`. Semua menerima `className` dan
props HTML standar.

## Prop: `intent`

Mengontrol warna border dan hover shadow. Default: `surface`.

| Value | Border awal | Border hover | Shadow hover |
|---|---|---|---|
| `development` | `#3781FC` × 20% | `#3781FC` solid | `0 4px 20px` biru × 12% |
| `design` | `#CBE9FD` × 20% | `#CBE9FD` solid | `0 4px 20px` cyan × 12% |
| `surface` | `--color-border-strong` | — | — |
| `elevated` | `--color-border-strong` | — | — |
| `reports` | ~~deprecated~~ — jangan dipakai di Aether |

> `intent="reports"` masih ada di CSS tapi **tidak boleh dipakai di Aether**.
> Reports adalah entitas Atlas internal. Lihat DECISIONS.md #6.

## Prop: `layout`

Mengontrol dimensi dan arah flex container.

| Value | Dimensi | Padding | Flex |
|---|---|---|---|
| `grid` | `h-320px`, `w-100%` | `1.5rem` | `column`, `justify: space-between` |
| `carousel` | `w-280px` (md: `340px`), `h-400px` | `1.5rem` | — |
| `list` | `h-auto` | `1rem` | `row`, `justify: space-between` |
| `auto` | `w-100%`, tinggi mengikuti konten | `1.5rem` | `column` |

Default: `auto`.

## Anatomi visual

```
┌─────────────────────────────────────────────┐
│  Card.Header                                │  ← flex row, space-between
│    [Badge intent]        [Badge status]     │
├─────────────────────────────────────────────┤
│  Card.Body                                  │  ← flex column, gap 0.5rem
│    Title                                    │
│    Description / meta                       │
├─────────────────────────────────────────────┤
│  Card.Footer                                │  ← flex row, space-between
│    [Tech chips / meta]       [Action →]     │  ← margin-top: auto
└─────────────────────────────────────────────┘
```

- Font: judul dan isi `var(--font-body)`, metadata `var(--font-mono)`. Radius 0/2px.
- Background default: `var(--color-bg-canvas)`.
- `intent="surface"` → background `var(--color-bg-surface)`.
- `intent="elevated"` → background `var(--color-bg-elevated)`.
- Transition hover: `all 150ms ease-out`.

## Pemakaian badge di dalam kartu

Gunakan komponen `<Badge>` (dari `@kairoshi/ui` atau `Aether/components/ui/button/Badge.tsx`):

| Konteks | Badge intent |
|---|---|
| Kategori Development | tidak ada badge — gunakan `intent="development"` di Card |
| Kategori Design | tidak ada badge — gunakan `intent="design"` di Card |
| Status proyek aktif | `active` (`warning`) |
| Status selesai | `resolved` (`accent-text`) |
| Proyek unggulan | `featured` (`accent-soft`) |
| Status berjalan | `ongoing` (`warning`) |

## Konvensi penggunaan di Aether

- Kartu proyek di halaman `/projects` memakai `intent="development"` atau `intent="design"` sesuai kategori proyek.
- Layout `grid` untuk tampilan grid statis, `carousel` untuk scroll horizontal.
- `layout="list"` dipertahankan untuk kemungkinan tampilan list di Atlas.
- Jangan memakai `intent="reports"` di Aether.
