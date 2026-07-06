# HealthSphere Security & Privacy Model

Health data is the most sensitive class of personal data. This document is the
control catalogue for the platform; Milestone 1 implements the client-side
posture and the consent/audit data model, Milestone 2 activates the server-side
controls.

## Principles

1. **Zero trust** — every request is authenticated, authorized against
   role + consent, validated, and audit-logged. No network location or service
   identity is implicitly trusted.
2. **Least privilege by consent** — data access beyond the owner requires an
   explicit, scoped, expiring, revocable `ConsentGrant`. Scopes are narrow
   (`emergency-minimal`, `reports-only`, `medications-only`, `full-record`).
3. **The user can always see the watchers** — the audit log is append-only and
   user-visible.
4. **Privacy by default** — the emergency QR exposes only the minimum
   life-safety payload; everything else is opt-in.

## Controls

### Identity & sessions
- Passkeys (WebAuthn) as the primary factor; email/phone OTP as fallback;
  TOTP as an additional factor for sensitive operations (export, deletion,
  consent grants).
- Modular `IdentityProvider` abstraction; a Government-ID module (e.g.
  Aadhaar/ABDM) can only be added through officially authorized APIs — never
  simulated or scraped.
- Short-lived access JWTs (≤15 min) + rotating refresh tokens bound to a
  device record; devices are user-visible and remotely revocable.
- Session invalidation on password/passkey change and on device revocation.

### Encryption
- **In transit**: TLS 1.3 only, HSTS preloaded.
- **At rest**: AES-256-GCM. Envelope encryption: per-user data-encryption keys
  wrapped by a KMS-held master key; key rotation without data rewrite.
- **Documents**: originals stored in object storage under per-object keys;
  client-side encryption is the Milestone 3 target so the server never holds
  plaintext files.
- **Secrets**: never in the repo — see `.env.example`; managed via the
  platform secret store.

### Application hardening
- Strict input validation (zod) at the API boundary; output encoding by React.
- CSP (`default-src 'self'`), no third-party scripts in the core app.
- Rate limiting per principal and per IP; stricter limits on `/emergency/:token`.
- Idempotency keys on mutations; CSRF-safe (token-authenticated JSON API).
- Dependency scanning + lockfile pinning in CI; `npm audit` gate.

### Data lifecycle
- Append-only audit trail (`AuditEntry` has no update/delete path).
- Version history on clinical records; soft-delete with 30-day grace, then
  cryptographic erasure (key destruction) for account deletion.
- Encrypted, user-triggered backups; export as FHIR R4 / CSV / PDF.

## Regulatory alignment

| Requirement (India DPDP Act 2023) | Implementation |
|---|---|
| Free, informed, specific consent | Explicit consent flow per scope; no bundled consent |
| Purpose limitation | Scoped grants; API authorization checks scope per route |
| Right to access / portability | `/export` (FHIR/CSV/PDF) + visible audit log |
| Right to erasure | `/account/delete` with grace period + key destruction |
| Breach notification | Audit + anomaly pipeline feeding incident runbook |
| Data minimisation | Emergency QR minimal payload; sparse telemetry; no ad tech |

The schema and API are FHIR-aligned so ABDM (Ayushman Bharat Digital Mission)
integration in Milestone 5 is additive, not a rewrite.

## Reporting a vulnerability

Open a private security advisory on the repository. Do not file public issues
for exploitable findings.
