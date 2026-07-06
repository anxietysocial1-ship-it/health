# Roadmap

Milestone 1 (this codebase) delivered the full product experience on a seeded
repository layer. Each following milestone replaces one seam with production
infrastructure — the UI contract never breaks.

## Milestone 2 — Persistence & auth (≈6 weeks)

- Postgres + Prisma behind the existing repository interface; row-level security
- Passkey-first auth (WebAuthn), OTP fallback, device registry, session rotation
- Real document uploads: presigned S3 PUT → OCR pipeline → classification → summary
- Append-only audit log with user-facing viewer
- API v1 route handlers per `docs/API.md`, zod validation, rate limiting
- Playwright e2e suite on the critical paths (record → view → export)

## Milestone 3 — Wearables & intelligence (≈8 weeks)

- OAuth sync: Garmin, Fitbit, Oura, Whoop, Polar; file import for Apple Health
  export & Google Health Connect (official APIs only)
- Incremental sync cursors, dedup by (metric, date, device), conflict rules
- Anomaly detection (trend breaks, range violations) feeding typed insights
- LLM tier for narrative summaries & the assistant (grounded, cited to the
  user's own records; deterministic engine stays as safety fallback)
- Semantic search over documents (embeddings) behind the existing search box
- PWA offline mode + background sync; push notification digests

## Milestone 4 — Care network (≈8 weeks)

- Hospital / specialist / lab / pharmacy finder with maps, ratings, distance,
  insurance compatibility; specialist suggestions wired from report categories
- Consent-based sharing: doctor links, family access, expiring scopes
- Family profiles: children (growth charts, milestone tracking, pediatric
  vaccination schedules), seniors (fall history, bone density, mobility),
  women's health (cycles, pregnancy timeline, PCOS, menopause) as typed
  MedicalEvent payloads
- Reminders engine v2: adaptive timing, quiet hours, importance learning

## Milestone 5 — Interoperability & scale (ongoing)

- FHIR R4 import/export; HL7 bridge; ABDM (India) integration via official APIs
- Telemedicine module (video visits, e-prescriptions into the record)
- Lab-integration APIs (order → result → auto-filed report)
- Insurance claim automation from stored bills & policies
- 100+ languages via the existing dictionary architecture; RTL locales
- Genomics & home-diagnostics modules on the extension schema

## Product principles that never change

- AI explains; clinicians diagnose. Every insight stays typed and disclaimed.
- Consent before access; the audit log stays user-visible.
- Celebrate progress; never shame. Gamification remains opt-out-able.
