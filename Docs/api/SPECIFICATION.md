# KairoshiPortfolio — REST API Specification

Dokumen ini mendokumentasikan spesifikasi teknis REST API terpusat **KairoshiPortfolio** yang dibangun menggunakan **NestJS 11**.

---

## 1. Konvensi & Standar API

- **Base URL**: `http://localhost:5000/api/v1` (Development) atau `https://api.domain.com/api/v1` (Production).
- **Global Prefix**: `/api`
- **URI Versioning**: Default `v1`
- **OpenAPI / Swagger Docs**: Dapat diakses di `/api/docs` (hanya aktif pada lingkungan non-produksi).
- **Keamanan Default**: Dilindungi oleh `helmet`, `compression`, dan `cookie-parser`.
- **Rate Limiting**: Dibatasi oleh `@nestjs/throttler` (Global default: 100 req/menit, endpoint sensitif: 3–5 req/menit).
- **CORS Origins**: Aether (`http://localhost:3000`), Oracle (`http://localhost:3001`), Atlas (`http://localhost:3003`) — dikonfigurasi via `CORS_ORIGIN` di `.env`.

---

## 2. Struktur Response Envelope

Semua endpoint menghasilkan struktur JSON terstandarisasi melalui `ResponseHelper`:

### 2.1 Format Sukses Standar
```json
{
  "success": true,
  "message": "Resource retrieved successfully",
  "data": { ... },
  "timestamp": "2026-10-20T01:30:00.000Z"
}
```

### 2.2 Format Sukses dengan Paginasi
```json
{
  "success": true,
  "message": "Items retrieved",
  "data": [ ... ],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-10-20T01:30:00.000Z"
}
```

### 2.3 Format Galat (Error)
Ditangani seragam oleh `AllExceptionsFilter`:
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "error": [
    "email must be an email",
    "password must be longer than or equal to 8 characters"
  ],
  "path": "/api/v1/auth/login",
  "timestamp": "2026-10-20T01:30:00.000Z"
}
```

---

## 3. Rincian Endpoint per Modul

### 3.1 Auth Module (`/api/v1/auth`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Pendaftaran akun admin baru (membutuhkan data `RegisterDto`). |
| `POST` | `/auth/login` | Public | Otentikasi email & kata sandi; mengembalikan `accessToken`, `refreshToken`, dan `expiresIn`. |
| `POST` | `/auth/refresh` | Public | Memperbarui `accessToken` menggunakan `refreshToken` (rotasi token di Redis). |
| `POST` | `/auth/logout` | Bearer JWT | Mencabut sesi dan menghapus refresh token pengguna dari Redis. |
| `GET` | `/auth/profile` | Bearer JWT | Mengambil profil admin yang sedang login. |
| `PATCH` | `/auth/profile` | Bearer JWT | Mengubah email atau kata sandi (membutuhkan `currentPassword`). |
| `POST` | `/auth/password/forgot` | Public | Meminta pengiriman 6-digit kode verifikasi reset kata sandi ke email. |
| `POST` | `/auth/password/verify` | Public | Memverifikasi kode 6-digit dan mengembalikan temporary `resetToken`. |
| `POST` | `/auth/password/reset` | Public | Mengganti kata sandi baru menggunakan `resetToken`. |

---

### 3.2 Posts Module (`/api/v1/posts`) — Oracle Engine

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/posts` | Public | Daftar artikel terpublikasi (`ACTIVE`, `ONGOING`, `RESOLVED`) dengan filter kategori, tag, search, dan paginasi. Dilengkapi kalkulasi otomatis `readTime`. |
| `GET` | `/posts/:slug` | Public | Mengambil 1 artikel terpublikasi berdasarkan slug unik. |
| `POST` | `/posts` | Bearer JWT | `[Atlas]` Membuat artikel baru. Memicu webhook `post.created` ke Oracle. |
| `GET` | `/posts/admin/all` | Bearer JWT | `[Atlas]` Mengambil semua artikel (termasuk `DRAFT`, `ARCHIVED`, `CRITICAL`) dengan paginasi. |
| `GET` | `/posts/admin/:slug` | Bearer JWT | `[Atlas]` Mengambil 1 artikel status apapun berdasarkan slug. |
| `GET` | `/posts/admin/stats` | Bearer JWT | `[Atlas]` Mengambil agregasi statistik total artikel per status dan per kategori. |
| `PATCH` | `/posts/admin/:slug` | Bearer JWT | `[Atlas]` Memperbarui data artikel. Memicu webhook `post.updated` ke Oracle. |
| `DELETE` | `/posts/admin/:slug` | Bearer JWT | `[Atlas]` Menghapus artikel secara permanen. Memicu webhook `post.deleted` ke Oracle. |

