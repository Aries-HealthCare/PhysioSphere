# PhysioSphere — Editable Mermaid Workflow & Architecture Diagram Library

All system architecture, ER, and end-to-end operational workflow diagrams are maintained as editable `.mmd` Mermaid source files alongside the repository documentation and rendered cleanly into interactive portals and publication exports.

## System Architecture & Database ER Diagrams
| ID | Diagram | Scope | File |
|---|---|---|---|
| `ARCH-01` | Platform System Architecture | Public Website, Admin, Student Portal, Express Backend, MongoDB, B2, Razorpay, Google Calendar/Meet, SMTP, WhatsApp | [system-architecture.mmd](./system-architecture.mmd) |
| `ARCH-02` | Dynamic RBAC & Role-Specific Workspaces | TOTP MFA, JWT/Refresh, `/admin/me/workspace`, 8 Role Workspaces + Custom Roles | [rbac-architecture.mmd](./rbac-architecture.mmd) |
| `ERD-01` | Core CRM, Pathways & Operations ERD | Users, Profiles, Roles, Sessions, Leads, Countries, Pathways, Documents, Support | [database-erd-core.mmd](./database-erd-core.mmd) |
| `ERD-02` | Commerce, Payments & Examination ERD | Services, Packages, Custom Packages, Coupons, Orders, Invoices, Refunds, Entitlements, Exams | [database-erd-commerce-exams.mmd](./database-erd-commerce-exams.mmd) |

## End-to-End Business Workflow Diagrams (WF-01 – WF-12)
| ID | Workflow Name | Primary Actors | File |
|---|---|---|---|
| `WF-01` | Organic Website Lead to Paying Student | Visitor, Counsellor, Student | [wf-01-organic-website-lead-to-paying-student.mmd](./wf-01-organic-website-lead-to-paying-student.mmd) |
| `WF-02` | Free Student Registration & Email Verification | Student, Auth Service | [wf-02-free-student-registration.mmd](./wf-02-free-student-registration.mmd) |
| `WF-03` | New Student Consultation Offer (`₹1,599 -> ₹999` / `$59`) | Verified Student, Pricing Engine, Razorpay | [wf-03-new-student-consultation-offer.mmd](./wf-03-new-student-consultation-offer.mmd) |
| `WF-04` | Create & Sell a Mock Test Service | Exam Manager, Super Admin, Student | [wf-04-create-and-sell-mock-test-service.mmd](./wf-04-create-and-sell-mock-test-service.mmd) |
| `WF-05` | Admin Predefined Package Builder | Super Admin, Commerce Engine | [wf-05-admin-predefined-package.mmd](./wf-05-admin-predefined-package.mmd) |
| `WF-06` | Student Custom Package Builder | Student, Custom Package Service, Razorpay | [wf-06-student-custom-package.mmd](./wf-06-student-custom-package.mmd) |
| `WF-07` | Automatic 5% Package Discount (> ₹30,000) | Pricing Engine, Student, Finance | [wf-07-automatic-5pct-package-discount.mmd](./wf-07-automatic-5pct-package-discount.mmd) |
| `WF-08` | Appointment Scheduling & Google Meet Integration | Student, Mentor/Professor, Google Calendar | [wf-08-appointment-scheduling.mmd](./wf-08-appointment-scheduling.mmd) |
| `WF-09` | International Career Pathway (`Flight to Your Future`) | Student, Documentation Exec, Admin | [wf-09-international-career-pathway.mmd](./wf-09-international-career-pathway.mmd) |
| `WF-10` | Refund & Financial Reconciliation | Student, Finance Manager, Razorpay | [wf-10-refund-and-reconciliation.mmd](./wf-10-refund-and-reconciliation.mmd) |
| `WF-11` | Independent Service Expiry & Renewal / Extension | Entitlement Engine, Student, Admin | [wf-11-service-expiry-and-renewal.mmd](./wf-11-service-expiry-and-renewal.mmd) |
| `WF-12` | Student Country Change Workflow (`CA -> AU`) | Student, Super Admin, Pathway & Isolation Engines | [wf-12-student-country-change.mmd](./wf-12-student-country-change.mmd) |
