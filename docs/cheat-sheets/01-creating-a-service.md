# Quick Reference 01 — Creating a Master Service
**Path:** `Admin Dashboard -> Packages & Services -> Master Services -> + Create Service` · **Permission:** `pricing:write`
1. **Pick Category First** (e.g. `One-on-One Consultation`, `Mock Tests`, `Documentation Assistance`). The form hides irrelevant fields automatically.
2. **Enter Name & Review Code:** Auto-generates uppercase SKU (e.g. `GLOBAL-1ON1-CONSULT`). Set **Career Country** (`Global` or target country) & Goals.
3. **Configure Regional Pricing:** Enter India **INR** price + tax (`18% GST` Inclusive/Exclusive) AND independent International **USD** flat price (never FX-converted).
4. **Set Promotion (Optional):** Toggle `Enable Promotional Offer` -> select Audience (`Newly Registered`), Window (`30d`), Max Redemptions (`1`), Currency (`INR`), Mode (`Automatic`).
5. **Map Content & Validity:** Attach mock tests or consultation rules; set `Validity Days`, `Validity Model`, and `Validity Start Trigger` (`confirmed_payment` recommended).
6. **Verify Preview & Publish:** Inspect *New India*, *Existing India*, and *Intl (USD)* preview tabs -> **Save Draft** -> **Publish Service**.
