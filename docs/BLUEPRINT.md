# HealthSphere — Technical Blueprint

**Version 1.0 · July 2026**

HealthSphere is a personal health operating system: a single, secure, lifelong
source of truth for a person's complete medical history — records, medications,
vitals, wearable data, documents — wrapped in an interface people enjoy opening
every day.

This document is the architecture contract. Every implementation decision in the
codebase traces back to a section here.

---

## 1. Product principles

1. **Lifelong record.** The data model is built around an append-only medical
   timeline from birth onward. Nothing is ever hard-deleted without explicit,
   audited user intent.
2. **Calm, premium, positive.** Light glassmorphic surfaces, generous
   whitespace, soft gradients. Progress is celebrated; poor health is never
   shamed.
3. **AI explains, clinicians diagnose.** Every AI output is labeled as an
   informational insight, a wellness suggestion, or a "see a clinician" flag.
   The product never presents an AI output as a diagnosis.
4. **Consent before access.** Sensitive data is shared only through explicit,
   revocable, scoped consent (emergency card, family access, doctor sharing).
5. **Offline-capable, low-friction.** PWA-ready, skeleton loading, optimistic
   UI, lazy loading of heavy modules.

## 2. Technology choices

| Layer | Choice | Rationale |
|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19** | Server components for fast first paint, route-level code splitting for the many modules, PWA-ready, mature ecosystem. |
| Language | **TypeScript (strict)** | Health data demands correctness; the domain model is fully typed in `src/lib/types.ts`. |
| Styling | **Tailwind CSS 4 + CSS design tokens** | Tokens live in `src/app/globals.css` and `design/tokens.json`; components consume roles, never raw hex. |
| Charts | **Recharts + custom SVG** | Interactive trend charts with tooltips; custom SVG for progress rings, sparklines, heatmaps. Palette validated for CVD safety. |
| Icons | **lucide-react** | Consistent 24px stroke icon system. |
| Data layer | **Repository pattern** (`src/lib/data/`) | UI talks to typed repositories. Ships with a realistic seeded in-memory store; swaps for Prisma/Postgres without touching components. |
| Database (target) | **PostgreSQL via Prisma** | Schema in `prisma/schema.prisma`. Relational integrity for medical data, JSONB for FHIR extensions, row-level security. |
| Files (target) | **S3-compatible object store** | Client-side encrypted attachments, presigned upload/download, virus scanning pipeline. |
| Auth (target) | **Passkeys-first + OTP/email fallback** | Modular identity provider abstraction (§8). |
| i18n | **Custom lightweight provider** | Dictionary-based, browser-language detection, localStorage + profile persistence, RTL-ready. English, Hindi, Marathi shipped. |
| Testing | **Vitest** (unit) + Playwright (e2e, roadmap) | Domain logic (scores, BMI, adherence, XP, i18n) is pure and unit-tested. |

## 3. System architecture

```
┌────────────────────────────────────────────────────────────┐
│  Client (Next.js App Router, PWA)                          │
│  Server Components ── Client islands (charts, chat, forms) │
└──────────────┬─────────────────────────────────────────────┘
               │ typed repository interface (src/lib/data)
┌──────────────▼─────────────────────────────────────────────┐
│  API layer (Next.js route handlers → tRPC/REST, roadmap)   │
│  authn ▸ authz (RBAC+consent) ▸ validation ▸ audit log     │
├────────────────────────────────────────────────────────────┤
│  Domain services                                            │
│  scores · adherence · gamification · reminders · search    │
│  OCR pipeline · AI insight engine · wearable sync          │
├────────────────────────────────────────────────────────────┤
│  Persistence: Postgres (Prisma) · S3 objects · Redis cache │
│  Integrations: FHIR/HL7 · wearable APIs · maps · labs      │
└────────────────────────────────────────────────────────────┘
```

