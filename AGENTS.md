# AGENTS.md — KairoshiPortfolio

Instruksi ini dibaca otomatis oleh AI coding agent (Antigravity, Claude Code, dll) sebelum mulai bekerja di project ini. Isinya ringkas dan mengarah ke dokumen detail di `Docs/` bila perlu konteks lebih dalam.

---

## 1. Gambaran Besar

KairoshiPortfolio adalah monorepo **npm workspaces** (bukan Turborepo/Nx) berisi dua aplikasi publik dan satu API terpusat:

| Workspace | Framework | Peran |
|---|---|---|
| `Client` | Next.js 15.3.3 | Portofolio publik + dashboard admin (`Client/app/admin`) |
| `Blog` | Next.js 15.3.3 | Web artikel/blog, berdiri sendiri, terpisah dari Client |
| `Server` | NestJS | API terpusat, dipanggil oleh Client dan Blog |
| `Database` | Prisma + PostgreSQL | Schema & migration, **bukan workspace npm**, dipakai lewat `Server` |

**Aturan arsitektur yang wajib dipatuhi:**
- **Blog TIDAK PERNAH connect ke database secara langsung.** Semua data (termasuk artikel) diambil lewat endpoint di `Server`, persis seperti cara `Client` mengambil data sekarang.
- **Admin masih menyatu di `Client/app/admin`** untuk saat ini (belum dipisah jadi workspace `Admin` sendiri). Ini keputusan sementara — lihat Bab 7 untuk rencana migrasi.
- Root `package.json` mengatur workspaces: `["Client", "Server", "Blog"]`. Nama folder **case-sensitive** di Docker/Linux — jangan pernah rename folder tanpa update juga di `workspaces` array dan semua path terkait (`docker-compose.yml`, Dockerfile, dsb).

Detail arsitektur lebih dalam (kalau sudah ditulis): `Docs/architecture/`. **Catatan: folder ini masih kosong per penulisan AGENTS.md ini** — kalau agent butuh detail arsitektur yang belum tercakup di sini, tanyakan ke user, jangan asumsi.

---

## 2. Konvensi Styling — WAJIB DIIKUTI

Ini keputusan sudah final, jangan diubah tanpa konfirmasi eksplisit dari user:

- **Tailwind v4 HANYA dipakai untuk token warna & tipografi dasar** (`text-white`, `bg-[#111216]`, ukuran teks, font weight). Tidak ada `tailwind.config.js`/`.ts` — Tailwind v4 cukup lewat `postcss.config.mjs` + `@tailwindcss/postcss`.
- **Semua layout, spacing custom, posisi, animasi/transform, breakpoint custom pakai CSS Modules** (`*.module.css`), bukan utility class Tailwind. Alasan: lebih mudah di-maintain untuk kasus non-standar (lihat contoh nyata di `Client/.../Hero.module.css`, pakai `clamp()`, `translateY()`, dll).
- Jangan campur pola sembarangan — kalau ragu apakah sesuatu masuk "token" atau "layout", defaultkan ke CSS Modules kecuali itu murni warna/ukuran teks/font weight.

### Base Colors (resmi, per revisi terbaru — override versi lama di draft awal)

| Token | Warna | Dipakai untuk |
|---|---|---|
| `bg-base` | `#111216` | Background utama halaman/section |
| `bg-surface` | `#17171B` | Background card/panel/dropdown |
| `bg-muted` | `#27272A` | Background pill/button sekunder |
| `bg-muted-hover` | `#323238` | Hover state `bg-muted` |

### Intent Colors (kategori Project — Development/Design saja, TIDAK ADA "Reports" lagi)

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

Teks pendukung: Warm Silver `#E4E0DC`. Spec lengkap (grid, spacing scale, motion token, anatomi komponen): `Docs/design-system/DESIGN-SYSTEM.md` dan `Docs/design-system/DESIGN.md`.

---

## 3. Motion / Animasi

