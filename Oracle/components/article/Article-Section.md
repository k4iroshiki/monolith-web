components/article/
├── header/              ← Page Header (judul dinamis + eyebrow)
├── article-filter/      ← SIDEBAR, isinya 4 subkomponen:
│   ├── SearchBox.tsx
│   ├── CategoryFilter.tsx
│   ├── TagFilter.tsx
│   └── YearFilter.tsx
├── active-filters/      ← chip filter aktif + "Clear all"
├── article-highlight/   ← artikel terbaru, tampil besar
├── article-list/        ← list horizontal
├── article-card/        ← dipakai DI DALAM article-list (per item)
├── article-meta/        ← tanggal/read time, dipakai di card
├── empty-state/         ← saat hasil filter kosong
├── pagination/          ← numbered pagination
├── filter-drawer/       ← versi mobile dari sidebar (overlay/drawer)
├── content/              ← body artikel, KHUSUS halaman [slug]
└── newsletter/           ← sebelum footer

1. Navbar

Sudah ada (reused dari Home) — termasuk menu Development / Creativity / All Articles, sekarang linknya ke /articles?category=....

2. Page Header

Judul + eyebrow, dinamis mengikuti filter aktif (All Articles, Development Articles, dst).

3. Active Filters Bar

Chip filter yang lagi aktif (Category/Tag/Year/Search) + tombol "Clear all". Cuma muncul kalau ada filter aktif — hidden kalau user belum filter apa-apa.

4. Content Area (2 kolom: Main + Sidebar)

Main column (kiri):

4a. Highlight/Latest — 1 artikel terbaru besar, cuma tampil kalau belum ada filter aktif (atau hasil filter masih cukup banyak)
4b. Article List — list horizontal, hasil dari kombinasi semua filter
4c. Empty State — kalau hasil filter kosong
4d. Pagination — numbered, di bawah list

Sidebar (kanan, sticky):

4e. Search box
4f. Category filter (dengan counter)
4g. Tag/Topic filter (multi-select)
4h. Archive by Year

5. Mobile Filter Drawer

Bukan section visual permanen, tapi komponen yang wajib ada — tombol "Filters" muncul di mobile buat buka sidebar sebagai overlay/drawer, karena layout 2 kolom gak muat di layar kecil.

6. Newsletter / CTA

Umum di halaman archive/blog — ajakan subscribe sebelum footer. Aku belum tau apakah Kairoshi punya newsletter feature atau ini di luar scope kamu. Kalau enggak relevan, skip aja.

7. Footer

Sudah ada dan bisa reuse dari package ui, sama seperti navbar

---

Struktur komponen artikel:

components/article/
├── shared/                    ← dipakai LISTING & DETAIL
│   ├── article-card/
│   └── article-meta/
│
├── listing/                   ← khusus halaman /articles
│   ├── listing-header/        
│   ├── article-filter/
│   ├── active-filters/
│   ├── article-highlight/
│   ├── article-list/
│   ├── empty-state/
│   ├── pagination/
│   └── filter-drawer/  
│
├── detail/                    ← khusus halaman /articles/[slug]
│   ├── detail-header/  
│   ├── content/
│   ├── table-content/         (TOC - Table of Contents)
│   └── article-resource/      (References & Related Work)
│
└── newsletter/                ← dipakai di kedua konteks (opsional)

Sistem Table of Contents (TOC) di Detail Artikel:
- TOC diletakkan sticky di kiri (`table-content/`), auto-generate dari heading markdown (`h2`/`h3`).
- Konten artikel (`content/`) berada di kolom utama kanan.
- Bagian footer artikel memuat References & Related Work (`article-resource/`).

Bagian bawah artikel: Sources / Related Work

─────────────────────────
REFERENCES & RESOURCES
→ Next.js Documentation
→ Framer Motion Docs
→ [tool/artikel lain yang dirujuk]

RELATED WORK
→ 🔗 Kairoshi Portfolio (Live)
→ 🔗 View Source on GitHub
─────────────────────────

ArticleHeader
ArticleContent
ArticleResources
─────────────────
Newsletter
Footer

detail/

Folder ini isinya semua yang cuma dipakai di halaman /articles/[slug] — baca 1 artikel lengkap.

article-header/

Bagian paling atas halaman detail: judul artikel, badge kategori + status (DEVELOPMENT RESOLVED), tanggal publish, read time, dan ini judulnya statis, langsung dari data artikel yang lagi dibuka.

content/

Body artikel itu sendiri — hasil render dari content field di database (kemungkinan Markdown/MDX/rich text tergantung gimana kamu simpan). Ini folder yang udah kamu punya duluan, sekarang tinggal dipindah ke sini biar jelas scope-nya cuma buat halaman detail.

table-of-contents/

TOC — sticky di kiri, auto-generate dari heading (h2/h3) yang ada di dalam content, biar user bisa loncat ke bagian tertentu artikel tanpa scroll manual. Perlu highlight section aktif (biasanya pakai IntersectionObserver buat tau heading mana yang lagi kebaca).

article-resources/

Section "References & Resources" + "Related Work" — muncul di bawah content, sebelum footer. List link sumber rujukan dan karya lain kamu.

comment-rail/

Versi collapsed dari komentar — rail tipis nempel di edge kanan viewport, isinya cuma icon + counter (💬 24). Selalu keliatan sepanjang scroll (fixed position), fungsinya jadi trigger buat buka comment-panel.

comment-panel/

Versi expanded — panel isi lengkap komentar (form buat nulis komentar, list komentar yang udah ada, pagination kalau komentarnya banyak). Muncul sebagai overlay dari kanan pas comment-rail di-klik, nutup lagi kalau di-klik ulang atau klik di luar panel.