**Why the repository seam matters:** the entire UI is written against
`src/lib/data/repository.ts`. Milestone 1 ships with the seeded store so the
product is fully explorable; Milestone 2 replaces the store's internals with
Prisma queries behind the same interface. Zero component churn.

## 4. Data model

Canonical schema: `prisma/schema.prisma`. TypeScript mirror: `src/lib/types.ts`.

Core entities:

- **User** → Profile (demographics, blood group, organ donor, lifestyle),
  EmergencyContact[], FamilyMember[], InsurancePolicy[]
- **Condition** (diagnoses; status: active/managed/resolved; severity; onset →
  resolution timeline)
- **Medication** (schedule slots morning/afternoon/night, food relation,
  active window, refill tracking) → **DoseLog** (taken/missed/skipped)
- **MedicalEvent** — the lifelong timeline spine (diagnosis, surgery,
  vaccination, visit, report, milestone), each linking to its detail entity
- **Document** (PDF/image/scan; category; OCR text; AI summary; tags)
- **LabReport** → LabResult[] (analyte, value, unit, reference range, flag)
- **Vaccination**, **Allergy** (type, severity, emergency instructions),
  **Surgery**, **VisionPrescription**, **DentalRecord**
- **VitalSample** (steps, sleep, HR, HRV, SpO2, BP, glucose, weight, stress,
  temperature — device-sourced or manual, with source attribution)
- **WearableConnection** (provider, scopes, sync cursor)
- **ConsentGrant** (grantee, scope, expiry, revocation) + **AuditEntry**
- **Achievement / XpEvent / Streak** (gamification)
- Specialised modules (women's health cycles, child growth points, senior
  mobility assessments) extend MedicalEvent with typed payloads.

All records carry `createdAt / updatedAt / recordedAt` (bitemporal-ready) and a
`source` (manual, device, document-extraction, clinician) for provenance.

## 5. Health intelligence

- **Scores** (`src/lib/health/score.ts`): overall health score composed from
  sleep, activity, heart, adherence, and stress sub-scores. Pure functions,
  unit-tested, explainable — every score ships with "why" factors.
- **Insight engine**: rule-based tier (trend deltas, anomaly flags, range
  violations) that runs locally, plus an LLM tier (roadmap) for narrative
  summaries. Every insight is typed `informational | wellness | consult`.
- **Biological age** is labeled an estimate everywhere it appears.
- **Specialist suggestion** maps report categories → specialist types
  (cardiology, ophthalmology, nephrology, neurology…) with an explicit
  "informational, not a diagnosis" disclaimer.

## 6. Security & privacy model

- **Zero-trust posture**: every API call authenticated, authorized against
  RBAC + consent grants, validated, and audit-logged. No implicit trust
  between services.
- **Encryption**: TLS 1.3 in transit; AES-256-GCM at rest; per-user data
  encryption keys wrapped by a KMS master key (envelope encryption);
  client-side encryption for document payloads on the roadmap.
- **AuthN**: passkeys first; TOTP/OTP fallback; session tokens are short-lived
  JWTs with rotating refresh; device registry with remote revocation.
- **AuthZ**: role-based (owner, family-viewer, clinician, emergency) narrowed
  by scoped consent grants with expiry.
- **Emergency card**: QR resolves to a minimal public payload (blood group,
  critical allergies, active medicines, emergency contacts) — anything more
  requires an explicit consent grant. Offline copy cached on device.
- **Audit log**: append-only, user-visible ("who saw my data, when").
- **Compliance targets**: India DPDP Act 2023 (consent artifacts, purpose
  limitation, data-principal rights: export + erasure), ABDM/FHIR alignment,
  HIPAA-grade controls for future markets.
- Full details: `docs/SECURITY.md`.

## 7. API contracts

REST-shaped route handlers (OpenAPI-documented in `docs/API.md`):

