# KAIROSHI — Design System & Component Spec
### Lapisan Teknis dari DESIGN.md — "Bagaimana", bukan "Kenapa"

---

## 0. Posisi Dokumen Ini

`DESIGN.md` menjawab *kenapa* Kairoshi terlihat dan terasa seperti portofolio profesional modern dengan kualitas visual yang ditingkatkan. Dokumen ini menjawab *bagaimana* — token, anatomi komponen, dan aturan teknis yang bisa langsung diterjemahkan ke Tailwind/React tanpa perlu improvisasi di tengah development. Semua istilah UI yang tampil ke pengunjung (PROFILE, PROJECT ARCHIVE, GET IN TOUCH, dst — lihat `DESIGN.md` Bab 8) tetap dipakai konsisten di sini sebagai penamaan komponen/variant.

> **Catatan cakupan:** dokumen ini mencakup dua project dalam satu monorepo —
> **Client** (portofolio, Bab 1–5, 7–9) dan **Blog** (web artikel terpisah,
> Bab 6). Bab 6 sebelumnya bagian dari grid Projects di Client ("Reports"),
> kini berdiri sebagai spec desain mandiri untuk Blog.

Dokumen ini terdiri dari sepuluh bagian: Grid & Spacing, Sistem Warna & Badge, Motion Spec, Anatomi Poly-Variant Card, Anatomi Detail Panel (Development/Design), Anatomi Report Article (Blog), Shell & Global Interface States, Strategi Responsif, Dukungan Multi-Bahasa (i18n), dan Checklist Konsistensi Lintas Halaman.

---

## 1. Grid & Spacing System

Pendekatan: **Fluid Grid dengan Strict Overflow Gatekeepers**, mengacu pada standar IBM Carbon dan Shopify Polaris — dipilih karena keduanya punya preseden kuat untuk menangani elemen dekoratif yang "keluar" dari grid tanpa merusak struktur.

### 1.1 Breakpoints & Column Grid

| Breakpoint | Target Device | Columns | Gutter | Margin | Behavior |
|---|---|---|---|---|---|
| `sm` (<640px) | Mobile | 4 | 16px (1rem) | 16px | Fluid |
| `md` (768px) | Tablet | 8 | 24px (1.5rem) | 32px | Fluid |
| `lg` (1024px) | Laptop / Lower Desktop | 12 | 24px (1.5rem) | 48px | Max-width: 960px |
| `xl` (1280px) | Desktop (Standard) | 12 | 32px (2rem) | 64px | Max-width: 1200px |
| `2xl` (1536px+) | Large Display | 12 | 32px (2rem) | 80px | Max-width: 1440px |

### 1.2 Spacing Scale (8pt & 4pt Hybrid)

- **Base Layout Unit** — kelipatan 8px, dipakai untuk margin makro, padding container, dan bento grid layout.
- **Micro Detail Unit** — kelipatan 4px, khusus detail mikro (padding badge, jarak teks monospace, ketebalan border).

Skala token: `4px (0.25rem)` · `8px (0.5rem)` · `12px (0.75rem)` · `16px (1rem)` · `24px (1.5rem)` · `32px (2rem)` · `48px (3rem)` · `64px (4rem)` · `96px (6rem)`

### 1.3 "Break the Grid" Rules

Aturan wajib supaya elemen visual pendukung (bentuk geometris aksen, potongan ilustrasi, elemen dekoratif kecil) bisa menembus frame tanpa merusak layout. Elemen semacam ini dipakai secukupnya sebagai ciri khas visual — bukan motif berulang yang berkesan "taktis" atau berlebihan:

- **Grid Isolation Layer** — container pembentuk struktur bento/layout wajib `relative overflow-visible`.
- **Safe-Zone Padding** — setiap kolom dengan elemen break-out wajib menyediakan padding internal minimal 1 unit skala spacing di atas ukuran visualnya, agar teks di kolom sebelah tidak tertutup.
- **Boundary Classes** — elemen keluar grid horizontal dikunci absolut terhadap parent grid, contoh: `left-[-24px]` atau `w-[calc(100%+48px)]`.
- **Pointer Events** — setiap elemen dekoratif yang menembus frame wajib `pointer-events-none` supaya tidak memblokir klik pada teks/tombol di bawahnya.

