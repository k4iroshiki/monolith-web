# Motion Spec

> Sumber kebenaran: `Aether/components/motion/fade/FadeUp.tsx`,
> `Aether/components/motion/reveal/Reveal.tsx`, dan `AGENTS.md`.
>
> **Update 2026-12-11** — Keyframes CRT dihapus. Nilai durasi/easing
> diverifikasi dari file komponen nyata.

## Token motion (nilai terverifikasi)

| Komponen / Interaksi | Durasi | Easing | Sumber |
|---|---|---|---|
| `FadeUp` entrance | `200ms` (0.2s) | `[0.16, 1, 0.3, 1]` Ease Out Quart | `FadeUp.tsx` |
| `Reveal` clip-path sweep | `600ms` (0.6s) | `[0.77, 0, 0.18, 1]` custom | `Reveal.tsx` |
| `TextReveal` per karakter | `200ms` per char | `[0.16, 1, 0.3, 1]` | `FadeUp.tsx` (TextReveal) |
| Stagger delay antar child | `80ms` default | — | `FadeUp.tsx` (Stagger) |
| Stagger delay awal | `100ms` default | — | `FadeUp.tsx` (Stagger) |
| Hover delay dropdown close | `~150ms` | — | Konvensi AGENTS.md |
| Exit / slide-out panel | `180ms` | `[0.4, 0, 1, 1]` Ease In | spec — belum diverifikasi di komponen |

> Nilai "spec" di baris terakhir belum dicocokkan ke file komponen. Verifikasi
> saat mengimplementasikan detail panel.

## Komponen motion yang tersedia

Lokasi: `Aether/components/motion/`

| Export | File | Fungsi |
|---|---|---|
| `FadeUp` | `fade/FadeUp.tsx` | Wrapper entrance fade + translateY ke atas |
| `Stagger` | `fade/FadeUp.tsx` | Container stagger untuk animasi berurutan |
| `FadeUpItem` | `fade/FadeUp.tsx` | Child dari `Stagger` |
| `StaggerList` | `fade/FadeUp.tsx` | Shorthand list dengan stagger |
| `Reveal` | `reveal/Reveal.tsx` | Clip-path sweep (left/right/up/down) |
| `TextReveal` | `reveal/Reveal.tsx` | Karakter per karakter reveal |

Semua komponen memakai `whileInView` + `viewport={{ once: true, margin: "-50px" }}` —
animasi hanya berjalan sekali saat elemen masuk viewport.

> Subfolder `transition/`, `magnetic/`, `cursor/` **tidak ada** di Aether saat ini
> (verified 2026-12-11). Komponen-komponen tersebut belum diimplementasikan.

## Library mapping

- **Framer Motion** — animasi berbasis state React (entrance/exit, panel open/close, hover micro-interaction, popover, semua komponen `motion/`).
- **GSAP** — timeline/scroll-linked kompleks yang tidak terikat lifecycle React (hero intro, scroll-linked parallax).
- **CSS native transition** — micro-interaction ringan (border hover, underline, `transition: all 150ms ease-out`).

## Dropdown/popover — konvensi resmi

`AnimatePresence` + hover delay (`setTimeout` ±150ms sebelum close) +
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

Dipakai di: Interactive Contact Form, Detail Panel. Transisi antar card dalam
panel: Exit 180ms → Snappy Entrance 200ms berurutan, bukan cross-fade.

## Keyframes di globals.css (Aether)

| Keyframe | Durasi | Status |
|---|---|---|
| `glow-pulse` | 2s | Aktif — glow pulse (warna mengikuti token `accent`) |
| `fade-up` | 0.5s | Aktif — CSS fallback untuk FadeUp |
| `reveal-left` | 0.6s `cubic-bezier(0.77,0,0.18,1)` | Aktif — CSS fallback untuk Reveal |
| `shimmer` | — | Aktif — skeleton loading |
| ~~`crt-on`~~ | — | **Dihapus** 2026-12-11 |
| ~~`scan-line`~~ | — | **Dihapus** 2026-12-11 |
| ~~`glitch`~~ | — | **Dihapus** 2026-12-11 |

## Token target (MONOLITH)

| Token | Nilai |
|---|---|
| `--motion-fast` | 120ms |
| `--motion-base` | 200ms |
| `--motion-slow` | 400ms |
| `--motion-ambient` | 20s atau lebih |

| App | Karakter |
|---|---|
| ATLAS | Minimal: hover dan transisi state |
| ORACLE | Tenang: tanpa animasi di belakang teks artikel |
| AETHER | Sinematik: scroll reveal, parallax halus, aurora lambat |

`prefers-reduced-motion: reduce` mematikan parallax, aurora bergerak, dan reveal berbasis transform.