- **Framer Motion** — animasi berbasis komponen React dengan state (dropdown navbar, entrance/exit panel, hover micro-interaction). Sudah dipakai di `Navbar.tsx` (Client) untuk dropdown Work/Language/Social.
- **GSAP** — hanya untuk timeline/scroll-linked kompleks yang tidak terikat lifecycle React murni (belum dipakai di project ini per penulisan dokumen ini).
- **CSS native transition** — micro-interaction ringan (hover border, underline).

Pola `AnimatePresence` dengan hover delay (`setTimeout` ~150ms sebelum close) dan `padding-top` sebagai "jembatan hover" (bukan `margin-top`) adalah konvensi yang sudah dipakai — ikuti pola ini untuk dropdown/popover baru.

---

## 4. Reports → Blog (Keputusan Arsitektur Penting)

**Riwayat singkat:** "Reports" awalnya dirancang sebagai kategori ketiga di grid Projects (Client), tapi diputuskan untuk dipisah total menjadi web **Blog** mandiri.

- Struktur halaman artikel Blog **wajib mengikuti** "Report Article Template" — `Docs/design-system/DESIGN-SYSTEM.md` Bab 6 (breadcrumb, metadata bar, body markdown-rendered, tag footer, comment/thread section).
- Client (Projects) sekarang **hanya punya 2 kategori**: Development dan Design. Jangan tambahkan kembali "Reports" sebagai card variant di `cardVariants` (Client) — itu sudah sengaja dihapus.
- Blog tetap terhubung ke Client secara navigasi (link dari menu "Work" → item "Report" di dropdown Navbar), tapi keduanya adalah **project/deployment terpisah**.
- **Fitur comment/thread di artikel Blog belum diimplementasikan** dan **butuh keputusan auth terlebih dahulu** (lihat Bab 6).

---

## 5. Database (Prisma)

- Schema: `Database/prisma/schema.prisma`.
- Model `Post` (untuk Blog) — status: **direncanakan, field & struktur sudah didiskusikan tapi cek dulu apakah sudah benar-benar ditambahkan ke schema** sebelum asumsi sudah ada:

```prisma
model Post {
  id          String   @id @default(uuid())
  title       String
  slug        String   @unique
  content     String
  coverImage  String?  @map("cover_image")
  published   Boolean  @default(false)
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("posts")
}
```

- Script yang tersedia (jalankan dari root): `npm run db:generate`, `npm run db:migrate`, `npm run db:push`, `npm run db:seed`, `npm run db:studio`, `npm run db:reset`.
- Detail schema lengkap (model lain yang sudah ada sebelum Post): **belum terdokumentasi di `Docs/database/` per penulisan ini — folder masih kosong.** Jangan asumsikan model apa saja yang sudah ada; cek langsung `schema.prisma` atau tanya user.

---

## 6. Yang Masih Jadi Keputusan Terbuka (Belum Final)

Jangan berasumsi soal hal-hal ini — konfirmasi ke user dulu kalau pekerjaan menyentuh area ini:

- **Auth/permission** — sistem login untuk dashboard admin belum diketahui/didokumentasikan (JWT manual? NextAuth? Session cookie?). Ini juga memblokir keputusan soal siapa yang boleh comment di artikel Blog.
- **Migrasi Admin ke workspace terpisah** — saat ini admin masih di `Client/app/admin`. Rencana ke depan: pisah jadi workspace `Admin` sendiri (alasan: bundle size Client publik, kemungkinan pembatasan akses network). Belum dieksekusi.
- **`Docs/architecture/`** dan **`Docs/database/`** — kosong, belum ditulis. Kalau agent butuh detail arsitektur/schema yang tidak tercakup di AGENTS.md ini, jangan mengarang — tanya user atau baca langsung source code terkait.
- **i18n untuk Blog** — Client sudah pakai `next-intl` (Bab 9, `DESIGN-SYSTEM.md`). Blog **belum tentu** butuh i18n sejak awal — cek dengan user sebelum menambahkan dependency ini ke `Blog/package.json`.

