# Volume 02 — Super Admin & Admin Dashboard Handbook

**Document ID:** `PS-HB-VOL02` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Verified Commits:** `PhysioSphere@105566fa` · `PhysioSphere-Backend@cb4875dc`  

---

## Document Control & Table of Contents
1. [Admin Authentication, Security & Session Management](#1-admin-authentication-security--session-management)
2. [Shared Application Shell, Themes, Global Search & Quick Actions](#2-shared-application-shell-themes-global-search--quick-actions)
3. [Super Admin Executive Overview Dashboard & KPI Reference](#3-super-admin-executive-overview-dashboard--kpi-reference)
4. [Role-Specific Employee Workspaces (8 Built-in + Custom Roles)](#4-role-specific-employee-workspaces-8-built-in--custom-roles)
5. [Admin Management & Role Management Procedures](#5-admin-management--role-management-procedures)
6. [Business Operations & System Administration Modules](#6-business-operations--system-administration-modules)

---

## 1. Admin Authentication, Security & Session Management

All administrative and employee accounts sign in via `/login/` backed by `POST /api/v1/auth/login`.

### Mandatory Security Rules
- **Password Policy (`auth.validation.ts`):** Minimum 8 characters containing uppercase, lowercase, numeric digit, and special character; hashed via `bcryptjs`. Plaintext passwords are **never** stored or retrievable by Super Admins.
- **Mandatory TOTP MFA (`privileges/roles.ts`):** All 25 employee/admin roles have `requiresMfa: true`. First-time admins scan an `otpauth://` QR code into Google Authenticator / Authy and store hashed single-use recovery codes (`sha256Hex`). Subsequent logins require a valid 6-digit TOTP or single-use recovery code (`POST /api/v1/auth/mfa/verify`).
- **Session Lifecycle (`SessionModel`, `apiClient.ts`):**
  - Short-lived **JWT Access Token** (`15m`, stored strictly in browser memory — never `localStorage` — preventing XSS token theft).
  - Rotating **HttpOnly SameSite Refresh Cookie** (`7d`). Concurrent client requests coalesce through `refreshSessionSingleFlight()`, preventing false refresh-reuse lockouts.
  - Password reset (`POST /api/v1/auth/forgot-password` -> `reset-password`, 30m expiry) and Admin session revocation (`POST /api/v1/admin/users/:id/revoke-sessions`) immediately invalidate all active sessions across all devices.
- **Hidden Platform Owner (`isHiddenOwner`):** Configured via `HIDDEN_OWNER_EMAIL` (`ariesxpert@gmail.com` / Akshay Patel). Masked from public/mentor/counsellor and standard employee directory queries so oversight remains unobtrusive.

---

## 2. Shared Application Shell, Themes, Global Search & Quick Actions

Implemented in `PhysioSphere/src/components/admin/AdminPortalShell.tsx` and verified in Light, Dark, and Auto (System) modes:

| Shell Element | Behaviour & Controls | Keyboard / Shortcut | Theme Tokens |
|---|---|---|---|
| **Branding & Workspace Pill** | Displays PhysioSphere Owl + Graduation Cap logo (`BrandMark`), active workspace title/subtitle (e.g., *Super Admin · Platform Control*), and collapsible chevron toggle (`localStorage` persisted). | Collapse button `<` | Navy `#142D4C` (Light) / `#101B2B` (Dark) |
| **Sidebar Navigation (`Section 7`)** | Super Admin shows exact **4 Collapsible Groups / 20 Items**: **Executive Workspace** (Dashboard, Lead Management, Student Management, Paths & Steps), **Commerce & Examinations** (Packages & Services, Mock Tests, Exam Configurations, Payments & Pricing, Invoices, Refunds & Reconciliation), **Business Operations** (Professors & Mentorship, Reports & Analytics, Communications, Support Tickets), **Administration** (Admin Management, Role Management, Website Content, System Health, System Settings, Audit Logs). Includes live sidebar filter input + permission counters. | Type in *Filter navigation...* | Highlighted `#B89A58` gold (Light) / `#C7AA68` (Dark) |
| **Global Header & Breadcrumbs** | Displays current page title, breadcrumb path, Global Search input, **Command Palette** button, permission-filtered **+ Quick Action** menu, Notification bell (counter badge), Contextual Help (`?`), Theme Switcher (`Light` / `Dark` / `System`), and signed-in Profile menu (Avatar/Initials, real name, designation, active role, Logout). | **`Cmd/Ctrl + K`** toggles Command Palette (`GET /api/v1/admin/search`) | `#FFFFFF` header (Light) / `#101B2B` (Dark) |
| **Quick Actions (`+ Quick Action`)** | Filters shortcuts dynamically by backend permissions: *Add New Student*, *Add Enquiry / Lead*, *Create Service / Package*, *Import XML Mock Test*, *Create Mock Exam*, *Provision Employee*. | Click `+ Quick Action` dropdown | Gold primary CTA button |
| **Mobile & Tablet Drawer** | Slides sidebar smoothly as an overlay drawer at `<= 1024px` (`768px` tablet & `390px` mobile verified `0px` horizontal overflow). | Top-left hamburger icon | Full dark/light contrast |

---

## 3. Super Admin Executive Overview Dashboard & KPI Reference

**Location:** `Admin Dashboard -> Dashboard (/admin/)` (`src/app/admin/page.tsx`, `dashboard.routes.ts`)  
**Design Principle:** Technical stack traces and audit event logs are **excluded** from the Executive Dashboard and placed exclusively under **System Health** and **Audit Logs**.

![Annotated Super Admin Dashboard](../screenshots/annotated/fig-01-super-admin-dashboard-annotated.png)
*Figure 01 — Annotated Super Admin Executive Overview Dashboard (`fig-01-super-admin-dashboard-annotated.png`).*

### Global Dashboard Filters
Affect KPIs, funnel, and charts consistently (`GET /api/v1/dashboard/admin?range=...`):
- **Date Ranges:** `Today`, `Yesterday`, `7d` (Weekly), `30d` (Monthly), `90d` (Quarterly), `365d` (Yearly), `Custom` (`from`/`to` dates) + previous-period comparison deltas.
- **Dimensions:** *Destination Country* (`UK`, `IE`, `US`, `CA`, `AU`, `AE`), *Residence Country*, *Licensing Authority*, *Examination*, *Lead Source*, *Reporting Currency* (`INR Eq.` or native currency).

### Complete KPI & Visualisation Reference

| KPI / Visualisation | Definition & Exact Calculation Formula | Backend Data Source | Update Frequency & Filters | How to Interpret & Investigate Anomalies |
|---|---|---|---|---|
| **Total & Verified Students** | Count of `StudentProfile` records created in window + `emailVerified: true` subset | `StudentProfileModel`, `UserModel` | Real-time on query; respects Date & Country filters | Low verified ratio (`< 60%`) signals SMTP delivery failure or spam filtering; check **System Health** Dead-Letter Queue. |
| **Active Enrolments & Decided Students** | Students with `destinationDecision: "decided"` vs `"not_decided"` + at least 1 `active` `Entitlement` | `StudentProfileModel`, `EntitlementModel` | Real-time | Tracks onboarding conversion from undecided browsers into active country pathways. |
| **Total Revenue (INR Eq.) & Collections** | Sum of `Payment.amountMinorUnits` (`status: "captured"`) minus `Refund` totals = **Net Collections**. Separates INR & USD; `INR Eq.` converts non-INR only using documented reporting FX rate in `dashboard.service.ts` | `PaymentModel`, `RefundModel`, `OrderModel` | Real-time upon signature/webhook capture | Cross-check discrepancies against **Invoices** (`/admin/invoices/`) and **Refunds & Reconciliation** (`/admin/refunds/`). |
| **Pending Payments & Est. Operating Profit** | Count/sum of `Order.status: "created" | "pending"` + Revenue minus recorded expenses/refunds | `OrderModel`, `PaymentModel` | Real-time | Spike in Pending Orders indicates abandoned Razorpay modals or webhook delay (`DEF-009` if webhook secret missing). |
| **Monthly Business Revenue Target (`₹10,00,000`)** | `Collected INR Minor / targetMinorUnits * 100%` against `SystemSettingModel` key `monthly_revenue_target_inr_minor` (plus Weekly Leads, Monthly Registrations, Consultations, Mock Sales, Package Sales) | `SystemSettingModel`, `PaymentModel`, `LeadModel`, `OrderModel` | Real-time; click **Edit Targets** modal to adjust live | Compare *Remaining Target* and *Required Daily Run-Rate* against active counsellor follow-up throughput. |
| **Revenue Trend (Area/Bar Combo)** | 6-month / windowed gross collections vs order volume (`ComboRevenueChart`) | `OrderModel`, `PaymentModel` | Real-time aggregation | Validates seasonality and promotional campaign uplift. |
| **Worldwide Country Intelligence (Donut & Map)** | Splits **Target Career Destination** separately from **Student Country of Residence / Billing** | `StudentProfileModel`, `OrderModel` | Respects Dimension filters | Never conflates India-resident candidates targeting Canada (`CA`) with Canadian-billed revenue. |
| **Lead & Registration Funnel** | Website Enquiries -> Total Leads -> Qualified -> Registered -> Verified -> Paid Conversion Rates | `LeadModel`, `UserModel`, `OrderModel` | Real-time | Drop between *Registered* and *Paid* signals consultation welcome-offer or pricing friction. |
| **Student Pathway Progress Bars** | Aggregated milestone completion across Registration, Verification, Destination, Docs, Credentialing, Exam Prep | `StudentPathwayModel` | Real-time | Low completion % highlights documentation bottlenecks in **Paths & Steps -> Document Reviews**. |
| **Operational Priorities Rail** | Live actionable counts: Unverified students, Pending docs, Open consultations, Expiring packages, Open support tickets | Multiple models (`admin/counters`) | Synced automatically across routes | Every row links directly to its resolution queue. |

---

## 4. Role-Specific Employee Workspaces (8 Built-in + Custom Roles)

Verified visually (`screenshots/raw/02-rbac-workspaces/*.png`) and via automated security tests (`m3-role-workspaces-and-custom-roles.test.ts`):
- Any attempt by an employee without the matching permission to visit an unauthorized URL (e.g., Counsellor visiting `/admin/roles/` or `/admin/refunds/`) renders an immediate **`403 Restricted Workspace`** screen in `AdminPortalShell` AND returns **`HTTP 403 FORBIDDEN`** from backend routes.
- Creating a **Custom Role** in `/admin/roles/` assigns its `custom` dynamic workspace automatically by filtering Section 7 navigation groups through `filterGroupsByPermissions()`.

*(Detailed step-by-step daily checklists per role appear in Volume 10 and Training Materials.)*

---

## 5. Admin Management & Role Management Procedures

### Procedure 02-A: Creating an Employee Account & Restricting Country/Student Scope
- **Purpose:** Onboard a staff member with strict least-privilege roles, country scope, and mandatory MFA.
- **Required Role:** `Super Admin` or role holding `users:manage`.
- **Prerequisites:** Target Role exists under **Role Management** (`/admin/roles/`).
- **Navigation Path:** `Admin Dashboard -> Administration -> Admin Management (/admin/admin-management/)`.
- **Step-by-Step Instructions:**
  1. Click **+ Invite / Create Employee**.
  2. Enter *Employee Name*, *Work Email*, *Employee ID* (e.g., `EMP-0042`), *Username*, *Department*, and *Designation*.
  3. Select one or more *Roles* (`Counsellor`, `Professor`, `Mentor`, `Finance Manager`, `Examination Manager`, `Documentation Executive`, `Support Executive`, or a Custom Role).
  4. Under *Country Scope Restrictions*, check only authorised country codes (e.g., `CA`, `UK`). Leave empty only for global executives/super admins.
  5. For `Professor` / `Mentor` accounts, optionally select *Assigned Students* or assign via **Professors & Mentorship** later.
  6. Submit form (`POST /api/v1/admin/users`). PhysioSphere emails a secure account activation/password-setup link (`VerificationToken`) and flags `mfaRequired: true`.
- **Field Reference Table:**

| Field | Description | Required | Allowed / Format | Default | Validation / Business Impact |
|---|---|---:|---|---|---|
| `fullName` | Staff member display name | Yes | 2–120 chars | — | Appears in global header, consultations, and audit logs |
| `email` | Unique corporate login email | Yes | Valid email | — | Unique across `users`; triggers invite link |
| `employeeCode` | HR / internal identifier | No | Alphanumeric (e.g. `EMP-0042`) | Auto/blank | Displayed on profile & employee roster |
| `department` & `designation` | Organisational title | Yes | Free text | `"Operations"` | Shown under signed-in user avatar in header |
| `roleKeys` | Assigned RBAC roles | Yes | Valid keys in `roles` collection | — | Governs backend API access & role-specific workspace |
| `assignedCountryCodes` | Country data-isolation filter | No | Subset of `UK, IE, US, CA, AU, AE` | `[]` | Restricts student/document visibility unless `*` granted |
| `isActive` / `status` | Account state | Yes | `active`, `suspended`, `invited` | `invited` | Suspending revokes all refresh sessions immediately |

- **Expected Result:** Account created without revealing or storing plaintext passwords; staff member receives setup email and enforces MFA on first login.
- **Backend & Database Impact:** Inserts `UserModel` (`accountType: "admin"`), `AdminProfileModel`, `PasswordResetTokenModel`, and immutable `AuditLogModel` (`ADMIN_USER_CREATED`).
- **Verification Checklist:** Confirm user appears in roster with correct Role badge; check **Audit Logs** (`/admin/audit-logs/`) for `ADMIN_USER_CREATED`; optionally test `Revoke Sessions`.
- **Common Mistakes & Troubleshooting:** Assigning `super_admin` instead of `counsellor` exposes financial/system settings. If staff gets HTTP `403` after role update, instruct them to refresh page (triggers `/auth/me` & workspace sync) or click **Revoke Sessions** so they re-authenticate cleanly.
- **Related Procedures:** Role Management (§5.2 below) · Volume 08 Faculty Onboarding · Volume 09 RBAC Security Matrix.
- **Verification Status:** `Implemented and Verified` (live invite email delivery requires configured SMTP/Resend `GAP-003`).

### Procedure 02-B: Creating a Custom RBAC Role
- **Navigation Path:** `Admin Dashboard -> Administration -> Role Management (/admin/roles/)`.
- **Steps:** Click **+ Create Custom Role** -> enter unique `key`, `name`, `description` -> toggle granular module/action permissions across the 7 permission groups (`Students & Admissions`, `Leads & Consultations`, `Pathways & Compliance`, `Commerce, Finance & Refunds`, `Examinations & Question Bank`, `Teaching, Mentorship & Support`, `Administration & Governance`) -> save (`POST /api/v1/admin/roles`).
- **Verification Status:** `Implemented and Verified`.

---

## 6. Business Operations & System Administration Modules

| Module | Route | Key Capabilities | Required Permission | Status |
|---|---|---|---|---|
| **Website Content CMS** | `/admin/content/` | Manage public announcements, blog/article entries, FAQs, and SEO snippets (`ContentItemModel`) without editing code; static marketing layouts/components still require developer deploys. | `content:read` / `content:write` / `content:publish` | `Implemented and Verified` |
| **Communications** | `/admin/communications/` | Edit reusable email/WhatsApp/in-app `MessageTemplate`s, dispatch targeted announcements, and inspect delivery receipts (`BackgroundJobModel`). | `support:read` / `users:manage` | `Implemented and Verified` *(Live email/WA requires `GAP-003`)* |
| **Support Tickets** | `/admin/support/` | View student-submitted tickets, filter priority/category (`payment`, `exam`, `document`, `technical`), assign agents, reply bidirectionally, escalate, resolve/close. | `support:read` / `support:write` | `Implemented and Verified` |
| **System Health** | `/admin/system-health/` | Live DB connectivity & ping latency (`2ms` local), uptime/memory telemetry, `BackgroundJob` dead-letter queue retry controls, integration status flags (Razorpay/Google/SMTP/B2/WhatsApp). | `audit:read` | `Implemented and Verified` |
| **System Settings** | `/admin/settings/` | Validated typed/JSON configuration editor (`monthly_revenue_target_inr_minor`, security flags, commerce toggles) writing audit logs on save. | `audit:read` / `*` | `Implemented and Verified` |
| **Audit Logs** | `/admin/audit-logs/` | Searchable append-only audit log explorer with actor, action, target ID, timestamp, IP/request ID, and before/after diffs (`AuditLogModel`). Exportable for compliance audits. | `audit:read` | `Implemented and Verified` |
