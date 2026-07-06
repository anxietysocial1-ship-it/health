# HealthSphere API Reference

REST surface implemented in Milestone 2 as Next.js route handlers under
`/api/v1`. The shapes below are the contract the current repository layer
(`src/lib/data/repository.ts`) already satisfies internally — entity schemas
are the TypeScript types in `src/lib/types.ts`, mirrored by
`prisma/schema.prisma`.

## Conventions

- **Auth**: `Authorization: Bearer <session JWT>` on every route except
  `GET /emergency/:token`. Sessions are short-lived; refresh via `/auth/refresh`.
- **Authorization**: owner scope by default; access by any other principal
  requires a matching, unexpired `ConsentGrant`. Every request is audit-logged.
- **Validation**: all bodies validated with zod schemas generated from the
  domain types; errors return RFC 9457 problem details.
- **Pagination**: cursor-based — `?cursor=<opaque>&limit=50`,
  response `{ items, nextCursor }`.
- **Versioning**: URL-versioned (`/api/v1`); breaking changes bump the prefix.
- **Idempotency**: mutating endpoints accept an `Idempotency-Key` header.

## Endpoints

### Identity & sessions

| Method | Path | Description |
|---|---|---|
| POST | `/auth/initiate` | Begin sign-in `{ channel: "passkey" \| "email-otp" \| "phone-otp" }` |
| POST | `/auth/verify` | Complete challenge → `{ session, refreshToken }` |
| POST | `/auth/refresh` | Rotate session |
| GET/DELETE | `/devices` · `/devices/:id` | List / revoke device sessions |

### Profile

| Method | Path | Notes |
|---|---|---|
| GET / PUT | `/profile` | Demographics, lifestyle, language preference |
| GET / POST / DELETE | `/profile/emergency-contacts(/:id)` | |
| GET / POST / DELETE | `/profile/insurance(/:id)` | |

### Clinical record

| Method | Path | Notes |
|---|---|---|
| GET / POST | `/conditions` | `?status=active\|managed\|resolved` |
| GET / PATCH | `/conditions/:id` | Status transitions append timeline events |
| GET / POST | `/medications` | `?active=true` |
| POST | `/medications/:id/doses` | `{ date, slot, status }` — upserts the dose log |
| GET | `/medications/:id/adherence` | `{ scheduled, taken, missed, skipped, pct }` |
| GET / POST | `/allergies` · `/vaccinations` · `/surgeries` · `/vision` · `/dental` | |

### Documents & reports

| Method | Path | Notes |
|---|---|---|
| POST | `/documents/uploads` | Returns presigned PUT URL + document draft id |
| POST | `/documents/:id/finalize` | Triggers OCR → classification → AI summary pipeline |
| GET | `/documents` | `?category=&tag=&q=` |
| GET | `/documents/:id` | Includes `ocrExtract` and `aiSummary` |
| GET | `/reports/:id/results` | Structured `LabResult[]` with reference flags |

### Vitals & wearables

| Method | Path | Notes |
|---|---|---|
| GET | `/vitals` | `?metric=steps&from=&to=` — cursor-paginated samples |
| POST | `/vitals` | Manual entry (`source: "manual"`) |
| GET / POST | `/wearables` | List connections / begin OAuth for a provider |
| POST | `/wearables/:id/sync` | Trigger incremental import from `syncCursor` |

### Intelligence

| Method | Path | Notes |
|---|---|---|
| GET | `/scores/daily` | `ScoreBreakdown` — always includes `factors[]` |
| GET | `/insights` | Typed `informational \| wellness \| consult`; never a diagnosis |
| POST | `/assistant/chat` | `{ message }` → SSE stream; replies carry a `kind` tier |
| GET | `/search?q=` | Hybrid keyword + semantic across the whole record |

### Timeline, consent, export

| Method | Path | Notes |
|---|---|---|
| GET | `/timeline` | `?type=&from=&to=` — the lifelong event spine |
| GET / POST | `/consents` | Scopes: `emergency-minimal`, `reports-only`, `medications-only`, `full-record` |
| DELETE | `/consents/:id` | Revoke (sets `revokedOn`; access stops immediately) |
| GET | `/audit` | The user's own access log — who saw what, when |
| GET | `/emergency/:token` | **Public.** Minimal payload only; rate-limited; access audited |
| GET | `/export?format=fhir\|csv\|pdf` | Async job → download link; FHIR R4 bundle |
| POST | `/account/delete` | Starts the 30-day grace-period erasure flow |

## Error model

```json
{
  "type": "https://healthsphere.app/errors/consent-required",
  "title": "Consent required",
  "status": 403,
  "detail": "Principal dr_iyer has no active grant covering scope 'vitals'.",
  "instance": "/api/v1/vitals?metric=restingHr"
}
```