```
GET/PUT    /api/v1/profile
GET/POST   /api/v1/conditions            /api/v1/conditions/:id
GET/POST   /api/v1/medications           /api/v1/medications/:id/doses
GET/POST   /api/v1/documents  (presigned upload → OCR pipeline webhook)
GET        /api/v1/reports/:id/results
GET/POST   /api/v1/vitals?metric=&from=&to=   (paginated, cursor)
GET        /api/v1/timeline?type=&from=&to=
GET/POST   /api/v1/allergies · /vaccinations · /surgeries · /vision · /dental
GET        /api/v1/insights · /api/v1/scores/daily
POST       /api/v1/assistant/chat        (SSE stream)
GET/POST   /api/v1/consents · DELETE /api/v1/consents/:id (revoke)
GET        /api/v1/emergency/:token      (public, minimal scope)
GET        /api/v1/search?q=             (hybrid keyword + semantic)
GET        /api/v1/export?format=fhir|pdf|csv
```

## 8. Identity abstraction

`IdentityProvider` interface: `initiate(channel) → verify(proof) → session`.
Implementations: `EmailOtpProvider`, `PhoneOtpProvider`, `PasskeyProvider`, and
a reserved `GovernmentIdProvider` slot so an officially-authorized Aadhaar/ABDM
module can be added later via official APIs without touching core auth flows.
No unofficial government-ID integration is implemented or simulated.

## 9. Design system

- **Tokens**: `design/tokens.json` (Figma-compatible) → CSS custom properties
  in `globals.css`. Roles: surface, ink, brand (sky/teal/mint/violet), status,
  chart series (CVD-validated), radii, shadows, motion durations.
- **Surfaces**: soft-white page gradient, floating glass cards
  (`backdrop-blur`, hairline borders, micro shadows), 16–24px radii.
- **Motion**: 150–400ms ease-out transitions; ring/score animations on mount;
  `prefers-reduced-motion` disables all non-essential animation.
- **Type**: system sans stack; tabular numerals for data columns.
- **Charts**: one axis only, thin marks, direct labels for sub-3:1 series,
  legends for ≥2 series, hover tooltips everywhere.

## 10. Component hierarchy

```
AppShell
├─ Sidebar (module nav, XP level chip)
├─ Topbar (global search, language switcher, notifications, avatar)
└─ Page
   ├─ ui/       Card · StatCard · Button · Badge · ProgressRing · Skeleton
   │            EmptyState · SectionHeader · Modal · Toggle
   ├─ charts/   TrendChart · AdherenceHeatmap · Sparkline · ScoreRing
   └─ modules/  dashboard · profile · medications · records · timeline
                vitals · emergency · assistant · achievements · settings
```

## 11. Accessibility

WCAG 2.2 AA target: full keyboard navigation, visible focus rings, semantic
landmarks, `aria-live` for async updates, 4.5:1 text contrast, reduced-motion
mode, color-blind-safe chart palette with non-color encoding, scalable text.
Report: `docs/ACCESSIBILITY.md`.

## 12. Implementation milestones

| # | Milestone | Scope | Status |
|---|---|---|---|
| 1 | **Foundation & experience** | Design system, shell, i18n (en/hi/mr), dashboard, profile, medications + adherence, records & documents, timeline, vitals & trends, emergency QR card, assistant (rule-tier), gamification, settings, seeded data, unit tests, docs | ✅ this codebase |
| 2 | **Persistence & auth** | Postgres/Prisma behind repositories, passkey auth, session/device management, audit log, real uploads + OCR pipeline | Planned |
| 3 | **Wearables & intelligence** | OAuth sync (Apple Health export, Health Connect, Garmin, Fitbit, Oura…), anomaly detection, LLM narrative insights, semantic search | Planned |
| 4 | **Care network** | Hospital/specialist finder with maps, consent-based sharing, family profiles (children, seniors), women's health module depth | Planned |
| 5 | **Interoperability & scale** | FHIR R4 export/import, ABDM integration, telemedicine, lab APIs, e-prescriptions, 100+ languages | Planned |

Roadmap detail: `docs/ROADMAP.md`.