---

### 3.3 Projects Module (`/api/v1/projects`) — Aether Showcase

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/projects` | Public | Mengambil daftar proyek yang berstatus `PUBLISHED` dengan paginasi. Dikonsumsi oleh Aether. |
| `GET` | `/projects/:slug` | Public | Mengambil detail 1 proyek terpublikasi berdasarkan slug. |
| `POST` | `/projects/admin` | Bearer JWT | `[Atlas]` Membuat proyek portofolio baru. |
| `GET` | `/projects/admin/list` | Bearer JWT | `[Atlas]` Mengambil semua proyek dari seluruh status. |
| `POST` | `/projects/admin/reorder`| Bearer JWT | `[Atlas]` Mengatur ulang posisi urutan (reordering) array proyek. |
| `GET` | `/projects/admin/:id` | Bearer JWT | `[Atlas]` Mengambil proyek berdasarkan CUID. |
| `PUT` | `/projects/admin/:id` | Bearer JWT | `[Atlas]` Memperbarui seluruh field proyek. |
| `PATCH` | `/projects/admin/:id/toggle-featured` | Bearer JWT | `[Atlas]` Toggle boolean featured flag proyek. |
| `DELETE` | `/projects/admin/:id` | Bearer JWT | `[Atlas]` Menghapus proyek dan membersihkan file aset terkait di Cloudinary. |

---

### 3.4 Tags Module (`/api/v1/tags`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/tags` | Public | Mengambil seluruh tag beserta hitungan jumlah artikel yang terhubung (`_count.posts`). |
| `POST` | `/tags` | Bearer JWT | `[Atlas]` Membuat tag baru secara manual. |
| `PATCH` | `/tags/:slug` | Bearer JWT | `[Atlas]` Mengubah label nama tag. |
| `DELETE` | `/tags/:slug` | Bearer JWT | `[Atlas]` Menghapus tag. |

---

### 3.5 Contact Module (`/api/v1/contact`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/contact` | Public (Throttled 3 req/min) | Mengirimkan formulir kontak dari pengunjung Aether. Merekam alamat IP dan User-Agent. |
| `GET` | `/contact` | Bearer JWT (Admin/SuperAdmin) | `[Atlas]` Mengambil seluruh pesan kontak terpaginasi. |
| `GET` | `/contact/stats` | Bearer JWT (Admin/SuperAdmin) | `[Atlas]` Mengambil agregasi statistik pesan berdasarkan status (`UNREAD`, `READ`, `REPLIED`, `ARCHIVED`). |
| `GET` | `/contact/:id` | Bearer JWT (Admin/SuperAdmin) | `[Atlas]` Mengambil detail 1 pesan kontak. |
| `PATCH` | `/contact/:id/status` | Bearer JWT (Admin/SuperAdmin) | `[Atlas]` Memperbarui status penanganan kontak. |
| `DELETE` | `/contact/:id` | Bearer JWT (Admin/SuperAdmin) | `[Atlas]` Menghapus pesan kontak. |

---

### 3.6 Reports Module (`/api/v1/reports`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/reports` | Public (Throttled 5 req/min) | Mengirimkan laporan bug/konten dari pengunjung publik. |
| `GET` | `/reports/stats` | Bearer JWT | `[Atlas]` Statistik laporan berdasarkan status dan tipe. |
| `GET` | `/reports` | Bearer JWT | `[Atlas]` Mengambil daftar seluruh laporan dengan paginasi. |
| `GET` | `/reports/:id` | Bearer JWT | `[Atlas]` Mengambil detail laporan (deskripsi berformat Markdown). |
| `PATCH` | `/reports/:id` | Bearer JWT | `[Atlas]` Memperbarui status atau deskripsi laporan. |
| `PATCH` | `/reports/:id/resolve` | Bearer JWT | `[Atlas]` Menandai laporan selesai (`RESOLVED`) dan mencatat `resolvedAt`. |
| `DELETE` | `/reports/:id` | Bearer JWT | `[Atlas]` Menghapus rekaman laporan. |

