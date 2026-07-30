# KAIROSHI — Modern Professional Portfolio
### Dokumen Konsep & Arsitektur Portofolio

---

## 1. Premis Besar

Kairoshi adalah situs portofolio profesional — diperlakukan seperti website profesional pada umumnya, hanya saja kualitas visual, komponen, dan animasinya ditingkatkan secara signifikan dibanding portofolio kebanyakan. Peningkatan ini datang dari **kejelasan struktur dan presisi eksekusi**, bukan dari objek dekoratif yang rumit atau tema fiksi yang berlebihan.

Dua referensi dipakai, dan penting untuk menegaskan **apa yang diambil dan apa yang sengaja tidak diambil**:

- **Dari Zenless Zone Zero (ZZZ)** — yang diambil murni cara UI-nya menyusun informasi: rapi, terstruktur, hierarki visual yang jelas, elemen interaktif mudah dikenali, dan tidak ada elemen dekoratif berlebihan yang mengganggu fokus. Yang **tidak** diambil: tema HUD, elemen taktis/militer, atau nuansa gaming/sci-fi apa pun.
- **Dari Neverness to Everness (NTE)** — yang diambil murni bentuk layout-nya: proporsi lapang, tipografi yang tenang dan percaya diri, nuansa premium yang dewasa. Yang **tidak** diambil: struktur narasi atau tema dunia dari game tersebut.

Prinsip pengikat tetap **Swiss Design / editorial modern**: fungsi di atas dekorasi, grid yang disiplin, ruang negatif yang cukup, dan setiap elemen visual punya alasan struktural untuk hadir. Tidak ada framing "kamu sedang login ke sistem operator", tidak ada efek boot-up ala layar rusak, tidak ada istilah command-line atau HUD. Kairoshi tampil sebagai portofolio profesional dengan ciri khas visual dan motion yang kuat — bukan sebagai simulasi antarmuka fiksi.

Sistem ini diterjemahkan ke dalam empat halaman utama — Home, About, Contact, dan Projects — yang harus terasa sebagai satu produk visual yang konsisten.

---

## 2. Fondasi Desain (Ringkasan Sistem)

| Elemen | Spesifikasi | Peran |
|---|---|---|
| Background | Warm Charcoal `#1B1920` / Deep Warm Black `#121014` | Latar netral gelap dengan tone hangat — premium dan lembut, bukan "server room" dingin |
| Aksen tunggal | Slate Indigo `#5C6BC0` | Dipakai ketat hanya untuk elemen interaktif, sehingga pengunjung langsung tahu "ini bisa diklik". Untuk membedakan kategori proyek (lihat DESIGN-SYSTEM.md Bab 2), dipakai satu varian tint yang lebih hangat dari keluarga warna yang sama — bukan warna kedua yang kontras tajam |
| Teks pendukung | Warm Silver `#E4E0DC` | Kontras yang nyaman dibaca, tidak menyilaukan mata, selaras dengan tone hangat background |
| Tipografi judul | Bold/condensed | Kehadiran kuat untuk headline, tone percaya diri tanpa terkesan berlebihan |
| Tipografi data | Monospace | Dipakai selektif untuk info terstruktur (tanggal, tag, angka) — memberi karakter editorial yang khas, tanpa kesan "terminal" |
| Navbar | Glassmorphism, blur 20–40px | Lapisan navigasi modern yang ringan dan bersih |
| Motion | Halus, snappy, dan bertujuan jelas | Setiap animasi menegaskan perubahan state (transisi, sukses, loading) — bukan dekorasi tanpa makna |

Sistem ini **berlaku lintas semua halaman** — Home, About, Contact, dan Projects harus terasa seperti satu identitas visual yang sama, bukan empat desain yang dijahit.

---

## 3. Halaman: HOME

```
Hero
├── Featured Projects
├── About Preview
├── Core Expertise
├── Tech Stack
├── Selected Experience / Timeline
├── CTA
└── Footer
```

**Hero** — Pembuka halaman: nama, peran, satu paragraf singkat, dan satu CTA utama (**"VIEW PROFILE"** atau **"VIEW PROJECTS"**). Animasi masuk berupa reveal tipografi yang halus namun tegas — transisi elegan yang menonjolkan detail huruf, bukan efek distorsi atau glitch layar. Ini satu-satunya tempat animasi entrance sekelas ini dipakai penuh, supaya tetap terasa spesial sebagai pembuka.

