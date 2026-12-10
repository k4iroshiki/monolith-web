# Pages — Client (Portofolio Publik)

> Struktur route terverifikasi: `Client/app/(main)/` — contact, projects
> (development, design, [slug]), about, + home. i18n: `Client/messages/en.json`
> & `id.json` (next-intl, Client-only).

Urutan section per halaman adalah spec dari dokumen lama; verifikasi aktual
dilakukan lewat `Client/components/sections/**`.

## HOME

```
Hero → Featured Projects (2–3 proyek, badge status + view) → About Preview
→ Core Expertise (bento 3–4 domain) → Tech Stack → Selected Experience
→ CTA → Footer
```

- **Hero** — nama, peran, paragraf singkat, CTA utama `VIEW PROFILE` / `VIEW PROJECTS`. Animasi entrance reveal tipografi — satu-satunya tempat animasi entrance kelas ini dipakai penuh. Tidak ada distorsi/glitch.
- **Core Expertise** — bento, gutters konsisten, ruang bernapas.
- **Tech Stack** — grid ikon, hover halus (skala/opacity ringan).
- **Timeline** — horizontal, titik menyala saat fokus.
- **CTA** — `GET IN TOUCH` / `START A CONVERSATION`.

## ABOUT ("Profile")

```
Introduction → Philosophy → Mission → Workflow (checklist bernomor)
→ Skills (grid 3D/parallax, popover "Skill Detail") → Tools & Stack
→ Experience Timeline (penuh) → Achievements → FAQ → Contact CTA
```

## CONTACT ("Get in Touch")

```
Introduction → Contact Form (chips cepat: "Check Availability" /
"Request a Quote" → balasan teks beranimasi → form nama/email/pesan,
3D tilt ringan) → Social Links → Availability badge → FAQ → Footer
```

## PROJECTS ("Project Archive")

- Overview memperkenalkan 2 kategori: **Development** dan **Design** — tidak ada Reports.
- Grid kartu + carousel + hover halus; klik → detail (lihat `components/detail-panel.md`).
- Metadata mikro kartu: `STATUS: COMPLETED`, view count, label kategori.

## Responsif (aturan wajib)

- Judul fluid `clamp()`.
- Bento 12 kolom → `grid-cols-1` di mobile.
- Skills: hover parallax desktop → **tap-to-expand** di mobile (accordion, bukan popover absolute).
- Break-the-grid dinetralkan di `sm` (lihat foundations/tokens.md §4).

## i18n

- `en` / `id`, file `messages/*.json`, routing prefix locale, `hreflang`.
- Badge status ikut diterjemahkan (`AKTIF`, `SELESAI`, dst).
- Fallback locale → English. Format tanggal via `Intl.DateTimeFormat`.
- **Hanya Client.** Blog single-language.
