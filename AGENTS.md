# AGENTS.md — KairoshiPortfolio

Instruksi ini dibaca otomatis oleh AI coding agent (Antigravity, Claude Code, dll) sebelum mulai bekerja di project ini. Isinya ringkas dan mengarah ke dokumen detail di `Docs/` bila perlu konteks lebih dalam.

---

## 1. Gambaran Besar

KairoshiPortfolio adalah monorepo **npm workspaces** (bukan Turborepo/Nx) berisi tiga aplikasi web, satu REST API terpusat, dan satu shared package UI:

| Workspace | Framework | Peran |
|---|---|---|
| `Client` | Next.js 15.3.3 | Portofolio publik pengembang (Showcase Development & Design, Three.js, Contact) |
| `Admin` | Next.js 15.3.3 | Dashboard manajemen internal (Artikel, Kontak, Laporan Bug, Proyek) |
| `Blog` | Next.js 15.3.3 | Web artikel/blog teknis mandiri (Markdown, Dynamic TOC, Comment Overlay, ISR) |
| `Server` | NestJS 11.1.3 | API terpusat (Auth, JWT Redis, Endpoints CRUD, Cloudinary CDN, Nodemailer) |
| `Packages/ui` | React 19 / TS | Shared UI component library (`@kairoshi/ui`) |
| `Database` | Prisma + PostgreSQL | Skema database terpusat & migrasi (**bukan workspace npm**, dipakai via `Server`) |

**Aturan arsitektur yang wajib dipatuhi:**
- **Blog dan Client TIDAK PERNAH connect ke database secara langsung.** Semua data diambil lewat endpoint di `Server`.
- **Admin beroperasi di workspace mandiri `Admin`**, terhubung ke `Server` melalui Server Actions dan otentikasi Bearer JWT.
- Root `package.json` mengatur workspaces: `["Client", "Server", "Blog", "Admin", "Packages/ui"]`. Nama folder **case-sensitive** di Docker/Linux — jangan pernah rename folder tanpa update di `workspaces` array dan semua path terkait (`docker-compose.yml`, Dockerfile, dsb).
- **Dokumentasi Terstruktur Tersedia di `Docs/`:**
  - 🏛️ **Arsitektur Sistem & Data Flow:** [`Docs/architecture/OVERVIEW.md`](Docs/architecture/OVERVIEW.md)
  - 🗄️ **Skema Database & Redis:** [`Docs/database/SCHEMA.md`](Docs/database/SCHEMA.md)
  - 🔌 **Spesifikasi REST API:** [`Docs/api/SPECIFICATION.md`](Docs/api/SPECIFICATION.md)
  - 🚢 **Deployment & Docker:** [`Docs/deployment/DEPLOYMENT.md`](Docs/deployment/DEPLOYMENT.md)
  - 🌿 **Git Workflow & Branching:** [`Docs/git/WORKFLOW.md`](Docs/git/WORKFLOW.md)
  - 🎨 **Design System (modular):** mulai dari [`Docs/design-system/README.md`](Docs/design-system/README.md) — principles, foundations/tokens, motion, components, pages, copywriting, decisions, plus [`TODO-KONFIRMASI.md`](Docs/design-system/TODO-KONFIRMASI.md) (pertanyaan terbuka untuk user, jangan diselesaikan agent). Dokumen lama (`DESIGN.md`, `DESIGN-SYSTEM.md`) diarsipkan di `Docs/design-system/archive/` dan tidak lagi jadi acuan.

---

## 2. Konvensi Styling — WAJIB DIIKUTI

Ini keputusan sudah final, jangan diubah tanpa konfirmasi eksplisit dari user:

- **Tailwind v4 HANYA dipakai untuk token warna & tipografi dasar** (`text-white`, `bg-[#111216]`, ukuran teks, font weight). Tidak ada `tailwind.config.js`/`.ts` — Tailwind v4 cukup lewat `postcss.config.mjs` + `@tailwindcss/postcss`.
- **Semua layout, spacing custom, posisi, animasi/transform, breakpoint custom pakai CSS Modules** (`*.module.css`), bukan utility class Tailwind. Alasan: lebih mudah di-maintain untuk kasus non-standar (lihat contoh nyata di `Client/.../Hero.module.css`, pakai `clamp()`, `translateY()`, dll).
- Jangan campur pola sembarangan — kalau ragu apakah sesuatu masuk "token" atau "layout", defaultkan ke CSS Modules kecuali itu murni warna/ukuran teks/font weight.

### Base Colors (resmi)

| Token | Warna | Dipakai untuk |
|---|---|---|
| `bg-base` | `#111216` | Background utama halaman/section |
| `bg-surface` | `#1A1B20` | Background card/panel/dropdown |
| `bg-muted` | `#27272A` | Background pill/button sekunder |
| `bg-muted-hover` | `#323238` | Hover state `bg-muted` |
| `prima-pill` | `#FD8A34` | Prima orange pill — aksen interaktif, CTA, highlight |

