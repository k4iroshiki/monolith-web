# Pages — Atlas (Dashboard Internal)

> Struktur route terverifikasi: `Atlas/app/(dashboard)/` — dashboard, articles,
> series, reports, contacts, projects; plus `login` dan `api/token`.
> Autentikasi: Server Actions → Server API, cookie HttpOnly, `middleware.ts`.

## Identitas visual

- Body: background `--color-base` + **radial gradient prima orange tipis**
  (`rgba(253,138,52,0.04)` di kanan atas, fixed) — kehangatan halus, bukan glow mencolok.
- Selection & scrollbar memakai tint prima.
- Font body: ZZZ (`var(--font-zzz)`).
- **Prima orange `#FD8A34` adalah aksen interaktif utama Atlas** — bukan teal
  (teal "NOT for Atlas primary" di theme.css) dan bukan Slate Indigo.

## Dashboard & tabel

- Halaman manajemen: Artikel, Kontak, Laporan Bug, Proyek, Series.
- Form auth (login, lupa password 3 langkah) memakai CSS module sendiri,
  state machine `IDLE → PROCESSING → RESOLVED`, dan global states.

## Global interface states (semua app)

| State | Nama internal | Tampilan |
|---|---|---|
| Loading | `IS_LOADING` | Skeleton mengikuti bentuk layout, shimmer halus |
| Empty | `IS_EMPTY` | "No projects found for this filter" + saran filter |
| Error | `HAS_ERROR` | Pesan jelas + tombol tunggal `[ TRY AGAIN ]` |

## Catatan

- Atlas masih mengelola entitas `reports` (laporan bug) — ini **bukan** kategori
  kartu Aether; jangan tertukar dengan "Reports" yang dulu ada di grid Projects.
- Default: admin-only; tidak diindeks publik.