---

## 7. Struktur Workspace Detail

### `Client/`
- Next.js 15.3.3, App Router **tanpa** folder `src/` (langsung `Client/app/...`).
- Tailwind v4 + CSS Modules (lihat Bab 2).
- Dependency kunci: `framer-motion`, `lucide-react`, `lenis` (smooth scroll), `next-themes`, `next-intl`, `@tanstack/react-query`, `zustand`, `react-hook-form` + `zod`.
- Berisi dashboard admin di `Client/app/admin` (auth: lihat Bab 6).

### `Server/`
- NestJS, struktur modular standar: `src/common/`, `config/`, `decorators/`, `filters/`, `guards/`, `interceptors/`, `middleware/`, `modules/`, `pipes/`, `utils/`, plus `app.module.ts` dan `main.ts`.
- Module baru (misal `posts` untuk Blog) mengikuti pola folder `src/modules/<nama>/` dengan `*.controller.ts`, `*.service.ts`, `*.module.ts` — **konfirmasi pola persis ini ke source code yang sudah ada**, karena penempatan (`src/modules/` vs langsung `src/<nama>/`) belum 100% dipastikan dari sekadar screenshot struktur folder.
- Prisma diakses lewat `PrismaService` yang di-inject — cek implementasi yang sudah ada sebelum membuat service baru.

### `Blog/`
- Next.js 15.3.3, disamakan versinya dengan Client (**jangan pakai versi default `create-next-app@latest` yang bisa jadi lebih baru**, misal Next 16).
- Nama folder **harus** `Blog` (huruf besar konsisten dengan `Client`/`Server`), bukan `blog` — case-sensitive di Linux/Docker meski aman di Windows/macOS saat development.
- `package.json` name field tetap huruf kecil (`"name": "blog"`) — ini aturan npm, terpisah dari nama folder.
- Fetch data lewat `NEXT_PUBLIC_API_URL` (pola sama seperti Client di `docker-compose.yml`), **tidak** connect Prisma/database langsung.
- Dependency kunci: `framer-motion`, `lucide-react`, `next-themes`, `react-markdown` + plugin (`remark-gfm`, `rehype-slug`, `rehype-autolink-headings`, `rehype-highlight`) untuk render `content` artikel.

---

## 8. Docker & Deployment

- `docker-compose.yml` di root mengatur services: `postgres`, `redis`, `server`, `client`, `nginx` — semua `client`/`server` di bawah `profiles: production` (tidak jalan otomatis saat `docker compose up -d` biasa, development pakai `npm run dev`).
- **Service `blog` belum ditambahkan ke `docker-compose.yml`** — kalau perlu deploy Blog, harus ditambahkan meniru pola service `client`, termasuk `Docker/Blog/Dockerfile` baru (belum dibuat).
- `.gitignore` sudah punya entry khusus untuk `Client/.next/` dll — **pastikan entry serupa untuk `Blog/.next/` sudah ditambahkan** sebelum commit besar pertama Blog.

---

## 9. Yang TIDAK Boleh Dilakukan Agent Tanpa Konfirmasi

- Menambahkan kembali "Reports" sebagai card variant di Client (`cardVariants`, `intent`, dsb) — ini sudah sengaja dihapus, keputusan final.
- Membuat Blog connect langsung ke Prisma/PostgreSQL — wajib lewat Server API.
- Mengubah versi Next.js/React/Tailwind di salah satu workspace tanpa menyamakan ke workspace lain (risiko inkonsistensi antar-app dalam satu monorepo).
- Menganggap `Docs/architecture/` atau `Docs/database/` sudah berisi jawaban — keduanya kosong, jangan mengarang isinya.
- Menambahkan tema HUD/militer/sci-fi ke elemen visual apapun — ini pelanggaran prinsip desain inti Kairoshi (lihat `DESIGN.md` Bab 1).