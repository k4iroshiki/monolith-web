# KairoshiPortfolio — Monorepo Architecture Overview

Dokumen ini menjelaskan arsitektur sistem menyeluruh dari **KairoshiPortfolio**, struktur workspace monorepo, aliran data antar-layanan, model keamanan, serta strategi caching dan revalidasi.

---

## 1. Topologi Monorepo

KairoshiPortfolio menggunakan **npm workspaces** sebagai arsitektur monorepo native (tanpa overhead Turborepo/Nx). Monorepo ini mengorkestrasi tiga aplikasi front-end publik & internal, satu REST API terpusat, dan satu shared UI package:

```mermaid
graph TD
    Aether["Aether (Next.js 15.3.3)<br/>Port: 3000<br/>Portfolio Publik & Showcase"]
    Oracle["Oracle (Next.js 15.3.3)<br/>Port: 3001<br/>Portal Artikel & Technical Logs"]
    Atlas["Atlas (Next.js 15.3.3)<br/>Port: 3003<br/>Dashboard Operasional"]
    SharedUI["Packages/ui (@kairoshi/ui)<br/>Shared React Components"]
    Server["Server (NestJS 11)<br/>Port: 5000<br/>Central REST API Engine"]
    Postgres[("PostgreSQL 16<br/>Prisma ORM")]
    Redis[("Redis 7<br/>Cache & Refresh Tokens")]
    Cloudinary["Cloudinary CDN<br/>Image & Asset Storage"]
    SMTP["SMTP Service<br/>Nodemailer Email Delivery"]

    SharedUI -.->|Dependency| Aether
    SharedUI -.->|Dependency| Oracle
    SharedUI -.->|Dependency| Atlas

    Aether -->|REST API calls| Server
    Oracle -->|REST API calls| Server
    Atlas -->|REST API calls + Bearer JWT| Server

    Server -->|Prisma Client| Postgres
    Server -->|ioredis / CacheManager| Redis
    Server -->|Upload / Delete SDK| Cloudinary
    Server -->|Nodemailer| SMTP

    Server -.->|POST /api/revalidate webhook| Oracle
```

### Ringkasan Workspace

| Workspace | Port | Framework / Tech | Peran & Tanggung Jawab |
|---|---|---|---|
| `Aether` | 3000 | Next.js 15.3.3 (App Router), Tailwind v4, CSS Modules, Framer Motion, Three.js/R3F, next-intl, TanStack Query | Portofolio publik pengembang (profil, showcase proyek Development & Design, contact form). |
| `Oracle` | 3001 | Next.js 15.3.3 (App Router), Tailwind v4, CSS Modules, Framer Motion, React Markdown, Rehype plugins | Publikasi artikel teknis, catatan arsitektur, dynamic Table of Contents (TOC), References & Resources, dan On-Demand ISR. |
| `Atlas` | 3003 | Next.js 15.3.3 (App Router), Tailwind v4, CSS Modules, Server Actions, HttpOnly Session Cookies | Dashboard administrasi terisolasi: manajemen artikel blog, kurasi proyek, triase pesan kontak & laporan bug. |
| `Server` | 5000 | NestJS 11, Express, Prisma ORM, Redis Keyv, Winston Logger, Swagger, Helmet, Throttler | Central backend engine: autentikasi dual-token JWT, endpoints CRUD, rate limiting, file upload ke Cloudinary, background mailer. |
| `Packages/ui` | - | React 19, TypeScript, Framer Motion, CVA, Tailwind/CSS | UI kit terdistribusi lokal (`@kairoshi/ui`): Button, Card, Badge, Navbar, Footer, Input, Skeleton. |
| `Database` | 5432/5433 | Prisma ORM, PostgreSQL 16 | Skema database terpusat, migrasi, dan skrip seeding. Bukan workspace npm; diakses melalui `Server`. |

---

## 2. Prinsip Arsitektur Utama

1. **Backend-as-a-Single-Source-of-Truth**:
   - `Oracle` dan `Aether` **TIDAK PERNAH** terhubung langsung ke PostgreSQL atau Prisma. Semua mutasi dan query melewati endpoint REST di `Server`.
   - `Atlas` beroperasi sebagai klien terotentikasi penuh ke `Server`.
2. **Isolasi Domain & Deployment**:
   - `Aether`, `Oracle`, dan `Atlas` adalah aplikasi web mandiri dengan build pipeline masing-masing.
   - Perubahan atau kegagalan pada `Oracle` tidak memengaruhi ketersediaan `Aether`.