---

## 2. Sistem Warna & Badge (Dual-Axis Color System)

Kairoshi memakai **dua sumbu warna yang berjalan independen** — ini keputusan final untuk mengakhiri ambiguitas antara "warna border card" vs "warna badge di dalamnya":

### 2.0 Base Colors (Foundational)

Warna dasar yang dipakai di seluruh permukaan UI (Client & Blog), independen dari
sistem Intent/Badge di atas — ini fondasi sebelum warna aksen ditambahkan.

| Token | Warna | Dipakai untuk |
|---|---|---|
| `bg-base` | `#111216` | Background utama halaman/section |
| `bg-surface` | `#17171B` | Background card/panel/dropdown (elevasi 1 tingkat dari base) |
| `bg-muted` | `#27272A` | Background pill/button sekunder (nav pill, icon button) |
| `bg-muted-hover` | `#323238` | Hover state untuk `bg-muted` |

### 2.1 Sumbu 1 — Intent (Border Kartu)

Menandai **kategori besar** konten, konsisten di seluruh grid Projects. Ini axis yang sudah didefinisikan di `cva` variant `intent`. Hover state memakai **border highlight + shadow elevasi lembut** dengan tint warna aksen — bukan efek glow neon yang berkesan sci-fi.

Development dan Design sengaja memakai **satu keluarga warna yang sama** (Indigo), dibedakan lewat tint saja — bukan dua warna kontras tajam seperti versi sebelumnya. Ini membuat sistem warna terasa lebih tenang dan satu-kesatuan:

> Catatan: varian `reports` sudah tidak berlaku di Client — Reports kini adalah web Blog
> terpisah (lihat Bab 6, dipindah statusnya jadi spec mandiri untuk Blog).

| Intent | Warna | Penanda Hover |
|---|---|---|
| `development` | Slate Indigo `#5C6BC0` | border solid + shadow elevasi tipis dengan tint warna ini |
| `design` | Soft Violet-Indigo `#8676D9` (tint lebih hangat dari Slate Indigo) | border solid + shadow elevasi tipis dengan tint warna ini |
| `reports` | Warm Silver `#E4E0DC` (dim) | border tipis, tanpa shadow — Reports sengaja lebih flat karena formatnya list/artikel |

### 2.2 Sumbu 2 — Status Badge (Metadata di Dalam Kartu)

Menandai **status/tipe spesifik** dari satu entri, independen dari intent. Badge ini yang muncul di Header Area kartu (lihat Bab 4.2) dan konsisten dipakai lintas Development, Design, dan Reports. Label badge harus fungsional dan langsung dipahami:

| Badge | Warna | Dipakai untuk |
|---|---|---|
| `ACTIVE` | Amber `#F5B942` | Project development sedang berjalan |
| `COMPLETED` | Slate Indigo `#5C6BC0` | Project selesai |
| `FEATURED` | Soft Violet-Indigo `#8676D9` | Project design unggulan |
| `RESOLVED` | Slate Indigo `#5C6BC0` | Report yang sudah tuntas |
| `ONGOING` | Amber `#F5B942` | Report yang masih berjalan/belum final |
| `ALERT` (opsional, ikon segitiga) | Red `#EF4444` | Penanda "butuh perhatian" — dipakai selektif, misal report dengan isu kritis |

**Aturan pemakaian:** satu kartu maksimal menampilkan 1 badge intent-terkait (kiri) + 1 badge status (kanan), plus opsional view-count/icon. Jangan menumpuk lebih dari itu — ini yang menjaga Header Area tetap bersih sesuai prinsip Swiss, sekaligus mencegah kartu terasa "berisik" seperti notifikasi media sosial generik.

---

## 3. Animation & Motion Spec

Animasi Kairoshi tidak boleh linear/fade generik yang terasa template — tapi juga tidak boleh berlebihan atau bertema sci-fi. Prinsipnya: setiap animasi punya bobot (sedikit squash & stretch halus) dan menegaskan perubahan state dengan jelas, terasa presisi dan disengaja.

### 3.1 Motion Token Table

