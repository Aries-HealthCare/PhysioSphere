# Volume 06 — Lead Management, Student CRM & Career Pathways Handbook

**Document ID:** `PS-HB-VOL06` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Authoritative Modules:** `/admin/leads/` · `/admin/students/` · `/admin/crm/` · `/admin/pathways/` · `/admin/compliance/` · `leads/*` · `adminCrm.service.ts` · `pathways/*` · `documents/*` · `hcpc/*` · `coru/*`  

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

PhysioSphere captures prospective student leads automatically and manually through `POST /api/v1/public/leads` and `POST /api/v1/leads`.

![Website Enquiry Form](../screenshots/raw/01-public-auth/public-enquiry-form.png)
*Figure 06-01 — Public Website Lead Enquiry Form (`public-enquiry-form.png`).*

### Supported Lead Sources (`LeadModel.leadSource`)
`direct_website`, `organic_search`, `paid_ads`, `social_media`, `whatsapp`, `cold_calling`, `email_enquiry`, `referral`, `campaign`, `manual_entry`, `csv_import`, `registered_not_purchased`.

### Public Enquiry Form Field Reference (`Full Name`, `Mobile Number`, `Qualification`, `Target Country`, `Question / Exam Timeline`)

| UI Field | Backend Field | Validation & Attribution Behaviour |
|---|---|---|
| **Full Name** | `fullName` | Required (2–120 chars). Stored directly on `LeadModel`. |
| **Mobile Number** | `phone` | Required international phone string. Primary key alongside `email` for **duplicate lead detection**. |
| **Qualification** | `qualification` | `BPT`, `MPT`, `DPT`, `Final Year BPT`, `Other` — informs eligibility and counsellor script. |
| **Target Country** | `preferredPathway` / `targetCountryCode` | `UK`, `IE`, `US`, `CA`, `AU`, `AE`, `Not Decided`. |
| **Your Question or Exam Timeline (Optional)** | `enquiryMessage` | Captured directly into the first CRM activity note. |

**End-to-End Capture Lifecycle:** Website visitor submits form (`POST /api/v1/public/leads`) -> Backend validates phone/email -> **Duplicate Detection** merges or flags repeat enquiries instead of fragmenting CRM -> Captures UTM/source attribution -> Assigns `status: "New"` & `leadId` (`PS-XXXXXX`) -> Pushes to Admin Lead Kanban (`/admin/leads/`) & notifies Admins. When the prospect subsequently completes `/register/`, their `Lead` links (`convertedStudentUserId`) cleanly and advances to `Converted`. Students who register for free but make zero purchases within 48h+ are surfaced in **Unconverted Students / Future Prospects**!

---

## 2. Lead Management & Sales Pipeline Operations

![Admin Lead Pipeline Kanban Annotated](../screenshots/annotated/fig-10-admin-leads-kanban-annotated.png)
*Figure 10 — Lead Management Kanban Pipeline & Attribution Filters (`fig-10-admin-leads-kanban-annotated.png`).*

**Navigation:** `Admin Dashboard -> Executive Workspace -> Lead Management (/admin/leads/)`  
**Required Permission:** `leads:read` (Modify/Assign/Convert: `leads:write`). Note: Counsellors see assigned/permitted scopes; restricted sales staff do not freely pull other reps' confidential logs unless authorised.

### Lead Operations Step-by-Step
- **Manual Lead Creation & CSV/Excel Import:** Click **+ Add New Lead** or **Import CSV** (`POST /api/v1/leads/import`) -> upload prospect rows -> duplicates are detected and logged.
- **Kanban Board & Table Switcher:** Drag/advance leads across configurable stages (`New` -> `Contacted` -> `Qualified` -> `FollowUp` -> `FutureProspect` -> `Converted` -> `Closed`) OR switch to **Table View** for bulk inspection.
- **Slide-Over Lead Drawer (`leads-drawer-dark.png`):** Inspect contact details, source attribution, qualified score, add **Counselling Notes** (with date/author stamp), record **Communication History** (Call, Email, WhatsApp), **Assign Counsellor**, schedule **Next Follow-Up Date** (generates follow-up alerts under *Follow-ups (N)* tab), recommend specific Master Service / Package, enter **Expected Purchase Amount**, and record reasons under **Future Prospects**.
- **Export & Reports:** Filter by stage, source, employee, date range -> view **Stage & Source Reporting** conversion rates *(computed from actual database ratios — never fabricated)* -> **Export CSV**.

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
