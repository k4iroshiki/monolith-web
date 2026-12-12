# =============================================================================
# KairoshiPortfolio — Server Multi-Stage Dockerfile (NestJS)
# =============================================================================

# ── Stage 1: Base ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl dumb-init

# ── Stage 2: Dependencies ─────────────────────────────────────────────────────
FROM base AS deps
WORKDIR /app

# Copy root manifests and workspace manifests
COPY package.json package-lock.json ./
COPY Server/package.json ./Server/
COPY Aether/package.json ./Aether/
COPY Oracle/package.json ./Oracle/
COPY Atlas/package.json ./Atlas/
COPY Packages/ui/package.json ./Packages/ui/
COPY Database/prisma ./Database/prisma/

# Install all dependencies including devDependencies for build
RUN npm ci --ignore-scripts

# Generate Prisma Client
RUN npx prisma generate --schema=Database/prisma/schema.prisma

# ── Stage 3: Builder ──────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/Database ./Database
COPY package.json package-lock.json tsconfig.json ./
COPY Server ./Server

# Build NestJS Server workspace
RUN npm run build --workspace=Server

# Prune devDependencies for production
RUN npm prune --production

# ── Stage 4: Production Runner ────────────────────────────────────────────────
FROM base AS production
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Run as non-root user
USER node

# Copy necessary files from builder
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/Database/prisma ./Database/prisma
COPY --chown=node:node --from=builder /app/Server/dist ./Server/dist
COPY --chown=node:node --from=builder /app/Server/package.json ./Server/package.json
COPY --chown=node:node --from=builder /app/package.json ./package.json

EXPOSE 5000

# Use dumb-init for proper PID 1 signal forwarding
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "Server/dist/main.js"]