| Interaction Type | Duration | Easing Curve | Tujuan |
|---|---|---|---|
| Page Intro Reveal | 400ms | `[0.76, 0, 0.24, 1]` (Custom Expo) | Reveal tipografi/elemen hero secara halus saat halaman pertama dimuat — bukan efek distorsi/glitch |
| Snappy Entrance | 200ms | `[0.16, 1, 0.3, 1]` (Ease Out Quart) | Elemen UI/Card muncul dengan hentakan cepat dan tegas |
| Micro-Hover Interaction | 150ms | `[0.25, 1, 0.5, 1]` (Squash & Stretch Halus) | Efek hover tombol/chip yang responsif, tidak berlebihan |
| Exit / Slide-Out | 180ms | `[0.4, 0, 1, 1]` (Ease In Sine) | Panel menutup, konten kembali disembunyikan |

### 3.2 Library Mapping — Kapan Pakai Apa

- **Framer Motion** — animasi berbasis komponen React dengan state (entrance/exit page transition, Detail Panel open/close, hover micro-interaction pada Card, popover Skill Detail).
- **GSAP** — animasi berbasis timeline yang kompleks/berurutan dan tidak terikat lifecycle React murni (Page Intro Reveal di Hero, scroll-linked animation seperti chip grid 3D dan timeline pengalaman).
- **CSS native (Tailwind transition)** — micro-interaction sangat ringan yang tidak butuh orkestrasi (border highlight saat hover card, underline link).

### 3.3 Component State Machine Logic

Setiap komponen interaktif utama (contoh: Interactive Contact Form) diatur state machine berikut:

```
[IDLE] ──(Hover)──> [FOCUSED]
  │
  (Klik / Form Submission)
  │
  ▼
[PROCESSING] (Loading indicator singkat)
  │
  (Respon Sukses Diterima)
  │
  ▼
[RESOLVED] (Konfirmasi visual + micro-feedback halus)
```

Pola state machine yang sama ini dipakai ulang di komponen lain yang punya fase "loading data" — misalnya Detail Panel saat membuka konten project (lihat Bab 5.4) dan submission form di Contact.

---

## 4. Component Anatomy A: The Poly-Variant Card

Arsitektur properti berbasis shadcn/ui (Radix + CVA — Class Variance Authority): satu komponen dasar `<Card/>` yang menjelma jadi variant Development, Design, atau Reports tanpa duplikasi basis kode.

### 4.1 Token & Varian Properti (`components/ui/card.tsx`)

```tsx
import { cva, type VariantProps } from "class-variance-authority";

const cardVariants = cva(
  "relative w-full overflow-hidden border bg-[#17171B] p-6 transition-all duration-150 ease-out font-mono",
  {
    variants: {
      intent: {
        development: "border-[#5C6BC0]/20 hover:border-[#5C6BC0] hover:shadow-md hover:shadow-[#5C6BC0]/10",
        design: "border-[#8676D9]/20 hover:border-[#8676D9] hover:shadow-md hover:shadow-[#8676D9]/10",
      },
      layout: {
        grid: "flex flex-col justify-between h-[320px]",
        carousel: "flex-shrink-0 w-[280px] md:w-[340px] h-[400px]",
        // Catatan: varian `list` sebelumnya dipakai khusus untuk Reports.
        // Reports sudah dipindah jadi Blog terpisah — pertahankan varian ini
        // hanya jika Client masih butuh layout list untuk keperluan lain,
        // atau hapus jika tidak ada pemakaian lain.
        list: "flex flex-row items-center justify-between p-4 h-auto",
      },
    },
    defaultVariants: {
      intent: "development",
      layout: "grid",
    },
  }
);
```

### 4.2 Skema Anatomi Layout Konten Internal

```
+-------------------------------------------------------------+
| [Badge: STATUS]                          [Badge: TYPE/TAG]  |  -> Header Area (Metadata Mikro, Bab 2.2)
|---------------------------------------------------------------|
|                                                               |
|                 TITLE (Bold Condensed)                        |  -> Core Content Area
|                                                               |
|---------------------------------------------------------------|
| [Tech Stack Chips]                         [Action Trigger ->] |  -> Footer Area (Contextual Action)
+-------------------------------------------------------------+
```

### 4.3 Varian per Intent

