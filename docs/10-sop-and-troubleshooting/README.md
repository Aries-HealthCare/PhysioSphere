# Volume 10 — Standard Operating Procedures, Troubleshooting, FAQ & Glossary

**Document ID:** `PS-HB-VOL10` · **Version:** 1.0 · **Publication Date:** 2026-12-14  

---

## Document Control & Table of Contents
1. [Daily, Weekly & Monthly Role-Specific SOP Checklists](#1-daily-weekly--monthly-role-specific-sop-checklists)
2. [Emergency & Incident Runbooks](#2-emergency--incident-runbooks)
3. [Master Troubleshooting Index](#3-master-troubleshooting-index)
4. [Frequently Asked Questions (Admins & Students)](#4-frequently-asked-questions-admins--students)
5. [Platform Glossary](#5-platform-glossary)

---

## 1. Daily, Weekly & Monthly Role-Specific SOP Checklists

### 1.1 Super Administrator
- **Daily:** Review **Executive Dashboard** (`/admin/`) Revenue vs Monthly Target (`₹10,00,000`), Pending Payments (`0` stuck orders), Unverified Students counter, and Open Escalated Support Tickets.
- **Weekly:** Audit Promotion redemptions (`WELCOME-CONSULT-999`), review Lead Conversion funnel drop-offs, inspect **System Health** dead-letter jobs, review **Audit Logs** (`/admin/audit-logs/`) for critical role/destination/refund changes.
- **Monthly:** Reconcile Net Collections against GST Invoices & Refunds (`/admin/refunds/`), calibrate next month's Business & Employee Targets (**Edit Targets**), review Draft Services/Packages awaiting publication, and verify staff MFA & active sessions.

### 1.2 Operations Administrator (`administrator` / `operations_admin`)
- **Daily:** Process **Student Verification** queue (`/admin/students/verification/`), clear blocked Student Pathways milestones, handle **Support Tickets** escalations.
- **Weekly:** Verify **Document Reviews** & **HCPC/CORU** turnaround SLAs, update tags/segments (`/admin/students/segments/`).
- **Monthly:** Clean up inactive leads, review country capacity distribution, audit employee account status.

### 1.3 Counsellor / Sales Executive (`counselor` / `sales_executive`)
- **Daily:** Open **Counsellor Workspace** -> clear all *Follow-Ups Due Today*, call new website leads (`New` -> `Contacted` -> `Qualified`), log call summary & next follow-up date in Slide-Over Drawer.
- **Weekly:** Audit *Registered-Not-Purchased* students (guide eligible Indian students to ₹999 Welcome Consultation Offer); review *Future Prospects* follow-up queue.
- **Monthly:** Review individual conversion rate and monthly counselling target attainment under **Conversion Reports**.

### 1.4 Professor & Clinical Mentor (`professor` / `mentor`)
- **Daily:** Check **Teaching Calendar / Appointments** for upcoming Google Meet consultations & coaching classes; post written **Mentor Guidance** summaries after every completed session and mark session `Completed` (consumes credit accurately).
- **Weekly:** Review assigned students' **Examination Results & Readiness Analytics** (`/admin/analytics/?tab=readiness`), update weekly **Study Plans** focusing on weak clinical topics.
- **Monthly:** Audit coaching cohort completion rates and flag at-risk students via Intervention Centre.

### 1.5 Finance Manager & Accountant (`finance_manager` / `accountant`)
- **Daily:** Reconcile `pending`/`created` orders against Razorpay Dashboard (`/admin/commerce/?tab=payments`); process approved **Refunds** (`/admin/refunds/`).
- **Weekly:** Audit sequential Invoice numbering & GST split accuracy (`/admin/invoices/`); verify zero anomalous discounts or currency mismatches.
- **Monthly:** Export Revenue, GST Tax, Refund & Net Settlement CSV/Excel ledger (`/admin/revenue/`) for accounting close and CA filing.

### 1.6 Examination Manager (`examination_manager`)
- **Daily:** Monitor **Exam Security Integrity Desk** (`/admin/exam-configurations/`) for flagged attempts; verify live CBT session feedback.
- **Weekly:** Review new Question Bank & Clinical Case submissions waiting `approved` / `published` sign-off; validate XML import batch logs.
- **Monthly:** Inspect item discrimination / time-per-question stats across NPTE, CPTE, APC & DHA banks; update Master Service `mockTestConfig` mappings cleanly as new papers publish.

### 1.7 Documentation Executive (`documentation_executive` / `hcpc_reviewer`)
- **Daily:** Clear **Document Reviews** queue (`/admin/compliance/?tab=documents`); approve clean academic/KYC files or issue clear `Correction Required` guidance.
- **Weekly:** Process UK **HCPC SOP Mapping** reviews and Ireland **CORU** recognition dossiers.
- **Monthly:** Track overdue student submissions and notify assigned mentors.

### 1.8 Support Executive (`support_executive`)
- **Daily:** Triage `Open` and `High/Urgent` tickets (`/admin/support/`); assist students with email verification resends, Digital ID rotation, and payment receipt lookups.
- **Weekly:** Review repeat confusion points and update internal FAQ responses; escalate code/infrastructure bugs with Request IDs.
- **Monthly:** Track average ticket resolution SLA and category trends.

### 1.9 Technical Administrator
- **Daily:** Check **System Health** (`/admin/system-health/` — DB ping latency, Dead-Letter job count, Integration configuration status).
- **Weekly:** Verify automated MongoDB Atlas snapshots, check Render/Vercel deployment logs, verify TLS/CORS boundaries and security headers.
- **Monthly:** Dependency audit, credential rotation check (`JWT_*`, Razorpay, B2, Google OAuth, SMTP), and verification of `npm test` + `npm run build` on latest staging commits.

---

## 2. Emergency & Incident Runbooks

| Emergency Scenario | Immediate Action Steps |
|---|---|
| **Unauthorized Access / Compromised Staff Account** | 1. Open **Admin Management** -> click **Suspend Account** & **Revoke All Sessions** immediately.<br/>2. Inspect **Audit Logs** (`/admin/audit-logs/`) filtering by actor ID.<br/>3. Rotate external tokens if the staff member held sensitive credentials. |
| **Captured Razorpay Payment Missing Student Entitlement** | 1. Locate Order in `/admin/commerce/?tab=payments`. Confirm Payment captured in Razorpay Dashboard.<br/>2. Click **Reconcile / Verify** on pending Order.<br/>3. Verify Invoice & Entitlements appear in **Student 360** -> Check **System Health** for webhook failures (`DEF-009` if webhook secret unset). |
| **Incorrect Service Price or Discount Published Live** | 1. Immediately **Deactivate** the service/promotion in `/admin/commerce/?tab=services` or **Auto Discount Rules**.<br/>2. Correct pricing, verify all 3 persona tabs in **Live Preview**, and re-publish.<br/>3. Issue partial refunds/credit adjustments ONLY for affected orders made during the window. |
| **Broken Production Deploy** | 1. Trigger instant **Rollback** on Vercel (Frontend) or Render (Backend).<br/>2. Do NOT run destructive DB drops — schema migrations are backward-compatible. |

---

## 3. Master Troubleshooting Index

| Symptom / Error Message | Likely Cause | Exact Resolution |
|---|---|---|
| `Sign-in failed. Please verify your network connection` | Frontend `NEXT_PUBLIC_API_BASE_URL` pointing to wrong port/domain or API CORS mismatch | Verify `NEXT_PUBLIC_API_BASE_URL` matches backend + add frontend exact origin to `CORS_ALLOWED_ORIGINS` (no trailing `/`). |
| Student receives `403 Forbidden` launching Mock Test | Entitlement expired (`validUntil` passed), `remainingCredits == 0`, country mismatch, or mock not mapped in `mockTestConfig` | Check **Student 360 -> Active Services / Entitlements** (`?tab=custom_packages` or entitlements view); confirm `mappedExamIds` includes the exam ID or extend validity if authorised. |
| `Please check your inbox to verify your email before logging in` | Student hasn't clicked `/verify-email?token=...` or 1-hour link expired | Student clicks **Resend Verification Email**; Admin can inspect in `/admin/students/verification/` and check **System Health** email delivery logs. |
| Custom Package above `₹30,000` shows `0%` discount | Order subtotal is **exactly `₹30,000`** (`>` strictly required), billing country isn't `IN`, currency isn't `INR`, or `Tier #1` was deactivated | Add service exceeding `₹30,000` (e.g. `₹30,001+`), confirm student billing country is India (`IN`), and confirm Tier #1 `isActive: true` in **Auto Discount Rules**. |
| Consultation shows *"Meeting link pending / Not configured"* | Mentor has not connected Google Calendar OAuth OR `GOOGLE_OAUTH_CLIENT_*` unset on backend | Have assigned mentor click **Connect Google Calendar** in **Professors & Mentorship** (`Volume 08 §2`). |
| Employee sees `403 Restricted Workspace` on Admin page | Role permissions changed or user typed an Admin URL outside their role scope | Normal RBAC security behaviour (`BR-15`). Grant required permission under **Role Management** if genuinely needed, then refresh session. |

---

## 4. Frequently Asked Questions (Admins & Students)

- **Q1: Is student registration free? Are mock tests free?**  
  Registration & your Digital Student ID (`PS-YYYY-XXXXXX`) are **100% free**. All mock tests and clinical consultations (except browsing the portal & countries) are **paid services** (`BR-01`, `BR-10`).
- **Q2: Why does an Indian student targeting Canada pay in ₹ INR instead of CAD/USD?**  
  Market pricing is determined by validated **billing country** (`India -> INR`), independent of career destination (`Canada`). International students outside India pay flat USD (or active country override) (`BR-04`).
- **Q3: If a student's 30-day Consultation inside a bundle expires, do their 180-day Mock Tests expire too?**  
  **No.** Each service inside Predefined and Custom Packages maintains an independent `Entitlement` record and expiry timestamp (`BR-09`).
- **Q4: If Admin raises a Mock Test service price today, does it affect students who bought it yesterday?**  
  **No.** Invoices, Orders, and Entitlements preserve immutable purchase-time snapshots (`BR-14`).
- **Q5: Why did our ₹50,000 Custom Package receive 5% instead of 10%?**  
  Because only Tier #1 (`> ₹30,000 -> 5%`) is active initially; Tiers #2–#4 (`10%`, `15%`, `20%`) ship **Inactive** until explicitly approved & enabled by Super Admin in `/admin/commerce/?tab=discounts`.
- **Q6: How does the 3D Digital ID QR protect student privacy?**  
  Scanning the QR visits `/verify-id/` and shows only public membership verification (`PS-ID`, Name, Verified status, Issue date) — never phone, email, address, or uploaded KYC files.

---

## 5. Platform Glossary

| Term | Meaning in PhysioSphere |
|---|---|
| **Billing Country** | Country used to determine customer currency, regional price row, discount rule eligibility, and tax policy (`IN` vs International). |
| **Target Career Country** | Intended physiotherapy destination (`UK`, `IE`, `US`, `CA`, `AU`, `AE`) governing pathways, mock exam libraries, and isolated catalogues. |
| **BPS (Basis Points)** | Internal financial integer scale (`100 bps = 1%`; `1800 bps = 18% GST`). Shown cleanly as `%` to non-technical Admins. |
| **Minor Units** | Lowest integer currency denomination (`paise` for INR, `cents` for USD/GBP/CAD/AUD/EUR, `fils` for AED) preventing floating-point rounding drift. |
| **Entitlement** | Individual student access record granting mapped exams, credits, sessions, validity dates, and portal sidebar features (`EntitlementModel`). |
| **Validity Start Trigger** | Rule dictating when validity countdown begins (`confirmed_payment`, `admin_activation`, `first_use`, `scheduled_start`). |
| **SOP Mapping (UK)** | HCPC Standards of Proficiency evidence-mapping workspace aligning transcripts & experience docs cleanly. |
| **CORU (Ireland)** | Irish health & social care professions regulator; tracked via `CoruCase` dossier workflow. |
| **Hidden Platform Owner** | Elevated executive oversight identity (`isHiddenOwner: true`) invisible in regular employee, mentor, and consultation listings. |
