# Quick Reference 05 — Configuring Automatic Discount Rules
**Path:** `Admin Dashboard -> Packages & Services -> Auto Discount Rules` · **Permission:** `pricing:write`
- **Initial Active Rule:** `Custom Package 5% Savings` (`custom_only`, Billing Country `IN`, Currency `INR`, Operator **`Strictly Greater Than (>)`**, Threshold **`30000`** major INR, **`5%`** on entire eligible subtotal).
- **Exact Math Check:** `₹29,000 -> ₹0` · `₹30,000 -> ₹0` · `₹35,000 -> -₹1,750 (₹33,250)` · `₹50,000 -> -₹2,500` (while higher tiers remain Inactive).
- **Adding/Editing Tiers:** Click `+ Add Discount Tier`, set Operator (`>` or `>=`), Country, Currency, Basis, `Allow Coupon Stacking` (default off), and toggle **Active** only after executive approval. Higher active tiers do **not** stack together.
