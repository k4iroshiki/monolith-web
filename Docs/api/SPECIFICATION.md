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

### 3.2 Posts Module (`/api/v1/posts`) — Blog Engine

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/posts` | Public | Daftar artikel terpublikasi (`ACTIVE`, `ONGOING`, `RESOLVED`) dengan filter kategori, tag, search, dan paginasi. Dilengkapi kalkulasi otomatis `readTime`. |
| `GET` | `/posts/:slug` | Public | Mengambil 1 artikel terpublikasi berdasarkan slug unik. |
| `POST` | `/posts` | Bearer JWT | `[Admin]` Membuat artikel baru. Memicu webhook `post.created` ke Blog. |
| `GET` | `/posts/admin/all` | Bearer JWT | `[Admin]` Mengambil semua artikel (termasuk `DRAFT`, `ARCHIVED`, `CRITICAL`) dengan paginasi. |
| `GET` | `/posts/admin/:slug` | Bearer JWT | `[Admin]` Mengambil 1 artikel status apapun berdasarkan slug. |
| `GET` | `/posts/admin/stats` | Bearer JWT | `[Admin]` Mengambil agregasi statistik total artikel per status dan per kategori. |
| `PATCH` | `/posts/admin/:slug` | Bearer JWT | `[Admin]` Memperbarui data artikel. Memicu webhook `post.updated` ke Blog. |
| `DELETE` | `/posts/admin/:slug` | Bearer JWT | `[Admin]` Menghapus artikel secara permanen. Memicu webhook `post.deleted` ke Blog. |

---

### 3.3 Projects Module (`/api/v1/projects`) — Client Showcase

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/projects` | Public | Mengambil daftar proyek yang berstatus `PUBLISHED` dengan paginasi. |
| `GET` | `/projects/:slug` | Public | Mengambil detail 1 proyek terpublikasi berdasarkan slug. |
| `POST` | `/projects/admin` | Bearer JWT | `[Admin]` Membuat proyek portofolio baru. |
| `GET` | `/projects/admin/list` | Bearer JWT | `[Admin]` Mengambil semua proyek dari seluruh status. |
| `POST` | `/projects/admin/reorder`| Bearer JWT | `[Admin]` Mengatur ulang posisi urutan (reordering) array proyek. |
| `GET` | `/projects/admin/:id` | Bearer JWT | `[Admin]` Mengambil proyek berdasarkan CUID. |
| `PUT` | `/projects/admin/:id` | Bearer JWT | `[Admin]` Memperbarui seluruh field proyek. |
| `PATCH` | `/projects/admin/:id/toggle-featured` | Bearer JWT | `[Admin]` Toggle boolean featured flag proyek. |
| `DELETE` | `/projects/admin/:id` | Bearer JWT | `[Admin]` Menghapus proyek dan membersihkan file aset terkait di Cloudinary. |

---

### 3.4 Tags Module (`/api/v1/tags`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/tags` | Public | Mengambil seluruh tag beserta hitungan jumlah artikel yang terhubung (`_count.posts`). |
| `POST` | `/tags` | Bearer JWT | `[Admin]` Membuat tag baru secara manual. |
| `PATCH` | `/tags/:slug` | Bearer JWT | `[Admin]` Mengubah label nama tag. |
| `DELETE` | `/tags/:slug` | Bearer JWT | `[Admin]` Menghapus tag. |

---

### 3.5 Contact Module (`/api/v1/contact`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/contact` | Public (Throttled 3 req/min) | Mengirimkan formulir kontak dari pengunjung. Merekam alamat IP dan User-Agent. |
| `GET` | `/contact` | Bearer JWT (Admin/SuperAdmin) | `[Admin]` Mengambil seluruh pesan kontak terpaginasi. |
| `GET` | `/contact/stats` | Bearer JWT (Admin/SuperAdmin) | `[Admin]` Mengambil agregasi statistik pesan berdasarkan status (`UNREAD`, `READ`, `REPLIED`, `ARCHIVED`). |
| `GET` | `/contact/:id` | Bearer JWT (Admin/SuperAdmin) | `[Admin]` Mengambil detail 1 pesan kontak. |
| `PATCH` | `/contact/:id/status` | Bearer JWT (Admin/SuperAdmin) | `[Admin]` Memperbarui status penanganan kontak. |
| `DELETE` | `/contact/:id` | Bearer JWT (Admin/SuperAdmin) | `[Admin]` Menghapus pesan kontak. |

---

### 3.6 Reports Module (`/api/v1/reports`)

| Metode | Path | Hak Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/reports` | Public (Throttled 5 req/min) | Mengirimkan laporan bug/konten dari pengunjung publik. |
| `GET` | `/reports/stats` | Bearer JWT | `[Admin]` Statistik laporan berdasarkan status dan tipe. |
| `GET` | `/reports` | Bearer JWT | `[Admin]` Mengambil daftar seluruh laporan dengan paginasi. |
| `GET` | `/reports/:id` | Bearer JWT | `[Admin]` Mengambil detail laporan (deskripsi berformat Markdown). |
| `PATCH` | `/reports/:id` | Bearer JWT | `[Admin]` Memperbarui status atau deskripsi laporan. |
| `PATCH` | `/reports/:id/resolve` | Bearer JWT | `[Admin]` Menandai laporan selesai (`RESOLVED`) dan mencatat `resolvedAt`. |
| `DELETE` | `/reports/:id` | Bearer JWT | `[Admin]` Menghapus rekaman laporan. |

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