- **Development** — metadata jumlah view, status badge `ACTIVE`/`COMPLETED`, aksen Slate Indigo, aksi klik memicu **Detail Panel (Split View)** dengan tombol Live Demo & GitHub.
- **Design** — visual image frame (boleh menembus tepi atas kartu mengikuti aturan Break the Grid Bab 1.3), aksen Soft Violet-Indigo, aksi klik memicu **Detail Panel (Split View)** dengan galeri visual dan tombol resource (Figma/Behance).

> Catatan: varian "Reports" yang sebelumnya ada di sini sudah dipindah menjadi
> web Blog terpisah — lihat Bab 6 yang kini berstatus spec mandiri untuk Blog,
> bukan lagi bagian dari grid Projects di Client.

---

## 5. Component Anatomy B: Detail Panel (Split View) — Development & Design

Saat kartu diklik, **card yang diklik tetap terlihat persis di posisinya** (kolom kiri, sticky), sementara detail muncul di panel sebelahnya (kolom kanan). Ini bukan modal, bukan overlay penuh — melainkan split master-detail view yang menjaga konteks grid tetap hidup di belakang.

### 5.1 Layout Struktural (Desktop `lg` ke atas)

```
┌───────────────┬─────────────────────────────────────────┐
│               │  [Close Trigger]                    [X] │
│  ACTIVE CARD  │  TITLE (Bold Condensed)                  │
│  (sticky,     │  ─────────────────────────────────────  │
│  posisi asli  │  Description (truncated + "Read More")  │
│  dari grid)   │  ─────────────────────────────────────  │
│               │  Metadata Rows:                          │
│  [Badges]     │   Goal/Objective: ...                    │
│  [Title]      │   Tech Stack: [chip][chip][chip]         │
│  [Preview]    │  ─────────────────────────────────────  │
│               │  Tag Pills: [Category] [Role]            │
│               │  ─────────────────────────────────────  │
│               │  Footer Action:                          │
│               │   Dev  → [ LIVE DEMO ]  [ GITHUB ]        │
│               │   Design → [ FIGMA ]  [ BEHANCE ]         │
└───────────────┴─────────────────────────────────────────┘
```

### 5.2 Elemen Anatomi

| Elemen | Perilaku |
|---|---|
| Close Trigger `[X]` | Tombol pojok kanan atas panel, konsisten dengan estetika global |
| Media/Visual | Untuk Design: galeri gambar (carousel kecil di dalam panel). Untuk Development: screenshot/preview tunggal atau embed |
| Title | Tipografi condensed, ukuran lebih besar dari card asal untuk menandai "zoom-in" |
| Description | Ditampilkan **truncated** dengan trigger "Read More" yang expand inline (bukan pindah halaman) |
| Metadata Row | Baris berlabel monospace kecil (`Goal:`, `Role:`, `Timeline:`) — konsisten dengan gaya label profil di DESIGN.md Bab 4 |
| Tech Stack Chips | Sama komponen chip yang dipakai di Tech Stack (Home) dan Tools & Stack (About) — reuse langsung, bukan komponen baru |
| Tag Pills | Kategori/role, gaya rounded-pill kecil (untuk membedakan dari elemen struktural lain) |
| Footer Action | Tombol berbeda sesuai intent: Development → `LIVE DEMO` + `GITHUB`; Design → resource eksternal (Figma/Behance) |

### 5.3 Yang Sengaja Ditiadakan

Fitur komentar/diskusi **tidak dipakai** di Detail Panel Development/Design —
diskusi publik hanya ada di web Blog terpisah (lihat Bab 6), karena
Development/Design di Client bersifat showcase kurasi, bukan konten diskusi terbuka.

### 5.4 State Machine saat Membuka Panel

Mengikuti pola state machine Bab 3.3: `IDLE → PROCESSING (skeleton singkat ala loading state, lihat Bab 7.3) → RESOLVED (konten penuh tampil)`. Transisi antar-card di dalam panel yang sama (klik card lain tanpa menutup panel) memakai durasi Exit (180ms) lalu Snappy Entrance (200ms) berurutan, bukan cross-fade.

---

## 6. Component Anatomy C: Report Article Template — Blog (Web Terpisah)

