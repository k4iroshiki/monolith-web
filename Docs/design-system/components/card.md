# Component — Poly-Variant Card

> Migrasi dari `archive/DESIGN-SYSTEM.md` Bab 4.

Basis: satu komponen `<Card/>` (pola shadcn/ui — Radix + CVA) yang menjelma
variant berbeda tanpa duplikasi basis kode.

> ⚠️ Catatan audit: `cardVariants` **tidak ditemukan** di
> `Client/components/**` (grep 0 hasil). Kemungkinan sudah dihapus bersama
> pembersihan Reports, atau belum pernah dibuat. Sebelum menulis ulang spec
> ini, identifikasi komponen kartu yang benar-benar dipakai Client saat ini →
> TODO #10.

## Skema anatomi (spec)

```
+--------------------------------------------------------------+
| [Badge: STATUS]                        [Badge: TYPE/TAG]     |  Header Area
|--------------------------------------------------------------|
|                 TITLE (Bold/Condensed)                        |  Core Content
|--------------------------------------------------------------|
| [Tech Stack Chips]                        [Action Trigger ->] |  Footer Area
+--------------------------------------------------------------+
```

- Satu kartu maksimal 1 badge intent (kiri) + 1 badge status (kanan) + opsional view-count.
- Font kartu: `font-mono` untuk metadata, heading condensed untuk title.

## Varian intent (2 yang berlaku di Client)

| Intent | Warna border/aksen | Hover |
|---|---|---|
| `development` | Slate Indigo `#5C6BC0` | border solid + shadow elevasi tipis tint |
| `design` | Soft Violet-Indigo `#8676D9` | idem |

Varian `reports` **sudah tidak berlaku di Client** (Reports = Blog mandiri).
Layout `list` hanya dipertahankan bila masih ada pemakaian lain.

## Layout variant

- `grid` — `flex flex-col justify-between h-[320px]`
- `carousel` — `flex-shrink-0 w-[280px] md:w-[340px] h-[400px]`
- `list` — baris horizontal `p-4 h-auto` (status: opsional, lihat atas)

## Detail per intent

- **Development** — view count, badge `ACTIVE`/`COMPLETED`, aksen Slate Indigo, klik → detail project dengan tombol Live Demo & GitHub.
- **Design** — image frame (boleh break-the-grid tepi atas), aksen Violet-Indigo, klik → detail dengan galeri visual + tombol resource (Figma/Behance).
