# =============================================================================
# KairoshiPortfolio — Admin Multi-Stage Dockerfile (Next.js)
# =============================================================================

# ── Stage 1: Base ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat dumb-init

# ── Stage 2: Dependencies ─────────────────────────────────────────────────────
FROM base AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY Admin/package.json ./Admin/
COPY Client/package.json ./Client/
COPY Blog/package.json ./Blog/
COPY Server/package.json ./Server/
COPY Packages/ui/package.json ./Packages/ui/
COPY Database/prisma ./Database/prisma/

RUN npm ci --ignore-scripts

# ── Stage 3: Builder ──────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json tsconfig.json ./
COPY Packages/ui ./Packages/ui
COPY Admin ./Admin

ARG API_URL
ENV API_URL=${API_URL:-http://server:5000/api/v1}
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL:-http://localhost:5000/api/v1}
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build --workspace=Admin

# ── Stage 4: Production Runner ────────────────────────────────────────────────
FROM base AS production
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3003
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --chown=nextjs:nodejs --from=builder /app/Admin/public ./Admin/public
COPY --chown=nextjs:nodejs --from=builder /app/Admin/.next ./Admin/.next
COPY --chown=nextjs:nodejs --from=builder /app/Admin/package.json ./Admin/package.json
COPY --chown=nextjs:nodejs --from=builder /app/node_modules ./node_modules
COPY --chown=nextjs:nodejs --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3003

ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["npm", "run", "start", "--workspace=Admin"]