> **Status:** Bab ini sudah tidak lagi menjadi bagian dari Component Anatomy Client.
> "Reports" kini adalah web Blog mandiri, terpisah dari Client (lihat Docs/architecture
> untuk detail arsitektur pemisahannya). Spec di bawah ini tetap berlaku sebagai
> acuan desain resmi untuk struktur halaman artikel di Blog.

Artikel Blog bersifat publik, panjang, dan naratif — mendukung diskusi terbuka lewat komentar. Setiap artikel punya URL mandiri sendiri di web Blog (bukan overlay/split-view seperti Detail Panel Client), supaya bisa di-share dan di-index sebagai artikel independen.

### 6.1 Struktur Halaman

```
Header
├── Breadcrumb (Project Archive / Reports / [Judul])
├── Metadata Bar (Tanggal, Tag Topik, Status: RESOLVED/ONGOING)
├── Judul Artikel (Bold Condensed)
├── Body Content (Markdown-rendered)
│    ├── Heading (H2/H3 mengikuti tipografi condensed kecil)
│    ├── Paragraph (Warm Silver, line-height lapang ala Swiss)
│    ├── Blockquote (border kiri aksen tunggal)
│    └── Code Block (monospace, syntax highlighting, background lebih gelap dari card)
├── Tag Footer (kategori/topik, sama styling dengan Tag Pills Bab 5.2)
└── Comment / Thread Section
     ├── Comment Input (form ringkas, gaya monospace)
     └── Comment List (avatar + username + timestamp + isi, flat card dengan indent bertingkat untuk reply — bukan bubble chat)
```

### 6.2 Perbedaan Kunci vs Detail Panel (Dev/Design)

| Aspek | Detail Panel (Dev/Design) | Report Article |
|---|---|---|
| Mode tampil | Split-view, overlay di atas grid | Halaman penuh, URL mandiri |
| Akses | Hanya dari grid Projects | Bisa diakses publik via link langsung |
| Komentar | Tidak ada | Ada — bagian dari pengalaman |
| Panjang konten | Ringkas, terstruktur (metadata-heavy) | Panjang, naratif (Markdown-heavy) |
| CRUD | Read-only publik | Ditulis lewat dashboard admin (form artikel, tersimpan sebagai Markdown di database) | (lihat DESIGN.md Bab 6.2) |

### 6.3 Comment/Thread — Aturan Ringkas

- Komentar memakai avatar placeholder bergaya sama dengan avatar di card profil (bulat, border tipis aksen).
- Reply bertingkat dibatasi maksimal 1 level indent untuk menjaga keterbacaan di mobile (bukan nested infinite ala forum lama).
- Status moderasi (jika ada) memakai badge yang sama axisnya dengan Bab 2.2, bukan sistem badge baru.

---

## 7. Shell & Global Interface States

Lapisan terluar aplikasi yang mengendalikan lingkungan tampilan secara konsisten di semua halaman.

### 7.1 Z-Index Layering System

| Layer | Value | Isi |
|---|---|---|
| `z-bottom` | -10 | Grid latar belakang, elemen dekoratif halus |
| `z-base` | 0 | Konten utama halaman, bento grid, teks profil |
| `z-sticky` | 100 | Sticky Navbar dengan glassmorphism |
| `z-overlay` | 200 | Detail Panel / Slide-in untuk Projects |
| `z-modal` | 300 | Dialog kritis, notifikasi |
| `z-cursor` | 9999 | Custom cursor indicator (jika diaktifkan) |

### 7.2 Sticky Navbar Behavior

- **Standar** — transparan dengan `backdrop-blur-md bg-[#121014]/60`, border bawah 1px `rgba(228,224,220,0.05)`.
- **Scroll Down** — `translate-y-[-100%]` (disembunyikan) untuk memaksimalkan ruang negatif konten (aturan Swiss).
- **Scroll Up** — muncul kembali dengan transisi snappy (`translate-y-0`) dan garis tipis Slate Indigo di bawah yang berkedip halus sekali saat navbar muncul kembali.

### 7.3 Global Interface States

Label di kolom "Nama Internal" adalah penamaan kode untuk konsistensi developer — copy yang tampil ke pengunjung tetap memakai bahasa jelas seperti di kolom "Tampilan ke Pengunjung":

