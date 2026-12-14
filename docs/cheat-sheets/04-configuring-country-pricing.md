# Quick Reference 04 — Configuring Country-Wise Pricing
**Path:** `Master Service / Predefined Package Editor -> Section 2: Regional Pricing` · **Permission:** `pricing:write`
- **Billing Country != Career Country:** Currency uses the student's **validated billing country** (`IN` -> `INR ₹`), never target destination (`BR-04`).
- **Resolution Hierarchy:** `1) Active Country Override (e.g. UK -> GBP)` > `2) India Billing (INR)` > `3) Default International Flat Price (USD)`.
- **Adding an Override:** Click `+ Add Country Override` -> choose Billing Country, Currency (`GBP`, `CAD`, `AUD`, `EUR`, `AED`, `USD`, `INR`), Standard Price, Optional Promo, Effective Window, and set **Active**.
- **Payment Check:** Verify Razorpay merchant multi-currency support before activating non-INR/non-USD live currencies.
