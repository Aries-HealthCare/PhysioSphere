# Phase 16 — Admin Dashboard Contextual Help & Field Tooltip Specification

**Status:** Design Specification & Tooltip Dictionary Ready *(Not yet wired into inline production React form inputs — awaiting separate UI implementation approval per Section 58).*

## 1. Contextual Integration Points in `AdminPortalShell` & Wizards
- **Global Top Header `?` Drawer:** Link `?` icon inside `AdminPortalShell.tsx` to load context-aware help articles matching the current `/admin/*` pathname (`/admin/commerce/`, `/admin/exams/`, `/admin/leads/`, `/admin/refunds/`).
- **Inline `<FieldHelpTooltip id="..." />` Controls:** Render accessible `?` hover/focus popovers sourced from [field-tooltips.json](./field-tooltips.json) next to key operational inputs:
  - `Validity Start Trigger`
  - `Mock Test Access Model` (`5 × 2 = 10` vs `Flexible Credits`)
  - `Regional Pricing vs Career Country`
  - `Combined Individual Service Value` / `Package Selling Price` / `Discount %` / `Student Savings`
  - `Custom Package Threshold (> ₹30,000)`
- **Role-Scoped Help Filtering:** Only surface Admin technical/commerce articles to authenticated staff roles; students exclusively see `public-student-help/` (`GAP-006`).