### Intent Colors (kategori Project — Development/Design saja)

| Intent | Warna |
|---|---|
| `development` | Slate Indigo `#5C6BC0` |
| `design` | Soft Violet-Indigo `#8676D9` |

### Status Badge

| Badge | Warna |
|---|---|
| `ACTIVE` | Amber `#F5B942` |
| `COMPLETED` / `RESOLVED` | Slate Indigo `#5C6BC0` |
| `FEATURED` | Soft Violet-Indigo `#8676D9` |
| `ONGOING` | Amber `#F5B942` |
| `ALERT` (selektif) | Red `#EF4444` |

Teks pendukung: Warm Silver `#E4E0DC`.

---

## 3. Motion / Animasi

- **Framer Motion** — animasi berbasis komponen React dengan state (dropdown navbar, entrance/exit panel, hover micro-interaction).
- **GSAP** — hanya untuk timeline/scroll-linked kompleks yang tidak terikat lifecycle React murni.
- **CSS native transition** — micro-interaction ringan (hover border, underline).

Pola `AnimatePresence` dengan hover delay (`setTimeout` ~150ms sebelum close) dan `padding-top` sebagai jembatan hover (bukan `margin-top`) adalah konvensi resmi untuk dropdown/popover.

---

## 4. Reports → Blog & On-Demand Revalidation

- Client (Projects) sekarang **hanya punya 2 kategori**: Development dan Design. "Reports" sudah sengaja dihapus dari variant kartu Client.
- Blog adalah aplikasi mandiri dengan layout dan On-Demand ISR.
- Saat ada perubahan artikel di `Admin`, `Server` otomatis memanggil webhook `POST /api/revalidate` ke `Blog` dengan header otentikasi `REVALIDATE_SECRET`, memicu `revalidateTag('posts')`, `revalidateTag('post:slug')`, dan `revalidateTag('tags')`.

---

## 5. Database (Prisma & Redis)

- Schema: `Database/prisma/schema.prisma` (lengkap dengan model `User`, `Project`, `Contact`, `Report`, `Post`, dan `Tag`).
- Skrip root: `npm run db:generate`, `npm run db:migrate`, `npm run db:push`, `npm run db:seed`, `npm run db:studio`, `npm run db:reset`.
- Redis digunakan untuk session token rotation (`refresh:<userId>`), password reset verification code (`reset:code:<email>`), dan HTTP response caching.
- Dokumentasi lengkap model dan relasi ada di [`Docs/database/SCHEMA.md`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs/database/SCHEMA.md).

---

## 6. Autentikasi yang Telah Diterapkan

- **Server (`Server/src/modules/auth`)**: Dual JWT Token (`accessToken` masa aktif 7 hari, `refreshToken` 30 hari di Redis). Dilengkapi endpoint registrasi, login, rotasi token, logout (revokasi token di Redis), profil, dan flow reset sandi via kode 6-digit email.
- **Admin (`Admin/lib/auth.ts`)**: Server Actions memanggil `Server` dan menyimpan token dalam HttpOnly, Secure, SameSite=Lax cookie (`krs_admin_session` dan `krs_admin_refresh`). `middleware.ts` memproteksi rute dashboard internal.
- Detail endpoint & flow ada di [`Docs/api/SPECIFICATION.md`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs/api/SPECIFICATION.md).

---

## 7. Keputusan Arsitektur Terbaru (Final)

- **Sistem Komentar Artikel Blog Ditiadakan**: Web blog berfokus murni sebagai portal publikasi artikel teknis & engineering log tanpa sistem komentar. Komponen rail & panel komentar telah dihapus dari `Blog`.
- **i18n Eksklusif untuk Client**: Multi-bahasa (`next-intl`) hanya diterapkan pada `Client` (portofolio publik). `Blog` saat ini beroperasi single-language tanpa `next-intl`.
- **Penghapusan Total Reports di Client**: Seluruh fungsi dan tipe `Report` pada `Client` telah dibersihkan. Client hanya berfokus pada showcase proyek `DEVELOPMENT` dan `DESIGN`.
- **Docker Multi-Stage & Orkestrasi Lengkap**: Tersedia multi-stage Dockerfile di folder `Docker/` untuk `Server`, `Client`, `Blog`, dan `Admin`, serta terorkestrasi penuh di `docker-compose.yml` dengan reverse proxy Nginx.

---

## 8. Yang TIDAK Boleh Dilakukan Agent Tanpa Konfirmasi

- Menambahkan kembali "Reports" sebagai card variant di Client (`cardVariants`, `intent`, dsb).
- Membuat Blog atau Client connect langsung ke Prisma/PostgreSQL.
- Mengubah versi Next.js/React/Tailwind di salah satu workspace tanpa menyamakan ke workspace lain.
- Menambahkan tema HUD/militer/sci-fi ke elemen visual apapun (pelanggaran prinsip desain Kairoshi).