3. **Dual-Axis Styling Convention**:
   - **Tailwind CSS v4** dibatasi hanya untuk token warna dasar dan tipografi.
   - **CSS Modules (`*.module.css`)** wajib digunakan untuk seluruh tata letak, spacing kustom, layout bento, posisi absolute/fixed, animasi, dan breakpoint kustom.
4. **On-Demand Cache Invalidation**:
   - Saat admin membuat, mengubah, atau menghapus artikel di `Atlas`, `Server` memanggil webhook revalidasi internal ke `Oracle` (`POST /api/revalidate`) untuk memicu `revalidateTag` secara instan tanpa perlu rebuild situs.

---

## 3. Alur Komunikasi & Data Flow

### 3.1 Publik: Aether & Oracle Membaca Data
```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Pengunjung
    participant NextApp as Aether / Oracle (Next.js)
    participant Nest as Server API (/api/v1)
    participant Redis as Redis Cache
    participant DB as PostgreSQL

    Visitor->>NextApp: Akses Halaman (e.g. /articles atau /projects)
    NextApp->>Nest: GET /api/v1/posts atau /api/v1/projects
    alt Data ada di Redis Cache
        Nest->>Redis: Ambil cached response
        Redis-->>Nest: Cache hit
    else Cache miss
        Nest->>DB: Query via Prisma Client
        DB-->>Nest: Data records
        Nest->>Redis: Simpan ke cache (TTL)
    end
    Nest-->>NextApp: Response Envelope { success: true, data: [...] }
    NextApp-->>Visitor: Rendered HTML / React UI
```

### 3.2 Publik: Pengiriman Formulir (Contact & Reports)
```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Pengunjung
    participant AetherApp as Aether Web
    participant Server as NestJS Server
    participant Throttle as ThrottlerGuard
    participant DB as PostgreSQL
    participant Mail as Nodemailer SMTP

    Visitor->>AetherApp: Submit Form (Contact / Bug Report)
    AetherApp->>Server: POST /api/v1/contact atau /api/v1/reports
    Server->>Throttle: Verifikasi IP & Limit (3-5 req/menit)
    alt Limit terlampaui
        Throttle-->>AetherApp: 429 Too Many Requests
    else Limit aman
        Server->>DB: Insert record (IP Address & UserAgent terekam)
        DB-->>Server: Created entity
        opt Ada notifikasi email (MailModule)
            Server->>Mail: Kirim email alert ke admin
        end
        Server-->>AetherApp: 201 Created { success: true, message: "Sent successfully" }
        AetherApp-->>Visitor: Tampilkan notifikasi sukses (Sonner / Toast)
    end
```

### 3.3 Atlas: Manajemen Konten & Webhook Revalidasi
```mermaid
sequenceDiagram
    autonumber
    actor AdminUser as Admin
    participant AtlasApp as Atlas Dashboard (Next.js)
    participant Server as NestJS Server
    participant DB as PostgreSQL
    participant OracleApp as Oracle Web (Next.js ISR)

    AdminUser->>AtlasApp: Publikasikan / Edit Artikel (Save & Publish)
    AtlasApp->>Server: POST/PATCH /api/v1/posts/admin/:slug (Bearer JWT)
    Server->>Server: Validasi JwtAuthGuard & RolesGuard
    Server->>DB: Prisma Upsert / Update Post record
    DB-->>Server: Updated Post
    Server-->>AtlasApp: 200/201 Response Envelope
    
    par Fire-and-Forget Webhook
        Server->>OracleApp: POST /api/revalidate { secret, event, slug, oldSlug }
        OracleApp->>OracleApp: Validasi REVALIDATE_SECRET
        OracleApp->>OracleApp: revalidateTag('posts'), revalidateTag('post:slug'), revalidateTag('tags')
        OracleApp-->>Server: 200 { revalidated: true }
    end
```

---

## 4. Keamanan & Autentikasi

### 4.1 Mekanisme Dual-Token JWT & Redis Rotation
1. **Access Token**:
   - Ditandatangani dengan `JWT_SECRET`.
   - Masa berlaku pendek/menengah (default `7d`).
   - Menyimpan payload: `sub` (userId), `email`, dan `role` (`ADMIN` | `SUPER_ADMIN`).
