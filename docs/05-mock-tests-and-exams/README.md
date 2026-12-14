# Volume 05 — Mock Tests, Examination & Learning Management Handbook

**Document ID:** `PS-HB-VOL05` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Authoritative Modules:** `/admin/exams/` · `/admin/exam-configurations/` · `imports/*` · `questionBank/*` · `examinations/*` · `exam-engine/*`  

> **Proprietary Content Notice:** Per Section 20 & Security Policy, this documentation covers examination architecture, XML import reconciliation statistics, configuration templates, and analytics workflows **strictly without publishing proprietary question stems, clinical answer options, or correct answer keys**.

---

## Document Control & Table of Contents
1. [Mock Tests Architecture & Paid-Only Policy](#1-mock-tests-architecture--paid-only-policy)
2. [22-XML Moodle Importer & Case Preservation Reconciliation](#2-22-xml-moodle-importer--case-preservation-reconciliation)
3. [Question Bank & Clinical Case Bank Management](#3-question-bank--clinical-case-bank-management)
4. [Mock Examination Builder, Publishing & Versioning](#4-mock-examination-builder-publishing--versioning)
5. [Independent Exam Configurations (`ExaminationProfile`)](#5-independent-exam-configurations-examinationprofile)
6. [Examination Security, Anti-Cache & Integrity Review Desk](#6-examination-security-anti-cache--integrity-review-desk)
7. [Examination Results & Learning Analytics](#7-examination-results--learning-analytics)

---

## 1. Mock Tests Architecture & Paid-Only Policy

PhysioSphere enforces two non-negotiable rules across all mock examinations:
1. **Strict Paid-Only Enrolment (`BR-10`):** Zero mock tests are offered free or unauthenticated (`ALLOW_FREE_DIAGNOSTICS` blocked; `pricingEngine` enforces `amountMinorUnits > 0` or mapped `EntitlementModel` authorization).
2. **Strict Separation of Authoring vs Configuration (`Module 10` vs `Module 11`):**
   - `/admin/exams/` (`Mock Tests`): Owns the Question Bank, Clinical Case Bank, 22-XML Import Centre, and Examination Paper composition/versioning (`ExaminationModel`).
   - `/admin/exam-configurations/` (`Exam Configurations`): Owns reusable regulator timing, section layout, passing threshold, navigation, break, and integrity profiles (`ExaminationProfileModel`).

---

## 2. 22-XML Moodle Importer & Case Preservation Reconciliation

**Navigation:** `Admin Dashboard -> Mock Tests -> XML Import Centre (/admin/exams/?tab=imports)`  
**Required Permission:** `questions:write` (Author/Import) & `exams:write`  
**Verified Asset Source:** `PhysioSphere-Backend/imports/mock-tests-xml/` (22 Moodle Quiz XML files, all verified XXE-safe with `0` `<!DOCTYPE`/`<!ENTITY>` declarations).

### Verified Importer Reconciliation Totals
- **Files Inspected & Supported:** `22` Moodle Quiz XML papers (`APC × 6` @ `120` Qs/paper, `CPTE × 3` @ `100` Qs/paper, `NPTE × 3` @ `225` Qs/paper, `DHA × 10` @ `150` Qs/paper).
- **Total Questions Parsed:** `3,195` single-answer `multichoice` questions (`3,109` unique stems; `86` cross-file stems deduplicated into Question Bank while keeping full `150`/`225` paper membership intact; `0` missing correct answers).
- **Embedded `<file>` Media:** `58` referenced/base64 medical images decoded safely during import.
- **APC Multi-Part Clinical Cases:** Every APC paper (`120` Qs) is parsed into `30` shared patient vignette `ClinicalCaseModel` records (`4` linked MCQs per vignette), never flattened into broken standalone questions.
- **Missing Rationales Policy:** Source XMLs contain no `<generalfeedback>` rationales; importer preserves empty rationale fields honestly rather than inventing AI rationales (`Non-Negotiable Rule`).

### Procedure 05-A: Importing & Reconciling a Moodle XML Examination File
1. Navigate to `Admin Dashboard -> Mock Tests -> XML Import Centre` (`/admin/exams/?tab=imports`).
2. Select target **Country** (`US`, `CA`, `AU`, `AE`), **Authority** (`FSBPT`, `CAPR`, `APC`, `DHA`), **Exam Category**, and **Difficulty Bucket** (`Easy`, `Moderate`, `Hard`).
3. Upload safe `.xml` file (`MAX_XML_BYTES` bounded, XML entity expansion blocked by parser) or run batch reconciliation against `imports/mock-tests-xml/`.
4. Click **Validate & Import XML** (`POST /api/v1/imports/moodle-xml`).
5. Inspect `ImportBatch` log showing `parsedCount`, `uniqueInserted`, `deduplicatedReused`, `clinicalCasesCreated`, `mediaExtracted`, and created `Examination` draft ID.
6. Verify the newly created draft appears under **Examination Builder** (`/admin/exams/?tab=builder`) ready for Exam Configuration attachment and Publication (`publish`).
- **Verification Status:** `Implemented and Verified` (`m1`, `m10-mock-test-crud-and-upload.test.ts`, `XML_IMPORT_RECONCILIATION.md`).

---

## 3. Question Bank & Clinical Case Bank Management

**Locations:** `/admin/exams/?tab=questions` & `/admin/exams/?tab=cases`  
- **Workflow States:** `draft` -> `in_review` -> `approved` -> `published` / `archived`. Requires `questions:approve` / `questions:publish` so authors (`question_author`) cannot self-publish unreviewed clinical items.
- **Capabilities:** Rich stem text + optional media attachment keys, 4–5 MCQ options, single-best correct key (strictly stripped from student `/exam-attempts` start payloads), clinical rationale explanation, topic/subtopic/domain tags, difficulty tier, and linkable `ClinicalCaseModel` vignette ID (`30` cases per APC simulation).

---

## 4. Mock Examination Builder, Publishing & Versioning

**Location:** `/admin/exams/?tab=builder` (`examinations.routes.ts`)  
- **Authoring & Editing:** Admins/Exam Managers can create mock tests from scratch, filter existing imported tests, edit titles/sections/prices/difficulty, duplicate papers cleanly, or archive outdated versions.
- **Frozen Snapshots (`frozenQuestionsSnapshot`):** Publishing an exam (`POST /api/v1/examinations/:id/publish`) increments its version (`v1 -> v2`) and freezes the exact question snapshot. Previously completed student attempts and active in-progress attempts retain exact fidelity to the version taken.
- **Service Storefront Linkage:** Published mock exams automatically appear inside the **Service Content Mapping** picker inside `/admin/commerce/?tab=services` (`Volume 04 §4`).

---

## 5. Independent Exam Configurations (`ExaminationProfile`)

**Location:** `Admin Dashboard -> Exam Configurations (/admin/exam-configurations/)`  
*(Important Compliance Note: All PhysioSphere mock configurations are PhysioSphere **practice simulations** modelled for structured study and must never be misrepresented as official regulator-administered or regulator-endorsed examinations unless separately certified.)*

| Configuration Key | Country / Exam | UI Layout Type | Sections / Duration Simulation | Key Configurable Policies |
|---|---|---|---|---|
| **NPTE-PT Practice Profile** | `US` / `NPTE` | Multi-Section Timed + Optional Break | Multi-section (e.g., 5 sections, 225 Qs total, 300 min incl. scheduled break) | Section lock after exit, calculator/highlighter toggles, flagging, strike-through, time-per-item telemetry |
| **CPTE Written Practice Profile** | `CA` / `CPTE_WRITTEN` | Split-Pane Clinical Vignette (`fig-09`) | 100 Qs · Single/multi-part written theory timing | Written theory scope only; vignette left pane + options right pane; highlight + exam notes |
| **APC Written Assessment Profile** | `AU` / `APC` | Case-Bundle Group (`30 × 4` Qs) | 120 Qs · Clinical vignette clusters | Case cluster header locked across 4 sub-questions |
| **DHA Prometric Practice Profile** | `AE` / `DHA` | Linear/Review Prometric Layout | 150 Qs · Configurable minutes | Strict forward/review navigation per config flag, passing benchmark % |
| **DOH / MOHAP Practice Profiles** | `AE` / `DOH`, `MOHAP` | Prometric / Pearson VUE Style Layout | Configurable Q count & duration | Independent passing criteria, negative marking toggle (default `false`), timeout auto-submit |

**All Configurable Policy Fields on `ExaminationProfile`:**
Country, Authority, Exam Code, Format Type, Total Duration (min), Number of Questions, Number of Sections, Per-Section Duration, Passing Score %, Negative Marking Rules, Scheduled Break Duration, Forward/Backward Navigation Lock, Question Review Allowed, Flagging Enabled, Auto-Submit on Timeout, Safe Session Resumption, Max Retake Delay (`immediate` / `cooldown_hours`), Analytics Visibility.

---

## 6. Examination Security, Anti-Cache & Integrity Review Desk

**Locations:** `ExamSecurityGuard.tsx` · `examEngine.routes.ts` · `/admin/exam-configurations/` (Security Desk tab)  
- **Server-Side Answer Isolation:** Question bank correct keys & rationales are **never** included in active attempt payloads (`/exam-attempts/:id`). Grading runs exclusively server-side upon submission.
- **Anti-Cache Headers:** Exam attempt APIs return `Cache-Control: no-store, no-cache, must-revalidate` so sensitive items aren't cached on shared computers.
- **Dynamic Forensic Watermark:** Overlays student's permanent `PS-YYYY-XXXXXX` ID & timestamp watermark across exam canvas (`student-exam-protected-watermark.png`).
- **Telemetry & Human Review:** Logs focus loss, tab switch, copy/contextmenu attempts into `ExaminationAttempt.integritySummary` without falsely auto-failing medical candidates experiencing brief OS notifications; Exam Managers review flagged sessions on the **Integrity Review Desk**.
- **Limitation Notice:** Standard web browsers cannot block hardware cameras or OS screenshot shortcuts (`Cmd+Shift+4` / `PrtSc`); high-stakes proctoring requires Safe Exam Browser / native OS wrappers (`EXAMINATION_SECURITY_REPORT.md`).

---

## 7. Examination Results & Learning Analytics

**Locations:** Student `/student/exams/results/` & `/student/performance/` · Admin `/admin/analytics/?tab=attempts` & `?tab=readiness`  
- **Calculated Outputs (`ExaminationResultModel`):** Raw score, percentage (`0–100%`), Pass/Pending status against `ExaminationProfile.passingPercentage`, Topic/Domain accuracy breakdown, Strength vs Weakness identification, Exact time spent per question, Unanswered/Flagged summary, Historical Trend across attempts, and automated links to matching Coaching / Topic Practice services (when enabled by the purchased service's `mockTestConfig`).
- **Open UI Note:** See `DEF-021` & `DEF-023` in Gap Register for minor Light Mode text contrast on `/student/performance/` cards.
