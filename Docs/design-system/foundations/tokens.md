# Foundations — Token

Status: **target**. Implementasi di `Packages/ui/src/styles/theme.css`, di-import oleh ketiga app.

Aturan: komponen hanya memakai token **semantic**, tanpa hex langsung.

## 1. Primitive

| Kelompok | Nilai |
|---|---|
| Neutral | `#0D0D0D` `#111111` `#141414` `#1A1A1A` `#222222` `#333333` `#666666` `#888888` `#A0A0A0` `#F0F5F7` |
| Blue-gray | `#101820` `#354B60` `#7394AC` `#B8D0DE` `#DCEAF1` |
| Electric | `#03195B` `#0B2CB1` `#1951FC` `#3781FC` `#73B8FC` `#CBE9FD` |

## 2. Semantic

| Token | Nilai | Pemakaian |
|---|---|---|
| `--color-bg-deep` | `#0D0D0D` | Code block, area paling dalam |
| `--color-bg-canvas` | `#111111` | Latar halaman |
| `--color-bg-subtle` | `#141414` | Latar section selang-seling |
| `--color-bg-surface` | `#1A1A1A` | Card, panel |
| `--color-bg-elevated` | `#222222` | Modal, dropdown |
| `--color-border-subtle` | `#222222` | Garis dekoratif |
| `--color-border-strong` | `#333333` | Pemisah section |
| `--color-border-control` | `#666666` | Batas input dan kontrol |
| `--color-text-primary` | `#F0F5F7` | Teks utama |
| `--color-text-secondary` | `#A0A0A0` | Teks pendukung |
| `--color-text-muted` | `#888888` | Metadata |
| `--color-accent` | `#1951FC` | Latar tombol utama, indikator |
| `--color-accent-hover` | `#0B2CB1` | Hover tombol utama |
| `--color-accent-text` | `#3781FC` | Link, teks aksen |
| `--color-accent-soft` | `#73B8FC` | Aksen sekunder |
| `--color-atmosphere` | `#CBE9FD` | Highlight gradien |
| `--color-focus-ring` | `#73B8FC` | Fokus keyboard |

## 3. Status (bukan warna brand)

| Token | Nilai | Pemakaian |
|---|---|---|
| `--color-success` | `#4ADE80` | Konfirmasi sistem dan form |
| `--color-warning` | `#F5B942` | ACTIVE / ONGOING |
| `--color-danger` | `#F87171` | Error, ALERT |
| `--color-info` | `#73B8FC` | Informasi |

Kategori proyek: Development `#3781FC`, Design `#CBE9FD`. Selalu disertai label teks.

## 4. Kontras

| Pasangan | Rasio |
|---|---|
| text-primary di surface | 15,8 |
| text-muted di surface | 4,9 |
| accent-text di surface | 4,7 |
| text-primary di accent | 5,3 |
| border-control di surface | 3,0 |

- `#1951FC` **tidak** dipakai sebagai teks kecil di latar gelap.
- Di `bg-elevated` pakai `text-primary` atau `text-secondary`; `muted` dan `accent-text` kurang kontras di sana.

## 5. Warna grafik (ATLAS)

`#3781FC`, `#CBE9FD`, `#7394AC`, `#F0F5F7`. Bedakan seri juga lewat label, pola garis, atau marker.

## 6. Spacing, radius, border

- Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Extra: `--spacing-18`, `--spacing-22`, `--spacing-container: 1280px`.
- Radius: `--radius-none: 0` (default), `--radius-sm: 2px`. Pengecualian: kapsul navbar (Decision #21) dan chip/pill yang sudah ada.
- Border: 1px.
- Shadow: hanya untuk elemen melayang (`0 4px 24px rgba(0,0,0,.6)`).

## 7. Grid

| Breakpoint | Kolom | Gutter | Margin | Max-width |
|---|---|---|---|---|
| < 640px | 4 | 16px | 16px | fluid |
| 768px | 8 | 24px | 32px | fluid |
| 1024px | 12 | 24px | 48px | 960px |
| 1280px | 12 | 32px | 64px | 1200px |
| ≥ 1536px | 12 | 32px | 80px | 1440px |

Tambahan: `480px`, `1920px`.

## 8. Z-index

`-10` latar, `0` konten, `100` navbar, `200` overlay, `300` modal, `9999` cursor.

## 9. Pemetaan token lama

| Lama | Baru |
|---|---|
| `base`, `background` | `bg-canvas` |
| `background-deep` | `bg-deep` |
| `surface`, `background-surface` | `bg-surface` |
| `background-elevated`, `muted` | `bg-elevated` |
| `prima`, `prima-pill` | `accent` (latar) atau `accent-text` (teks) |
| `prima-hover` | `accent-hover` |
| `warm-silver` | `text-primary` |
| `badge-completed`, `status-resolved` | `accent-text` |
| `badge-featured` | `accent-soft` |
| `badge-active`, `status-ongoing` | `warning` |
| `badge-alert`, `status-critical` | `danger` |
