# Volume 01 — PhysioSphere Platform Overview

**Document ID:** `PS-HB-VOL01` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Application Versions:** Frontend `PhysioSphere@105566fa` · Backend `PhysioSphere-Backend@cb4875dc`  
**Owner:** PhysioSphere Executive & Platform Engineering · **Classification:** Internal & Stakeholder Reference  

---

## Document Control & Table of Contents
1. [Business Model & End-to-End Student Journey](#1-business-model--end-to-end-student-journey)
2. [Platform Ecosystem & Repository Architecture](#2-platform-ecosystem--repository-architecture)
3. [Implemented User Roles & Role-Specific Workspaces](#3-implemented-user-roles--role-specific-workspaces)
4. [Supported International Career Pathways vs Planned Pathways](#4-supported-international-career-pathways-vs-planned-pathways)
5. [Core Architectural & Commercial Principles](#5-core-architectural--commercial-principles)
6. [Handbook Volume Navigation](#6-handbook-volume-navigation)

---

## 1. Business Model & End-to-End Student Journey

**PhysioSphere** (`https://www.physiosphere.in`) is an enterprise international physiotherapy career management, regulatory guidance, examination preparation, and commercial service platform. It guides licensed and graduating physiotherapists through the complete lifecycle:

```text
Website Visitor -> Enquiry / Lead -> Counsellor Outreach -> Free Registration
-> Mandatory Email Verification -> Luxury Digital Student ID Issued
-> Destination Decision (Decided vs Not Decided) -> Career Goal Selection
-> Paid Consultation / Predefined Package / Custom Service Package
-> Razorpay Payment -> Automated Independent Service Entitlements
-> Documentation, HCPC SOP / CORU & Pathways -> Timed Licensure CBT Mocks
-> Professor Coaching & Google Meet Mentorship -> Licensing Readiness Progress
```

**Core Business Objectives Configured in Platform:**
- Capture and qualify organic and campaign leads without duplicate fragmentation.
- Offer **100% free student registration** paired with mandatory email verification (`PS-YYYY-XXXXXX` ID).
- Convert verified students via targeted onboarding (`Welcome Offer: ₹1,599 -> ₹999` or `$59 USD` International Consultation) and transparent standalone, predefined, and custom-built packages.
- Track an editable monthly revenue target (**initial default: `₹10,00,000` / 10,00,00,000 paise**) against real captured payments, invoices, refunds, and international country-wise intelligence.

---

## 2. Platform Ecosystem & Repository Architecture

| Application / Layer | Technology Stack | Hosting / Runtime | Scope & Route Count |
|---|---|---|---|
| **Public Website** | Next.js 15 (`App Router`), React 19, Tailwind v4, Three/R3F | Vercel (`https://www.physiosphere.in`) | `38` public marketing, country SEO, blog, book & auth routes; `37` indexed in `/sitemap.xml` |
| **Admin & Employee Dashboard** | Next.js 15 + Shared `.ps-portal` Light/Dark Theme Shell (`AdminPortalShell.tsx`) | Vercel (`/admin/*`) · Disallowed in `robots.txt` | `29` administrative & operational routes dynamically scoped by RBAC workspace |
| **Student Portal** | Next.js 15 + `StudentPortalLayout.tsx` + `DigitalStudentIdCard.tsx` + `FlightToYourFuture.tsx` | Vercel (`/student/*`) · Disallowed in `robots.txt` | `22` personalised student routes filtered by career destination & active entitlements |
| **Enterprise API Backend** | Node.js >=20, Express 4.21, TypeScript, Zod, Pino, `swagger-ui-express` | Render (`https://api.physiosphere.in`) | `28` domain modules, `38` `/api/v1` router mounts, `242` HTTP endpoints |
| **Database & Jobs** | MongoDB Atlas (Mongoose 8.13) + MongoDB Durable `BackgroundJob` Queue | MongoDB Atlas (`ReplicaSet` / `MongoMemoryReplSet` in dev/CI) | `53` Mongoose models + `5` migration index sets |
| **Object Storage & External APIs** | Backblaze B2 / S3 (`@aws-sdk/client-s3`), Razorpay, Google Calendar/Meet, SMTP/Resend, Meta WhatsApp | Cloud SaaS / Render Env Vars | Presigned document vault, HMAC webhooks, AES-256-GCM OAuth tokens |

![PhysioSphere Executive Overview](../screenshots/annotated/fig-01-super-admin-dashboard-annotated.png)
*Figure 01 — PhysioSphere Super Admin Executive Dashboard (`fig-01-super-admin-dashboard-annotated.png`, Capture 2026-12-14).*

---

## 3. Implemented User Roles & Role-Specific Workspaces

Unlike monolithic admin panels where every employee sees the entire system, `GET /api/v1/admin/me/workspace` (`workspace.service.ts`) computes a dedicated workspace, sidebar navigation tree, allowed routes, and dashboard KPIs dynamically from each employee's granted backend permissions and role keys (`25` seeded system roles in `src/constants/roles.ts`, plus unlimited custom roles):

| Workspace Type | Assigned Role Keys | Dedicated Sidebar & Capabilities | Restricted / Hidden Domains | Status |
|---|---|---|---|---|
| **Super Administrator** | `super_admin`, Hidden Owner (`isHiddenOwner`) | Complete Section 7 4-group, 20-item navigation covering Executive, Commerce & Exams, Operations, and Administration | None (Hidden Owner masked from staff listings) | `Implemented and Verified` |
| **Professor Workspace** | `professor`, `teacher` | Dashboard, My Students (assigned only), My Classes, Teaching Calendar, Study Materials & Plans, Question Bank (read), Exam Results, Student Performance, Consultation Sessions, Communications | Company finance, refunds, user/role permissions, system settings | `Implemented and Verified` |
| **Mentor Workspace** | `mentor`, `clinical_mentor` | Dashboard, Assigned Students, Student Journeys, Study Plans, 1:1 Consultations, Student Performance, Mentor Recommendations, Progress Reports, Communications | Financial ledgers, exam authoring/keys, role settings | `Implemented and Verified` |
| **Counsellor / Sales Workspace** | `counselor`, `country_counsellor`, `admission_manager`, `sales_executive`, `sales_manager` | Dashboard, My Leads & Pipeline, Country Guidance, Package Recommendations, Admissions, Conversion Reports, Communications | Unrelated student regulatory docs, refunds, exam configs | `Implemented and Verified` |
| **Finance Workspace** | `finance_manager`, `accountant` | Financial Overview, Orders & Payments, Pricing Matrix, Invoices, Refunds & Reconciliation, Financial Reports, Audit Logs | Question banks, exam answer keys, confidential student clinical notes | `Implemented and Verified` |
| **Examination Manager** | `examination_manager`, `question_author`, `clinical_reviewer` | Exam Dashboard, Mock Tests, Question Banks, Clinical Case Bank, XML Import Centre, Exam Configurations, Examination Builder, Attempts & Analysis | Financial transactions, user permissions, private KYC vault | `Implemented and Verified` |
| **Documentation Executive** | `documentation_executive`, `documentation_specialist`, `hcpc_reviewer`, `compliance_manager` | Dashboard, Assigned Students, Document Management, HCPC SOP Mapping, CORU Applications, Student Pathways, Communications | Finance/refunds, exam answer authoring, user settings | `Implemented and Verified` |
| **Support Desk** | `support_executive` | Dashboard, Open Support Tickets, Student Lookup, Communications | Payments/refunds, pricing edits, exam questions | `Implemented and Verified` |
| **Custom Role** | Any Admin-created `RoleModel` | Automatically assembled by filtering Section 7 navigation against the custom role's granted permissions | Any route/API without matching `requirePermission()` | `Implemented and Verified` |
| **Student Role** | `student` (`accountType: "student"`) | Personalised Student Portal (`/student/*`) tailored by country, decision status, goal & paid entitlements | Zero access to `/admin/*` or `/api/v1/admin/*` (`403 Forbidden`) | `Implemented and Verified` |

> **Workspace Coverage Note:** `content_manager`, `operations_admin`, `administrator`, `readonly_analyst`, and `student_relationship_manager` also exist in `roles.ts` and resolve cleanly through permission affinity (`counsellor`, `examination`, or `custom` dynamic permission-filtered workspace).

---

## 4. Supported International Career Pathways vs Planned Pathways

| Country | Code | Licensing Authority | Default Exam Scope | Seeded Pathway & Mock Status | Classification Status |
|---|---|---|---|---|---|
| **United Kingdom** | `UK` | `HCPC` | Document & Curriculum-Based (No written licensure MCQ) | Full seeded `PathwayTemplate`, HCPC Course Information Form (`UK-HCPC-CIF-ASSIST`), interactive **HCPC SOP Mapping Workspace**, Document Vault | `Implemented and Verified` |
| **Ireland** | `IE` | `CORU` | Qualification Recognition & Compensation Measure Workflow | Full seeded `PathwayTemplate`, interactive **CORU Case & Recognition Workspace** (`IE-CORU-RECOGNITION`) | `Implemented and Verified` |
| **United States** | `US` | `FSBPT` | `NPTE` (PhysioSphere CBT Simulation) | Full seeded `PathwayTemplate`, `3` imported NPTE XML mock banks (`225` Qs each), Coaching service, timed 5-section NPTE CBT interface | `Implemented and Verified` |
| **Canada** | `CA` | `CAPR` | `CPTE Written` (Written Theory Scope Only) | Full seeded `PathwayTemplate`, `3` imported CPTE XML mock banks (`100` Qs each), timed 2-column clinical vignette CBT interface | `Implemented and Verified` |
| **Australia** | `AU` | `APC` | `APC Written` (Cultural/Clinical Assessment CBT Simulation) | Full seeded `PathwayTemplate`, `6` imported APC XML mock banks (`120` Qs each across `30` multi-question `ClinicalCase` vignettes) | `Implemented and Verified` |
| **United Arab Emirates** | `AE` | `DHA`, `DOH`, `MOHAP` | `DHA Prometric` / `DOH Abu Dhabi` / `MOHAP UAE` | Full seeded pathways + `10` imported DHA XML mock banks (`150` Qs each) + PSV documentation service (`AE-DHA-PSV-FILE-PREP`) | `Implemented and Verified` |
| **Germany / New Zealand** | `DE`, `NZ` | Country-configurable | Admin-defined via Path & Step Builder | Public SEO landing page exists for Germany (`/germany-physiotherapy-recognition/`); `NZ` appears in dropdown lists. Full seeded pathways/mock banks require Admin authoring | `Partially Implemented` |

---

## 5. Core Architectural & Commercial Principles

1. **Billing Country vs Target Career Country Separation:** An Indian physiotherapist preparing for Canada (`CA / CAPR / CPTE`) still receives **Indian INR billing pricing** (`₹999` promo / `₹1,599` std, `18% GST`) unless their billing address/override dictates otherwise (`BR-04`).
2. **All Mock Tests Are Paid Products:** Unauthenticated or unpaid mock test attempts are blocked in backend route handlers (`BR-10`).
3. **Independent Service Validity:** Within any predefined or custom package, each service creates its own `Entitlement` document with independent `validFrom`, `validUntil`, and credits (`BR-09`).
4. **No Hardcoded Commercial Rules:** Revenue targets, discount thresholds (`> ₹30,000 -> 5%`), promotions, pricing tiers, country overrides, and packages are editable in MongoDB via the Admin Dashboard (`BR-05`–`BR-08`).
5. **Immutable Historical Purchase Snapshots:** Editing prices or mapped mock exams in the Master Catalogue never retroactively breaks active student purchases (`BR-14`).

---

## 6. Handbook Volume Navigation

- **Volume 01** (`01-platform-overview`): Business Model, Architecture & Roles *(this volume)*
- **Volume 02** (`02-admin-handbook`): Super Admin & Employee Dashboard Handbook
- **Volume 03** (`03-student-handbook`): Student Portal Complete User Guide
- **Volume 04** (`04-services-and-packages`): Services, Mock Mapping, Packages, Discounts & Entitlements
- **Volume 05** (`05-mock-tests-and-exams`): Mock Tests, 22-XML Import, Exam Configs & Analytics
- **Volume 06** (`06-leads-and-crm`): Lead Management, Student 360 CRM & Career Pathways
- **Volume 07** (`07-finance`): Authoritative Pricing, Razorpay, Invoices, Refunds & Reconciliation
- **Volume 08** (`08-professors-and-mentorship`): Faculty, Coaching, Appointments & Google Meet
- **Volume 09** (`09-technical-architecture`): Technical Stack, Security, RBAC, Integrations & DevOps
- **Volume 10** (`10-sop-and-troubleshooting`): Role SOP Checklists, Emergency Runbooks, FAQ & Glossary
- **Volume 11** (`11-testing-and-verification`): System Testing & Functionality Gap Register
- **Volume 12** (`12-quick-start`): Role-Based 5-Minute Quick Start Guides