| State | Nama Internal | Tampilan ke Pengunjung |
|---|---|---|
| Loading | `IS_LOADING` | Skeleton loader mengikuti bentuk bento grid, shimmer halus — bukan spinner bundar generik |
| Empty | `IS_EMPTY` | Teks monospace abu redup "No projects found for this filter", saran ganti filter/kategori |
| Error | `HAS_ERROR` | Teks jelas menyampaikan kendala, tombol tunggal `[ TRY AGAIN ]` |

Ketiga state ini dipakai konsisten di semua tempat yang menampilkan data dinamis: grid Projects, Detail Panel, index Reports, bahkan hasil submit Contact Form.

---

## 8. Responsive Breakpoint Strategy

Elemen editorial (aksen geometris, teks besar, split-view panel) wajib tetap rapi di layar 360–400px tanpa kehilangan identitas.

### 8.1 Elemen Aksen & Bentuk Geometris

- Desktop (`lg`+): elemen aksen geometris (garis/bentuk dekoratif kecil) boleh sedikit menembus batas grid sejauh `-48px` sebagai ciri khas visual.
- Mobile (`sm`): nilai negatif absolut dihapus (`right-[-48px]` → `right-0`), bentuk dipertahankan lewat `clip-path: polygon(...)`, atau section parent diberi `overflow-x: hidden` sebagai pengaman terakhir.

### 8.2 Typography Scale Down

Font judul Bold/Condensed wajib pakai unit fluida dengan `clamp()`:

```css
font-size: clamp(2.5rem, 8vw, 6rem);
```

Memastikan teks "KAIROSHI" mengecil proporsional di layar sekecil apa pun, tanpa memotong suku kata atau memicu horizontal scroll.

### 8.3 Bento Matrix Compression

- Bento grid 12-kolom kompleks di desktop didegradasi linear jadi `grid-cols-1` penuh di mobile.
- Chip grid 3D dengan popover Skill Detail berubah interaksi dari Hover Parallax menjadi **Tap-to-Expand**; informasi mendorong konten di bawahnya (accordion flow), bukan melayang absolut yang berisiko terpotong tepi layar.

### 8.4 Detail Panel (Split View) di Mobile

Split-view dua kolom (Bab 5.1) tidak mungkin dipertahankan di layar sempit. Aturan wajib:

- Di bawah breakpoint `lg`, klik card **tidak** membuka split-view, melainkan **full-screen takeover**: grid card disembunyikan sementara (bukan dihapus dari DOM — state grid tetap tersimpan), Detail Panel mengisi seluruh viewport.
- Tombol `[X]` di panel berubah jadi tombol `← BACK` di pojok kiri atas mengikuti konvensi navigasi mobile.
- Transisi masuk/keluar tetap pakai token Snappy Entrance/Exit (Bab 3.1) — bukan animasi slide native browser.

### 8.5 Report Article di Mobile

> Catatan: bagian ini berlaku untuk web Blog, bukan Client. Prinsip Bento Compression
> (8.3) di sini dipakai sebagai referensi pola yang sama, meski Blog adalah project
> terpisah dengan breakpoint/grid sendiri.

Karena sudah berbasis halaman penuh sejak awal (bukan split-view), Report Article tidak butuh perubahan pola navigasi di mobile — cukup terapkan Bento Compression (8.3) untuk metadata bar dan pastikan code block bisa horizontal-scroll secara terkontrol (`overflow-x-auto` di dalam elemen `<pre>`, bukan di container artikel).

---

## 9. Dukungan Multi-Bahasa (Indonesia + Inggris)

Kairoshi mendukung dua bahasa antarmuka — **Bahasa Indonesia** dan **English** — dengan pengunjung bisa berpindah kapan saja lewat toggle bahasa.

### 9.1 Mekanisme Teknis

- Gunakan library i18n yang sesuai stack (misalnya `next-intl` atau `next-i18next` untuk Next.js). Setiap string UI — label tombol, judul section, microcopy form, badge status — disimpan di file terjemahan terpisah (`en.json` dan `id.json`), **bukan** ditulis hardcode di komponen.
- Routing berbasis prefix locale: `kairoshi.com/en/projects` dan `kairoshi.com/id/projects`. Struktur ini juga membantu SEO karena search engine bisa meng-index dua versi bahasa secara terpisah — pasang tag `hreflang` di `<head>` untuk menandai relasi antar-versi bahasa.
- Semua komponen di Bab 4–7 (Card, Detail Panel, Global States) harus menerima teks lewat props/translation key, bukan string tertanam, supaya satu komponen otomatis mendukung dua bahasa tanpa duplikasi kode.

