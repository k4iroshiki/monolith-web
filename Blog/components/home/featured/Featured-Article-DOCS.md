# Spec — Featured Article Section (Home, RellVerse Blog)

## 1. Tujuan & Posisi dalam Halaman

Section ini adalah **showcase editorial utama** di Home — bagian pertama yang membuktikan ke pengunjung baru bahwa blog ini aktif dan punya konten berkualitas, ditempatkan tepat setelah Hero.

**Bukan** daftar artikel terbaru berdasarkan tanggal secara otomatis. Ini adalah **kurasi manual** — 1 artikel yang benar-benar dipilih (bukan sekadar yang paling baru dipublish) untuk dipajang besar, bergilir dalam bentuk carousel dengan beberapa pilihan lain.

**Perbedaan dengan Sidebar "What's next"** (fitur terpisah yang sudah ada):
| | Featured Article Section | Sidebar |
|---|---|---|
| Sifat | Selalu terlihat, bagian dari alur scroll halaman | Tersembunyi, muncul on-demand lewat trigger |
| Isi | Artikel pilihan/kurasi editorial (beberapa slide) | Daftar mentah: latest + upcoming |
| Tujuan | Perkenalan konten ke pengunjung baru | Akses cepat update untuk pengunjung yang sudah kenal |
| Jumlah tampil | 1 pada satu waktu, geser antar beberapa | 2 item per kategori, ringkas |

Kedua fitur ini **saling melengkapi, bukan duplikat** — pastikan konten tidak sama persis; Featured Article sebaiknya jarang overlap dengan 2 item yang tampil di Sidebar "Latest".

---

## 2. Struktur Elemen (dari luar ke dalam)

```
<Section: Featured Article>
├── Section Header
│   ├── Eyebrow label — "FEATURED" (kecil, mono, uppercase, warna aksen)
│   └── Judul section — "Featured story" (besar, bold/condensed)
│
├── Carousel Shell (wrapper posisi relative, tempat nav button menempel)
│   ├── Carousel Viewport (overflow hidden — jendela yang membatasi apa yang terlihat)
│   │   └── Carousel Track (flex row, semua card berjajar horizontal, digeser via transform translateX)
│   │       └── [Card] × N — satu card per artikel dalam daftar featured
│   │
│   ├── Nav Button — Previous (panah kiri, melayang di luar/tepi kiri card)
│   └── Nav Button — Next (panah kanan, melayang di luar/tepi kanan card)
│
└── Dots Pagination (baris titik di bawah carousel, satu titik per slide)
```

### Struktur dalam satu Card (split dua kolom di desktop, stack di mobile)

```
<Card>
├── Sisi Gambar (kolom kiri, atau atas jika mobile)
│   ├── Thumbnail artikel (gambar asli, atau placeholder pattern jika belum ada)
│   └── Overlay gradient tipis (transisi halus ke sisi konten, bukan dekorasi kosong)
│
└── Sisi Konten (kolom kanan, atau bawah jika mobile)
    ├── Baris Badge
    │   ├── Badge kategori (mis. "Development", "Design", "Architecture")
    │   └── Badge status — RESOLVED / ONGOING (sesuai sistem badge dual-axis yang sudah dipakai di seluruh blog)
    ├── Judul artikel (besar, bold/condensed)
    ├── Excerpt / ringkasan singkat (1–2 kalimat, font body)
    └── Footer Card
        ├── Tanggal publish (kecil, mono, redup)
        └── CTA "Read article" dengan ikon panah
```

---

## 3. Logika Kerja Carousel

### State yang dibutuhkan
- **Index slide aktif** (angka, mulai dari 0) — menentukan card mana yang sedang ditampilkan penuh.
- **Status pause** (boolean) — apakah autoplay sedang dijeda.

### Cara geser bekerja
- Semua card disusun **berjajar horizontal dalam satu baris** (bukan render ulang satu card saja), lalu **seluruh baris digeser** menggunakan transform horizontal sebesar `index aktif × 100%` ke arah kiri. Jadi geser antar slide adalah soal menggeser posisi baris, bukan mengganti konten card.
- Transisi geser pakai animasi halus (durasi menengah, kurva easing yang tidak linear — mulai cepat, mendarat halus).

### Navigasi manual
- **Tombol panah kiri/kanan**: mengubah index aktif mundur/maju satu langkah. Kalau di slide terakhir dan tombol "next" ditekan, kembali ke slide pertama (looping), begitu juga sebaliknya untuk "previous" di slide pertama.
- **Dots**: setiap dot mewakili satu slide. Klik dot manapun langsung lompat ke index itu (bukan geser bertahap satu-satu).
- **Dot aktif** ditandai visual berbeda — biasanya jadi lebih panjang/lebar dan berwarna aksen, dot lain tetap kecil dan netral.

