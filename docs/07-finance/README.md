# Volume 07 — Finance, Payments, Invoices & Refunds Handbook

**Document ID:** `PS-HB-VOL07` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Authoritative Modules:** `/admin/revenue/` · `/admin/commerce/?tab=payments` · `/admin/invoices/` · `/admin/refunds/` · `payments.service.ts` · `pricingEngine.service.ts` · `reports.service.ts`  

---

## Document Control & Table of Contents
1. [Authoritative 20-Step Checkout & Pricing Engine Sequence](#1-authoritative-20-step-checkout--pricing-engine-sequence)
2. [Razorpay Gateway Integration, Webhooks & Idempotency](#2-razorpay-gateway-integration-webhooks--idempotency)
3. [Orders, Payments & Pending Reconciliation Procedures](#3-orders-payments--pending-reconciliation-procedures)
4. [Automated Invoices, Tax Splitting & Multi-Currency Rules](#4-automated-invoices-tax-splitting--multi-currency-rules)
5. [Full & Partial Refunds, Allocated Discounts & Entitlement Revocation](#5-full--partial-refunds-allocated-discounts--entitlement-revocation)
6. [Revenue Command & Financial Reports](#6-revenue-command--financial-reports)

---

## 1. Authoritative 20-Step Checkout & Pricing Engine Sequence

Every commercial purchase across Public Offer CTAs, Standalone Services, Predefined Packages, Custom Packages, and Renewals passes through the identical backend pipeline (`pricingEngine.service.ts` + `payments.service.ts`):

1. **Validate Student Identity** (`User` + `StudentProfile` active and verified).
2. **Determine Validated Billing Country** (`overrideBillingCountry -> billingCountry -> residentialCountry -> "IN"`).
3. **Determine Authorised Currency** (Active Country Override > `IN -> INR` > Default Intl `USD`). Reject tampered frontend currency (`400 CURRENCY_BILLING_COUNTRY_MISMATCH`).
4. **Validate Selected Service/Package Codes & Quantities** (`status: "published"`, `minQuantity <= qty <= maxQuantity`).
5. **Validate Career Country Compatibility** (`normCountry` allowed on service/package).
6. **Fetch Current Authoritative Unit Prices** in integer minor units (`paise` for INR, `cents` for USD/GBP/CAD/AUD/EUR, `fils` for AED).
7. **Calculate Individual Service Subtotal** (`unitMinor * qty`).
8. **Evaluate Service Promotional Pricing** (`promotionalOffer` eligibility window, audience, currency, remaining `maxRedemptionsPerStudent`).
9. **Evaluate Predefined Package or Custom Bundle Total**.
10. **Evaluate Automatic Spending-Based Discount Tiers** (`> ₹30,000 -> 5%` highest active non-stacking tier).
11. **Apply Promotion Compatibility Rules** (`best_discount`, `individual_only`, `package_only`, `stack_all`, `exclude`).
12. **Evaluate Manual Coupon Code** (if entered & coupon stacking permitted).
13. **Proportionally Allocate Bundle Discounts Across Line Items** (`allocateProportionalDiscounts()` using largest-remainder rounding so minor-unit sums match exact penny/paisa).
14. **Calculate Authoritative Line Tax Split** (`calculateTaxSplit()` supporting both Inclusive & Exclusive GST / Zero Intl tax).
15. **Calculate Authoritative Final Payable Total** in minor units.
16. **Generate Timestamped Checkout Quote & Price Snapshots** (`OrderModel`, `CustomPackageModel`).
17. **Create Razorpay Order** via authenticated REST call (`POST /api/v1/orders`).
18. **Verify Payment Signature / Webhook (`HMAC-SHA256`)** cleanly and idempotently.
19. **Generate Immutable Itemised Invoice** (`InvoiceModel` with sequential invoice number).
20. **Create Independent `Entitlement`s & Atomic `PromotionRedemption`**.

---

## 2. Razorpay Gateway Integration, Webhooks & Idempotency

- **Required Backend Environment Variables:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` *(no live keys committed in repo; live prod checkout blocked if `RAZORPAY_WEBHOOK_SECRET` absent — see `DEF-009`)*.
- **Recommended Razorpay Webhook Events:** `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`, `refund.failed`.
- **Signature Verification (`POST /api/v1/payments/verify` & `POST /api/v1/payments/webhooks/razorpay`):**
  - Checkout signature verified using `crypto.timingSafeEqual` on `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)`.
  - Webhook signature verified against raw request body (`req.rawBody`) using `RAZORPAY_WEBHOOK_SECRET`.
- **Duplicate Webhook & Failed Payment Protection:**
  - `PaymentModel` enforces unique `idempotencyKey` / `razorpayPaymentId`. Receiving the same webhook `payment.captured` event multiple times returns `200 OK (idempotent)` with **zero duplicate invoices, zero duplicate entitlements, and zero extra redemption counts** (`BR-12`).
  - Failed or abandoned payments record `Payment.status = "failed"` and **never** consume a one-time promo (`WELCOME-CONSULT-999`).

---

## 3. Orders, Payments & Pending Reconciliation Procedures

**Navigation:** `Admin Dashboard -> Commerce & Examinations -> Payments & Pricing -> Orders & Payments (/admin/commerce/?tab=payments)`  
**Required Permission:** `finance:read` (Manual reconciliation actions: `finance:write`)

### Procedure 07-A: Inspecting & Reconciling Pending Orders
1. Filter Orders table by status **`pending`** or **`created`**.
2. Inspect `razorpayOrderId`, `studentId`, currency, total minor units, and timestamps.
3. Cross-check against Razorpay Merchant Dashboard (`Orders` / `Payments`).
4. If captured on Razorpay while webhook lagged, click **Reconcile / Verify Payment** (or trigger manual reconciliation with Razorpay Payment ID & Signature check / Audit Reason) -> updates Order to `paid`, generates Invoice, and activates Student Entitlements cleanly (`PAYMENT_RECONCILIATION_REPORT.md`).

---

## 4. Automated Invoices, Tax Splitting & Multi-Currency Rules

**Navigation:** `Admin Dashboard -> Commerce & Examinations -> Invoices (/admin/invoices/)`  

![Admin Invoices Light Mode](../screenshots/raw/10-finance-invoices-refunds/admin-invoices-preview-light.png)
*Figure 07-01 — Itemised Tax Invoices Preview (`/admin/invoices/`).*

- **Sequential Numbering:** Atomic counter generates permanent invoice numbers (`INV-YYYY-XXXXXX`).
- **Tax Calculation Policy:** Configured explicitly per regional price row (`taxRateBps`, `taxInclusive`):
  - **Inclusive India Example (`₹999` with `18% GST`):** `Taxable Base = Math.round(99900 × 10000 / 11800) = 84661 paise (₹846.61)` · `Tax = 15239 paise (₹152.39)` · `Total = ₹999.00`.
  - **Exclusive Example:** Tax added cleanly on top of discounted subtotal line items.
- **Immutability:** Changing Master Service prices or GST rates later does **not** mutate historical issued invoices (`InvoiceModel`). Both Student Portal (`/student/payments/`) and Admin Invoices allow printable/HTML & downloadable itemised invoice views.

---

## 5. Full & Partial Refunds, Allocated Discounts & Entitlement Revocation

**Navigation:** `Admin Dashboard -> Commerce & Examinations -> Refunds & Reconciliation (/admin/refunds/)`  
**Required Permission:** `finance:refund` (Super Admin, Finance Manager, Accountant — explicitly blocked for Counsellors, Professors, Exam Managers).

### Procedure 07-B: Approving & Processing a Full or Partial Refund
- **Prerequisites:** Captured `Payment` / `Order`; verified student refund request or Admin refund decision.
- **Step-by-Step Instructions:**
  1. Open `/admin/refunds/` -> inspect pending student refund requests or click **Initiate Refund**.
  2. Locate target `OrderNumber` / `PaymentId`. Review consumed entitlements (`used mock attempts`, `completed consultations`, `delivered SOP docs`).
  3. Select **Full Refund** or **Partial Refund** (selecting specific item lines — engine uses stored `allocatedDiscountMinor` per line so refunded totals never exceed net amount paid!).
  4. Enter mandatory **Refund Reason** and select whether to **Revoke Linked Entitlements** (default checked) and **Restore Promo Eligibility** (`restoreOnRefund` default `false`).
  5. Click **Approve & Process Refund** (`POST /api/v1/refunds`).
- **Backend, Student Portal & Ledger Impact:**
  - Calls Razorpay Refund API when live gateway keys active (or records explicit refund reference in audit ledger).
  - Creates immutable `RefundModel` + updates `Order.status` (`refunded` or `partially_refunded`) and reduces **Net Collections** KPIs (`Gross - Refunds`).
  - Marks linked unconsumed `Entitlement` documents `status: "revoked"` -> Student's Exam Centre / Booking button disables immediately (`403`) -> Student receives notification & updated invoice/refund record (`WF-10`).
- **Verification Status:** `Implemented and Verified` (`m9-payments-invoices-reconciliation.test.ts`; live gateway API execution gated by live Razorpay keys `GAP-001` / `DEF-009`).

---

## 6. Revenue Command & Financial Reports

**Locations:** `/admin/revenue/` (`Payments & Pricing`) · `/admin/analytics/` (`Reports & Analytics`)  
- Displays real-time multi-currency collections (never merging INR and USD without documented conversion), **Actual vs `₹10,00,000` Monthly Target**, Gross vs Refunds vs Net Revenue, P&L breakdown, Revenue by Billing Country vs Target Destination Country, Pending Ageing, Discount Utilisation, and CSV/Excel financial exports (`finance:export`).
