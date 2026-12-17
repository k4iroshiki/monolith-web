# KairoshiPortfolio — Database & Cache Architecture

Dokumen ini mendokumentasikan skema database relasional PostgreSQL (via Prisma ORM), pola penyimpanan memori Redis, serta alur migrasi data pada monorepo **KairoshiPortfolio**.

---

## 1. Skema Database (Prisma ORM)

File skema utama terletak di [`Database/prisma/schema.prisma`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Database/prisma/schema.prisma).

```mermaid
erDiagram
    User {
        string id PK "cuid()"
        string email UK
        string password "bcrypt hashed"
        Role role "ADMIN | SUPER_ADMIN"
        DateTime created_at
        DateTime updated_at
    }

    Project {
        string id PK "cuid()"
        string slug UK
        string title
        string description
        string content "nullable Text"
        string thumbnail "nullable"
        string_array images
        string_array tech_stack
        string demo_url "nullable"
        string repo_url "nullable"
        boolean featured "default false"
        int order "default 0"
        ProjectStatus status "DRAFT | PUBLISHED | ARCHIVED"
        DateTime published_at "nullable"
        DateTime created_at
        DateTime updated_at
    }

    Post {
        string id PK "cuid()"
        string title
        string slug UK
        string excerpt
        string content "Text markdown"
        string cover_image "nullable"
        PostCategory category "DEVELOPMENT | CREATIVITY"
        PostStatus status "DRAFT | ACTIVE | ONGOING | RESOLVED | ARCHIVED | CRITICAL"
        boolean featured "default false"
        json_array resources "ResourceType & url"
        DateTime published_at "nullable"
        DateTime created_at
        DateTime updated_at
    }

    Tag {
        string id PK "cuid()"
        string slug UK
        string label
    }

    Contact {
        string id PK "cuid()"
        string name
        string email
        string subject
        string message "Text"
        ContactStatus status "UNREAD | READ | REPLIED | ARCHIVED"
        string ip_address "nullable"
        string user_agent "nullable"
        DateTime created_at
        DateTime updated_at
    }

    Report {
        string id PK "cuid()"
        ReportType type "BUG | CONTENT | SPAM | OTHER"
        string description "Text markdown"
        string url "nullable"
        ReportStatus status "PENDING | IN_PROGRESS | RESOLVED | DISMISSED"
        string ip_address "nullable"
        string user_agent "nullable"
        DateTime resolved_at "nullable"
        DateTime created_at
        DateTime updated_at
    }

    Post }|--|{ Tag : "PostTags (Many-to-Many)"

    DailyVisitorStat {
        string id PK "cuid()"
        AnalyticsSite site "ORACLE | AETHER"
        date date "unique (site, date)"
        int unique_visitors "agregat harian"
        DateTime created_at
        DateTime updated_at
    }
```

---

## 2. Rincian Model & Entity

### 2.1 Model `User` (Tabel: `users`)
Menyimpan kredensial akun administratif sistem.
- `id` (String, PK, CUID): Identifier unik akun.
- `email` (String, Unique): Alamat email login akun.
- `password` (String): Hash sandi pengguna (dihash dengan bcrypt salt rounds = 12).
- `role` (Role Enum):
  - `ADMIN`: Akses penuh terhadap pengelolaan konten (artikel, proyek, tanggapan kontak).
  - `SUPER_ADMIN`: Akses hierarki tertinggi (termasuk manajemen admin lain & mutasi kritis).
- `createdAt` & `updatedAt`: Timestamp audit otomatis.

