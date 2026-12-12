# Component — Card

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
| `development` | Slate Indigo `#5C6BC0` × 20% | Slate Indigo solid | `0 4px 20px` indigo × 12% |
| `design` | Violet-Indigo `#8676D9` × 20% | Violet-Indigo solid | `0 4px 20px` violet × 12% |
| `surface` | `--color-border` (#2A2D35) | — | — |
| `elevated` | `--color-border` (#2A2D35) | — | — |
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

- Font seluruh kartu: `var(--font-mono)`.
- Background default: `var(--color-background)` (`#111216`).
- `intent="surface"` → background `var(--color-background-surface)` (`#1A1B20`).
- `intent="elevated"` → background `var(--color-background-elevated)` (`#22242A`).
- Transition hover: `all 150ms ease-out`.

## Pemakaian badge di dalam kartu

Gunakan komponen `<Badge>` (dari `@kairoshi/ui` atau `Aether/components/ui/button/Badge.tsx`):

| Konteks | Badge intent |
|---|---|
| Kategori Development | tidak ada badge — gunakan `intent="development"` di Card |
| Kategori Design | tidak ada badge — gunakan `intent="design"` di Card |
| Status proyek aktif | `active` (Amber) |
| Status selesai | `resolved` (Slate Indigo) |
| Proyek unggulan | `featured` (Violet) |
| Status berjalan | `ongoing` (Amber) |

## Konvensi penggunaan di Aether

- Kartu proyek di halaman `/projects` memakai `intent="development"` atau `intent="design"` sesuai kategori proyek.
- Layout `grid` untuk tampilan grid statis, `carousel` untuk scroll horizontal.
- `layout="list"` dipertahankan untuk kemungkinan tampilan list di Atlas.
- Jangan memakai `intent="reports"` di Aether.
