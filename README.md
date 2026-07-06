<div align="center">

# 🩺 HealthSphere

**Your lifelong health record — everything about your health in one calm, secure place.**

Medical history · Medicines · Reports & documents · Vitals & wearable trends ·
Emergency card · AI explanations · Gamified habits

*Next.js 16 · React 19 · TypeScript (strict) · Tailwind CSS 4 · Recharts · Vitest*

</div>

---

HealthSphere is a personal healthcare management platform designed to be the
single source of truth for a person's medical history from birth to old age.
It pairs a clinical-grade data model with a warm, glassmorphic interface that
people actually enjoy opening every day.

**Start with [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md)** — the full technical
blueprint (architecture, data model, security model, API contracts, milestones)
that this codebase implements.

## What's inside (Milestone 1)

| Module | Highlights |
|---|---|
| **Dashboard** | Explainable health score, biological-age estimate (clearly labeled), vitals strip with sparklines, today's medicines, AI insights with disclaimer tiers, upcoming care |
| **Timeline** | Lifelong medical story from birth — diagnoses, recoveries, surgeries, vaccines, reports — filterable and grouped by year |
| **Medicines** | Schedule slots (morning/afternoon/night, food relation), refill countdowns, interaction warnings, missed-dose tracker, 28-day adherence heatmap |
| **Records** | Auto-classified documents, OCR extraction (doctor/diagnosis/medicines/advice/tests), plain-language AI summaries, structured lab panel with reference flags |
| **Vitals & Trends** | 9 metrics over 30/90-day windows, interactive charts with crosshair tooltips, wearable source registry |
| **Emergency Card** | Consent-scoped QR (minimal payload only), offline-capable, printable, severe allergies surfaced automatically |
| **Assistant (Sphere)** | Grounded in the user's own record; every reply typed informational / wellness / consult — never a diagnosis |
| **Achievements** | XP curve with streak multipliers, weekly missions, badges — celebration, never shame |
| **Profile** | Demographics, BMI, lifestyle, allergies, vaccinations, vision, dental, insurance, emergency contacts |
| **Settings** | Language (en/hi/mr, auto-detected), notifications, passkey/biometric posture, consent management, data export & deletion |

Plus: global ⌘K search across the whole record, full i18n with browser-language
detection, WCAG-minded accessibility, reduced-motion support, loading skeletons,
and a PWA manifest.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

The app boots fully seeded with a realistic demo persona (Aarav Mehta, 35 —
childhood asthma, appendectomy, managed hypertension, 90 days of wearable
vitals), so every screen is explorable immediately. No database or environment
variables are required for Milestone 1.

### All commands

```bash
npm run dev          # dev server (Turbopack)
npm run build        # production build + strict type check
npm run start        # serve the production build
npm run lint         # ESLint
npm test             # Vitest unit suite (36 tests)
npm run test:watch   # Vitest in watch mode
```

### Test user

| Field | Value |
|---|---|
| Persona | Aarav Mehta, 35, Pune |
| Blood group | B+ · organ donor |
| Conditions | Hypertension (managed), childhood asthma (resolved), Vit-D deficiency (resolved) |
| Active medicines | Telmisartan 40 mg (morning), Omega-3 (night) |
| Wearable | Garmin Venu 3, 90 days of deterministic vitals |

## Architecture in one paragraph

The UI is written entirely against a typed **repository layer**
(`src/lib/data/repository.ts`). Milestone 1 serves a seeded in-memory store;
Milestone 2 swaps the bodies for Prisma/Postgres queries (schema ready in
[`prisma/schema.prisma`](prisma/schema.prisma)) without touching a single
component. Domain intelligence — health scores, adherence, BMI, XP — lives in
pure, unit-tested functions under `src/lib/health` and `src/lib/gamification`.
Design tokens flow from [`design/tokens.json`](design/tokens.json) into CSS
custom properties; components consume roles, never raw hex.

```
src/
├── app/              # routes: dashboard, timeline, medications, records,
│                     # vitals, emergency, assistant, achievements, profile, settings
├── components/
│   ├── ui/           # Card, Badge, ProgressRing, PageHeader, SectionHeader
│   ├── charts/       # TrendChart, AdherenceHeatmap, Sparkline (CVD-validated palette)
│   └── shell/        # Sidebar, Topbar, GlobalSearch, LanguageSwitcher, MobileNav
└── lib/
    ├── types.ts      # full domain model (mirror of prisma/schema.prisma)
    ├── data/         # repository + seeded store + deterministic vitals
    ├── health/       # score engine, BMI, adherence (pure, tested)
    ├── gamification/ # XP curve, streak multipliers (pure, tested)
    ├── assistant/    # Sphere reply engine with disclaimer tiers
    └── i18n/         # dictionaries (en/hi/mr) + external-store provider
```

## Documentation

| Doc | Contents |
|---|---|
| [docs/BLUEPRINT.md](docs/BLUEPRINT.md) | Architecture, tech choices, data model, milestones |
| [docs/API.md](docs/API.md) | REST API contracts (Milestone 2 surface) |
| [docs/SECURITY.md](docs/SECURITY.md) | Zero-trust model, encryption, consent, DPDP compliance |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Environments, hosting, hardening checklist |
| [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) | WCAG 2.2 AA report and practices |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestones 2–5 in detail |
| [design/tokens.json](design/tokens.json) | Figma-compatible design tokens |

## Medical disclaimer

HealthSphere organizes and explains a person's own health information. AI
outputs are educational — the product never diagnoses, and every insight is
explicitly typed as informational, a wellness suggestion, or a prompt to
consult a qualified clinician.