### 2.2 Model `Project` (Tabel: `projects`)
Menyimpan portofolio karya pengembang (Development dan Design showcase) yang ditampilkan pada aplikasi `Aether`.
- `id` (String, PK, CUID).
- `slug` (String, Unique): Slug ramah-URL (misal: `kairoshi-portfolio`).
- `title` (String): Judul proyek.
- `description` (String): Ringkasan singkat proyek untuk kartu showcase.
- `content` (String, Nullable, DB Type Text): Deskripsi lengkap berformat Markdown.
- `thumbnail` (String, Nullable): URL Cloudinary untuk gambar pratinjau utama.
- `images` (String[]): Array URL Cloudinary untuk tangkapan layar tambahan.
- `techStack` (String[]): Daftar teknologi yang digunakan (e.g. `["Next.js", "NestJS", "TypeScript"]`).
- `demoUrl` & `repoUrl` (String, Nullable): Tautan live demo dan repositori GitHub.
- `featured` (Boolean, default: `false`): Menandai proyek untuk ditampilkan pada carousel/hero homepage.
- `order` (Int, default: `0`): Urutan display dalam bento grid.
- `status` (ProjectStatus Enum):
  - `DRAFT`: Proyek dalam persiapan, tidak tampil di publik.
  - `PUBLISHED`: Tampil di publik pada `Aether`.
  - `ARCHIVED`: Diarsipkan dari listing publik.
- `publishedAt` (DateTime, Nullable).

### 2.3 Model `Post` (Tabel: `posts`)
Menyimpan artikel dan catatan teknis untuk aplikasi `Oracle`.
- `id` (String, PK, CUID).
- `title` (String): Judul artikel.
- `slug` (String, Unique): Slug unik artikel (e.g. `building-monorepo-npm-workspaces`).
- `excerpt` (String): Ringkasan singkat artikel untuk kartu blog dan meta description SEO.
- `content` (String, DB Type Text): Isi artikel berformat Markdown lengkap.
- `coverImage` (String, Nullable): URL sampul gambar Cloudinary.
- `category` (PostCategory Enum):
  - `DEVELOPMENT`: Artikel terkait rekayasa perangkat lunak, sistem, DevOps, arsitektur.
  - `CREATIVITY`: Artikel terkait UI/UX, eksperimen desain visual, 3D, creative coding.
- `status` (PostStatus Enum):
  - `DRAFT`: Hanya dapat dilihat oleh admin.
  - `ACTIVE`: Dipublikasikan aktif.
  - `ONGOING`: Catatan riset/proyek teknis yang masih berlangsung.
  - `RESOLVED`: Catatan/laporan teknis yang masalahnya sudah terpecahkan.
  - `ARCHIVED`: Artikel lawas yang diarsipkan.
  - `CRITICAL`: Isu atau analisis pasca-insiden yang membutuhkan perhatian khusus.
- `featured` (Boolean, default: `false`): Ditampilkan pada section "Featured Article" di halaman utama Oracle.
- `resources` (Json[], default: `[]`): Array referensi terstruktur (e.g. link dokumentasi, repo, live demo).
- `tags` (Relasi Many-to-Many ke model `Tag`).
- `publishedAt` (DateTime, Nullable): Waktu publikasi artikel pertama kali.

### 2.4 Model `Tag` (Tabel: `tags`)
Topik/kategori spesifik untuk memfilter artikel Oracle.
- `id` (String, PK, CUID).
- `slug` (String, Unique): Identifier URL tag (misal: `nextjs`, `docker`, `typescript`).
- `label` (String): Label teks display (misal: `Next.js 15`).
- `posts` (Relasi Many-to-Many balik ke `Post`).

### 2.5 Model `Contact` (Tabel: `contacts`)
Menyimpan pesan yang dikirimkan oleh pengunjung melalui formulir kontak di `Aether`.
- `id` (String, PK, CUID).
- `name` (String): Nama pengirim.
- `email` (String): Alamat email pengirim.
- `subject` (String): Subjek pesan.
- `message` (String, DB Type Text): Isi pesan kontak.
- `status` (ContactStatus Enum):
  - `UNREAD`: Pesan baru masuk.
  - `READ`: Pesan sudah ditinjau oleh admin.
  - `REPLIED`: Pesan telah dibalas melalui email.
  - `ARCHIVED`: Pesan diarsipkan.
- `ipAddress` (String, Nullable): Alamat IP asal pengirim (untuk audit & anti-spam).
- `userAgent` (String, Nullable): User-agent browser pengirim.

