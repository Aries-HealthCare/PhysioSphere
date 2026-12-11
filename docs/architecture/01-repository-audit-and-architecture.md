# PhysioSphere Enterprise Platform — Phase 01 Repository Audit & Architecture

**Audit Date:** 2026-12-11  
**Development Branches:** `feat/enterprise-platform` (both `PhysioSphere` and `PhysioSphere-Backend`)  
**Status:** Phase 01 Complete (Milestone 1 in progress)

---

## 1. Existing Frontend Repository Audit (`PhysioSphere/`)

### 1.1 Technology Stack & Build Configuration
- **Framework:** Next.js `^15.3.0` (App Router, `trailingSlash: true`, `compress: true`, `poweredByHeader: false`)
- **UI & Graphics:** React `^19.1.0`, Tailwind CSS `^4.1.0`, Framer Motion `^12.6.0`, GSAP `^3.15.1`, Lucide React `^0.500.0`, Three.js `^0.175.0`, `@react-three/fiber` `^9.1.0`, `@react-three/drei` `^10.0.0`
- **Language & Tooling:** TypeScript `^5.8.2` (`strict: true`), Vitest `^3.1.0` + `@testing-library/react` `^16.3.0` + `jsdom` `^26.1.0`
- **Baseline Verification:** `npm run typecheck` passes cleanly; `npm test` passes **8 test files / 35 tests**.

### 1.2 Existing Routes & Reusable Components
- **Public Marketing & SEO Routes (29 app directories):**
  - Core: `/`, `/about-us/`, `/founder/`, `/contact/`, `/faq/`, `/books/`, `/resources/`, `/success-stories/`, `/editorial-policy/`, `/privacy-policy/`, `/terms-and-conditions/`, `/refund-policy/`
  - SEO Pillars & Tools: `/pathways/`, `/country-comparison/`, `/mock-tests/`, `/free-physiotherapy-career-evaluation/`, `/online-physiotherapy-exam-coaching-india/`, `/international-physiotherapy-careers/`, `/physiotherapy-licensing-abroad/`, `/blog/`, `/blog/[slug]/`
  - Country/Authority Landing Pages (9): `/dha-physiotherapy-exam/`, `/doh-haad-physiotherapy-exam/`, `/moh-physiotherapy-exam/`, `/npte-exam-preparation/`, `/cpte-canada-physiotherapy-exam/`, `/apc-australia-physiotherapy/`, `/hcpc-registration-physiotherapy/`, `/coru-registration-physiotherapy/`, `/germany-physiotherapy-recognition/`
  - Existing API Route: `/api/leads/route.ts`
- **Reusable Components & Assets:**
  - `BrandMark` (`/images/physiosphere-logo.webp`), `Header`, `PageShell`, `LuxuryPrimitives`, `CinematicSection`, `TiltCard`, `CountryFlag`, `Landmarks`, `SmartEnquiryForm`, `MockTestLab`, `AnalyticsProvider`, `src/lib/seo.ts`, `src/lib/structuredData.ts`, `src/lib/contact.ts`, `src/data/pathways.ts`.
  - **Design Tokens (`src/app/globals.css`):** Obsidian/Midnight Navy (`#060d1a`, `#071b30`), Metallic Gold (`#d4af37`, `#e2b765`, `#ffe5a0`), Cyan/Sky (`#38bdf8`, `#0284c7`), Porcelain (`#f8fafc`), `btn-gold`, `btn-cerulean`, `glass-obsidian`, `glass-sapphire-card`, `prefers-reduced-motion` support.

### 1.3 Architectural Limitations & Security Vulnerabilities Identified
1. **No Persistent Database or Standalone Backend:**
   - `src/app/api/leads/route.ts` uses in-memory `Map` instances (`ipHitLog`, `recentLeadFingerprints`) for rate limiting and deduplication, which reset on serverless cold starts, and falls back to `direct_handoff_required` when `LEADS_WEBHOOK_URL` / `LEADS_STORAGE_PATH` are unset.
2. **No Authentication, RBAC, or Portal Sessions:**
   - No Student Portal (`/student/`), Admin Portal (`/admin/`), JWT/cookie session management, MFA, or role-based access control existed prior to M1.
3. **Security Header Gaps:**
   - `next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`, but has no Content-Security-Policy (CSP) or authenticated backend CORS/CSRF posture yet.
4. **Scope Alignment Note (APC Theory-Only):**
   - `src/data/pathways.ts` line 192 currently states `"Focused APC written & clinical preparation mentorship"`. Per Section 19 of the enterprise specification, PhysioSphere APC preparation scope is **theory only** unless clinical assessment is explicitly approved and implemented. Flagged for copy alignment in Milestone 2 while preserving existing test assertions.
5. **No CI/CD Workflows or Vercel Config:**
   - Neither `.github/workflows` nor `vercel.json` currently exists in `PhysioSphere/`.

---

## 2. Target Split-Deployment Architecture