---

### 3.7 Upload Module (`/api/v1/upload`)

| Metode | Path | Hak Akses | Content-Type | Deskripsi |
|---|---|---|---|---|
| `POST` | `/upload/image` | Bearer JWT | `multipart/form-data` | Unggah 1 file gambar ke Cloudinary (`portfolio/uploads`). Ukuran maksimal 5MB. Format: JPG, PNG, WEBP, GIF, SVG. |
| `POST` | `/upload/images` | Bearer JWT | `multipart/form-data` | Unggah hingga maksimal 10 file gambar sekaligus ke Cloudinary. |
| `DELETE` | `/upload/*publicId`| Bearer JWT (Admin) | `application/json` | Menghapus file gambar dari CDN Cloudinary berdasarkan `publicId`. |

---

### 3.8 Health Module (`/api/v1/health`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/health` | Public | Status umum server (`uptime`, `timestamp`, `environment`). |
| `GET` | `/health/db` | Public | Pemeriksaan konektivitas database PostgreSQL via Prisma `$queryRaw`. |
| `GET` | `/health/redis` | Public | Pemeriksaan konektivitas instance Redis via ping command. |


### 3.9 Analytics Module (`/api/v1/analytics`) — Unique Daily Visitors

Metrik: **estimasi** pengunjung unik per hari per situs (ORACLE, AETHER). IP mentah tidak pernah disimpan — Server hanya menyimpan hash IP bersalt harian di Redis (TTL 24 jam untuk dedup) dan agregat harian di PostgreSQL. Angka harus ditampilkan sebagai estimasi di UI admin (IP bukan identitas orang: NAT, CGNAT, VPN).

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/analytics/visit` | Public (Throttled 30 req/menit/IP) | Beacon dari web publik (Oracle/Aether). Body `{ site, path }`; `site` divalidasi enum (`ORACLE` \| `AETHER`), `path` divalidasi tapi tidak disimpan. Bot (denylist UA) dan sesi admin (Bearer JWT valid / IP dikecualikan) tidak dihitung. Respons `204 No Content` — penulisan agregat dilakukan fire-and-forget. |
| `GET` | `/analytics/summary` | Bearer JWT (`ADMIN`/`SUPER_ADMIN`) | Ringkasan per situs: `today`, `yesterday`, `todayChangePct`, `last7Days`, `prev7Days`, `changePct` (null bila periode pembanding 0). |
| `GET` | `/analytics/visitors?range=7d\|30d\|90d` | Bearer JWT (`ADMIN`/`SUPER_ADMIN`) | Deret harian per situs `{ date: YYYY-MM-DD, visitors }`; hari tanpa data diisi 0. Default `range=7d`. |

Contoh request beacon (dari browser Oracle):

```json
POST /api/v1/analytics/visit
{ "site": "ORACLE", "path": "/articles/building-monorepo-npm-workspaces" }
```

Contoh response `GET /analytics/visitors?range=7d` (data dibungkus envelope standar):

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": {
    "sites": {
      "ORACLE": [
        { "date": "2026-12-11", "visitors": 0 },
        { "date": "2026-12-12", "visitors": 3 }
      ],
      "AETHER": []
    }
  },
  "timestamp": "2026-12-17T00:00:00.000Z"
}
```

Catatan implementasi:

- Batas hari (bucket `YYYY-MM-DD`) dihitung dari `ANALYTICS_TIMEZONE` (default `UTC`; produksi diset `Asia/Jakarta`), bukan timezone server.
- Salt harian = HMAC-SHA256(`ANALYTICS_SALT_SECRET`, tanggal); hash IP = HMAC-SHA256(salt harian, IP). Rotasi otomatis tiap hari tanpa menyimpan salt.
- IP asli diselesaikan dari `X-Real-IP` (diset Nginx dari `$remote_addr`) → token pertama `X-Forwarded-For` → `req.ip`; Express berjalan dengan `trust proxy`.