### 2.6 Model `Report` (Tabel: `reports`)
Menyimpan laporan bug atau masalah konten yang dilaporkan oleh publik.
- `id` (String, PK, CUID).
- `type` (ReportType Enum):
  - `BUG`: Kerusakan tampilan, broken link, atau error fungsional.
  - `CONTENT`: Kesalahan ketik, referensi keliru, atau konten usang.
  - `SPAM`: Masalah spam/penyalahgunaan sistem.
  - `OTHER`: Laporan umum lainnya.
- `description` (String, DB Type Text): Deskripsi detail masalah (mendukung Markdown).
- `url` (String, Nullable): Tautan halaman spesifik tempat masalah terjadi.
- `status` (ReportStatus Enum):
  - `PENDING`: Laporan baru menunggu triase.
  - `IN_PROGRESS`: Sedang diselidiki/diperbaiki oleh admin.
  - `RESOLVED`: Masalah telah diselesaikan.
  - `DISMISSED`: Laporan ditolak/tidak valid.
- `ipAddress` & `userAgent`: Metadata pelapor.
- `resolvedAt` (DateTime, Nullable): Waktu penyelesaian laporan.

---

### 2.7 Model `DailyVisitorStat` (Tabel: `daily_visitor_stats`)
Agregat pengunjung unik per hari per situs untuk kebutuhan analytics (dikonsumsi Atlas).
- `id` (String, PK, CUID).
- `site` (`AnalyticsSite` Enum): `ORACLE` | `AETHER`. Menambah situs memerlukan perubahan enum via migrasi.
- `date` (DateTime, DB Type Date): bucket hari `YYYY-MM-DD` menurut `ANALYTICS_TIMEZONE`.
- `uniqueVisitors` (Int, default `0`): estimasi pengunjung unik hari tersebut (bertambah lewat `increment` saat dedup Redis lolos).
- Unique constraint `(site, date)` — satu baris agregat per situs per hari.
- Privasi: model ini **hanya** menyimpan agregat. IP mentah maupun hash IP tidak pernah dipersist di tabel mana pun; hash IP hanya hidup di Redis dengan TTL 24 jam untuk dedup.

## 3. Pola Penyimpanan Redis

Redis 7 digunakan oleh `Server` untuk tiga kebutuhan utama:

| Pola Key | Tipe Data | TTL | Kegunaan |
|---|---|---|---|
| `refresh:<userId>` | String | 30 Hari (`2592000s`) | Menyimpan JWT refresh token aktif untuk verifikasi rotasi token saat `/auth/refresh`. |
| `reset:code:<email>` | String | 15 Menit (`900s`) | Menyimpan 6-digit kode verifikasi reset kata sandi sebelum ditukar menjadi token. |
| `reset:token:<token>` | String | 15 Menit (`900s`) | Menyimpan email pemilik token setelah kode berhasil diverifikasi, digunakan saat `/auth/password/reset`. |
| `cache:*` | Object/String | Konfigurasi (default 1 hari) | HTTP response caching via NestJS `@nestjs/cache-manager` (`CacheModule`). |
| `visit:uniq:{scope}:{scopeId}:{yyyy-mm-dd}:{ipHash}` | String (`"1"`) | 24 jam (`86400s`) | Dedup pengunjung unik harian, ditulis via ioredis `SET NX EX` — hanya hit pertama kombinasi scope+tanggal+hash IP yang dihitung. `scope` saat ini `site` dengan `scopeId` `oracle`/`aether`; pola yang sama disiapkan untuk view count proyek (`scope=project`, `scopeId` = id proyek). `ipHash` = HMAC-SHA256(salt harian, IP) — bukan IP mentah. |

---

## 4. Perintah Operasi Database (CLI)

Semua skrip database dieksekusi dari direktori **root monorepo**:

```bash
# Generate Prisma Client ke node_modules
npm run db:generate

# Buat migrasi baru saat skema diubah (development)
npm run db:migrate

# Terapkan migrasi ke database production
npm run db:migrate:prod

# Sinkronkan skema langsung tanpa membuat file migrasi (prototyping cepat)
npm run db:push

# Eksekusi seed database (buat Super Admin & Sample Projects)
npm run db:seed

# Buka Prisma Studio GUI di browser (http://localhost:5555)
npm run db:studio

# Reset database & migrasi ulang dari awal (CAUTION: Hapus seluruh data)
npm run db:reset
```
