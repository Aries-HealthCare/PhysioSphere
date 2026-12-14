# PhysioSphere — Complete Enterprise Operational Handbook & Technical Documentation

**Document Control:** ID `PS-HB-MASTER` · **Version:** `1.0.0` · **Publication Date:** `2026-12-14`  
**Verified Platform Baseline:** Frontend [`PhysioSphere@105566fa`](../) · Backend [`PhysioSphere-Backend@cb4875dc`](../../PhysioSphere-Backend/) · Website `https://www.physiosphere.in`  
**Classification:** Internal Operational, Business, Training & Engineering Reference  

---

## Executive Welcome & Verification Snapshot
This documentation suite serves as the single authoritative reference for **Super Administrators, Operational Staff, Counsellors, Professors, Mentors, Finance Managers, Examination Managers, Engineers, and Students** operating the PhysioSphere ecosystem. Every workflow, API route (`242`), Mongoose collection (`53`), UI route (`89`), business rule (`18`), and visual figure (`118` raw + `12` annotated) was verified directly against the current `main` codebases and an isolated local stack (`66/66` Vitest suites, `173/173` tests passing `100%`).

---

## Handbook Volumes (01–12)

| Vol | Title | Primary Audience | Path |
|---|---|---|---|
| **01** | Platform Overview, Business Model, Roles & Pathways | Executives, All Staff, Stakeholders | [01-platform-overview](./01-platform-overview/README.md) |
| **02** | Super Admin & Employee Dashboard Handbook | Super Admin, Operations, All Employees | [02-admin-handbook](./02-admin-handbook/README.md) |
| **03** | Student Portal Complete User Handbook | Students, Support Desk, Counsellors | [03-student-handbook](./03-student-handbook/README.md) |
| **04** | Services, Mock Mapping, Packages, Pricing, Discounts & Entitlements | Super Admin, Commerce, Finance | [04-services-and-packages](./04-services-and-packages/README.md) |
| **05** | Mock Tests, 22-XML Import, Exam Configs & Learning Analytics | Exam Managers, Reviewers, Professors | [05-mock-tests-and-exams](./05-mock-tests-and-exams/README.md) |
| **06** | Lead Management, Student 360 CRM & Career Pathways (`Flight to Your Future`) | Counsellors, Admissions, Docs Execs | [06-leads-and-crm](./06-leads-and-crm/README.md) |
| **07** | Finance, Authoritative Pricing, Razorpay, Invoices & Refunds | Finance Manager, Accountant, Super Admin | [07-finance](./07-finance/README.md) |
| **08** | Professors, Mentorship, Coaching & Google Meet Consultations | Professors, Mentors, Counsellors | [08-professors-and-mentorship](./08-professors-and-mentorship/README.md) |
| **09** | Technical Architecture, Security, RBAC, Integrations & DevOps | Engineers, Security, DevOps | [09-technical-architecture](./09-technical-architecture/README.md) |
| **10** | Standard Operating Procedures, Emergency Runbooks, FAQ & Glossary | All Operational Roles | [10-sop-and-troubleshooting](./10-sop-and-troubleshooting/README.md) |
| **11** | System Testing, Functional Verification & Gap Register | QA Lead, CTO, Product Owner | [11-testing-and-verification](./11-testing-and-verification/README.md) |
| **12** | 5-Minute Role-Specific Quick Start Guides | New Admins, Staff & Students | [12-quick-start](./12-quick-start/README.md) |

---

## Technical References, Registers, Diagrams & Toolkits
- **REST API Reference & OpenAPI 3.1:** [API_REFERENCE.md](./api-reference/API_REFERENCE.md) · [openapi.yaml](./api-reference/openapi.yaml) · [openapi.json](./api-reference/openapi.json) *(mirrored in [`PhysioSphere-Backend/docs/`](../../PhysioSphere-Backend/docs/HANDBOOK_INDEX.md))*
- **Database Data Dictionary (53 Models + ERDs):** [DATABASE_DATA_DICTIONARY.md](./database-reference/DATABASE_DATA_DICTIONARY.md)
- **Central Business Rules Register:** [BUSINESS_RULES_MATRIX.md](./business-rules/BUSINESS_RULES_MATRIX.md)
- **Functionality Gap & Defect Register (P0–P3):** [FUNCTIONALITY_GAP_REGISTER.md](./11-testing-and-verification/FUNCTIONALITY_GAP_REGISTER.md)
- **Annotated Screenshot & Figure Library (`130` assets):** [SCREENSHOT_INDEX.md](./screenshots/SCREENSHOT_INDEX.md)
- **Editable Mermaid Workflow Diagrams (`16` `.mmd` files):** [workflow-diagrams](./workflow-diagrams/README.md)
- **Quick Reference Cheat Sheets (`11` guides):** [cheat-sheets](./cheat-sheets/README.md)
- **Role-Based Onboarding & Training Materials (`7` tracks):** [training-materials](./training-materials/README.md)
- **Help Centres:** [Public Student Help Centre](./help-centre/public-student-help/README.md) · [Admin Contextual Help Spec](./help-centre/internal-admin-help/ADMIN_CONTEXTUAL_HELP_SPEC.md)
- **Governance & Maintenance:** [CHANGELOG.md](./CHANGELOG.md) · [DOCUMENTATION_MAINTENANCE_GUIDE.md](./DOCUMENTATION_MAINTENANCE_GUIDE.md)

---

## Publication Exports & Interactive Portals
- **Excel Feature Coverage & Verification Matrix (`.xlsx`):** [PhysioSphere-Feature-Coverage-and-Verification-Matrix.xlsx](./exports/xlsx/PhysioSphere-Feature-Coverage-and-Verification-Matrix.xlsx)
- **Complete Master Handbook & 12 Individual Volume PDFs:** [`docs/exports/pdf/`](./exports/pdf/)
- **Editable Word Documents (`.docx`, Master + 12 Volumes):** [`docs/exports/docx/`](./exports/docx/)
- **Interactive Documentation Portals (Light/Dark Mode & Search):**
  - **Public Student Help Website:** [`docs/portal/student-help/index.html`](./portal/student-help/index.html) *(Strictly excludes internal APIs/DB/security details)*
  - **Restricted Internal Operational & Technical Portal:** [`docs/portal/internal-handbook/index.html`](./portal/internal-handbook/index.html)
