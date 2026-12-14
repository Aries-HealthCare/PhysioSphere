# Volume 12 — PhysioSphere 5-Minute Quick Start Guide

**Document ID:** `PS-HB-VOL12` · **Version:** 1.0 · **Publication Date:** 2026-12-14  

---

## 1. Quick Start for New Super Administrators (5-Minute Setup)
1. **Sign In & Complete TOTP MFA:** Navigate to `/login/`, enter corporate credentials, scan the authenticator QR code, and save your recovery codes offline (`Volume 02 §1`).
2. **Verify Targets & Settings:** Open `/admin/` -> click **Edit Targets** to confirm the monthly INR target (`₹10,00,000` default) and lead/sales weekly quotas.
3. **Review Draft Welcome Service:** Open **Packages & Services -> Master Services** (`/admin/commerce/?tab=services`), edit `GLOBAL-1ON1-CONSULT`, verify `₹1,599 -> ₹999` / `$59 USD` & 30-day promo rules, check 3-Persona Preview, and click **Publish**.
4. **Verify Automatic Discount Rules:** Open **Auto Discount Rules** (`/admin/commerce/?tab=discounts`), confirm `Tier #1 (> ₹30,000 -> 5%)` is `Active` and optional tiers remain `Inactive` until approved.
5. **Provision Team by Least-Privilege Role:** Open **Admin Management** (`/admin/admin-management/`) to invite Counsellors, Professors, Mentors, Finance, Exam Managers, Documentation Executives, and Support staff (`Volume 02 §5`).

---

## 2. Quick Start for Employees (By Role)
- **Counsellors:** Sign in -> **My Leads & Pipeline** (`/admin/leads/`) -> call *New* leads -> add notes & follow-up date -> convert verified prospects.
- **Professors & Mentors:** Sign in -> **Availability & Google Meet** -> connect Google Calendar -> inspect **My Students** -> add weekly Study Plans & mark sessions `Completed`.
- **Finance Team:** Sign in -> **Orders & Payments** (`/admin/commerce/?tab=payments`) -> check `pending` payments -> generate/export GST **Invoices** (`/admin/invoices/`) & handle **Refunds** (`/admin/refunds/`).
- **Examination Managers:** Sign in -> **Mock Tests** (`/admin/exams/`) -> import XMLs or compose papers -> attach **Exam Configurations** (`/admin/exam-configurations/`) -> publish -> map into Services (`Packages & Services`).
- **Documentation & Support:** Clear **Document Reviews** / **HCPC SOP** (`/admin/compliance/`) or resolve **Support Tickets** (`/admin/support/`).

---

## 3. Quick Start for Students (5-Minute Onboarding)
1. **Register Free:** Go to `https://www.physiosphere.in/register/` -> complete details -> select **Decided** (choose UK, IE, US, CA, AU, or AE) OR **Not Decided Yet**.
2. **Verify Email & Claim Digital ID:** Click the link in your inbox -> log into `/student/` -> open **My Profile -> Digital Student ID** to download or print your `PS-YYYY-XXXXXX` card (`Volume 03 §2`).
3. **Claim New Student Welcome Consultation (If Eligible):** Verified Indian students within 30 days see *"Your Global Career Starts Here"* (`₹999`, Save `₹600` off `₹1,599`; International students see `$59 USD`) -> pay securely via Razorpay -> pick a slot under **Appointments**.
4. **Build Your Package or Take Mock Tests:**
   - **Not Decided:** Explore **Country Comparison** (`/student/countries/`) & **Country Guidance**.
   - **Custom Bundle:** Open **Build Custom Package** (`/student/custom-package/`), pick your compatible services (exceeding `₹30,000` in India unlocks an automatic **`5%` savings discount**!).
   - **Mock Tests:** After purchasing any mock service, open **My Preparation -> Examination Centre** (`/student/exams/`) to launch timed simulations and review detailed topic analytics.