2. **Refresh Token**:
   - Ditandatangani dengan `JWT_REFRESH_SECRET`.
   - Masa berlaku panjang (`30d`).
   - Disimpan di Redis dengan key `refresh:<userId>` (TTL 30 hari).
   - Saat refresh token dipanggil (`POST /auth/refresh`), token lama divalidasi silang dengan Redis, lalu di-rotate dengan pasangan token baru.
3. **Logout**:
   - Memanggil `POST /auth/logout` yang langsung menghapus key `refresh:<userId>` dari Redis, secara instan mencabut sesi admin.

### 4.2 Atlas Session via Server Actions & HttpOnly Cookies
Aplikasi `Atlas` mengisolasi token dari akses JavaScript di browser klien:
- Kredensial login dikirim melalui Next.js Server Action (`loginWithServer`).
- Token JWT disimpan di HttpOnly, Secure, SameSite=Lax cookie:
  - `krs_admin_session`: Menyimpan Access Token (maxAge 7 hari).
  - `krs_admin_refresh`: Menyimpan Refresh Token (maxAge 30 hari).
- `Atlas/middleware.ts` memeriksa keberadaan cookie sesi sebelum mengizinkan rute dashboard diakses, mengalihkan rute non-otentikasi ke `/login`.

---

## 5. Struktur Direktori Proyek

```
KairoshiPortfolio/
├── Aether/                    # Portfolio Publik (Next.js 15)
│   ├── app/                   # App Router: home, about, contact, projects/[slug]
│   ├── components/            # Komponen internal Aether (sections, 3D canvas, motion)
│   ├── services/              # Axios service layer ke Server API
│   └── messages/              # Terjemahan multi-bahasa (en.json, id.json)
├── Oracle/                    # Web Artikel & Dokumentasi (Next.js 15)
│   ├── app/                   # App Router: home, articles, articles/[slug], revalidate route
│   ├── components/            # Komponen artikel (listing, detail, TOC, resources, markdown)
│   ├── hooks/                 # Active section observer, post query hooks
│   └── lib/api/               # Data fetching client untuk Server API
├── Atlas/                     # Dashboard Admin (Next.js 15)
│   ├── app/                   # App Router: login, dashboard, articles, contacts, reports, projects
│   ├── components/            # Komponen internal Atlas (forms, tables, grids, nav)
│   ├── lib/                   # API client, auth utilities, server actions
│   └── middleware.ts          # Proteksi rute berbasis session cookie
├── Database/                  # Skema Database & Migrasi
│   ├── prisma/
│   │   ├── migrations/        # Riwayat migrasi PostgreSQL
│   │   ├── schema.prisma      # Skema Prisma tunggal terpusat
│   │   └── seed.ts            # Skrip bootstrap data awal (Admin user, Sample projects)
│   └── redis/                 # Konfigurasi Redis server
├── Docker/                    # Konfigurasi containerization
│   ├── Aether/                # Dockerfile Aether
│   ├── Oracle/                # Dockerfile Oracle
│   ├── Atlas/                 # Dockerfile Atlas
│   ├── Server/                # Dockerfile Server
│   └── Nginx/                 # Reverse proxy configuration
├── Docs/                      # Dokumentasi komprehensif proyek
│   ├── architecture/          # Arsitektur sistem & aliran data
│   ├── database/              # Skema database & pola cache Redis
│   ├── api/                   # Spesifikasi REST API & endpoints
│   ├── deployment/            # Panduan Docker & deployment
│   └── design-system/         # Sistem desain visual, token, dan komponen
├── Packages/
│   └── ui/                    # Package UI bersama (@kairoshi/ui)
│       └── src/               # Button, Card, Badge, Navbar, Footer, Input, Skeleton
├── Server/                    # Backend API (NestJS 11)
│   └── src/
│       ├── common/            # Logger Winston, exceptions, response helpers
│       ├── config/            # Env validation (Joi), database, redis, swagger, cors
│       ├── decorators/        # Custom decorators (@Public, @Roles, @CurrentUser)
│       ├── filters/           # Global exception filters
│       ├── guards/            # JwtAuthGuard, RolesGuard, ThrottlerGuard
│       ├── interceptors/      # Transform & Logging interceptors
│       ├── middleware/        # HTTP Logger middleware
│       ├── modules/           # Auth, Projects, Posts, Tags, Contact, Reports, Upload, Mail, Health
│       └── pipes/             # Pagination validation pipe
├── AGENTS.md                  # Instruksi sistem untuk AI coding agents
├── docker-compose.yml         # Orkestrasi Docker multi-container
└── package.json               # Monorepo root package.json (workspaces)
```
