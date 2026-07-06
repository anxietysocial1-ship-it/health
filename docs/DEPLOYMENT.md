# Deployment Guide

## Milestone 1 (this codebase)

The app is a fully static-prerenderable Next.js build with no runtime
dependencies — deployable anywhere Node 20+ runs.

```bash
npm ci
npm test && npm run lint && npm run build   # the full quality gate
npm run start                                # serves on :3000
```

**Vercel / Netlify**: zero-config — framework preset "Next.js", build command
`npm run build`.

**Docker**:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

(Enable `output: "standalone"` in `next.config.ts` when containerizing.)

## Environment configuration

Copy `.env.example` → `.env.local`. Milestone 1 needs **no variables**; the
file documents the full Milestone 2+ surface (database, KMS, object store,
wearable OAuth, LLM provider) so infrastructure can be provisioned ahead of
the code that uses it.

## Production hardening checklist

- [ ] TLS 1.3 + HSTS at the edge; HTTP → HTTPS redirect
- [ ] CSP headers (`default-src 'self'`) via `next.config.ts` headers()
- [ ] Postgres with row-level security enabled before Milestone 2 ships
- [ ] Secrets in the platform secret manager, never in env files on disk
- [ ] Error monitoring (Sentry-compatible) with PII scrubbing enabled
- [ ] CDN caching: static assets immutable; HTML no-store (health data)
- [ ] Backup policy: encrypted snapshots, tested restores
- [ ] Rate limiting at the edge for `/api/*` and `/emergency/*`

## Performance posture

- All routes prerender statically today; charts hydrate as client islands.
- Route-level code splitting keeps each module's JS isolated; recharts loads
  only on pages that draw charts.
- Loading skeletons (`src/app/loading.tsx`) prevent layout shift.
- Fonts self-hosted via `next/font` (no external font requests).
- PWA manifest shipped; service-worker offline caching lands in Milestone 3
  alongside background sync.
