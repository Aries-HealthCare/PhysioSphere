# Volume 11 — System Testing & Functional Verification Report

**Document ID:** `PS-HB-VOL11` · **Version:** 1.1 · **Certification Date:** 2026-12-14  
**Verified Commits:** Frontend `PhysioSphere@105566fa073fa931919ba21d99d3a0704ce036bb` (+ dev branch `feat/website-form-standardisation-crm`) · Backend `PhysioSphere-Backend@cb4875dca78dca5d3f52012429249aaa6c56be73` (+ dev branch `feat/website-form-standardisation-crm`)  
**Confidentiality:** Internal Operational & QA Reference  

---

## Document Control & Table of Contents
1. [Executive Verification Summary](#1-executive-verification-summary)
2. [Automated Test Execution Results (2026-12-14 Fresh Run)](#2-automated-test-execution-results-2026-12-14-fresh-run)
3. [End-to-End Business Scenario Verification](#3-end-to-end-business-scenario-verification)
4. [Classification Summary Across Discovered Modules & Features](#4-classification-summary-across-discovered-modules--features)
5. [Discovered Defects & External Integration Gaps](#5-discovered-defects--external-integration-gaps)
6. [Cross-Browser, Device & Operational Readiness Assessment](#6-cross-browser-device--operational-readiness-assessment)

---

## 1. Executive Verification Summary

Verification for this operational handbook did **not** rely solely on static source inspection. Every major workflow was cross-checked through:
1. Automated source extraction across **2** repositories (**89** frontend Next.js `page.tsx` routes, **65** non-test React components, **53** Mongoose database models, **242** REST API endpoints across **38** v1 router mounts, and **25** RBAC roles).
2. Full fresh execution of **66 Vitest test suites (`173` total tests)** against `MongoMemoryReplSet` and `jsdom` after the final `main` merges (`cb4875d` / `105566f`).
3. Live Chromium browser walkthroughs on the isolated local stack (`http://localhost:3000` + `http://localhost:4000`, synthetic seeded data only — zero live payments, zero Atlas production reads/writes), expanding visual evidence to **`118` raw screenshots** plus **`12` annotated operational figures**.

---

## 2. Automated Test Execution Results (2026-12-14 Fresh Run)

| Repository / Layer | Command Executed | Scope | Result | Duration |
|---|---|---|---|---:|
| **Backend Automated Suites (`PhysioSphere-Backend`)** | `npx vitest run` | 42 test files (`unit`, `security`, `integration` `m0`–`m18`, `commerce v2`, `22-XML` & catalogue importers) | **42/42 files passed · 100/100 tests passed · 0 failed · 0 skipped** | 441.96s |
| **Frontend Automated Suites (`PhysioSphere`)** | `npx vitest run` | 24 test files (shells, RBAC nav, SEO/leads, Digital ID, Flight journey, exam CBT layouts, custom package & pricing UI) | **24/24 files passed · 73/73 tests passed · 0 failed · 0 skipped** | 4.45s |
| **Combined Verified Total (`main` v1.0 Baseline)** | Both repositories on clean `main` baseline | Full stack excluding external live vendor networks | **66/66 test files · 173/173 tests passed (100%)** | 446.41s |
| **Website Form Standardisation & CRM (`feat/website-form-standardisation-crm` Backend)** | `npm run typecheck && npm test` | All **43** backend test files including `website-form-standardisation-crm.test.ts` (4 integration tests) | **43/43 files passed · 104/104 tests passed · 0 failed · 0 skipped** | 439.11s |
| **Website Form Standardisation & CRM (`feat/website-form-standardisation-crm` Frontend)** | `npm run typecheck && npm run lint && npm test` | All **25** frontend test files including `LeadCaptureForm.test.tsx` (4 component/alias tests) + ESLint + `tsc --noEmit` | **25/25 files passed · 77/77 tests passed · 0 TypeScript/lint errors** | 4.46s |
| **Live 17-Route Form & CRM E2E (`dev:local` + `next dev`)** | `e2e_verify_all_17_forms.mjs` + Chrome DevTools QA | All **17** public routes (`200` + SEO/canonical/JSON-LD + `201` lead capture), 5 security gates, repeat merge, conflict review, zero-PII `/register/` prefill, Admin Bell deep-link & Light/Dark CRM drawer | **17/17 routes verified · 12 screenshots (`docs/screenshots/lead-forms/`)** | 13s + Browser QA |

*(Note: TypeScript `tsc --noEmit` across both repos and Next.js production `npm run build` across 103 static/dynamic routes also exited `0` immediately prior to `main` merge on commits `cb4875d` / `105566f`.)*

---

## 3. End-to-End Business Scenario Verification

| Scenario Verified | Verification Method | Key Assertion Confirmed | Status |
|---|---|---|---|
| **New Indian Student Consultation Offer (`₹999`)** | Automated (`m8-dynamic-pricing`) + Live UI (`fig-02`) | Verified `IN` student within 30d receives `₹999` (`₹600` off `₹1,599`); coupon `WELCOME-CONSULT-999` applied cleanly. | `Implemented and Verified` |
| **Existing Indian Student Consultation (`₹1,599`)** | Automated (`m8-dynamic-pricing`) + Live UI | Student past 30d window or already holding 1 redemption receives standard `₹1,599`. | `Implemented and Verified` |
| **International Student Flat Pricing (`$59 USD`)** | Automated (`m8-dynamic-pricing`) + Live UI | Billing outside India resolves `$59 USD` directly (no FX conversion of INR); Indian targeting Canada still receives INR. | `Implemented and Verified` |
| **Failed Payment Does Not Consume Promo** | Automated (`m8-dynamic-pricing`) | Aborted/failed payment leaves `PromotionRedemption` count unchanged (`0`). | `Implemented and Verified` |
| **Country Currency Override (`GB -> GBP`)** | Automated (`m8-mock-mapping`) + Live UI (`fig-04`) | Active override resolves override currency cleanly and rejects mismatched currency tampering (`400`). | `Implemented and Verified` |
| **Mock Test Access Models (`1` test, `5x2=10` attempts, `10` flexible credits, Full Library)** | Automated (`m8-mock-mapping-packages-discounts-e2e`) + UI (`fig-03`) | Purchasing mapped mock service unlocks only mapped exams; unrelated NPTE/CPTE/DHA exams return `403`. | `Implemented and Verified` |
| **Custom Package Automatic 5% Discount (`> ₹30,000`)** | Automated (`m8-*`) + Live Browser (`fig-06`) | Subtotal `₹19,999` shows `Add ₹10,001 more` (`0%`); adding `₹17,999` (`₹37,998`) unlocks `-5% (-₹1,899.9)`; exact `₹30,000` yields `₹0`. Higher tiers remain inactive. | `Implemented and Verified` |
| **Predefined Package Value & Savings Calculation** | Automated (`m8-mock-mapping`) + Live Browser (`fig-05`) | 3 services summing `₹44,997` at selling price `₹24,999` calculates `Student Saves ₹19,998 (44.4%)`; separate entitlements created on purchase. | `Implemented and Verified` |
| **Payment Duplicate Webhook Idempotency** | Automated (`m3`, `m9`, `m8`) | Re-delivering identical `payment.captured` webhook payload produces 0 duplicate orders, invoices, or entitlements. | `Implemented and Verified` |
| **22-XML Mock Test Importer & Case Preservation** | Automated (`m1`, `m10`) | Imports 22 real Moodle XML files (`3,195` total / `3,109` unique questions, `0` XXE declarations, `30` APC shared clinical cases per paper). | `Implemented and Verified` |
| **RBAC Role-Specific Workspaces & 403 Direct URL Guard** | Automated (`m3-role-workspaces`) + Live Browser (`02-rbac-workspaces/*`) | All 8+ workspaces render strictly scoped sidebars & KPIs; unauthorized URL/API routes return `403`. | `Implemented and Verified` |
| **Student Destination Switch (`CA -> AU`)** | Automated (`m6`) + Live Browser (`student-360-destination-dark.png`) | Switches active pathway & catalogue while preserving permanent `PS-ID`, orders, invoices, and past exam results. | `Implemented and Verified` |
| **Live Production Razorpay / Google Meet / SMTP / WhatsApp / B2** | Code + Schema Inspection only | Real credentialed third-party delivery could not be fired in isolated offline sandbox; marked `Integration Required` / `Configuration Required`. | `Integration Required` |

---

## 4. Classification Summary Across Discovered Modules & Features

The detailed per-component classification across all modules lives in [PhysioSphere-Feature-Coverage-and-Verification-Matrix.xlsx](../exports/xlsx/PhysioSphere-Feature-Coverage-and-Verification-Matrix.xlsx). Summary breakdown:

- **Implemented and Verified:** All core Admin & Student UI workspaces (Modules 01–20 + Master Service Catalogue + Mock Test Mapping + Multi-Currency Pricing + Predefined & Custom Package Builders + Automatic 5% Discount Engine), Public SEO pages (`37` sitemap URLs), and REST APIs verified via 173 automated tests + Chromium inspection.
- **Implemented but Not Fully Verified:** Physical cross-browser sweeps on desktop Safari, Firefox, and Edge (tested strictly on Chromium engine here), plus real Safe Exam Browser / mobile OS `FLAG_SECURE` screen-capture wrappers.
- **Partially Implemented:** Secondary/future country pathways (`DE`, `NZ`) exist in public marketing URLs / form dropdowns without seeded full mock test banks; `npm run lint` lacks non-interactive `.eslintrc.json`.
- **Configuration Required:** Production Razorpay webhook secret (`DEF-009`), MongoDB Atlas CIDR IP allowlist (`DEF-014`), Razorpay non-INR merchant currencies (`GAP-001`), optional higher discount tiers (`>50k`, `>75k`, `>1L` intentionally inactive pending Admin approval), and publishing `GLOBAL-1ON1-CONSULT` draft.
- **Integration Required:** Live Google Calendar / Meet OAuth consent & mentor account connection (`GAP-002`), Hostinger SMTP / Resend live API delivery (`GAP-003`), Meta WhatsApp Cloud API (`GAP-003`), Backblaze B2 private object storage credentials (`GAP-004`).
- **Not Implemented:** Embedded Phase 16 in-app field tooltip overlay & embedded `/admin/help/` / `/student/help/` Next.js pages (`GAP-006` — delivered as standalone HTML portals & JSON specs awaiting separate UI approval).
- **Blocked:** Production MongoDB Atlas direct queries from un-allowlisted dev workstation (`DEF-014`).
- **Deprecated:** Legacy 6-group 39-link flattened Admin sidebar (`DEF-003`), hardcoded dark-only Student Portal surfaces (`DEF-006`), and `/student/exams/` free unauthenticated mock access.

---

## 5. Discovered Defects & External Integration Gaps

Full 16-column defect records (`DEF-009`, `DEF-011`, `DEF-014`, `DEF-020`, `DEF-021`, `DEF-022`, `DEF-023` + `GAP-001`–`GAP-006` + historically resolved `DEF-001`–`DEF-019`) are documented in [FUNCTIONALITY_GAP_REGISTER.md](./FUNCTIONALITY_GAP_REGISTER.md).

**Three New Visual / Accessibility Defects Flagged During 2026-12-14 Handbook Capture (Unrepaired per Prompt Rule):**
1. **`DEF-021 (P2)`:** `/student/performance/` sub-card KPI numbers (`75%`, `50%`, etc.) render in pale near-white ink on Light Mode card backgrounds.
2. **`DEF-022 (P3)`:** `/student/custom-package/` Light Mode bundle discount summary line (`-₹1,899.9`) uses bright mint ink on a light background.
3. **`DEF-023 (P3)`:** `/student/performance/` contains 1 form field missing an explicit `id` or `name` attribute.

---

## 6. Cross-Browser, Device & Operational Readiness Assessment

- **Verified Viewports:** Desktop (`1440×900`), Tablet (`768×1024`), Mobile (`390×844`) all verified in Chromium with zero horizontal overflow (`scrollWidth === innerWidth`) across homepage, Admin Dashboard, and Student Portal.
- **Go-Live Gate Recommendation:** Platform business logic and UI are functionally certified for controlled staging/production use **once** external environment items (`DEF-009`, `DEF-014`, `GAP-001`–`GAP-004`), `GLOBAL-1ON1-CONSULT` publication review, and the 3 minor Light Mode contrast/a11y fixes (`DEF-021`–`DEF-023`) are scheduled via standard change approval.
