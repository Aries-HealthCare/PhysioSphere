# Volume 03 — Student Portal User Handbook

**Document ID:** `PS-HB-VOL03` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Audience:** Registered Physiotherapy Candidates & Support Staff · **Platform:** `https://www.physiosphere.in`  

---

## Document Control & Table of Contents
1. [Free Student Registration & Mandatory Email Verification](#1-free-student-registration--mandatory-email-verification)
2. [Student Profile, KYC Uploads & Luxury 3D Digital Student ID](#2-student-profile-kyc-uploads--luxury-3d-digital-student-id)
3. [Onboarding Track A — Career Country Decided (Canada Example)](#3-onboarding-track-a--career-country-decided-canada-example)
4. [Onboarding Track B — Career Country Not Decided Yet](#4-onboarding-track-b--career-country-not-decided-yet)
5. [Welcome Consultation Offer (₹1,599 -> ₹999 / $59 USD)](#5-welcome-consultation-offer-1599---999--59-usd)
6. [Student Dashboard & Dynamic Portal Sidebar Features](#6-student-dashboard--dynamic-portal-sidebar-features)
7. [Complete Mock Examination CBT Experience (17-Step Guide)](#7-complete-mock-examination-cbt-experience-17-step-guide)
8. [Consultation Booking, Predefined & Custom Packages, Payments & Support](#8-consultation-booking-predefined--custom-packages-payments--support)

---

## 1. Free Student Registration & Mandatory Email Verification

**Important Disclosure:** Registration on PhysioSphere is **100% free** and immediately generates your permanent `PS-YYYY-XXXXXX` Student Membership ID upon email verification. Paid services (1-on-1 consultations, mock tests, documentation assistance, coaching) are purchased separately only when you choose them.

### Procedure 03-A: Creating & Verifying Your Free Student Account
- **Navigation:** Website Top Header / CTA -> **Register for Free** (`/register/`).
- **Mandatory Sections & Validation Rules:**
  1. **Personal Information:** First Name, Last Name, Date of Birth (calculates age), Nationality, Optional Middle Name, Gender, Profile Photograph.
  2. **Contact Information:** Valid Email Address (unique), Country Code + Mobile Number, Optional WhatsApp Number, **Country of Residence** (determines billing currency).
  3. **Residential Address:** House/Flat No., Street/Locality, City, State/Province, PIN/Postal Code, Country (`landmark` optional).
  4. **Academic & Professional Information:** Physiotherapy Qualification (`BPT`, `MPT`, etc.), College/University, Graduation Year, Internship completion, Employment status, Council Registration Number, English test (`IELTS` / `OET` / `PTE` where applicable). Progressive document uploads are available later in Document Vault.
  5. **Destination Selection:**
     - **Decided:** Displays supported destination selector (`UK`, `IE`, `US`, `CA`, `AU`, `AE`) and primary career goal (`complete_licensing`, `documentation_only`, `credential_evaluation`, `mock_exams_only`, `exam_coaching`, `topic_preparation`, `personal_mentorship`, `custom_package`).
     - **Not Decided Yet:** Hides destination-specific examination selectors and unlocks Country Discovery + Country Guidance (`not_decided` track).
  6. **Account Security & Consent:** Username, strong password (8+ chars, upper/lower/digit/symbol) + Confirm Password, **Terms & Conditions** (mandatory), **Privacy Policy Consent** (mandatory), **Marketing Updates** (separate optional opt-in).
- **Email Verification Lifecycle (`POST /api/v1/auth/register` -> `/verify-email/`):**
  1. System atomically reserves `PS-YYYY-XXXXXX`, creates `User` (`emailVerified: false`), and sends an expiring verification link (`1 hour` default TTL via `EMAIL_VERIFICATION_TOKEN_EXPIRY`).
  2. Clicking the email link verifies your email, activates your **Digital Student ID**, and unlocks your Login + New Student Welcome Offer window (`30 days` for Indian accounts).
  3. If the link expires, click **Resend Verification Email** on `/login/` or `/verify-email/` (`POST /api/v1/auth/resend-verification`).

![Free Student Registration](../screenshots/raw/01-public-auth/public-register-step1.png)
*Figure 03-01 — Free Multi-Step Student Registration Form (`/register/`).*

---

## 2. Student Profile, KYC Uploads & Luxury 3D Digital Student ID

**Locations:** `Student Portal -> My Profile (/student/profile/)` & `My Profile -> Digital Student ID (/student/id-card/)`.

![Luxury Digital Student ID Card](../screenshots/annotated/fig-08-student-digital-id-annotated.png)
*Figure 08 — Luxury 3D Digital Student Membership Card & QR Controls (`fig-08-student-digital-id-annotated.png`).*

### Fields Students Can Edit vs Admin-Governed Fields
- **Student Self-Editable:** Contact phone/WhatsApp, residential address, profile photograph, academic details, language exam details, and password updates (`/student/settings/`).
- **Admin-Approval Required:** Target destination changes (`CA -> AU`, etc.) after initial selection, permanent Student ID (`PS-YYYY-XXXXXX`), email verification status, and active service validity extensions (prevents cross-country entitlement bypass).

### Digital Student ID Features (`/student/id-card/`)
- **Design:** Metallic navy surface, champagne gold trim, `Email Verified` badge, permanent `PS-ID`, selected destination/authority, membership issue date, latest package validity date, and explicit disclaimer: *"Educational Membership ID Only — Not an official professional licence"*.
- **Interactive Actions:** 3D mouse-tilt effect, **Flip to Reverse Side** (displays emergency verification/disclaimer back face), **Download Card PNG**, **Download Card PDF**, **Print Card**, and **Rotate QR Identifier** (issues a fresh privacy-safe verification token; `/verify-id/` exposes only Student ID, Name, Membership Status, and Issue Date — never phone, email, address, or KYC files).

---

## 3. Onboarding Track A — Career Country Decided (Canada Example)

When a verified candidate chooses **Canada (`CA` -> `CAPR` -> `CPTE Written`)**:
1. System instantiates `PathwayTemplate` for Canada (`Written Theory Scope Only`) showing sequential milestones (`Eligibility Assessment` -> `CAPR Credentialing` -> `Written Exam Preparation` -> `Standalone Mock Tests` -> `Readiness Review`).
2. **Services & Custom Package Builder** automatically filter to **Canada (`CA`)** + **Global** services (zero unrelated NPTE/DHA/HCPC exams appear).
3. **Important Billing Rule:** If you reside in **India** while targeting **Canada**, all standalone and package checkout prices display in **Indian Rupees (`INR ₹`)**, not USD (`BR-04`).

---

## 4. Onboarding Track B — Career Country Not Decided Yet

When a candidate selects **Not Decided Yet**:
- Sidebar opens **Explore Countries** (`/student/countries/`) and **Country Guidance** (`/student/consultation/` — badged *Recommended*), hiding unrelated country exam sections so you are never overwhelmed or sold incompatible mock tests (`student-preactivation-undecided-light.png`).
- After comparing **UK (HCPC)**, **Ireland (CORU)**, **US (NPTE)**, **Canada (CPTE)**, **Australia (APC)**, and **UAE (DHA/DOH/MOHAP)** or attending a 1-on-1 Consultation, an authorised Counsellor/Admin updates your chosen destination cleanly (`WF-12`).

---

## 5. Welcome Consultation Offer (`₹1,599 -> ₹999` / `$59 USD`)

- **Heading Displayed:** *"Your Global Career Starts Here."* · Service: **1-on-1 International Career Consultation (`GLOBAL-1ON1-CONSULT`)**.
- **Eligibility Rules (Authoritative Backend Evaluated):**
  - **Newly Registered & Verified Indian Students** (`billingCountry = IN`, verified email within configured **30-day window**, **0 prior redemptions**): Automatic **₹999** welcome price (**Save ₹600** off ₹1,599 standard price; **18% GST included**).
  - **Existing Indian Students** (past 30-day window OR already used once): Displays standard **₹1,599** price.
  - **International Students** (billing outside India): Displays independent flat **$59 USD** price (unless a specific country override applies).
  - **Note on Publication Status:** `GLOBAL-1ON1-CONSULT` is seeded as `draft` until Super Admin verifies and clicks **Publish** in Master Services (`Volume 04 §3.1`).
  - Failed or cancelled checkouts **never** burn your 1-time promotional welcome redemption (`BR-12`).

---

## 6. Student Dashboard & Dynamic Portal Sidebar Features

![Student Dashboard Overview](../screenshots/annotated/fig-07-student-dashboard-annotated.png)
*Figure 07 — Student Portal Dashboard (`fig-07-student-dashboard-annotated.png`).*

Every sidebar link reflects your selected goal, country, and active entitlements (`StudentPortalLayout.tsx`, enforced by backend route guards):

| Sidebar Item / Route | Free vs Paid | Service / Condition Unlocking Access | Validity Behaviour & Expiry Impact | Related Admin Module |
|---|---|---|---|---|
| **Dashboard** (`/student/`) | Free (base) | Email verification & login | Always active; surfaces Welcome Offer, Digital ID, Active Services & Milestones | Executive Dashboard / Student 360 |
| **Explore Countries** (`/student/countries/`) | Free | Undecided track or `country_discovery` | Always accessible for comparison | Paths & Steps -> Countries |
| **Country Guidance** (`/student/consultation/`) | Paid (Browse free, book paid) | Purchase consultation credit (`GLOBAL-1ON1-CONSULT` or `CONSULT-COUNTRY-GUIDANCE`) | Credit valid `30d` (configurable); consumes on completion/no-show | Lead Mgmt -> Consultations / Mentorship |
| **My Journey / Pathway** (`/student/journey/`) | Free base + Paid milestones | `journey_pathway` feature | Interactive **Flight to Your Future** (`Level 01 Check-in` -> `Level 06 Arrival`); locks paid deliverables if expired | Paths & Steps (`/admin/pathways/`) |
| **My Documents** (`/student/documents/`) | Free base / Paid review | Verified account (`document_vault`) | Private B2/S3 uploads; review queues require active doc/licensing service | Paths & Steps -> Document Reviews |
| **HCPC SOP Mapping** (`/student/hcpc-sop/`) | Country-Paid (`UK`) | UK target + `hcpc_sop_workspace` (`UK-HCPC-SOP-MAPPING`) | Valid `150d` default; expired locks editing while keeping submitted read-only history | Compliance -> HCPC SOP Mapping |
| **CORU Assistance** (`/student/coru/`) | Country-Paid (`IE`) | IE target + `coru_workspace` (`IE-CORU-RECOGNITION`) | Valid `180d` default; tracks qualification dossier | Compliance -> CORU Assistance |
| **My Services** (`/student/my-services/`) | Free to view | Any purchased package or standalone service | Shows start date, exact expiry date, remaining credits/attempts & renewal CTA | Packages & Services -> Custom/Entitlements |
| **Examination Centre** (`/student/exams/`) | **Paid Only** | Mock test service/package (`exam_centre` + mapped exams or credits) | Enforces `validUntil` & remaining attempts per exam/pool (`403` after expiry) | Mock Tests & Exam Configs |
| **Topic Practice** (`/student/topics/`) | Paid / Coaching | `topic_practice` entitlement | Subject-by-subject MCQ drills | Question Bank |
| **Coaching Programme** (`/student/coaching/`) | Paid | `coaching_programme` service | Displays cohort schedule & faculty guidance | Professors & Mentorship -> Coaching |
| **Study Planner** (`/student/study-planner/`) | Paid / Mentor | `study_planner` entitlement | Weekly study milestones assigned by faculty | Professors & Mentorship -> Study Planner |
| **My Performance** (`/student/performance/`) | Paid / Exam history | `performance_analytics` + completed exam attempts | Topic accuracy, time analysis, weakness alerts *(Light-mode text contrast noted in `DEF-021`)* | Reports & Analytics -> Readiness |
| **Mentor Guidance** (`/student/guidance/`) | Paid | `mentor_guidance` entitlement | Faculty written clinical feedback | Student 360 CRM / Mentorship |
| **Appointments** (`/student/appointments/`) | Paid | Active consultation or mentorship credit | Google Meet link, reschedule & cancel within window | Mentorship -> Appointments |
| **Services & Packages** (`/student/packages/` & `/student/custom-package/`) | Free to browse / Paid checkout | Always visible for eligible upgrades | Custom packages show live progress toward **> ₹30,000 -> 5% auto discount** | Packages & Services |
| **My Purchases** (`/student/payments/`) | Free to view | Always active | Razorpay receipts, PDF/printable tax invoices & refund status requests | Orders, Invoices & Refunds |
| **Notifications** (`/student/notifications/`) | Free | Always active | Real-time milestone, exam, ticket & expiry alerts | Communications |
| **Help & Support** (`/student/support/`) | Free | Always active | Bidirectional ticket creation & replies synced to Support Desk | Support Tickets (`/admin/support/`) |
| **Profile / Digital ID / Settings** | Free | Verified account | Theme selector (`Light`/`Dark`/`Auto`), password change & ID card export | Student Management |

---

## 7. Complete Mock Examination CBT Experience (17-Step Guide)

![Authentic CPTE Timed Examination View](../screenshots/annotated/fig-09-cbt-exam-interface-annotated.png)
*Figure 09 — Server-Authoritative CBT Examination Screen (`fig-09-cbt-exam-interface-annotated.png`).*

1. **Purchase & Entitlement Check:** Purchase an authorised Mock Test Service, Predefined Package, or Custom Package containing the target mock test (`BR-10`).
2. **Verification & Unlock:** Razorpay payment verification immediately grants an active `Entitlement` linking only the mapped exam IDs (or pooled flexible credits).
3. **Open Exam Centre:** Navigate to `My Preparation -> Examination Centre` (`/student/exams/`). Only mock tests matching your target country AND active entitlement display an active **Launch** button (`403` otherwise).
4. **Instructions & Integrity Screen:** Review duration, section count, break policy (e.g. NPTE 5 sections with scheduled break), passing target, watermark notice (candidate `PS-ID` watermark active), and retake rules.
5. **Start Attempt (`POST /api/v1/exam-attempts`):** Server atomically validates attempts remaining, creates an `ExaminationAttempt` (`status: "in_progress"`), starts the **server-authoritative deadline timer**, and consumes/reserves 1 attempt safely.
6. **Timed Execution:** Answer options auto-save to `/api/v1/exam-attempts/:id/answer` recording `timeSpentSeconds`. Dynamic watermark tracks candidate ID cleanly.
7. **Flag & Navigate:** Mark uncertain items with **Flag** and jump via the left question grid (where exam config permits navigation; strict linear exams restrict backward jumps per `ExaminationProfile`).
8. **Session Interruption & Safe Resumption:** If browser refreshes or Wi-Fi drops, reload `/student/exams/attempt/?attemptId=...` — the server returns saved answers and exact remaining deadline time **without consuming a duplicate attempt**.
9. **Automatic Timeout & Submission:** When timer reaches `00:00`, backend/client submits (`status: "timed_out"` or `"submitted"` via **Finish** modal), preventing post-deadline tampering.
10. **Results & Analytics (`/student/exams/results/`):** Calculates score, `%`, pass/fail status, topic-wise strengths/weaknesses, time per question, and recommended study/coaching links (subject to the purchased service's `allowReview`, `allowExplanations`, `allowPerformanceAnalytics` flags).

---

## 8. Consultation Booking, Predefined & Custom Packages, Payments & Support

- **Booking Consultations (`/student/appointments/`):** Once a consultation credit is active, pick an available counsellor slot (prevents double-booking via `409 Conflict`). If mentor Google Calendar OAuth is connected, a verified **Google Meet** link is generated and emailed/WhatsApped. Rescheduling or cancelling before cutoff releases your credit safely; completing or no-showing consumes 1 credit (`BR-18`).
- **Build Your Own Career Package (`/student/custom-package/`):** Choose compatible services, watch the live animated progress bar track your gap to **`> ₹30,000` -> `5%` Automatic Discount**, save drafts (`/custom-packages/draft`), or proceed to Razorpay checkout.
- **Payments, Invoices & Support:** View every itemised invoice and raise support or refund requests directly under `/student/payments/` and `/student/support/`.
