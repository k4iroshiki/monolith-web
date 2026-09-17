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

logika dalam penggunaan dan penambahakn fitur diskusi dan kolom komentar pada setiap artikel adalah seperti ini:

User belum login → klik textarea komentar
  → tampilkan prompt "Login to join the discussion" + tombol Login
  (textarea di-disable atau diganti CTA, bukan submit lalu baru dicek)

User sudah login → isi textarea → submit
  → optimistic UI: komentar langsung muncul di list (state lokal)
  → request ke server (createComment action)
  → kalau gagal: rollback + tampilkan error toast
  → kalau sukses: replace optimistic comment dengan data asli dari server (dapat id asli, timestamp server)

  dapat dilihat dari struktur UI nya sendiri:

  CommentSection
├── CommentCount        ("semisal 24 Comments")
├── CommentForm          (textarea + submit, atau CTA login kalau belum auth)
├── CommentList
│   └── CommentItem × n
│       ├── avatar (bisa generate dari inisial username kalau gak upload foto)
│       ├── username + timestamp ("2 hours ago")
│       ├── content
│       └── reply button, delete button (kalau own comment)
└── LoadMoreComments     (pagination kalau komentar banyak — jangan load semua sekaligus)

kemudian untuk struktur akhirnya seperti ini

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
│   ├── table-of-contents/     (BARU)
│   ├── article-resources/     (BARU — References & Related Work)
│   ├── comment-rail/          (BARU)
│   └── comment-panel/         (BARU)
│
└── newsletter/                ← dipakai di kedua konteks (opsional)

untuk didalam detail artikel nanti, akan juga dibuat beberapa section kecil seperti kolom komentar sticky dan overlay di sebelah kanan

Collapsed (default): rail tipis nempel di edge kanan viewport (bukan di dalam kolom artikel), isinya cuma ikon komentar + counter, rotasi vertikal atau icon-only

Expanded: panel muncul dari kanan, lebar ~380px, sticky ke viewport (bukan ke posisi scroll artikel), tinggi dibatasi viewport dengan scroll internal — sesuai yang kita rancang sebelumnya.

Overlay, bukan reflow — ini keputusan teknis penting

Waktu expand, panel menimpa ruang kosong di sisi kanan (posisi fixed), bukan mendorong lebar kolom artikel jadi lebih sempit. Alasannya:

Kalau pakai reflow (artikel menyempit tiap kali panel dibuka/tutup), teks yang lagi dibaca user bakal reflow ulang — baris kalimat geser, posisi baca hilang. Ini pengalaman buruk pas lagi fokus baca.
Overlay lebih ringan dieksekusi — cuma slide-in dari kanan, artikel gak perlu re-render ukurannya.
css

.commentPanel {
  position: fixed;
  right: 0;
  top: 80px; /* di bawah navbar */
  width: 380px;
  height: calc(100vh - 80px);
  overflow-y: auto;
  transform: translateX(100%);
  transition: transform 250ms cubic-bezier(0.16, 1, 0.3, 1);
}

.commentPanel[data-open="true"] {
  transform: translateX(0);
}

Konsekuensinya: ini cuma nyaman dipakai kalau layar cukup lebar buat nampung artikel + ruang kosong di kanan tanpa numpuk konten (biasanya mulai nyaman dari ~1280px ke atas). Di bawah itu, otomatis fallback ke drawer mobile yang udah kita rencanain (full-width bottom sheet/overlay), bukan side panel kecil.

kemudian ditambahkannya sistem TOC

Kenapa TOC + Comment

Bedanya sifat dua elemen ini:

	TOC	Comment
Posisi	Kiri, in-flow (bagian dari lebar layout)	Kanan, position: fixed, di luar flow
State default	Selalu keliatan	Collapsed jadi rail tipis
Pengaruh ke lebar artikel	Ambil jatah lebar tetap	Rail tipis doang, panel cuma muncul pas di-expand (overlay, gak dorong artikel)

Karena mereka di sisi berlawanan (TOC kiri, comment rail kanan) dan comment yang expand itu overlay (menimpa, bukan mendorong), gak ada rebutan ruang horizontal antar keduanya:

┌──────┬─────────────────────────┬───┐
│ TOC  │   Article Content        │💬 │ ← rail tipis, selalu ada
│ (kiri,│   (tetap lebar konsisten)│24 │
│ sticky)│                          │   │
└──────┴─────────────────────────┴───┘

Pas comment di-expand, panel-nya muncul menimpa dari kanan (overlay), TOC di kiri gak kesenggol sama sekali:

┌──────┬───────────────────┬─────────┐
│ TOC  │   Article Content  │ Comment │ ← overlay, timpa dari kanan
│      │   (lebar SAMA,     │ Panel   │
│      │    gak reflow)     │         │
└──────┴───────────────────┴─────────┘

Satu-satunya syarat: total lebar (TOC + artikel + margin buat comment rail) butuh viewport yang cukup lega — kemungkinan max-width container perlu dinaikin sedikit dari section lain (misal ke 1400px-an), atau TOC di-collapse duluan di breakpoint menengah (TOC hilang/jadi dropdown sebelum comment rail ikut nge-collapse ke mobile drawer). Ini detail responsive yang bisa kita atur belakangan, tapi secara konsep gak ada konflik struktural.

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