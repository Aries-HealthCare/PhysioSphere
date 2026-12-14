# Quick Reference 09 — Managing Payments & Pending Reconciliation
**Paths:** `/admin/commerce/?tab=payments` · `/admin/invoices/` · `/admin/revenue/` · **Permission:** `finance:read` / `finance:write`
1. **Track Payments:** Filter Orders by `paid`, `pending`, `failed`, or `refunded`. Check `razorpayOrderId` & `razorpayPaymentId`.
2. **Handle Webhooks & Retries:** Duplicate Razorpay webhooks are strictly idempotent (zero double entitlements). Failed payments never consume one-time promos.
3. **Pending Orders Check:** Cross-verify stuck `pending` orders in Razorpay Dashboard -> run **Reconcile** with audit note if gateway already captured -> confirm Invoice & Entitlements issued.
