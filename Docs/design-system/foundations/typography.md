# Foundations — Tipografi

| Token              | Font                                      | Peran                                                        |
| ------------------ | ----------------------------------------- | ------------------------------------------------------------ |
| `--font-display`   | ZZZ / InstrumentSerif                     | Brand, headline besar tertentu, aksen pendek. **Bukan body** |
| `--font-body`      | Metropolis-Bold / monsterrat google fonts | Body, navigasi, tombol, form, dashboard                      |
| `--font-editorial` | Metropolis-Bold                           | Headline editorial, kutipan, storytelling                    |
| `--font-mono`      | IBM Plex Mono                             | Metadata, nomor, timestamp, label kategori                   |

Manrope, Cormorant Garamond, dan IBM Plex Mono dimuat lewat `next/font/google`. ZZZ dimuat lewat `next/font/local`.

## Skala

| Gaya | Ukuran | Line-height |
|---|---|---|
| display | `clamp(2.5rem, 8vw, 6rem)` | 1.0 |
| h1 | `clamp(2rem, 5vw, 3.75rem)` | 1.1 |
| h2 | `2.25rem` | 1.2 |
| h3 | `1.5rem` | 1.3 |
| body-reading (ORACLE) | `1.125rem` | 1.75 |
| body | `1rem` | 1.6 |
| small | `0.875rem` | 1.5 |
| meta | `0.75rem`, uppercase, `letter-spacing: .08em` | 1.4 |

## Per aplikasi

- **ATLAS:** Manrope untuk hampir semua; Plex Mono untuk ID dan angka tabel.
- **ORACLE:** Cormorant untuk judul; Manrope untuk isi; lebar baca maksimal `70ch`.
- **AETHER:** ZZZ untuk headline identitas; Cormorant untuk pernyataan naratif.

Lisensi ZZZ belum dikonfirmasi — konfirmasi terbuka, tercatat di `Docs/agents/state/CURRENT.md`.
