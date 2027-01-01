# syntax=docker/dockerfile:1.7

# ==============================================================================
# Moyeda Studio Arquitectura — Hardened Multi-Stage Production Dockerfile
# Base: node:22-alpine | Non-root user: nextjs (1001:1001) | RO-FS compatible
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: deps — Install dependencies deterministically
# ------------------------------------------------------------------------------
FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then \
      npm ci --ignore-scripts; \
    else \
      npm install --ignore-scripts; \
    fi

# ------------------------------------------------------------------------------
# Stage 2: builder — Build standalone Next.js production bundle
# ------------------------------------------------------------------------------
FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

ARG NEXT_PUBLIC_SITE_URL=https://moyedastudio.com
ARG NEXT_PUBLIC_CONTACT_EMAIL=colombresbernalaaron@gmail.com
ARG NEXT_PUBLIC_WHATSAPP_NUMBER=528444876274
ARG NEXT_PUBLIC_PHONE_DISPLAY="844 487 6274"
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=""
ARG APP_VERSION=1.0.0

ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    NEXT_PUBLIC_CONTACT_EMAIL=${NEXT_PUBLIC_CONTACT_EMAIL} \
    NEXT_PUBLIC_WHATSAPP_NUMBER=${NEXT_PUBLIC_WHATSAPP_NUMBER} \
    NEXT_PUBLIC_PHONE_DISPLAY=${NEXT_PUBLIC_PHONE_DISPLAY} \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=${NEXT_PUBLIC_TURNSTILE_SITE_KEY} \
    APP_VERSION=${APP_VERSION}

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Ensure public directory exists even when no static public assets are present
RUN mkdir -p public && npm run build

# ------------------------------------------------------------------------------
# Stage 3: runner — Minimal hardened runtime image (non-root, RO-FS ready)
# ------------------------------------------------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME="0.0.0.0"

# Harden runtime image: patch Alpine packages, strip unused package managers, create non-root user (UID/GID 1001)
RUN apk upgrade --no-cache \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg \
    && addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 --ingroup nodejs nextjs \
    && mkdir -p /app/.next/cache \
    && chown -R nextjs:nodejs /app

# Copy only the minimal standalone server output and static assets
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