**Featured Projects** — Preview 2–3 proyek pilihan berlabel **"FEATURED PROJECTS"**, dengan badge status dan jumlah view yang konsisten dengan halaman Projects. Ini teaser, bukan grid penuh.

**About Preview** — Ringkasan singkat identitas dan filosofi kerja, dengan CTA **"READ MORE"** ke halaman About.

**Core Expertise** — Bento grid pendek berisi 3–4 domain keahlian utama (misalnya Frontend Engineering, Motion Design, Full-stack Systems). Gutters konsisten, tidak padat — ruang bernapas sesuai prinsip Swiss.

**Tech Stack** — Grid ikon tools/stack dengan hover state yang halus dan responsif (skala/opacity ringan saat hover) — rapi dan bersih, bukan bergaya panel mesin.

**Selected Experience / Timeline** — Versi ringkas dari Experience Timeline di About, ditampilkan sebagai garis waktu horizontal dengan titik penanda yang menyala saat difokus.

**CTA** — Ajakan menuju halaman Contact, dengan label jelas: **"GET IN TOUCH"** atau **"START A CONVERSATION"**.

**Footer** — Link sosial, copyright, dan info kontak singkat — tampil bersih dan konsisten dengan tone keseluruhan.

---

## 4. Halaman: ABOUT — "Profile"

Halaman ini adalah profil naratif tentang Anda — lebih personal dari Home, tapi tetap ringkas dan terstruktur, bukan gaya blog curhat.

```
Introduction
├── Philosophy
├── Mission
├── Workflow
├── Skills
├── Tool Arsenal
├── Experience Timeline
├── Achievement
├── FAQ
└── Contact CTA
```

**Introduction** — Pembuka: siapa Anda dalam satu paragraf yang berbobot, dengan animasi reveal teks yang halus saat elemen muncul di viewport.

**Philosophy** — Prinsip kerja/desain yang dipegang — kenapa pendekatan Anda presisi dan tidak asal dekoratif.

**Mission** — Tujuan jangka panjang sebagai profesional, ditulis singkat dan tegas.

**Workflow** — Proses kerja dari brief sampai deploy, ditampilkan sebagai tahapan bernomor bergaya checklist yang rapi.

**Skills** — Grid skill interaktif (3D/parallax ringan) dengan popover **"Skill Detail"** saat elemen di-hover/tap — detail lebih lengkap dibanding versi ringkas di Home.

**Tool Arsenal** — Ditampilkan sebagai **"TOOLS & STACK"** — daftar tools teknis dengan ikon (Simple Icons), grid yang sama seperti Tech Stack di Home tapi lebih lengkap.

**Experience Timeline** — Versi penuh dari preview di Home, kronologis dengan detail per entry (klien, proyek, peran).

**Achievement** — Pencapaian, sertifikasi, atau proyek notable, ditampilkan sebagai **"ACHIEVEMENTS"**.

**FAQ** — Pertanyaan umum seputar cara kerja/ketersediaan, jawaban ringkas dan langsung ke inti.

**Contact CTA** — Penutup halaman yang mengarah ke Contact dengan label **"GET IN TOUCH"**.

---

## 5. Halaman: CONTACT — "Get in Touch"

Contact dirancang untuk terasa personal dan interaktif — bukan form statis biasa, tapi tetap sederhana dan familiar seperti pola form modern pada umumnya.

```
Introduction
├── Contact Form
├── Social Links
├── Availability
├── FAQ
└── Footer
```

**Introduction** — Pembuka singkat yang mengundang pengunjung untuk menghubungi Anda.

**Contact Form** — Fitur *Interactive Contact*: pengunjung bisa memilih tombol pilihan cepat (chip-style) seperti **"Check Availability"** atau **"Request a Quote"**, yang memicu balasan teks singkat beranimasi sebelum masuk ke form input standar (nama, email, pesan) dengan efek 3D tilt ringan saat interaksi.

**Social Links** — Kartu profil sosial per platform, dengan ikon Simple Icons.

**Availability** — Status ketersediaan (**"Open for Work"** / **"Limited Availability"**) ditampilkan sebagai badge status.

**FAQ** — Pertanyaan spesifik proses kerja sama: skema harga, timeline, revisi — ringkas dan jelas.

**Footer** — Konsisten dengan footer Home.

---

## 6. Halaman: PROJECTS — "Project Archive"

Pusat arsip kerja, bercabang ke tiga kategori: Development, Design, dan Reports. Halaman Projects sendiri adalah overview yang mengarahkan ke tiga kategori tersebut.