### Autoplay
- Slide bergeser otomatis maju setiap interval waktu tertentu (disarankan sekitar 5–7 detik).
- **Berhenti otomatis saat pointer/kursor berada di atas area carousel** (hover), lanjut lagi begitu pointer keluar dari area itu.
- Autoplay harus bisa dimatikan total lewat parameter/pengaturan (untuk fleksibilitas, misalnya kalau nanti dirasa mengganggu).
- Interaksi manual (klik panah/dot) **tidak wajib** mereset ulang timer autoplay, tapi ini bisa jadi peningkatan lanjutan — bukan requirement inti.

### Kondisi khusus
- Kalau daftar artikel featured cuma **1 item**, tombol panah dan dots **tidak perlu ditampilkan** sama sekali (tidak ada gunanya navigasi kalau cuma 1 slide).

---

## 4. Data yang Dibutuhkan per Artikel

Setiap item dalam daftar featured articles butuh field berikut:

| Field | Tipe | Keterangan |
|---|---|---|
| Judul | teks | Judul artikel lengkap |
| Excerpt | teks | Ringkasan 1–2 kalimat, bukan potongan paragraf mentah |
| Kategori | teks | Label singkat, mis. "Development", "Design" |
| Status | enum | `RESOLVED` atau `ONGOING` — badge status sistem yang sama dipakai di seluruh blog |
| Tanggal publish | teks/tanggal | Ditampilkan singkat, mis. "Aug 12" |
| Slug/URL tujuan | teks | Link menuju halaman artikel penuh |
| Gambar | URL (opsional) | Kalau kosong, tampilkan placeholder pattern, bukan kotak abu-abu polos atau ikon gambar generik |

---

## 5. Semua Teks yang Muncul di Section Ini

- Eyebrow label: **"FEATURED"**
- Judul section: **"Featured story"**
- Badge kategori: dinamis sesuai data (mis. "Development")
- Badge status: **"RESOLVED"** atau **"ONGOING"** (dinamis)
- Judul artikel: dinamis sesuai data
- Excerpt: dinamis sesuai data
- Tanggal: dinamis sesuai data
- Tombol CTA: **"Read article"**
- Label aksesibilitas tombol panah: "Previous featured article" / "Next featured article"
- Label aksesibilitas dot: "Go to slide [nomor]"

**Tidak ada** elemen "estimasi waktu baca" — sudah diputuskan dihapus di bagian lain blog ini karena terasa seperti pola template AI generik yang monoton, prinsip yang sama berlaku di sini.

---

## 6. Perilaku Responsif

- **Desktop (lebar)**: card split 2 kolom — gambar di kiri, konten di kanan. Tombol panah melayang di luar tepi kiri/kanan card.
- **Tablet/mobile (sempit)**: card jadi 1 kolom — gambar di atas (lebih pendek tingginya), konten di bawah. Tombol panah pindah masuk ke dalam area card (tidak lagi melayang di luar, karena di layar sempit tidak ada ruang).
- Ukuran judul dan padding konten menyesuaikan mengecil secara proporsional di layar sempit — bukan sekadar wrap teks tanpa penyesuaian ukuran.

---

## 7. Aksesibilitas (Wajib Dipenuhi)

- Semua tombol interaktif (panah, dot) harus punya label yang jelas untuk pembaca layar, bukan cuma ikon polos tanpa teks alternatif.
- Fokus keyboard harus terlihat jelas (outline visible) saat tombol di-tab, bukan dihilangkan diam-diam.
- Animasi geser wajib dinonaktifkan/diperhalus kalau pengguna punya pengaturan sistem "reduce motion" aktif — jangan paksa animasi jalan penuh di kondisi ini.

---

## 8. Prinsip Desain yang Harus Diikuti (sesuai sistem desain blog ini)

- Warna aksen tunggal dipakai ketat cuma untuk elemen interaktif (CTA, dot aktif, border hover) — bukan dekorasi bebas di banyak tempat.
- Badge status (`RESOLVED`/`ONGOING`) **wajib** pakai sistem warna yang sama persis dengan badge status di komponen lain (Sidebar, dsb) — jangan buat varian warna baru khusus section ini.
- Placeholder gambar (saat artikel belum punya thumbnail) pakai pola visual yang konsisten dengan placeholder lain di blog ini (bukan warna solid polos), supaya tetap terasa "dirancang" meski belum ada gambar asli.
- Tidak ada elemen dekoratif tanpa fungsi — setiap bagian (badge, eyebrow, garis pemisah) harus punya alasan informasional untuk hadir.