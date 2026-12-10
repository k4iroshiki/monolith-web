# Motion Spec

> Migrasi dari `archive/DESIGN-SYSTEM.md` Bab 3, disesuaikan konvensi AGENTS.md.

## Token motion (spec)

| Interaksi | Durasi | Easing | Tujuan |
|---|---|---|---|
| Page Intro Reveal | 400ms | `[0.76, 0, 0.24, 1]` (Expo custom) | Reveal tipografi hero — halus, bukan glitch |
| Snappy Entrance | 200ms | `[0.16, 1, 0.3, 1]` (Ease Out Quart) | UI/card muncul tegas |
| Micro-Hover | 150ms | `[0.25, 1, 0.5, 1]` (squash & stretch halus) | Hover tombol/chip responsif |
| Exit / Slide-Out | 180ms | `[0.4, 0, 1, 1]` (Ease In Sine) | Panel menutup |

## Library mapping

- **Framer Motion** — animasi berbasis state React (entrance/exit, panel open/close, hover micro-interaction, popover).
- **GSAP** — timeline/scroll-linked kompleks yang tidak terikat lifecycle React (hero intro, scroll-linked).
- **CSS native transition** — micro-interaction ringan (border hover, underline).

## Dropdown/popover — konvensi resmi

Pola `AnimatePresence` + hover delay (`setTimeout` ±150ms sebelum close) +
`padding-top` sebagai jembatan hover (bukan `margin-top`).

## State machine komponen

```
IDLE ──(hover/fokus)──> FOCUSED
  │
  (submit / open panel)
  ▼
PROCESSING (skeleton / loading singkat)
  │
  (sukses)
  ▼
RESOLVED (konfirmasi visual + micro-feedback)
```

Dipakai ulang di: Interactive Contact Form, Detail Panel (transisi antar card
dalam panel memakai Exit 180ms lalu Snappy Entrance 200ms berurutan, bukan
cross-fade).

## Keyframes yang ada di kode (inventaris, bukan rekomendasi)

Didefinisikan di `Client/styles/globals.css` / theme area:

| Keyframe | Durasi | Status |
|---|---|---|
| `crt-on` | 0.6s | ⚠️ Tema CRT — larangan prinsip, lihat TODO #1 |
| `scan-line` | 3s loop | ⚠️ idem |
| `glitch` | 0.4s loop | ⚠️ idem |
| `glow-pulse` | 2s | Netral |
| `fade-up` | 0.5s | Netral |
| `reveal-left` | 0.6s `cubic-bezier(0.77,0,0.18,1)` | Netral — reveal tipografi |

Sebelum memakai token durasi/easing dari tabel pertama pada komponen baru,
verifikasi nilai yang benar-benar dipakai di `Client/components/motion/**`
(ada subfolder `transition`, `fade`, `reveal`, `magnetic`, `cursor`) — lalu
perbarui dokumen ini dengan angka terverifikasi. Sampai itu, tabel di atas
berstatus spec.
