# KairoshiPortfolio — Deployment & DevOps Guide

Dokumen ini menjelaskan strategi orkestrasi container, konfigurasi environment variables, serta langkah deployment aplikasi **KairoshiPortfolio** untuk lingkungan lokal maupun produksi.

---

## 1. Topologi Container (`docker-compose.yml`)

File [`docker-compose.yml`](file:///home/kairoshiki/Projects/KairoshiPortfolio/docker-compose.yml) di root mendefinisikan seluruh infrastruktur backend, database, dan reverse proxy:

```mermaid
graph LR
    Internet((Internet / Client Traffic)) --> Nginx[Nginx Reverse Proxy<br/>Ports: 80, 443]

    subgraph Internal Docker Network [kairoshi_network]
        Nginx -->|Proxy /| AetherApp[Aether Service<br/>Port: 3000]
        Nginx -->|Proxy /blog| OracleApp[Oracle Service<br/>Port: 3001]
        Nginx -->|Proxy /admin| AtlasApp[Atlas Service<br/>Port: 3003]
        Nginx -->|Proxy /api| ServerApp[Server API<br/>Port: 5000]

        ServerApp --> DB[(PostgreSQL 16 Alpine<br/>Port: 5432 / 5433)]
        ServerApp --> Redis[(Redis 7 Alpine<br/>Port: 6379)]
    end
```

### 1.1 Spesifikasi Services

1. **`postgres`** (`postgres:16-alpine`):
   - Internal Port: `5432` | Host Exposed Port: `5433` (menghindari konflik dengan instalasi PostgreSQL lokal pada port 5432).
   - Volume persistent: `monolith_postgres_data`.
   - Healthcheck: `pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}`.
2. **`redis`** (`redis:7-alpine`):
   - Port: `6379`.
   - Konfigurasi: Dilindungi kata sandi (`--requirepass`), AOF persistence diaktifkan (`--appendonly yes`).
   - Volume persistent: `monolith_redis_data`.
3. **`server`** (NestJS):
   - Multi-stage Dockerfile di [`Docker/Server/Dockerfile`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docker/Server/Dockerfile).
   - Bergantung pada: `postgres` dan `redis` (menunggu kondisi `service_healthy`).
   - Port: `5000`.
   - Tag profile: `production`.
4. **`aether`** (Next.js 15):
   - Multi-stage build di [`Docker/Aether/Dockerfile`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docker/Aether/Dockerfile).
   - Port: `3000`.
   - Tag profile: `production`.
5. **`oracle`** (Next.js 15):
   - Multi-stage build di [`Docker/Oracle/Dockerfile`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docker/Oracle/Dockerfile).
   - Port: `3001`.
   - Tag profile: `production`.
6. **`atlas`** (Next.js 15):
   - Multi-stage build di [`Docker/Atlas/Dockerfile`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docker/Atlas/Dockerfile).
   - Port: `3003`.
   - Tag profile: `production`.
7. **`nginx`** (`nginx:1.27-alpine`):
   - Reverse proxy terminasi HTTP, meneruskan request publik ke container internal (`aether`, `oracle`, `atlas`, `server`).
   - Ports: `80`, `443`.
   - Tag profile: `production`.

---

## 2. Matriks Environment Variables

### 2.1 Server & Root (`.env` / `Server/.env`)

| Variable | Wajib | Contoh / Default | Deskripsi |
|---|:---:|---|---|
| `NODE_ENV` | Ya | `development` / `production` | Mode runtime aplikasi. |
| `DATABASE_URL` | Ya | `postgresql://kairoshi:pass@localhost:5433/kairoshi_portfolio?schema=public` | Connection string PostgreSQL untuk Prisma. |
| `REDIS_HOST` | Ya | `localhost` (lokal) / `redis` (docker) | Hostname Redis instance. |
| `REDIS_PORT` | Ya | `6379` | Port Redis. |
| `REDIS_PASSWORD`| Opsional | `your-secure-redis-pass` | Kata sandi Redis. |
| `JWT_SECRET` | Ya | *(string min 16 char)* | Kunci penandatanganan Access Token JWT. |
| `JWT_EXPIRES_IN` | Tidak | `7d` | Masa aktif Access Token. |
| `JWT_REFRESH_SECRET`| Ya | *(string min 16 char)* | Kunci penandatanganan Refresh Token. |
| `JWT_REFRESH_EXPIRES_IN`| Tidak | `30d` | Masa aktif Refresh Token. |
| `CORS_ORIGIN` | Ya | `http://localhost:3000,http://localhost:3001,http://localhost:3003` | Origin yang diizinkan memanggil Server API (Aether, Oracle, Atlas). |
| `SMTP_HOST` | Opsional | `smtp.gmail.com` | Host SMTP untuk pengiriman email reset password. |
| `SMTP_PORT` | Opsional | `587` | Port SMTP. |
| `SMTP_USER` & `SMTP_PASS` | Opsional | - | Kredensial akun email SMTP. |
| `CLOUDINARY_CLOUD_NAME` | Opsional | - | Nama cloud Cloudinary untuk hosting media. |
| `CLOUDINARY_API_KEY` | Opsional | - | API key Cloudinary. |
| `CLOUDINARY_API_SECRET` | Opsional | - | Secret key Cloudinary. |
| `BLOG_REVALIDATE_URL` | Opsional | `http://localhost:3001/api/revalidate` | URL endpoint On-Demand Revalidation Oracle. |
| `BLOG_REVALIDATE_SECRET` | Opsional | *(random secure string)* | Shared token otorisasi webhook revalidasi Oracle. |
| `ANALYTICS_SALT_SECRET` | Ya | *(string min 16 char)* | Secret pembentuk salt harian untuk hash IP pengunjung (dedup unik harian). Tidak menyimpan IP mentah. |
| `ANALYTICS_TIMEZONE` | Opsional | `UTC` (dev) / `Asia/Jakarta` (produksi) | Timezone batas hari agregat pengunjung unik. |
| `ANALYTICS_EXCLUDED_IPS` | Opsional | *(daftar IP dipisah koma)* | IP (mis. milik admin) yang hitnya tidak dihitung analytics; hanya hidup di `.env`, tidak pernah dipersist/log. |

### 2.2 Aether (`Aether/.env.local`)

| Variable | Wajib | Contoh / Default | Deskripsi |
|---|:---:|---|---|
| `NEXT_PUBLIC_API_URL` | Ya | `http://localhost:5000/api/v1` | URL basis REST API NestJS. |

### 2.3 Oracle (`Oracle/.env.local`)

| Variable | Wajib | Contoh / Default | Deskripsi |
|---|:---:|---|---|
| `NEXT_PUBLIC_API_URL` | Ya | `http://localhost:5000/api/v1` | URL basis REST API untuk fetch publik artikel. |
| `REVALIDATE_SECRET` | Ya | *(cocok dengan BLOG_REVALIDATE_SECRET)* | Secret untuk memvalidasi webhook `POST /api/revalidate`. |

### 2.4 Atlas (`Atlas/.env.local`)

| Variable | Wajib | Contoh / Default | Deskripsi |
|---|:---:|---|---|
| `API_URL` | Ya | `http://localhost:5000/api/v1` | URL internal Server untuk Server Actions & login. |
| `NEXT_PUBLIC_API_URL`| Ya | `http://localhost:5000/api/v1` | URL Server API untuk client browser calls. |

---

## 3. Alur Kerja Menjalankan Proyek

### 3.1 Mode Development (Lokal)

1. Jalankan database PostgreSQL & Redis via Docker:
   ```bash
   npm run docker:up
   ```
2. Jalankan migrasi dan seed database:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
3. Jalankan seluruh service front-end & backend secara serentak (menggunakan `concurrently`):
   ```bash
   npm run dev
   ```
   *Terminal akan menjalankan:*
   - `Aether` pada [http://localhost:3000](http://localhost:3000)
   - `Server` pada [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
   - `Oracle` pada [http://localhost:3001](http://localhost:3001)
   - `Atlas` pada [http://localhost:3003](http://localhost:3003)

### 3.2 Build & Type Checking Terpusat

Sebelum melakukan commit atau deployment, lakukan verifikasi integritas kode di seluruh workspace monorepo:

```bash
# Validasi tipe TypeScript di semua workspace
npm run type-check

# Linting kode
npm run lint

# Build seluruh workspace (Aether, Server, Oracle, Atlas)
npm run build
```

### 3.3 Mode Produksi dengan Docker Compose

Untuk mem-build dan menjalankan image produksi:

```bash
# Build image produksi
docker compose --profile production build

# Jalankan container produksi di latar belakang
docker compose --profile production up -d

# Cek logs operasional
npm run docker:logs
```

---

## 4. Health Check & Monitoring

Server NestJS menyediakan endpoint pemantauan kesehatan bawaan:
- **Ping Server**: `GET /api/v1/health`
- **Koneksi Database**: `GET /api/v1/health/db`
- **Koneksi Redis**: `GET /api/v1/health/redis`
