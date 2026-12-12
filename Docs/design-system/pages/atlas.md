# Pages — Atlas (Dashboard Internal)

> Struktur route terverifikasi: `Atlas/app/(dashboard)/` — dashboard, articles,
> series, reports, contacts, projects; plus `login` dan `api/token`.
> Autentikasi: Server Actions → Server API, cookie HttpOnly, `middleware.ts`.

## Arah visual — The Control Center (target)

- Technical grid: sidebar terstruktur, top nav sticky, panel bento dengan border hairline bersama.
- Sudut tajam, permukaan datar, tanpa shadow dekoratif.
- Aurora atau glass hanya di overview, status sistem, dan callout penting.
- Aksen `accent`; body Metropolis-bold atau google fonts monsterrat; ID dan angka IBM Plex Mono.
- Motion minimal.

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
