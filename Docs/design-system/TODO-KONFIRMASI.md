# TODO-KONFIRMASI — Pertanyaan Terbuka untuk User

> Semua item di bawah adalah **kontradiksi antara dokumen lama dan kode nyata**,
> atau spec yang belum bisa diverifikasi. Dokumen baru sengaja tidak memilih
> salah satu versi. Setiap item punya bukti. Jangan dieksekusi/diselesaikan
> agent sebelum user menjawab.

## Kontradiksi warna & tema

### #1 — Aksen Client: teal/cyan vs larangan sci-fi
- **Dokumen lama** (`archive/DESIGN.md`): satu aksen Slate Indigo `#5C6BC0`, tanpa HUD/sci-fi.
- **Kode**: `Client/styles/globals.css` memakai aksen teal `#14B8A6` / cyan `#00F5FF` (±91 pemakaian), plus keyframes `crt-on`, `glitch`, `scan-line`, font bernama "ZZZ" — pola bertema CRT/arcade.
- **Pertanyaan**: apakah Client akan di-restyle ke identitas profesional hangat (indigo/amber), atau justru identitas teal-arcade inilah yang final dan prinsip "tanpa sci-fi" direvisi? untuk revisi Client akan di restyle ke identitas profesioonal hangat seperti pada web blog dan admin, konsisten tanpa ada perbedaan style secara penuh

### #2 — Nilai `bg-muted`
- **AGENTS.md & dokumen lama**: `#27272A` (abu).
- **Kode** (`Packages/ui/src/styles/theme.css`): `--color-muted: #FD8A34` (oranye prima), komentar "bg-muted = prima orange pill". Nilai `#27272A` tidak ditemukan di Client/Blog sama sekali (grep 0).
- **Pertanyaan**: yang mana definisi final? (Pilihan mungkin: ganti nama token oranye jadi `--color-prima-pill`, dan `--color-muted` kembali abu — atau update AGENTS.md.), oke untuk token oranyejadi color prima pill, kemudian color muted kembali jadi abu abu

### #3 — Warna status ACTIVE
- **Spec**: `ACTIVE` = Amber `#F5B942`.
- **Kode**: `--color-status-active: #22C55E` (hijau), sementara `--color-badge-active: #F5B942` (amber) — dua token untuk konsep sama, nilai beda.
- **Pertanyaan**: badge `ACTIVE`/`ONGOING` amber (spec) atau hijau (token status)? Dan token mana yang dihapus? untuk badge aktif itu pakai yang berwarna amber, untuk warna hijau itu dihapus aja

### #4 — Dua nilai surface
- `--color-surface: #17171B` (Kairoshi tokens) vs `--color-background-surface: #1A1B20` (blok token shared) — keduanya aktif di theme.css.
- **Pertanyaan**: satu nilai saja untuk `surface`? Yang mana?pakai color background surface aja, sisanya dibersihkan atau dihapus bila memang tidak digunakan oleh bagian lain 

### #5 — Font "ZZZ" sebagai body Blog & Admin
- Font display custom bernama ZZZ (berasal dari tema Zenless Zone Zero) dipakai sebagai **body font** Blog dan Admin (`font-family: var(--font-zzz)`), bukan cuma heading.
- **Pertanyaan**: disengaja sebagai identitas, atau sisa eksperimen tema yang harus dibatasi ke heading saja? itu memang sengaja sebagai identitas, jangan diganti

### #6 — Kontras warna Client vs Blog/Admin
- Client: teal/cyan + dark tech. Blog & Admin: oranye prima + ZZZ font. Dokumen lama menuntut "satu identitas visual".
- **Pertanyaan**: masing-masing app boleh beda karakter (kompromi sekarang), atau diarahkan ke satu arah? untuk client dan blog/admin dibuat sama, oranye prima + zzz font mengikuti blog dan admin

## Kontradiksi struktur

### #7 — `Client/tailwind.config.ts`
- **AGENTS.md**: "Tidak ada tailwind.config.js/.ts".
- **Kode**: file ada dan di-refer via `@config "../tailwind.config.ts"` di `Client/styles/globals.css`.
- **Pertanyaan**: dihapus (migrasi full CSS-first) atau aturan AGENTS.md dilonggarkan? disini aku bingungnya, karena disini aku masih menggunakan external css bukan tailwind, aku butuh rekomendasimu untuk kedepannya agar konsisten, apakah cocok untuk migrasi ke tailwind atau tetap pakai external css?

### #8 — Field bahasa per artikel Blog
- Spec lama: setiap entri report punya `language: "en" | "id"` + filter bahasa, tapi Blog kini single-language tanpa next-intl.
- **Pertanyaan**: field language per artikel masih relevan untuk Blog (mis. label "Written in EN") atau dibuang dari spec? untuk fitur language masih dibutuhkan dan masih relevan untuk digunakan lebih lanjut

### #9 — Navbar `#121014` + glassmorphism
- Spec lama: navbar glass `bg-[#121014]/60`, blur, hide-on-scroll-down.
- **Kode**: warna `#121014` tidak ditemukan di `Client/components/layout/**`.
- **Pertanyaan**: konfirmasi styling navbar aktual (dan apakah hide-on-scroll-down benar diinginkan) atau kirim screenshot untuk di-spec-kan ulang. (ya untuk hide on scroll down itu benar diiinginkan)

### #10 — Komponen `Card` CVA di Client
- Spec lama mendetail `cardVariants` (cva, intent development/design, layout grid/carousel/list).
- **Kode**: `cardVariants` tidak ada di Client; section project ada di `components/sections/project/`.
- **Pertanyaan**: spec card diimplementasikan ulang, atau card.md ditulis ulang mengikuti komponen nyata di `sections/project`? (Agent perlu akses untuk mengaudit sebelum menulis.) (bisa ditulis ulang di card.md agar implementasinya lebih merata dan mudah)

### #11 — Detail project: split panel vs halaman `[slug]`
- Spec lama: split master-detail view, grid tetap hidup, mobile full-screen takeover.
- **Kode**: route `Client/app/(main)/projects/[slug]/` — halaman penuh.
- **Pertanyaan**: `[slug]` halaman penuh adalah perilaku final, atau split-view masih target UX? untuk portfolio masih dalam tahap target UX dan perlu didiskusikan lebih lanjut

### #12 — View count di kartu proyek
- Spec: metadata view count di kartu & featured. Belum ada bukti endpoint/view counter di Server.
- **Pertanyaan**: fitur view count masih direncanakan atau dihapus dari spec? untuk fitur view count bisa diimplementasi dan dipakai ulang dengan sistem IP agar data view tetap terbaca satu untuk satu device

## Isi dokumen yang belum terverifikasi

### #13 — Durasi/easing motion token
Tabel motion (400ms Expo, 200ms Out Quart, dst) belum dicocokkan dengan
`Client/components/motion/**` (transition, fade, reveal, magnetic, cursor).
Perlu audit nilai yang benar-benar dipakai, lalu tabel di `motion/motion.md`
diperbarui dengan angka terverifikasi.

### #14 — Konten section Home/About/Contact
Urutan section di `pages/client.md` adalah spec lama; komponen aktual ada di
`components/sections/**`. Perlu audit satu-per-satu apakah semua section sudah
terimplementasi (mis. bento Core Expertise, Skills popover, FAQ) sebelum
dianggap final.

## Cara menjawab

Tuliskan jawaban per nomor; setelah user memutuskan:
1. Update `foundations/`, `components/`, `pages/` sesuai keputusan.
2. Pindahkan keputusan ke `DECISIONS.md` (dengan tanggal).
3. Hapus item terjawab dari file ini.
