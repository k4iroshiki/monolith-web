# Kairoshi Design System — Dokumentasi Modular

> **Titik masuk untuk AI agent dan manusia.** Semua keputusan desain, token, dan
> spec komponen untuk monorepo KairoshiPortfolio ada di folder ini.

## Cara membaca (urutan wajib untuk agent)

1. `00-principles.md` — filosofi, referensi, dan **larangan keras** (baca dulu, jangan dilanggar).
2. `foundations/tokens.md` — sumber kebenaran warna, tipografi, spacing (dipakai lintas app).
3. `motion/motion.md` — token animasi dan aturan library.
4. `components/` — anatomi komponen (card, detail panel).
5. `pages/` — spec struktur halaman per app.
6. `global/copywriting.md` — glossary istilah UI final.
7. `DECISIONS.md` — log keputusan final yang tidak boleh dibalik tanpa konfirmasi user.
8. `TODO-KONFIRMASI.md` — **pertanyaan terbuka** yang butuh jawaban user. Jangan "menyelesaikan" item di sini sendiri.

## Struktur

```
Docs/design-system/
├── README.md               # dokumen ini
├── 00-principles.md        # filosofi + larangan
├── foundations/
│   └── tokens.md           # warna, tipografi, spacing, grid, z-index (per app)
├── motion/
│   └── motion.md           # motion token, mapping library, state machine
├── components/
│   ├── card.md             # poly-variant card (intent + layout)
│   └── detail-panel.md     # detail project (dev/design)
├── pages/
│   ├── aether.md           # Home, About, Contact, Projects
│   ├── oracle.md           # web artikel mandiri
│   └── atlas.md            # dashboard internal
├── global/
│   └── copywriting.md      # glossary istilah UI final + badge label
├── DECISIONS.md            # keputusan final (dilindungi)
├── TODO-KONFIRMASI.md      # pertanyaan terbuka untuk user
└── archive/                # dokumen lama (DESIGN.md, DESIGN-SYSTEM.md) — historis, jangan dijadikan acuan
```

## Hierarki sumber kebenaran (source of truth)

Bila terjadi konflik, urutan prioritas:

1. **Kode yang jalan** di `Packages/ui/src/styles/theme.css` dan `app/globals.css` tiap app.
2. `DECISIONS.md` dan aturan di `AGENTS.md` (root repo).
3. Dokumen di folder ini.
4. `archive/` — **tidak lagi acuan**; hanya untuk melihat sejarah.

Kalau dokumen di folder ini bertentangan dengan kode, kode yang benar, lalu
catat selisihnya ke `TODO-KONFIRMASI.md`.

## Aturan menulis untuk agent

- Jangan mengarang nilai token. Setiap angka warna/durasi wajib bisa dilacak ke file kode atau dokumen sumber.
- Setiap perubahan di sini harus menyertakan path sumber (misal `Packages/ui/src/styles/theme.css`).
- Kontradiksi TIDAK diselesaikan dengan menulis salah satu versi; masukkan ke `TODO-KONFIRMASI.md`.
- Tulis dalam Bahasa Indonesia, istilah teknis tetap bahasa Inggris.

## Update terakhir

- 2026-12-04 — Restrukturisasi dari 2 dokumen besar (DESIGN.md, DESIGN-SYSTEM.md) menjadi modular. Lihat `archive/README.md`.
