# Volume 09 — Technical Architecture, Security & Integrations Handbook

**Document ID:** `PS-HB-VOL09` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Verified Commits:** Frontend `PhysioSphere@105566fa` · Backend `PhysioSphere-Backend@cb4875dc`  
**Technical Companion Files:** [API Reference](../api-reference/API_REFERENCE.md) · [OpenAPI YAML](../api-reference/openapi.yaml) · [Database Data Dictionary](../database-reference/DATABASE_DATA_DICTIONARY.md)  

---

## Document Control & Table of Contents
1. [Complete System Architecture Diagram & Data Flows](#1-complete-system-architecture-diagram--data-flows)
2. [Authentication, Session Security, TOTP MFA & RBAC](#2-authentication-session-security-totp-mfa--rbac)
3. [25-Role RBAC Permission Matrix Summary](#3-25-role-rbac-permission-matrix-summary)
4. [External Integrations & Environment Variable Reference (No Secrets)](#4-external-integrations--environment-variable-reference-no-secrets)
5. [Local Development, Testing, Migrations, Deployment & Rollback](#5-local-development-testing-migrations-deployment--rollback)

---

## 1. Complete System Architecture Diagram & Data Flows

*(Source diagram: [system-architecture.mmd](../workflow-diagrams/system-architecture.mmd))*

```mermaid
flowchart TB
    subgraph Client["Client Browsers (Desktop / Tablet / Mobile)"]
        PUB["Public Website (https://www.physiosphere.in) · 38 SEO & Auth Routes"]
        STU["Student Portal (/student/*) · 22 Personalised Routes"]
        ADM["Admin Dashboard (/admin/*) · 29 Role-Scoped Routes"]
    end
    NEXT["Next.js 15 App Router (Vercel)<br/>apiClient.ts (In-Memory Access JWT + Single-Flight Refresh)"]
    EXP["Express 4.21 + TypeScript API (Render · https://api.physiosphere.in)<br/>Helmet · Strict CORS Allowlist · Rate Limiter · Sanitize · Zod"]
    MDB[("MongoDB Atlas (53 Mongoose Models + 5 Index Migrations)")]
    B2[("Backblaze B2 / S3 Private Storage (Presigned URLs)")]
    EXT["External Integrations: Razorpay · Google Calendar/Meet · SMTP/Resend · WhatsApp Cloud API · Sentry"]

    PUB & STU & ADM --> NEXT --> EXP
    EXP --> MDB & B2 & EXT
```

### Critical Security & Isolation Boundaries
- **Public SEO vs Private Portals:** Public routes use SSR/SSG cleanly with `robots: index, follow` (`37` URLs in `sitemap.xml`). `/admin/*`, `/student/*`, `/verify-email/`, `/forgot-password/`, `/reset-password/` are disallowed in `/robots.txt` and tagged `noindex, nofollow`.
- **Single Source of Authoritative State:** Frontend Next.js contains **zero** embedded databases, mock pricing calculators that trust submissions, or exam answer keys. Every calculation, timer, entitlement gate, and RBAC permission check runs server-side inside `PhysioSphere-Backend`.

---

## 2. Authentication, Session Security, TOTP MFA & RBAC

- **Passwords:** `bcryptjs` adaptive work-factor hashing; passwords are never logged, cached, or retrievable.
- **JWT Access & Refresh Rotation (`auth.service.ts`):**
  - Access JWT expires in `15m` (`JWT_ACCESS_SECRET`); kept strictly in JavaScript closure (`inMemoryAccessToken`) inside `apiClient.ts`, avoiding `localStorage` XSS exposure.
  - Refresh token (`JWT_REFRESH_SECRET`, `7d` TTL) sits in an `HttpOnly`, `SameSite`, `Secure` (in HTTPS) cookie paired with `SessionModel`.
  - **Reuse Detection:** Re-presenting an already-rotated refresh token revokes the entire session family (`SECURITY_REFRESH_TOKEN_REUSE`) and forces re-login.
- **TOTP MFA (`PRIVILEGED_ADMIN_ROLES`):** Enforced on all 25 administrative/staff roles via `otpauth` + encrypted `mfaSecretEncrypted` (`AES-256-GCM` using `MFA_ENCRYPTION_KEY`) + single-use SHA-256 recovery codes.
- **API & Scope Enforcement (`middleware/rbac.ts`):**
  - `requireAuth` -> verifies active JWT + checks user is not suspended.
  - `requirePermission("perm")` / `requireRole("key")` -> resolves live role permissions.
  - `requireStudentSelfOrPermission("students:read")` -> guarantees students **only** fetch their own `userId` records (`403` otherwise).
  - Country & Mentor Scoping -> `assignedCountryCodes` and `MentorAssignmentModel` filter returned arrays for country-restricted staff, professors, and mentors.

---

## 3. 25-Role RBAC Permission Matrix Summary

| Category | Role Keys (`src/constants/roles.ts`) | Workspace Type | MFA Required | Representative Permissions |
|---|---|---|---|---|
| **Executive** | `super_admin` *(incl. Hidden Owner)* | `super_admin` | Yes | `*` (All 7 permission groups) |
| **Operations / Admin** | `administrator`, `operations_admin` | `custom` | Yes | `users:*`, `roles:read`, `students:*`, `leads:*`, `pathways:*`, `documents:*`, `support:*`, `audit:read` |
| **Admissions & Sales** | `counselor`, `country_counsellor`, `admission_manager`, `sales_executive`, `sales_manager`, `student_relationship_manager` | `counsellor` | Yes | `leads:read/write`, `consultations:read/write`, `students:read/write`, `packages:read` (Manager adds `pricing:read`) |
| **Academic & Mentoring** | `professor`, `teacher`, `mentor`, `clinical_mentor` | `professor` / `mentor` | Yes | `students:read_assigned`, `students:academics`, `documents:read_assigned`, `guidance:write`, `study_planner:write`, `analytics:read` |
| **Finance** | `finance_manager`, `accountant` | `finance` | Yes | `finance:read/write/refund/export`, `packages:read`, `pricing:read/write` (Manager), `analytics:revenue`, `audit:read` |
| **Examinations** | `examination_manager`, `question_author`, `clinical_reviewer` | `examination` | Yes | Author: `questions:read/write`, Reviewer: `approve`, Exam Manager: `exams:*`, `questions:publish` |
| **Compliance & Content** | `documentation_executive`, `documentation_specialist`, `hcpc_reviewer`, `compliance_manager`, `content_manager` | `documentation` / `custom` | Yes | `documents:read_sensitive`, `documents:review`, `hcpc:review/approve`, `content:*` (`content_manager`) |
| **Support & Analyst** | `support_executive`, `readonly_analyst` | `support` / `custom` | Yes | Support: `support:read/write`, `students:read`; Analyst: `analytics:*`, `audit:read`, `roles:read` |

---

## 4. External Integrations & Environment Variable Reference (No Secrets)

*(All `49` configuration keys verified from `src/config/env.ts` — actual credential values are NEVER committed or documented here.)*

| Integration | Purpose | Required Env Var Names | Auth / Webhook Protocol | Failure Mode & Rotation Procedure |
|---|---|---|---|---|
| **MongoDB Atlas** | Primary persistent replica-set cluster | `MONGODB_URI`, `MONGODB_DB_NAME` | TLS connection string + Render CIDR allowlist | Fail fast on startup in prod (`validateStrictEnvironment`); `/health/ready` returns `503`. Rotate Atlas DB user password -> update Render env -> zero-downtime redeploy. |
| **Razorpay** | INR / International Checkout, Webhooks, Refunds | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Basic Auth API + HMAC-SHA256 webhook verification | Invalid webhook returns `400`/`401` (zero fake entitlements). Rotate webhook secret in Razorpay Dashboard & Render together immediately. |
| **Google Calendar & Meet** | Faculty availability & automatic Meet links | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI` | OAuth 2.0 per-mentor + AES-256-GCM token storage | Appointments save with `googleMeetStatus: "not_configured"`; pending links polled via `sync_google_meet_conference` job. Re-consent restores expired tokens cleanly. |
| **Email (Hostinger SMTP / Resend)** | Verification emails, resets, receipts, alerts | `EMAIL_PROVIDER` (`smtp`/`resend`/`memory`), `SMTP_HOST`, `SMTP_PORT` (`465`), `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_API_KEY`, `EMAIL_FROM`, `SMTP_FROM_NAME` | TLS SMTP Auth (`465`) or Resend Bearer API | Retried by `BackgroundJob` queue up to max attempts, then surfaced in **System Health** Dead-Letter queue. |
| **Backblaze B2 / S3** | Private student KYC docs & exam image storage | `STORAGE_PROVIDER`, `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` | AWS Signature v4 (`@aws-sdk/client-s3`) | Generates short-lived presigned URLs only after RBAC verification. Rotate IAM app keys in B2 console & Render. |
| **Meta WhatsApp Cloud** | Appointment reminders & Meet confirmations | `WHATSAPP_CLOUD_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION` (`v21.0`), `WHATSAPP_TEMPLATE_APPOINTMENT` | System User Bearer token -> Meta Graph API | Records `skipped_unconfigured`, `skipped_no_consent`, or `failed` cleanly without blocking booking. |
| **Auth / Crypto Secrets** | Token signing & MFA secret encryption | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `MFA_ENCRYPTION_KEY`, `ACCESS_TOKEN_EXPIRY` (`15m`), `REFRESH_TOKEN_EXPIRY` (`7d`), `COOKIE_DOMAIN` | Symmetric HMAC & AES-256-GCM (min 32 chars prod) | Strict startup guard blocks `"dev-only"` strings in `staging`/`production`. Rotating `JWT_REFRESH_SECRET` invalidates existing sessions cleanly. |
| **Vercel / Render / CORS / Sentry** | Hosting, strict CORS, error monitoring | `NODE_ENV`, `PORT`, `FRONTEND_URL`, `STUDENT_PORTAL_URL`, `ADMIN_PORTAL_URL`, `PUBLIC_API_URL`, `CORS_ALLOWED_ORIGINS`, `NEXT_PUBLIC_API_BASE_URL`, `SENTRY_DSN` | Origin allowlist (wildcard `*` strictly forbidden) | `/health/live` & `/health/ready` drive Render zero-downtime health probes. |

---

## 5. Local Development, Testing, Migrations, Deployment & Rollback

### Safe Local Development (Never Touches Production Atlas)
1. **Terminal 1 — Isolated Ephemeral Backend:** `cd PhysioSphere-Backend && npm install && npm run dev:local` (boots `MongoMemoryReplSet`, runs migrations `001`–`005`, seeds roles, 22 XML mocks, pathways, sample orders & accounts on `http://localhost:4000`, prints local dev TOTP hint to console).
2. **Terminal 2 — Next.js Frontend:** `cd PhysioSphere && npm install && NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1 npm run dev` (boots on `http://localhost:3000`).
3. **Verification Commands:**
   - Backend Typecheck & Tests: `cd PhysioSphere-Backend && npm run typecheck && npx vitest run`
   - Frontend Typecheck, Tests & Build: `cd PhysioSphere && npm run typecheck && npx vitest run && npm run build`

### Database Migrations (`001`–`005`)
Located under `PhysioSphere-Backend/src/database/migrations/` and tracked idempotently in `migrations` collection (`npm run migrate`).

### Deployment, Backup & Rollback Strategy
- **Environments:** Local (`dev:local` in-memory) -> Staging (`NODE_ENV=staging` + strict env validation + Razorpay Test Mode) -> Production (`Vercel main` + `Render main` + MongoDB Atlas Automated Snapshots).
- **Zero-Data-Loss Rollback:**
  - *Frontend:* Instant single-click **Rollback** to prior immutable Vercel deployment.
  - *Backend:* Render **Rollback** to prior verified build commit; schema migrations are additive (`$setOnInsert` / backward-compatible fields) so previous app code tolerates newly indexed fields.
  - *Database:* MongoDB Atlas continuous point-in-time snapshot restore prior to any destructive batch script.