```text
+-----------------------------------+        HTTPS + Bearer JWT + HttpOnly Refresh Cookie        +---------------------------------------+
|  PhysioSphere (Next.js 15 App)    | <----------------------------------------------------------> |  PhysioSphere-Backend (Express + TS)  |
|  Hosted on Vercel                 |        Strict Origin CORS (No Wildcard Credentials)        |  Hosted on Render / Railway / Fly     |
|  - Public Website & SEO Pages     |                                                              |  - /api/v1/* REST Endpoints           |
|  - /student/* Student Portal      |                                                              |  - /health/live, /health/ready        |
|  - /admin/* Admin CRM Portal      |                                                              |  - Server-Authoritative Exam Timer    |
+-----------------------------------+                                                              |  - Razorpay Webhooks & Entitlements   |
                                                                                                   |  - MongoDB Durable Background Jobs    |
                                                                                                   +-------------------+-------------------+
                                                                                                                       |
                                                                                                     TLS SRV / Private Storage SDK
                                                                                                     +-----------------+-----------------+
                                                                                                     |                                   |
                                                                                                     v                                   v
                                                                                    +---------------------------------+   +-----------------------------+
                                                                                    |  Existing MongoDB Atlas Cluster |   |  Private S3 / R2 Bucket     |
                                                                                    |  - physiosphere_development     |   |  - Student Identity & Docs  |
                                                                                    |  - physiosphere_staging         |   |  - Expiring Signed URLs     |
                                                                                    |  - physiosphere_production      |   |  - Never public / ephemeral |
                                                                                    +---------------------------------+   +-----------------------------+
```

- **Repository Layout:**
  - `PhysioSphere/` — Independent Next.js 15 frontend repo (Vercel-compatible).
  - `PhysioSphere-Backend/` — Independent Node.js/TypeScript Express backend repo (Render/Docker-ready).
- **Primary Database:** Existing MongoDB Atlas cluster with environment-isolated database names:
  - `physiosphere_development`
  - `physiosphere_staging`
  - `physiosphere_production`

---

## 3. 18-Phase Dependency Matrix & 5-Milestone Delivery Plan

| Milestone | Phases | Core Modules & Deliverables | Upstream Dependencies | Verification Gate |
|---|---|---|---|---|
| **M1** | **01–04** | Repo Audit, Standalone `PhysioSphere-Backend`, MongoDB Atlas Connection & Migrations, 13-Role RBAC Seed, Student Registration (`PS-YYYY-XXXXXX`), Email Verification, JWT+Refresh Rotation, Admin TOTP MFA, Leads Persistence, Frontend `apiClient`, `AuthContext`, `/register/`, `/login/`, `/verify-email/`, `/forgot-password/`, `/reset-password/`, `/student/`, `/admin/` shells | None (Foundation) | Backend `typecheck` + `build` + unit/integration/security tests (`mongodb-memory-server`); Frontend `typecheck` + `test` (35 existing + new M1 tests) + `next build` |
| **M2** | **05–08** | 3D Digital Student ID (QR opaque verification), Country Discovery & Comparison, Paid Country Selection Consultation, XYFlow Dynamic Pathway Engine & Admin Visual Pathway Builder, Private Document Vault (S3/R2 signed URLs), HCPC SOP Mapping Workspace & CORU Assistance | M1 Auth, RBAC, User/Student models | Pathway DAG cycle prevention, SOP grounded evidence tests, private storage access-control tests, 3D ID reduced-motion & QR opacity tests |
| **M3** | **09–12** | Service/Package/Regional Pricing (`₹` & `$`), Razorpay Order/Webhook/Entitlements/Invoices/Refunds, Question Bank & Clinical Case Bank + Approval Workflow, Mock Examination Builder, 6 Authentic CBT Interfaces (NPTE, DHA, DOH, CPTE Written, APC Written, MOHAP), Server-Authoritative Timer, Autosave & Scoring Engine | M1 Auth, M2 Pathways | Idempotent webhook/duplicate-payment/refund tests, timer refresh/clock-tamper/timeout/section-lock/answer-confidentiality tests, all 6 CBT UI tests |
| **M4** | **13–15** | Performance Analytics & Explainable Readiness Engine, Intelligent Study Planner, Admin 360° Student CRM, Mentor Guidance (student-visible vs confidential internal notes), ₹10L Revenue Command Centre, Notifications, Support Tickets, Reports, MongoDB Durable Background Jobs | M1–M3 Data & Exam Attempts | Financial KPI accuracy, internal-note isolation tests, durable job leasing/retry/dead-letter tests |
| **M5** | **16–18** | Render & Vercel Production Config, Cloudflare DNS/HTTPS Docs, GitHub Actions Path-Triggered CI/CD, Official Exam Reference Verification Matrix, Security & Accessibility (WCAG 2.2 AA) Audit, Staging Deployment & Certification Matrix | M1–M4 Complete | Full E2E regression, security penetration checks, CI dry runs, owner staging sign-off |

---

## 4. Explicit External Dependencies & Blockers (Tracked Outside Code)

| Item | Purpose | Current Status | Handling in M1 |
|---|---|---|---|
| `MONGODB_URI` | Connect to owner's existing MongoDB Atlas cluster | Not set in local environment | Validated strictly at runtime in `env.ts`; automated tests use `mongodb-memory-server` replica set |
| `Physiosphere assistance at various levels.xlsx` | Official initial service catalogue & limitations | Not present in workspace | Built reusable `.xlsx` CLI importer (`src/scripts/import-service-catalogue.ts`); M2 seeds await workbook or draft confirmation |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Live/test Razorpay checkout & webhook verification | Not set | Configured in `.env.example` & `payment.ts`; implemented in M3 |
| `EMAIL_PROVIDER` / `EMAIL_API_KEY` | Transactional verification & reset emails | Not set | Uses `console` transporter in dev and `memory` outbox in tests; supports Resend API in production |
| `STORAGE_*` (S3/R2) | Private student document storage | Not set | Configured in `.env.example` & `storage.ts`; implemented in M2 |