### 9.2 Language Switcher Component

- Ditaruh di navbar, konsisten dengan navbar sebagai lapisan navigasi global (Bab 7.2) — bentuknya toggle sederhana `EN / ID`, bukan dropdown panjang karena hanya ada 2 pilihan.
- Pilihan bahasa disimpan di `localStorage` atau cookie, supaya preferensi pengunjung diingat saat mereka kembali tanpa perlu diatur ulang.
- Perpindahan bahasa memakai transisi ringan (fade/crossfade singkat pada teks yang berubah), bukan reload halaman penuh, supaya tetap terasa "instan" sesuai prinsip motion snappy Kairoshi.

### 9.3 Strategi Konten per Halaman

| Halaman/Bagian | Strategi Terjemahan |
|---|---|
| Home, About, Contact (konten statis) | Dua set teks lengkap di file translation — cakupannya kecil dan mudah dikelola |
| Projects — Development & Design | Metadata (judul, deskripsi singkat, tag) diterjemahkan lewat field ganda di data proyek (`title_en` / `title_id`, dst) |
| Reports (konten Markdown panjang) | Bahasa ditentukan **per entri**, bukan translate otomatis semua artikel. Setiap entri punya field `language: "en" \| "id"` di data model. Pengunjung bisa filter Reports berdasarkan bahasa yang tersedia |
| Badge status sistem (`ACTIVE`, `COMPLETED`, dst) | Ikut diterjemahkan (`AKTIF`, `SELESAI`, dst) — jangan biarkan badge tetap berbahasa Inggris saat UI lain sudah beralih ke Indonesia |

### 9.4 Fallback & Default Behavior

- Bahasa default ditentukan dari locale browser pengunjung; jika tidak cocok ID/EN, fallback ke English.
- Jika satu entri Report belum tersedia dalam bahasa yang dipilih pengunjung, tampilkan entri dalam bahasa yang tersedia disertai label kecil seperti *"Available in Indonesian only"* — jangan biarkan halaman kosong atau error.
- Tanggal, angka, dan format lain mengikuti konvensi locale aktif (misalnya format tanggal `11 Juli 2026` untuk ID vs `July 11, 2026` untuk EN) menggunakan `Intl.DateTimeFormat` bawaan browser/Next.js, bukan hardcode format string.

---

## 10. Checklist Konsistensi Lintas Halaman

Sebelum satu komponen dianggap "selesai", pastikan:

- [ ] Warna yang dipakai berasal dari token Bab 2 (Intent atau Status Badge) — bukan warna baru ad-hoc.
- [ ] Spacing mengikuti skala 4pt/8pt di Bab 1.2 — bukan angka bebas seperti `13px` atau `27px`.
- [ ] Setiap interaksi hover/click memakai salah satu Motion Token di Bab 3.1 — bukan transisi default browser.
- [ ] Card baru (jika ada varian tambahan di luar Development/Design/Reports) tetap dibangun dari `cardVariants` yang sama, bukan komponen terpisah.
- [ ] Setiap tampilan data dinamis (grid, list, panel) sudah mengimplementasikan tiga Global State di Bab 7.3 — loading, empty, error — bukan hanya "happy path".
- [ ] Elemen break-the-grid sudah diuji di breakpoint `sm` sesuai Bab 8.1, bukan hanya di desktop.
- [ ] Semua string UI (label, microcopy, badge) diambil dari translation key, bukan hardcode — sesuai Bab 9.1.
- [ ] Istilah UI final (PROFILE, PROJECT ARCHIVE, GET IN TOUCH, dst — lihat DESIGN.md Bab 8) tetap dipakai konsisten sebagai label yang terlihat pengguna, di kedua bahasa.
- [ ] Tidak ada elemen visual atau microcopy yang mengarah ke tema HUD/militer/sci-fi — setiap detail dekoratif harus punya alasan struktural, sesuai prinsip Bab 1 dan 3 DESIGN.md.