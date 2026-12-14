# Volume 08 — Professors, Mentorship & Consultation Handbook

**Document ID:** `PS-HB-VOL08` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Authoritative Modules:** `/admin/mentorship/` · `/student/appointments/` · `/student/coaching/` · `/student/consultation/` · `/student/guidance/` · `mentors/*` · `coaching/*` · `consultations/*` · `googleCalendar.service.ts`  

---

## Document Control & Table of Contents
1. [Faculty & Mentor Onboarding, Expertise & Student Assignments](#1-faculty--mentor-onboarding-expertise--student-assignments)
2. [Google Calendar API & Verified Google Meet Conferencing Setup](#2-google-calendar-api--verified-google-meet-conferencing-setup)
3. [Coaching Programmes & Study Planner Workflows](#3-coaching-programmes--study-planner-workflows)
4. [Consultation & Mentorship Appointment Lifecycle (Booking to Completion)](#4-consultation--mentorship-appointment-lifecycle-booking-to-completion)
5. [Hidden Platform Owner Privacy Guarantee](#5-hidden-platform-owner-privacy-guarantee)

---

## 1. Faculty & Mentor Onboarding, Expertise & Student Assignments

**Navigation:** `Admin Dashboard -> Business Operations -> Professors & Mentorship (/admin/mentorship/)`  
**Required Permission:** `users:manage` (Onboarding) · `students:read` / `guidance:write` (Mentorship operations).

### Faculty Profile Fields (`AdminProfileModel` + `MentorAssignmentModel`)
- **Identity & Role:** Created in `/admin/admin-management/` with `professor`, `teacher`, `mentor`, `clinical_mentor`, or `counselor` role.
- **Expertise Tags:** Specialisations (`Orthopaedics`, `Neurology`, `Cardiopulmonary`, `HCPC SOP`, `NPTE`, `CPTE`, `APC`, `DHA`), Authorised Countries (`assignedCountryCodes`), Bio, Weekly Availability Slots, and Consultation Capacity.
- **Student Assignments:** Under **Mentors & Professors** tab (`GET /api/v1/mentors/my-students`, `POST /api/v1/mentors/assignments`), Admins assign specific students (`MentorAssignmentModel`). Professors/Mentors logged into their dedicated **Professor** or **Mentor Workspace** view **only** their explicitly assigned students (unless granted global `students:read`).

---

## 2. Google Calendar API & Verified Google Meet Conferencing Setup

![Admin Mentorship & Google Meet Console](../screenshots/raw/14-mentorship-appointments/admin-mentorship-consultations-dark.png)
*Figure 08-01 — Faculty Availability & Google Calendar Connection Panel (`admin-mentorship-consultations-dark.png`).*

PhysioSphere **never fabricates placeholder `meet.google.com` links**. Verified video links are generated solely via an authorised faculty Google Calendar OAuth 2.0 connection (`googleCalendar.service.ts`):
1. Platform Ops configures `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and `GOOGLE_OAUTH_REDIRECT_URI` (`https://<BACKEND_DOMAIN>/api/v1/mentors/google-calendar/callback`) on Render (`INTEGRATION_CONFIGURATION_GUIDE.md`).
2. Each Counsellor/Professor/Mentor opens **Admin Dashboard -> Professors & Mentorship -> Availability & Google Meet** and clicks **Connect Google Calendar**.
3. Backend (`GET /api/v1/mentors/google-calendar/auth-url`) issues an HMAC-signed OAuth state (`15m` expiry) asking Google scopes `calendar.events` and `userinfo.email`.
4. Upon Google callback approval, access & refresh tokens are encrypted via **AES-256-GCM** (`MFA_ENCRYPTION_KEY`) and stored under `AdminProfile.googleCalendar`. Tokens are never returned in any API list payload.
5. **Fallback Behaviour:** If a mentor has not connected Google Calendar, appointments still save cleanly in MongoDB with `googleMeetStatus: "not_configured"` so staff/students see honest status (`GAP-002`).

---

## 3. Coaching Programmes & Study Planner Workflows

- **Coaching Programmes (`/admin/mentorship/?tab=coaching` -> `/student/coaching/`):** Admin creates cohorts (`CoachingProgrammeModel`) linked to country/exam (`US / NPTE`, `CA / CPTE`, etc.), assigns lead professors, defines live/recorded schedules, and attaches them to Master Services (`category: "Examination Coaching"` -> `contentMapping.coachingProgrammeCodes`). Enrolled students see upcoming live class links and syllabus milestones automatically.
- **Study Planner (`/admin/mentorship/?tab=planner` -> `/student/study-planner/`):** Mentors and Professors create structured weekly study goals, topic hours, and remedial actions (`StudyPlanModel`) targeted at weak mock test domains identified in `/admin/analytics/?tab=readiness`. Students track completion bidirectionally.

---

## 4. Consultation & Mentorship Appointment Lifecycle (Booking to Completion)

![Student Consultation Booking Light](../screenshots/raw/08-dynamic-pricing/student-consultation-booking-light.png)
*Figure 08-02 — Student Consultation Offer & Slot Booking Flow (`student-consultation-booking-light.png`).*

### Procedure 08-A: End-to-End Consultation Booking & Delivery (`WF-03` & `WF-08`)
- **Prerequisites:** Student holds at least 1 active consultation/mentorship `Entitlement` (`remainingCredits >= 1`, within `validUntil`, e.g., `GLOBAL-1ON1-CONSULT`).
- **Step 1 — Slot Selection (`/student/appointments/` or `/student/consultation/`):** Student views eligible counsellors/mentors matching their country scope and picks an open date/time slot in their local timezone (stored in UTC + labeled clearly).
- **Step 2 — Conflict Guard (`POST /api/v1/appointments`):** Server atomically checks mentor availability & existing booked appointments — concurrent double bookings return **`HTTP 409 CONFLICT`**.
- **Step 3 — Google Meet & Notification Dispatch:** Server refreshes mentor OAuth token if expired and inserts Calendar event with `conferenceDataVersion=1`. If Google returns `"pending"`, background job `sync_google_meet_conference` polls until confirmed. Dispatches confirmation via In-App Notification, Email (SMTP/Resend), and WhatsApp Cloud API (`appointment_confirmation` template if configured & consented).
- **Step 4 — Cancellation & Rescheduling:** Cancelling or rescheduling prior to session cutoff updates Calendar event and **retains/releases** the student's consultation credit (`Entitlement`) cleanly.
- **Step 5 — Completion & No-Show Consumption Policy (`creditConsumptionPolicy`):**
  - Authorised Counsellor/Professor clicks **Mark Completed** or **Mark No-Show** in `/admin/mentorship/?tab=appointments`.
  - Default `GLOBAL-1ON1-CONSULT` policy **`on_completion_or_no_show`** atomically decrements `remainingCredits` by `1`, logs completion timestamp, and allows optional student-visible `StudentGuidance` notes (keeping confidential `InternalNote`s hidden).
  - Admin can allow students to purchase additional consultations afterward at standard (`₹1,599` / `$59`) rates (`allowSubsequentPurchases: true`).

---

## 5. Hidden Platform Owner Privacy Guarantee

Per business directive (`seedCore` / `dev-local` / `mentors.routes.ts`), the designated Hidden Platform Owner (`isHiddenOwner: true`, configured via `HIDDEN_OWNER_EMAIL` — `Akshay Patel`) is **strictly excluded** from all Mentor/Professor rosters, Consultation host selectors, Admin staff tables for regular admins, and Student Portal views (`BR-15`).
