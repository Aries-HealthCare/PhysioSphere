# Quick Reference 10 — Processing Refunds & Revoking Access
**Path:** `Admin Dashboard -> Refunds & Reconciliation (/admin/refunds/)` · **Permission:** `finance:refund`
1. **Inspect Consumption:** Locate target Order -> verify used mock attempts, completed consultations, or delivered documents.
2. **Choose Scope:** Full Refund OR Partial Refund (select specific items — engine accounts for proportionally allocated bundle discounts automatically).
3. **Set Access Policy & Approve:** Keep **Revoke Linked Entitlements** checked; leave **Restore Promo** unchecked unless explicitly approved; enter mandatory Audit Reason -> submit. Linked unconsumed entitlements lock immediately (`403`).
