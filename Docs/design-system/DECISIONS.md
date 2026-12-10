# DECISIONS — Keputusan Final (Terlindungi)

> Daftar ini digali dari `AGENTS.md` (root) dan konvensi terverifikasi.
> **Jangan dibalik oleh agent tanpa konfirmasi eksplisit user.**

## Styling stack

1. Tailwind v4 hanya untuk token warna & tipografi dasar. Tidak ada utility Tailwind untuk layout/spacing custom.
2. Layout, spacing custom, posisi, animasi, breakpoint custom → **CSS Modules**.
3. Ragu "token atau layout"? Default CSS Modules.

## Motion stack

4. Framer Motion — React-state animation; GSAP — timeline/scroll-linked kompleks; CSS native — micro-interaction ringan.
5. Dropdown/popover: `AnimatePresence` + hover delay ±150ms + `padding-top` hover bridge.

## Konten & arsitektur

6. **Reports dihapus dari Client** — hanya Development & Design. Jangan menambahkan kembali variant `reports`/`cardVariants`-nya.
7. **Sistem komentar Blog dihapus total** — Blog murni portal publikasi artikel.
8. **Blog & Client tidak pernah connect langsung ke database** — semua via Server API.
9. **i18n (next-intl) hanya Client** — Blog single-language.
10. **Client hanya showcase proyek `DEVELOPMENT` dan `DESIGN`.**
11. Reports (laporan bug) tetap dikelola di Admin — entitas internal, bukan kategori kartu publik.
12. Docker multi-stage + Nginx; folder workspace case-sensitive — jangan rename folder tanpa update workspaces & docker config.

## Desain

13. **Tidak ada tema HUD/militer/sci-fi** pada elemen visual maupun microcopy apa pun.
14. Perubahan versi Next.js/React/Tailwind harus disamakan antar workspace.

## Log

- 2026-12-04 — Dokumen design-system direstrukturisasi modular; dokumen lama diarsipkan ke `archive/` (tidak dihapus).
