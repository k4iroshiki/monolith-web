# Copywriting — Glossary Istilah UI Final

> Migrasi dari `archive/DESIGN.md` Bab 8. Aturan umum: label fungsional
> dipahami dalam hitungan detik, tanpa istilah HUD/militer/sci-fi. Nama brand
> "MONOLITH" dan tagline hero boleh berkarakter.

## Label halaman & navigasi

| Konsep | Label final | Lokasi |
|---|---|---|
| Halaman About | **PROFILE** (atau "About") | Navbar, CTA Home |
| Daftar proyek unggulan | **FEATURED PROJECTS** | Home |
| Halaman Projects | **PROJECTS** / **PROJECT ARCHIVE** | Navbar, footer |
| CTA ke Contact | **GET IN TOUCH** / **START A CONVERSATION** | Home, About, footer |
| Tombol kirim pesan | **CONTACT ME** / **SEND MESSAGE** | Contact form |
| Status ketersediaan | **OPEN FOR WORK** / **LIMITED AVAILABILITY** | Contact |
| Popover skill | **SKILL DETAIL** / **EXPAND DETAILS** | About |
| Section tools | **TOOLS & STACK** | About, Home |
| Section pencapaian | **ACHIEVEMENTS** | About |
| CTA hero | **VIEW PROFILE** / **VIEW PROJECTS** | Home hero |

## Badge status

| Badge | Token | Konteks |
|---|---|---|
| `ACTIVE` | `warning` | Proyek development berjalan |
| `COMPLETED` | `accent-text` | Proyek selesai |
| `FEATURED` | `accent-soft` | Proyek unggulan |
| `RESOLVED` | `accent-text` | Artikel tuntas |
| `ONGOING` | `warning` | Artikel berjalan |
| `ALERT` | `danger` | Perlu perhatian |

## Footer action

| Intent | Tombol |
|---|---|
| Development | `LIVE DEMO`, `GITHUB` |
| Design | `FIGMA`, `BEHANCE` |

## Terjemahan badge (Aether i18n)

`ACTIVE → AKTIF` · `COMPLETED → SELESAI` · dst — badge ikut locale, jangan
dibiarkan Inggris saat UI Indonesia. - `en` / `id`, files in `Aether/messages/*.json`, locale prefix routing, `hreflang`.
- Status badges translated (`AKTIF`, `SELESAI`, etc.).
- Fallback locale → English. Dates via `Intl.DateTimeFormat`.
- **Aether only.** Oracle is single-language.
