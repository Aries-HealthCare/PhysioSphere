# PhysioSphere Documentation Changelog

## v1.1.0 — 2026-12-14
**Development Branches:** `feat/website-form-standardisation-crm` (both repositories)

### Added & Updated
- **Website Form Standardisation & Central Lead Capture (`Volume 06`):** Unified all **17** public website enquiry forms under `LeadCaptureForm` + `POST /api/leads` -> `POST /api/v1/public/leads` + `GET /api/v1/public/form-options`, with E.164 calling-code normalization, repeat-enquiry deduplication, cross-identity conflict review, automated acknowledgement emails, Admin notification deep-links (`/admin/leads/?leadId=...`), zero-PII `sessionStorage` registration prefill, and CRM/Dashboard analytics separation between free registrations and paid conversions.
- **Live Verification Evidence (`Volume 11`):** Added `12` curated desktop/mobile visual verification screenshots (`docs/screenshots/lead-forms/`), 17-route live HTTP/SEO/API E2E checks, and updated backend (`43/43` files, `104/104` tests) & frontend (`25/25` files, `77/77` tests) verification records.

## v1.0.0 — 2026-12-14
**Baseline Commits:** Frontend `PhysioSphere@105566fa073fa931919ba21d99d3a0704ce036bb` · Backend `PhysioSphere-Backend@cb4875dca78dca5d3f52012429249aaa6c56be73`  
**Branch:** `docs/operational-handbook-v1` (both repositories)

### Added
- **Complete 12-Volume Enterprise Operational Handbook** (`docs/01-platform-overview/` through `docs/12-quick-start/`).
- **Automated Technical References:** 242-endpoint REST API Reference + OpenAPI 3.1.0 (`openapi.yaml`, `openapi.json`) + 53-model MongoDB Data Dictionary mirrored cleanly in `PhysioSphere-Backend/docs/`.
- **Central Governance Registers:** `BUSINESS_RULES_MATRIX.md` (18 core rules) and `FUNCTIONALITY_GAP_REGISTER.md` (honest P0–P3 & integration gaps, including newly discovered Light-Mode contrast items `DEF-021`, `DEF-022`, `DEF-023`).
- **Visual Documentation Library:** 118 curated real screenshots across all modules + 12 crisp annotated figures (`fig-01`–`fig-12`) + `SCREENSHOT_INDEX.md`.
- **Workflow Diagrams:** 16 editable `.mmd` Mermaid architecture, ERD, RBAC, and end-to-end business workflow files (`WF-01`–`WF-12`).
- **Operational Toolkits:** 11 one-page Quick Reference Cheat Sheets (`docs/cheat-sheets/`), 7 role Training Modules (`docs/training-materials/`), Public Student Help Centre (`17` articles), Phase 16 Internal Admin Contextual Help Spec + `field-tooltips.json`.
- **Multi-Format Exports & Interactive Portals:** 8-sheet XLSX Feature Coverage Matrix, 13 branded searchable PDFs, 13 editable `.docx` Word files, and strictly isolated Public Student Help Portal vs Restricted Internal Handbook Portal (`docs/portal/`).