```
Project Overview
├── Development
├── Design
├── Reports
└── Project Detail
```

**Project Overview** — Halaman index yang memperkenalkan tiga kategori, masing-masing dengan preview singkat dan CTA menuju halaman penuhnya.

### 6.1 Development & Design — Grid + Carousel + Detail Panel

Kedua kategori berbagi pola interaksi yang sama:

- **Layout**: grid kartu proyek dengan carousel, dikombinasikan dengan efek hover yang halus dan responsif (skala ringan, bukan pantulan berlebihan).
- **Metadata mikro** per kartu: `STATUS: COMPLETED`, jumlah view, label kategori — badge fungsional yang langsung dipahami.
- **Klik kartu → Detail Panel**: panel overlay/slide-in yang membuka detail lengkap proyek, menjaga konteks grid tetap ada di belakang.
  - **Design**: panel menampilkan galeri visual, deskripsi proses, tombol menuju resource (Figma, Behance, dsb).
  - **Development**: panel menampilkan deskripsi teknis, stack yang dipakai, tombol **Live Demo** dan **GitHub**.

### 6.2 Reports — "Project Log"

Kategori ini sengaja berbeda pola karena kontennya naratif dan panjang, bukan showcase visual:

- Formatnya menyerupai **blog/log kerja**: entri berisi permasalahan yang ditemui, proses penyelesaian, dan pelajaran yang didapat.
- **Sisi admin (CRUD)**: input konten lewat editor Markdown, memungkinkan struktur teks (heading, code block, list) rapi tanpa perlu editor kaya dari nol.
- **Sisi publik**: Markdown dirender jadi tampilan terstruktur — heading, blockquote, code snippet dengan syntax highlighting — tetap memakai tipografi monospace untuk data supaya konsisten dengan tone keseluruhan situs.
- Setiap entri bisa diberi metadata ringan (tanggal, tag topik, status: `RESOLVED` / `ONGOING`).

### 6.3 Project Detail

Baik dari Development, Design, maupun Reports, halaman/panel detail tetap patuh pada sistem visual global: background gelap, aksen tunggal, tipografi condensed untuk judul dan monospace untuk metadata — memastikan konsistensi meski strukturnya beragam (panel overlay vs artikel penuh).

---

## 7. Benang Merah Antar Halaman

1. **Bahasa konsisten** — istilah UI final (lihat tabel Bab 8) dipakai berulang, bukan cuma di navbar.
2. **Motion vocabulary yang sama** — entrance halus, hover responsif, transisi antar-state yang jelas — dipakai di semua halaman.
3. **Satu aksen warna** dipakai ketat sebagai penanda interaktivitas di semua halaman.
4. **Kepadatan informasi terkontrol** — prinsip ruang negatif diterapkan sama ketatnya di semua halaman.

---

## 8. Referensi Istilah UI Final (Copywriting Guide)

| Konsep | Label UI Final | Dipakai di |
|---|---|---|
| Halaman About | **PROFILE** (atau "About") | Navbar, CTA dari Home |
| Daftar proyek unggulan | **FEATURED PROJECTS** | Home |
| Halaman Projects | **PROJECTS** / **PROJECT ARCHIVE** | Navbar, footer |
| CTA menuju Contact | **GET IN TOUCH** / **START A CONVERSATION** | Home, About, footer |
| Tombol kirim pesan | **CONTACT ME** / **SEND MESSAGE** | Contact form |
| Status ketersediaan | **OPEN FOR WORK** / **LIMITED AVAILABILITY** | Contact |
| Popover detail skill | **SKILL DETAIL** / **EXPAND DETAILS** | About |
| Section tools | **TOOLS & STACK** | About, Home |
| Section pencapaian | **ACHIEVEMENTS** | About |
| Badge status proyek | `ACTIVE` / `COMPLETED` / `FEATURED` | Projects, Home |
| Badge status report | `RESOLVED` / `ONGOING` | Reports |

**Catatan:** nama "KAIROSHI" dan tagline hero boleh punya karakter bahasa yang khas — itu identitas brand. Tapi label fungsional (tombol, navigasi, badge, microcopy) wajib dipahami dalam hitungan detik tanpa konteks tambahan, dan tidak memakai istilah HUD/militer/sci-fi.

  disini aku baru saja update isi dari design-system, tolong kamu cek dan sesuaikan
  seluruh kebutuhan desain sistem dan desain konsep dengan fondasi di sisi client yang
  sudah dibuat untuk lokasinya ada di Docs/design-system