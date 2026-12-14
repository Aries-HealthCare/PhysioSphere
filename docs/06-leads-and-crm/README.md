# Volume 06 — Lead Management, Student CRM & Career Pathways Handbook

**Document ID:** `PS-HB-VOL06` · **Version:** 1.1 · **Publication Date:** 2026-12-14  
**Authoritative Modules:** `/admin/leads/` · `/admin/students/` · `/admin/crm/` · `/admin/pathways/` · `/admin/compliance/` · `LeadCaptureForm.tsx` · `leadCapture.service.ts` · `leads/*` · `adminCrm.service.ts` · `pathways/*` · `documents/*` · `hcpc/*` · `coru/*`  

---

## Document Control & Table of Contents
1. [Website Lead Acquisition & Conversion Workflow](#1-website-lead-acquisition--conversion-workflow)
2. [Lead Management & Sales Pipeline Operations](#2-lead-management--sales-pipeline-operations)
3. [Student Management Directory, Verification, Bulk Actions & Segments](#3-student-management-directory-verification-bulk-actions--segments)
4. [Student 360 CRM — Inline Profile Editing & Destination Changes (`CA -> AU`)](#4-student-360-crm--inline-profile-editing--destination-changes-ca---au)
5. [Paths & Steps, Countries & Sequential Flight Progression](#5-paths--steps-countries--sequential-flight-progression)
6. [Document Vault, HCPC SOP Mapping & CORU Recognition Workflows](#6-document-vault-hcpc-sop-mapping--coru-recognition-workflows)

---

## 1. Website Lead Acquisition & Conversion Workflow

PhysioSphere captures every prospective student enquiry across **17 standardised public website pages** through the centralised **`LeadCaptureForm`** React component (`SmartEnquiryForm` wrapper on country/evaluation pages), proxied via `POST /api/leads/` to the central backend endpoint **`POST /api/v1/public/leads`** (`leadCapture.service.ts`). WhatsApp (`Continue on WhatsApp`), email (`Send via Email`), and `Copy Brief` actions are unlocked **only after** MongoDB confirms `persisted: true` — preventing unrecorded or lost website leads.

![Standardised Website Lead Capture Form — Desktop](../screenshots/lead-forms/homepage-enquiry-desktop-light.png)
*Figure 06-01 — Standardised `LeadCaptureForm` on Homepage `/` (`homepage-enquiry-desktop-light.png`).*

![Standardised Website Lead Capture Form — Mobile 390px](../screenshots/lead-forms/homepage-enquiry-mobile.png)
*Figure 06-02 — Mobile Responsive `LeadCaptureForm` (`390×844`, `scrollWidth === innerWidth`, `homepage-enquiry-mobile.png`).*

### Dynamic Form Options & Supported Lead Sources
- **Live Backend Dropdown Sync (`GET /api/v1/public/form-options`):** Fetches active destinations, licensing authorities, qualifications, and `privacyPolicyVersion` directly from MongoDB so public pathway dropdowns remain synchronised with Admin Configurations. Alias mapping (`cpte -> capr`, `npte -> fsbpt`, `moh -> mohap`) and non-seeded country preservation (`germany`) ensure every pathway page pre-selects its matching licensing track automatically.
- **Supported Lead Sources (`LeadModel.leadSource`):** `direct_website`, `organic_search`, `google_organic`, `bing_organic`, `paid_ads`, `google_ads`, `meta_ads`, `social_media`, `instagram`, `facebook`, `youtube`, `linkedin`, `whatsapp`, `cold_calling`, `email_enquiry`, `referral`, `campaign`, `country_pathway`, `homepage_form`, `contact_us_form`, `mock_test_enquiry`, `manual_entry`, `csv_import`, `registered_not_purchased`.

### Public Enquiry Form Field Reference

| UI Field | Backend Field(s) | Validation & Attribution Behaviour |
|---|---|---|
| **Full Name \*** | `fullName` | Required (`2–120` chars, letters/spaces/hyphens/apostrophes; rejects HTML/XSS tags). |
| **Mobile / WhatsApp Number \*** | `countryCallingCode`, `mobileNumber`, `normalizedPhone` | Required (`+91` default with searchable calling-code selector covering 31+ countries). Validated and normalised server-side to **E.164** (e.g., `+919820123456`, `+447911223344`). |
| **Email Address \*** | `email`, `normalizedEmail` | Required valid email, trimmed and lowercased. Does **not** require email OTP merely to submit an enquiry. |
| **Current Qualification \*** | `qualification`, `qualificationOther` | 9 standardised options (`BPT — Currently Studying` .. `Other`). Selecting `Other` reveals mandatory custom specification (`qualificationOther`). |
| **Target Country / Licensing Pathway \*** | `preferredPathway`, `targetCareerCountry`, `licensingPathway`, `interestedExamination` | Dynamically populated from `/api/v1/public/form-options`; auto-populated on country pages while preserving raw `originatingPage` separately. |
| **Your Question or Exam Timeline (Optional)** | `questionOrTimeline` / `enquiryMessage` | Optional multiline notes sanitised server-side (`stripUnsafeHtml`) and recorded inside `enquiryActivities[]`. |
| **Contact Permission & Marketing Opt-In** | `consent.contactPermission`, `consent.marketingConsent` | Explicit contact permission required prior to submission; separate timestamped marketing consent tracked with `privacyPolicyVersion`. |
| **Security & Anti-Abuse** | `companyWebsite` (honeypot), `x-idempotency-key` | Non-empty honeypot returns `400 SPAM_BLOCKED`; client-injected CRM fields (`status`, `assignedCounsellorId`, etc.) return `400 FORBIDDEN_PUBLIC_FIELDS` on `/public/leads` and are stripped at the `/api/leads` proxy; repeated submits replay safely via `x-idempotency-key`. |

### Standardised 17-Route Form Inventory (`LeadCaptureForm`)

| # | Route | Form Type | Default Context / Auto-Population |
|---|---|---|---|
| 1 | `/` | `homepage_enquiry` | Global Career Desk (`#contact`) |
| 2 | `/contact/` | `contact_us` | General / Country Guidance |
| 3 | `/physiotherapy-career-evaluation/` | `career_evaluation` | International Profile Evaluation |
| 4 | `/online-physiotherapy-exam-coaching-india/` | `coaching_enquiry` | Structured Exam Coaching |
| 5 | `/dha-physiotherapy-exam/` | `country_pathway_enquiry` | UAE — `DHA` |
| 6 | `/doh-haad-physiotherapy-exam/` | `country_pathway_enquiry` | UAE — `DOH` |
| 7 | `/moh-physiotherapy-exam/` | `country_pathway_enquiry` | UAE — `MOHAP` |
| 8 | `/hcpc-registration-physiotherapy/` | `country_pathway_enquiry` | UK — `HCPC` |
| 9 | `/cpte-canada-physiotherapy-exam/` | `country_pathway_enquiry` | Canada — `CAPR` (`CPTE Written`) |
| 10 | `/npte-exam-preparation/` | `country_pathway_enquiry` | USA — `FSBPT` (`NPTE-PT`) |
| 11 | `/apc-australia-physiotherapy/` | `country_pathway_enquiry` | Australia — `APC` |
| 12 | `/coru-registration-physiotherapy/` | `country_pathway_enquiry` | Ireland — `CORU` |
| 13 | `/germany-physiotherapy-recognition/` | `country_pathway_enquiry` | Germany — `Anerkennung` |
| 14 | `/mock-tests/` | `mock_test_enquiry` | Paid Mock Examination Series |
| 15 | `/books/` | `study_material_enquiry` | Preparatory Books & Study Materials |
| 16 | `/country-comparison/` | `country_selection_counselling` | `Not Decided Yet` + Comparison Tool CTA |
| 17 | `/pathways/` | `country_selection_counselling` | Global Pathways Guidance |

### End-to-End Capture, Deduplication & Registration Linking Lifecycle

![CPTE Pathway Auto-Populated Form](../screenshots/lead-forms/cpte-pathway-autopopulated-desktop.png)
*Figure 06-03 — Country Pathway Auto-Population on `/cpte-canada-physiotherapy-exam/` (`cpte-pathway-autopopulated-desktop.png`).*

![Post-Persistence Confirmation & Actions](../screenshots/lead-forms/cpte-pathway-confirmation-desktop.png)
*Figure 06-04 — Animated Confirmation Card unlocked strictly after backend persistence (`cpte-pathway-confirmation-desktop.png`).*

![Zero-PII Registration Prefill](../screenshots/lead-forms/register-prefilled-from-lead.png)
*Figure 06-05 — Free Student Registration (`/register/`) safely prefilled via `sessionStorage` with zero PII in URL query parameters (`register-prefilled-from-lead.png`).*

1. **Persistence & Acknowledgement:** Visitor submits form -> `/api/leads` proxies to `POST /api/v1/public/leads` -> `LeadModel` assigns `leadId` (`PS-XXXXXXXX`) and `enquiryRef` (`ENQ-XXXXXXXX`), schedules a 24-hour counsellor follow-up task, dispatches an immediate **Lead Acknowledgement Email** (`send_lead_acknowledgement_email` background retry queue on transient SMTP failures), and fans out an Admin in-app notification pointing directly to `/admin/leads/?leadId=<leadId>`.
2. **Repeat Deduplication vs Conflict Protection:** Repeat submissions matching both normalised email and E.164 phone preserve the original `leadId` and `firstTouchAttribution`, increment `enquiryCount`, append to `enquiryActivities[]`, and update `latestTouchAttribution`. Cross-identity collisions (e.g., Email A + Phone B) do **not** overwrite either profile — `duplicateFlags.hasConflict` flags all involved leads for authorised Admin resolution (`PATCH /api/v1/leads/:leadId/duplicate-review`).
3. **Zero-PII Student Registration Prefill & Paid Conversion Separation:** Clicking `Create Your Free Student Account` stores short-lived (30-min TTL) form metadata in `sessionStorage` (`physiosphere_lead_reg_prefill_v1`) so `/register/` opens with zero PII in `window.location.search`. Completing free registration/email verification links `linkedStudentId` and updates `registrationStatus` (`registered_unverified` -> `registered_verified`) **without** falsifying commercial status (`status` stays in pre-purchase CRM progression until verified payment webhook/reconciliation promotes `status: "Converted"` / `paymentStatus: "paid"`).

---

## 2. Lead Management & Sales Pipeline Operations

![Admin Notification Deep Link](../screenshots/lead-forms/admin-notification-bell.png)
*Figure 06-06 — Admin Notification Bell surfacing new website enquiries with one-click deep-link to `/admin/leads/?leadId=...` (`admin-notification-bell.png`).*

![Admin Lead CRM Drawer — Light Mode](../screenshots/lead-forms/admin-leads-crm-light.png)
*Figure 06-07 — Admin Lead Details Drawer in Light Mode showing E.164 phone, attribution, enquiry timeline, and status indicators (`admin-leads-crm-light.png`).*

![Admin Lead CRM Drawer — Dark Mode](../screenshots/lead-forms/admin-leads-crm-dark.png)
*Figure 06-08 — Admin Lead Management Table & Drawer in Dark Mode (`admin-leads-crm-dark.png`).*

**Navigation:** `Admin Dashboard -> Executive Workspace -> Lead Management (/admin/leads/)`  
**Required Permission:** `leads:read` (Modify/Assign/Conflict Review/Convert: `leads:write`; CSV Export: `leads:export`). Note: Counsellors see assigned/permitted country scopes; restricted sales staff do not freely pull other reps' confidential logs unless authorised.

### Lead Operations Step-by-Step
- **Manual Lead Creation & CSV/Excel Import:** Click **+ Add New Lead** or **Import CSV** (`POST /api/v1/leads/import`) -> upload prospect rows -> duplicates are detected and logged.
- **16-Stage Granular Pipeline + Board/Table Switcher:** Inspect leads across coarse stages (`New` -> `Contacted` -> `Qualified` -> `FollowUp` -> `FutureProspect` -> `Converted` -> `Closed`) and 16 granular CRM `pipelineStatus` milestones (`New Lead` -> `Student Registered` -> `Package Interested` -> `Payment Pending` -> `Converted` -> `Archived`). Toggle between **Table View**, **Kanban View**, **Follow-ups**, and **Stage & Source Reporting**.
- **Deep-Linked Slide-Over Lead Drawer:** Opening `/admin/leads/?leadId=<leadId>` automatically opens the full CRM dossier: independent status pills (`pipelineStatus`, `registrationStatus`, `emailVerifiedStatus`, `paymentStatus`, `acknowledgementEmail.status`), duplicate conflict review panel (`kept_separate` / `linked_manual`), **First-Touch vs Latest-Touch Attribution**, chronological `enquiryActivities[]` timeline, **Communication Logger** (`POST /api/v1/leads/:leadId/communications`), **Link Student Account** (`POST /api/v1/leads/:leadId/link-student`), counsellor assignment dropdown, notes, and follow-up scheduler.
- **Export & Reports:** Filter by target country, pathway, qualification, originating page, registration status, source, or date range -> inspect real DB ratios under **Stage & Source Reporting** (distinguishing unique `totalLeads` from `totalEnquiries`, repeat enquiries, Google organic leads, registration conversion rate, and paid conversion rate) -> **Export CSV** (`GET /api/v1/leads/export/csv`).

---

## 3. Student Management Directory, Verification, Bulk Actions & Segments

**Navigation Submenus (`/admin/students/`):**
1. **All Students (`/admin/students/`):** Search by `PS-ID`, name, email, phone; filter by Career Country, Verification Status (`verified`/`pending`), Purchase Status (`paid`/`unconverted`), and Account Status (`active`/`suspended`).
2. **Add New Student (`/admin/students/new/`):** Authorised Admin (`students:write`) registers a candidate directly (sends activation/password setup link).
3. **Student Verification (`/admin/students/verification/`):** Review pending email, identity, and academic verification queues; inspect uploaded KYC files; approve or reject with mandatory reason.
4. **Bulk Actions (`/admin/students/bulk-actions/`):** Apply batch tags, export segments, assign mentors, or bulk trigger verified notifications safely.
5. **Tags & Segments (`/admin/students/segments/`):** Create reusable tags (`StudentTagModel`, e.g. `NPTE-2026-Q2`) and dynamic segments (`StudentSegmentModel`) referenced later by Promotions (`Volume 04 §9`).
6. **Student 360 CRM (`/admin/crm/`):** Complete single-student command dossier.

---

## 4. Student 360 CRM — Inline Profile Editing & Destination Changes (`CA -> AU`)

![Student 360 CRM Annotated](../screenshots/annotated/fig-11-student-360-crm-annotated.png)
*Figure 11 — Student 360° CRM Editable Profile & Destination Controls (`fig-11-student-360-crm-annotated.png`).*

**Navigation:** `Admin Dashboard -> Student Management -> Student 360 CRM (/admin/crm/)`  
**Required Permission:** `students:read` (Inline edits & destination switch: `students:write`; confidential clinical notes: `guidance:write`).

### Procedure 06-A: Editing Student Personal, Residential & Academic Details (`DEF-008` Resolved)
1. Search & select student by `PS-2026-XXXX` in the left directory panel.
2. Open **Edit Profile & Academics** tab (`adminCrm.service.ts`).
3. Update *Full Name*, *Age*, *Gender*, *Phone Country Code & Number*, *Residential Country* (governs INR vs USD billing!), *Residential Address*, *Qualification*, *College*, *University*, *Graduation Year*, *Experience*, *Council Reg No.*, or *English Test / Score*.
4. Enter a mandatory **Audit Reason** (written to `AuditLogModel`) and click **Save Changes** (`PATCH /api/v1/admin/students/:userId`).
5. Changes sync immediately to Student Portal on next reload or tab focus (`Module 18` Bidirectional Sync).

### Procedure 06-B: Changing Student Career Destination (e.g., `CA` -> `AU`)
1. Open **Country & Destination Change** tab (`PATCH /api/v1/admin/students/:userId/destination`).
2. Select new **Destination Country** (e.g. `AU`), **Authority** (`APC`), and **Exam** (`APC Written`), plus mandatory **Audit Reason**.
3. **Preserved Permanently (Never Deleted or Overwritten):** Permanent `PS-YYYY-XXXXXX` ID, Digital ID issue date, historical Orders, Invoices, Payments, past Examination Results (`CPTE`), uploaded Documents, and past pathway snapshots.
4. **Updated Immediately:** Active pathway switches to **Australia (APC)**, Custom Package Builder / Storefront filter to AU + Global, Student Sidebar refreshes to APC Written, and Digital ID card displays Australia (`BR-16`). Incompatible old CPTE mock credits are **not** silently converted into APC credits.

---

## 5. Paths & Steps, Countries & Sequential Flight Progression

**Locations:** Admin `/admin/pathways/` · Student `/student/journey/` (`FlightToYourFuture.tsx`)

### Procedure 06-C: Configuring Country Pathways & Milestones
1. Open **Paths & Steps -> Countries & Authorities** (`/admin/pathways/?tab=countries`) to review supported countries (`UK`, `IE`, `US`, `CA`, `AU`, `AE` implemented; additional admin templates supported) and their regulatory authorities.
2. Open **Pathway Builder** (`/admin/pathways/`) to create or edit sequential milestones (`PathwayTemplateModel`): Level #, Stage Name, Description, Required Actions, Prerequisite Milestone, Mandatory vs Optional toggle, Required Vault Documents, Associated Master Service Codes, Responsible Department, Expected SLA Days, and Student Instructions.
3. Open **Student Pathways** (`/admin/pathways/?tab=student-pathways`) to inspect any student's live progression, customise steps individually, approve completed milestones (`POST /api/v1/pathways/admin/milestones/:id`), or clear blocked stages.

### Student Experience — "Flight to Your Future" (`Module 07.3`)
Replaces confusing interconnected boxes with an executive **6-Level Sequential International Flight Progression** (`Level 01 Check-in` -> `Level 02 Destination Confirmed` -> `Level 03 Boarding Preparation` -> `Level 04 Take-off` -> `Level 05 International Journey` -> `Level 06 Arrival`), positioning the aircraft strictly at actual verified completion % while displaying country-specific milestones, blocked documents, and relevant services directly below (`student-flight-journey-light.png`). Never portrays internal milestone progress as official regulator pass probability.

---

## 6. Document Vault, HCPC SOP Mapping & CORU Recognition Workflows

**Navigation:** `Admin Dashboard -> Paths & Steps -> Document Reviews / HCPC SOP Mapping / CORU Assistance (/admin/compliance/)`  
- **Document Vault Lifecycle (`StudentDocumentModel`):** Student uploads encrypted private document (`POST /api/v1/documents/upload-url` -> Backblaze B2 / S3) -> enters reviewer queue (`uploaded` / `under_review`) -> Documentation Executive inspects preview -> clicks **Approve** (`approved`) or **Request Correction** (`correction_required` with mandatory note). Student uploads revised version cleanly with full version history retained (`admin-compliance-docs-light.png`).
- **Evidence-Based HCPC SOP Mapping (`hcpc/*`):** UK applicants map each Standard of Proficiency exclusively to verified academic transcripts and work experience letters stored in Document Vault; `HcpcReviewer` approves or requests evidence revisions (`BR`: zero fabricated clinical hours).
- **Ireland CORU Assistance (`coru/*`):** Manages CORU qualification recognition checklists, curriculum syllabi dossiers, and compensation measure prep workflows (`CoruCaseModel`).
- **Four Separate Statuses Maintained Independently:** Payment Status (`paid`), Internal Service Delivery (`in_progress`), Internal Doc Review (`approved`), and External Regulator Status (`submitted_to_authority` — updated from real external receipts, never inferred automatically).
