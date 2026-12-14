# PhysioSphere Documentation Maintenance Guide

**Owner:** Engineering & Operations Lead · **Version:** 1.0 · **Date:** 2026-12-14  

---

## 1. When Documentation Must Be Updated
Update documentation inside the **same feature branch or immediate follow-up PR** whenever any of the following changes occur:
- Adding/modifying an Express API endpoint (`src/modules/*/*.routes.ts`) or Zod schema.
- Adding/modifying a Mongoose schema (`src/database/models/*.model.ts`).
- Adding/changing a Next.js App Router page (`src/app/**/page.tsx`) or Wizard form fields (`AdminServiceCataloguePanel.tsx`, `AdminPackagesAndFulfillmentPanel.tsx`, `CustomPackageBuilderView.tsx`).
- Changing RBAC roles (`src/constants/roles.ts`), workspace navigation (`workspace.service.ts`), pricing rules (`pricingEngine.service.ts`), or discount thresholds (`commerceConfig.service.ts`).
- Resolving or discovering defects in `FUNCTIONALITY_GAP_REGISTER.md` (e.g., `DEF-021`–`DEF-023`).

---

## 2. Reproducible Regeneration Pipeline
All technical specifications, annotated figures, spreadsheets, PDFs, Word documents, and portals regenerate reproducibly from scripts stored under `PhysioSphere/docs/scripts/`:

```bash
# 1. Re-extract live code inventories (endpoints, models, pages, roles, env vars)
node /path/to/extract_inventory.mjs

# 2. Regenerate API Reference, OpenAPI 3.1 (YAML/JSON) & Database Data Dictionary (+ Backend mirror)
node PhysioSphere/docs/scripts/generate_tech_refs.mjs

# 3. Regenerate Annotated Figures & Complete Screenshot Index
python3 PhysioSphere/docs/scripts/annotate_screenshots.py

# 4. Regenerate 8-Sheet Feature Coverage & Verification Matrix Workbook (.xlsx)
node PhysioSphere/docs/scripts/build-xlsx.mjs

# 5. Regenerate All 13 Branded Searchable PDFs (Master + Volumes 01-12)
node PhysioSphere/docs/scripts/build-pdfs.mjs

# 6. Regenerate All 13 Editable Word Documents (.docx)
python3 PhysioSphere/docs/scripts/build-docx.py

# 7. Regenerate Separated Public Student & Restricted Internal Documentation Portals
node PhysioSphere/docs/scripts/build-portals.mjs

# 8. Execute Automated Link, Redaction, Portal Isolation & Binary Integrity Gate
node PhysioSphere/docs/scripts/verify-docs.mjs
```

---

## 3. Confidentiality & Redaction Checklist Before Publishing Docs
1. **Never** run export generators while temporary screenshots contain real customer/student PII or live keys.
2. Always run `verify-docs.mjs` after updates to confirm **0** internal `/api/v1/admin/` paths, DB schema internals, or secrets appear inside `docs/help-centre/public-student-help/` or `docs/portal/student-help/`.
3. Keep raw XML question text and correct answer keys strictly excluded from every handbook, spreadsheet, and OpenAPI example.
4. Increment header **Document Version**, **Publication Date**, and `docs/CHANGELOG.md` on every release.
