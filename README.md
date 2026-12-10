# KairoshiPortfolio — Monorepo

> **High-Performance Proxy Terminal & Portfolio Monorepo**  
> An engineering showcase, technical blog portal, and administrative control center orchestrated with native npm workspaces.

[![Next.js](https://img.shields.io/badge/Next.js-15.3.3-black?style=flat&logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1.3-ea2849?style=flat&logo=nestjs)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.10.1-2D3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-dc382d?style=flat&logo=redis)](https://redis.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)

---

## 🏛️ Monorepo Architecture

KairoshiPortfolio is structured as an **npm monorepo workspace** separating public web clients, internal operations, and the central API engine:

```
KairoshiPortfolio/
├── Client/          # Public Portfolio (Next.js 15, Three.js, Framer Motion, next-intl)
├── Blog/            # Independent Technical Blog & Report Articles (Next.js 15, Markdown, ISR)
├── Admin/           # Admin Management Dashboard (Next.js 15, Server Actions, HttpOnly Session)
├── Server/          # Central REST API Engine (NestJS 11, JWT Rotation, Redis, Cloudinary)
├── Packages/ui/     # Shared UI Component Library (@kairoshi/ui)
├── Database/        # Prisma Schema, Migrations & Database Seeds (PostgreSQL 16)
├── Docker/          # Dockerfiles & Nginx Reverse Proxy Configurations
└── Docs/            # Comprehensive Documentation Suite
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: `>= 20.0.0`
- **npm**: `>= 10.0.0`
- **Docker & Docker Compose** (for PostgreSQL and Redis)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/kairoshi/portfolio.git
cd KairoshiPortfolio
npm install
```

### 2. Configure Environment Variables
Copy template environment files:
```bash
cp .env.example .env
```
*(Optionally configure `Client/.env.local`, `Blog/.env.local`, and `Admin/.env.local` if custom ports/hosts are needed).*

### 3. Spin Up Infrastructure
Start local PostgreSQL and Redis services via Docker:
```bash
npm run docker:up
```

### 4. Setup Database
Run Prisma migrations and seed default administrative credentials and sample project records:
```bash
npm run db:migrate
npm run db:seed
```

### 5. Launch Development Servers
Start all applications simultaneously:
```bash
npm run dev
```

| Service | Local URL | Description |
|---|---|---|
| **Client** | `http://localhost:3000` | Public portfolio showcase |
| **Blog** | `http://localhost:3001` | Technical articles and project reports |
| **Admin** | `http://localhost:3003` | Administrative management dashboard |
| **Server API** | `http://localhost:5000/api/v1` | Central NestJS REST API |
| **Swagger Docs** | `http://localhost:5000/api/docs` | OpenAPI documentation interface |

---

## 🛠️ Monorepo Scripts Reference

All management tasks are executed directly from the root repository:

```bash
# ── Development ─────────────────────────────────────────────────────────────
npm run dev               # Run all services concurrently (Client, Server, Blog, Admin)
npm run dev:client        # Run only Client workspace
npm run dev:server        # Run only Server workspace
npm run dev:blog          # Run only Blog workspace
npm run dev:admin         # Run only Admin workspace

# ── Code Quality & Verification ─────────────────────────────────────────────
npm run type-check        # Run TypeScript verification across all workspaces
npm run lint              # Run ESLint across all workspaces
npm run lint:fix          # Automatically fix linting issues
npm run format            # Run Prettier formatting
npm run test              # Execute unit tests

# ── Database Operations ─────────────────────────────────────────────────────
npm run db:migrate        # Apply Prisma dev migrations
npm run db:push           # Push Prisma schema directly to DB without migrations
npm run db:seed           # Seed database with super admin & initial data
npm run db:studio         # Open visual Prisma Studio web dashboard
npm run db:reset          # Reset and re-apply all migrations from scratch

# ── Docker & Production ─────────────────────────────────────────────────────
npm run docker:up         # Start Postgres and Redis containers in background
npm run docker:down       # Stop Postgres and Redis containers
npm run docker:logs       # Follow container log streams
npm run build             # Build all workspaces for production
```

---

## 📚 Documentation Index

For complete and detailed technical specifications, explore the [`Docs/`](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs) directory:

- 🏛️ [**System Architecture & Flow**](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs/architecture/OVERVIEW.md) — Monorepo topology, service interaction, security model, and On-Demand ISR revalidation.
- 🗄️ [**Database & Cache Architecture**](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs/database/SCHEMA.md) — Comprehensive Prisma schema, entity relations, Redis caching patterns, and CLI commands.
- 🔌 [**REST API Specifications**](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs/api/SPECIFICATION.md) — Endpoints reference, response envelopes, pagination, JWT auth, and error handling.
- 🚢 [**DevOps & Deployment**](file:///home/kairoshiki/Projects/KairoshiPortfolio/Docs/deployment/DEPLOYMENT.md) — Docker containerization, multi-stage builds, environment variables matrix, and production setups.
- 🌿 [**Git Workflow & Branching**](Docs/git/WORKFLOW.md) — Branch naming, commit message convention, merge flow, and how to migrate existing uncommitted changes off main.
- 🎨 [**Design System (modular)**](Docs/design-system/README.md) — Start from the index: principles, color/typography/grid tokens, motion spec, component anatomy, per-app page specs, copywriting glossary, protected decisions, and an open-confirmation TODO list. Legacy documents are archived in [`Docs/design-system/archive/`](Docs/design-system/archive/README.md).

---

## 📄 License
This repository is private and proprietary. Copyright © 2026 Kairoshi. All rights reserved.
