# Component — Detail Panel / Project Detail

> Migrasi dari `archive/DESIGN-SYSTEM.md` Bab 5.

## Mode tampil

Halaman penuh `[slug]` (Decision #22). Split-view tidak dipakai.

## Anatomi konten 

- Close/back trigger: `X` (panel) atau `← BACK` (mobile/terminologi halaman).
- Media — Design: galeri; Development: screenshot/embed tunggal.
- Title — condensed, lebih besar dari card asal.
- Description — truncated + "Read More" expand inline.
- Metadata rows monospace berlabel (`Goal:`, `Role:`, `Timeline:`).
- Tech Stack chips — reuse komponen chip yang sama.
- Tag pills — rounded-pill kategori/role.
- Footer action — Development: `LIVE DEMO` + `GITHUB`; Design: `FIGMA` / `BEHANCE`.

## State machine

`IDLE → PROCESSING (skeleton singkat) → RESOLVED (konten penuh)`.
Transisi antar entry: Exit 180ms → Snappy Entrance 200ms berurutan.

## Yang sengaja tidak ada

- Komentar/diskusi di detail Development/Design — showcase kurasi, bukan konten diskusi.
- Sistem komentar Oracle juga sudah dihapus total (lihat `DECISIONS.md`).
