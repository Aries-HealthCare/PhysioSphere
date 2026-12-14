# Volume 04 — Services, Packages, Pricing & Promotions Handbook

**Document ID:** `PS-HB-VOL04` · **Version:** 1.0 · **Publication Date:** 2026-12-14  
**Authoritative Modules:** `AdminServiceCataloguePanel.tsx` · `ServiceContentMappingSection.tsx` · `AdminPackagesAndFulfillmentPanel.tsx` · `CustomPackageBuilderView.tsx` · `pricingEngine.service.ts` · `commerceConfig.service.ts`  

---

## Document Control & Table of Contents
1. [Commerce Architecture Overview](#1-commerce-architecture-overview)
2. [Master Service Catalogue — Exhaustive Field Reference](#2-master-service-catalogue--exhaustive-field-reference)
3. [Practical Step-by-Step Service Creation Tutorials (Examples 1–10)](#3-practical-step-by-step-service-creation-tutorials-examples-110)
4. [Mock Test Content Mapping & Access Models](#4-mock-test-content-mapping--access-models)
5. [Regional & Country-Wise Pricing Engine](#5-regional--country-wise-pricing-engine)
6. [Admin 7-Step Predefined Package Builder](#6-admin-7-step-predefined-package-builder)
7. [Student Custom Package Builder ("Build Your Own Career Package")](#7-student-custom-package-builder-build-your-own-career-package)
8. [Automatic Spending-Based Discount Engine & Dynamic Progress Bar](#8-automatic-spending-based-discount-engine--dynamic-progress-bar)
9. [Coupons, Promotions & Service/Bundle Stacking Compatibility](#9-coupons-promotions--servicebundle-stacking-compatibility)
10. [Student Entitlements & Independent Service Validity Lifecycle](#10-student-entitlements--independent-service-validity-lifecycle)

---

## 1. Commerce Architecture Overview

The **Master Service Catalogue** (`ServiceItemModel`, `/admin/commerce/?tab=services`) is the **single source of truth** across the entire PhysioSphere platform. Predefined Packages (`PackageItemModel`) and Student Custom Packages (`CustomPackageModel`) reference master service codes and calculate pricing through the exact same authoritative backend engine (`pricingEngine.service.ts`). Changes to Master Catalogue pricing create new snapshots and **never** silently alter existing paid student entitlements (`BR-14`).

![Master Service Builder Annotated](../screenshots/annotated/fig-02-create-master-service-annotated.png)
*Figure 02 — Category-Driven Create Master Service Builder (`fig-02-create-master-service-annotated.png`).*

---

## 2. Master Service Catalogue — Exhaustive Field Reference

**Navigation:** `Admin Dashboard -> Commerce & Examinations -> Packages & Services -> Master Services -> + Create Service`  
**Required Permission:** `pricing:write` (View catalogue: `pricing:read`)

### Exhaustive Create Master Service Field Reference Table

| # | UI Label & Backend Field | Simple English Description | Req | Allowed Values / Format | Default Value | Pricing / Access / Validity / Package Impact |
|---:|---|---|---:|---|---|---|
| 1 | **Service Category** (`category`) | Classifies service & dynamically toggles category-specific sections | Yes | 18 categories (`One-on-One Consultation`, `Country Selection Counselling`, `International Licensing Assistance`, `Documentation Assistance`, `Credential Evaluation Assistance`, `Mock Tests`, `Question Banks`, `Study Materials`, `Examination Coaching`, `Clinical Mentorship`, `Combined Services`, `Other Services`, etc.) | `One-on-One Consultation` | Controls visible config panels (`consultationConfig`, `mockTestConfig`, `contentMapping`), default portal features, and custom-package grouping |
| 2 | **Service Name** (`name`) | Student-facing commercial title | Yes | 3–140 chars | Blank *(Must be provided)* | Shown in Catalogue, Package Summaries, Cart, Invoices, and Student Portal (`My Services`) |
| 3 | **Service Code** (`code`) | Unique uppercase commercial SKU | Yes | Uppercase `A-Z`, `0-9`, `-`, `_` (max 30 chars) | Auto-generated from Country + Name | Permanent identifier used by URLs, packages, coupons, and entitlements (`Immutable once transactions exist`) |
| 4 | **Applicable Career Country** (`countryCode` / `applicableCountries`) | Target destination country(s) eligible for this service | Yes | `Global` (`countryCode: null`, `applicableCountries: []`) or any subset of `UK`, `IE`, `US`, `CA`, `AU`, `AE`, `NZ` | `Global` | Strictly filters visibility in Student Catalogue & Custom Package Builder; **does NOT decide billing currency** |
| 5 | **Licensing Board & Exam** (`authorityCode`, `examCategory`) | Regulatory authority & exam scope filter | No | `HCPC`, `CORU`, `FSBPT`, `CAPR`, `APC`, `DHA`, `DOH`, `MOHAP` + exam category | Empty | Filters compatible mock tests and packages cleanly |
| 6 | **Applicable Student Goals** (`applicableGoals`) | Goals under which students should see this service | Yes | Multi-select from `STUDENT_GOALS` (`country_guidance`, `complete_licensing`, `documentation_only`, `credential_evaluation`, `mock_exams_only`, `exam_coaching`, `topic_preparation`, `personal_mentorship`, `custom_package`) | Category default | Determines onboarding recommendations and goal-based filtering |
| 7 | **Student-Facing Description** (`description`) | Plain-language overview shown on service cards | Yes | Non-empty text | Blank | Displayed on student storefront cards and checkout previews |
| 8 | **India Original Price** (`prices[INR].amountMinorUnits`) | Standard Indian selling price stored internally as paise (`× 100`) | Yes | Non-negative INR major value (e.g. `1599`) | `1599` (consult) | Authoritative base INR price before promo/package discounts for Indian billing accounts |
| 9 | **India Promotional Offer Price & Discount Method** (`promoAmountMinorUnits`, `discountType`, `discountValue`) | Reduced India offer price (`fixed` off or `percentage` off) | No | `None`, `Fixed Amount Off`, `Percentage (%)` | `999` / `Fixed 600` (consult) | Automatically evaluated for eligible students when Promotion Toggle is enabled |
| 10 | **India Tax Rate & Tax Display Mode** (`taxRateBps`, `taxInclusive`) | GST percentage (`18%` = `1800` BPS internally) & inclusive vs exclusive calculation | Yes | `0%`, `5%`, `12%`, `18%`, custom % · `Tax Inclusive` or `Tax Exclusive` | `18%`, `Tax Inclusive` | Split cleanly on generated PDF/HTML invoices; human % shown in Admin UI instead of raw BPS |
| 11 | **International Flat Price (USD), Tax & Mode** (`prices[USD]`) | Independent flat USD price for billing outside India (never auto-converted from INR) | Yes | Positive USD major value (e.g. `59`), optional USD promo, tax %, mode | `$59 USD`, `0%`, `Tax Inclusive` | Applied automatically for all international students without an explicit country override |
| 12 | **Country-Specific Price Overrides** (`countryOverrides[]`) | Optional billing-country currency overrides (`GBP`, `CAD`, `AUD`, `EUR`, `AED`, `USD`, `INR`) | No | Per row: Billing Country, Currency, Standard Price, Optional Promo Price, Tax %, Effective From/Until, Active toggle | Disabled (`[]`) | Highest priority in pricing resolution hierarchy (`Step 1` before regional defaults) |
| 13 | **Promotional Offer & Eligibility** (`promotionalOffer.*`) | Enable promo, Audience (`New Registered`, `Existing`, `All`, `Segment Tags`), Application Mode (`Automatic` vs `Manual Coupon`), Synced Coupon Code, Window Days, Start/End Dates, Max Redemptions, Currencies, First-Purchase Only, Verify-Email Req, Allow Stacking, Restore on Refund | Conditional | Structured promo rule object synced atomically to `CouponModel` | Enabled for Consult (`WELCOME-CONSULT-999`, `30d`, `1x`, `INR`) | Prevents frontend promo spoofing; enforces atomic single-redemption tracking per verified student (`BR-12`) |
| 14 | **Mock Test Content Mapping** (`mockTestConfig.*`) | Visible for Mock/Combined categories; configures access model (`None`, `Specific`, `Single`, `Library`, `Flexible Credits`, `Subscription`), Attempts/Exam, Pooled Credits, Retake Policy, Unlimited toggle, Review/Explanations/Analytics/Reset flags & selected exam table | Conditional | 6 access models + `selectedExamCodes` + granular analytics booleans | `none` for consult; `specific_exams` for mocks | Dictates **exact** exam IDs unlocked & attempt pool math (`BR-11`) |
| 15 | **Category Content Mapping** (`contentMapping.*`) | Consultations (duration, sessions, Google Meet, credit consumption policy), Coaching (cohort codes + professors), QBank (categories, topics, practice limit), Study Materials, Documentation workflows | Conditional | Category-linked IDs & operational policies | `30m / 1 session / google_meet / on_completion_or_no_show` | Automatically configures downstream module delivery (`appointments`, `coaching`, `qbank`) |
| 16 | **Service Validity & Access Lifecycle** (`validityDays`, `validityModel`, `validityStartTrigger`, `usageLimit`, `serviceDeliveryDurationDays`, `allowRenewal`, `allowExtension`) | Validity days, model (`Fixed Period`, `Attempt-Based`, `Credits`, `Session-Based`, `Deliverable-Based`, `Hybrid`), Validity Start Trigger (`Confirmed Payment`, `Admin Activation`, `First Use`, `Scheduled Start`), Credits/Uses, Delivery SLA days | Yes | Integer >= 1 days + valid enum + booleans | `30d`, `confirmed_payment`, `1` | **Publication Gate:** No service publishes without valid validity policy (`BR-09`) |
| 17 | **Package & Standalone Eligibility** (`eligibleForIndividualPurchase`, `eligibleForPredefinedPackage`, `eligibleForCustomPackage`, `minQuantity`, `maxQuantity`, `allowUpgrade`, `promotionCompatibility`) | Controls where service can be sold (`Standalone`, `Predefined Packages`, `Custom Builder`), min/max qty, upgrade & bundle discount stacking mode | Yes | Booleans + `minQuantity >= 1`, `maxQuantity >= min` + compatibility policy | All `true`, `1`–`5`, `best_discount` | Prevents unapproved standalone items from appearing inside package builders |
| 18 | **Student Portal Features Unlocked** (`portalFeatures[]`) | Multi-select badges granting dynamic Student Portal navigation & route access | Yes | Subset of 13 `PORTAL_FEATURE_KEYS` | Category defaults | Grants UI visibility AND backend API access (`EntitlementModel`) |
| 19 | **Advanced Settings** (`deliverables`, `exclusions`, `requiredDocuments`, `prerequisites`, `incompatibleServiceCodes`, `assignedDepartment`, `deliveryWorkflowType`) | Expandable drawer for deliverables bullet list, exclusions, required vault documents, dependency blocking, incompatibilities & owning department | No | Text lists / comma-separated service codes / department string | Category workflow defaults | Blocks checkout or prompts prerequisite warnings in Package Builders |
| 20 | **Live 3-Persona Preview** | Right-hand sticky card testing `New India`, `Existing India`, and `Intl (USD)` rendering + **Verify via Backend** button | Read-only | Interactive preview | Live form state | Confirms exact tax split and promo badge before clicking **Publish Service** |

---

## 3. Practical Step-by-Step Service Creation Tutorials (Examples 1–10)

Every procedure below follows `Admin Dashboard -> Commerce & Examinations -> Packages & Services -> Master Services -> + Create Service`.

### Example 1 — One-on-One International Career Consultation (`GLOBAL-1ON1-CONSULT`)
- **Purpose:** Flagship 30-minute Google Meet consultation driving free-to-paid student conversion (`₹1,599` std, `₹999` new Indian offer, `$59 USD` international).
- **Seeded Reference Note:** `seedGlobalConsultationServiceDraft()` pre-seeds `GLOBAL-1ON1-CONSULT` as **`draft`** for Admin review; avoid duplicating it — click **Edit** on the existing row, verify values, and click **Publish**.
- **Exact Configuration Values:**
  1. **Category:** `One-on-One Consultation` · **Code:** `GLOBAL-1ON1-CONSULT` · **Name:** `1-on-1 International Career Consultation` · **Country:** `Global` (`All Destinations`).
  2. **Regional Pricing:** India Standard `1599`, Promo Price `999` (`Fixed Amount Off 600`), Tax `18% GST` (`Tax Inclusive`). International Flat USD `59`, Promo blank, Tax `0%`, Country Overrides disabled.
  3. **Promotions:** Checked `Enable Promotional Offer`, Audience `Newly Registered & Verified Students`, Mode `Automatic Discount at Checkout`, Synced Coupon `WELCOME-CONSULT-999`, Eligibility Window `30` days, Max Redemptions `1`, Currency `INR`, Verified Email checked, Stacking off.
  4. **Consultation Config:** Duration `30` min, Sessions `1`, Platform `Google Meet (Calendar Synced)`, Consumption Rule `Consume on Session Completion or No-Show`.
  5. **Mock Test Mapping:** Strictly **None** (`No Mock Test Access`) so consultations never accidentally unlock licensure exams.
  6. **Validity & Portal Features:** `30` days from `Confirmed Payment`, Usage `1`, Features: `country_consultation`, `country_discovery`, `appointments`.
  7. **Eligibility:** Check Standalone, Predefined, Custom Package; Min `1` / Max `5`.
- **Verification & Student Journey:** Check 3-Persona Preview tabs -> New Indian sees `₹999 (Save ₹600)`, Existing Indian sees `₹1,599`, International sees `$59 USD` -> Click **Save & Sync Rules** -> **Publish**.

### Example 2 — Single Mock Test Service
- Select Category `Single Mock Examination` (or `Mock Tests`), Target Country (e.g., `CA` / `CAPR` / `CPTE_WRITTEN`), Description -> Section 4 **Mock Test Content Mapping**: pick **Single Mock Test**, filter by Country `CA`, select `1` published CPTE mock exam, set `Attempts Per Exam = 2`, enable `allowReview`, `allowExplanations`, `allowPerformanceAnalytics` -> Pricing (`₹599` / `$12 USD`) -> Validity `60` days (`attempt_based`) -> Portal Features (`exam_centre`, `performance_analytics`) -> Save & Publish.

### Example 3 — Five Mock Test Service (`5 × 2 = 10` Attempts)
- Select Category `Mock Examination Package` -> Section 4: choose **Specific Mock Test Selection** -> filter by target country & exam (e.g., `AE` / `DHA`) -> check **5** published mock tests -> set **Attempts Per Mapped Exam = `2`** -> Confirm the live yellow preview banner displays **`5 selected mock tests × 2 attempt(s) each = 10 permitted examination attempts`** -> configure INR/USD prices + `180` days validity -> Publish.

### Example 4 — Complete Mock Test Library Access
- Choose **Complete Examination Library** in Section 4 -> Select target Country (`US`) and Exam (`FSBPT / NPTE`) -> Decide explicitly whether future newly published NPTE exams automatically unlock for existing holders by toggling **`Include Future Published Mock Tests Automatically`** (`includeFuturePublishedExams: true` vs `false`) -> Configure Validity (`180` days) -> Publish.

### Example 5 — Flexible Mock Test Credits (`10` Pooled Credits)
- Choose Category `Flexible Mock Examination Credits` (or Section 4 model **Flexible Mock Test Credits**) -> Set **`Flexible / Pooled Credits = 10`** -> Select the eligible pool of exams students may redeem credits against -> Set Validity (`180` days) -> Publish. Students choose any eligible mock in Exam Centre, deducting 1 credit per started attempt atomically.

### Example 6 — Documentation Assistance
- Select Category `Documentation Assistance` (e.g., `UK` / `HCPC` Course Information Form or `AE` / `DHA` PSV) -> Mock Test Mapping automatically hidden/None -> Section 8 **Advanced Settings**: list Required Vault Documents (`degree_certificate`, `academic_transcripts`, `experience_letters`) and Deliverables -> Assign Department `documentation` -> Validity `120` days (`deliverable_based`) -> Portal Features: `journey_pathway`, `document_vault` -> Publish.

### Example 7 — Question Bank Access
- Select Category `Question Banks` -> Configure `contentMapping.questionBankCategories` & allowed topic lists plus optional daily/total `questionPracticeLimit` -> Unlock portal features `topic_practice`, `performance_analytics` -> Publish.

### Example 8 — Study Material Service
- Select Category `Study Materials` -> Under Content Mapping select existing published CMS/Content items, guides, and video modules (`studyMaterialIds`) -> Unlock `study_planner` / `topic_practice` -> Publish.

### Example 9 — Examination Coaching Programme
- Select Category `Examination Coaching Programme` -> Map published `CoachingProgramme` cohorts (`coachingProgrammeCodes`), assign Mentor/Professor faculty (`assignedProfessorIds`), set Validity (`120` days `fixed_period`) -> Unlock `coaching_programme`, `study_planner`, `topic_practice`, `mentor_guidance` -> Publish.

### Example 10 — Country Selection Counselling (For Undecided Students)
- Select Category `Country Selection Counselling` -> Leave Country = **`Global`** -> Under Applicable Goals select **`country_guidance`** -> Set affordable entry pricing (e.g., `₹499` / `$9 USD`) -> Unlock `country_consultation`, `country_discovery`, `appointments` -> Ensure **No Mock Test Access** -> Publish. Appears immediately inside the `not_decided` Student Portal (`Explore Countries` & `Country Guidance`).

---

## 4. Mock Test Content Mapping & Access Models

![Mock Test Content Mapping Annotated](../screenshots/annotated/fig-03-mock-test-mapping-annotated.png)
*Figure 03 — Mock Test Content Mapping & Live Entitlement Calculation (`fig-03-mock-test-mapping-annotated.png`).*

Fetched live via `GET /api/v1/services/admin/content-catalog` from the real `ExaminationModel` collection (including all 22 imported Moodle XML mock papers — **zero duplication**).

| Access Model | Exact Backend Rule (`examEngine.service.ts` + `EntitlementModel`) | Sample Permitted Total |
|---|---|---|
| `none` | Unlocks 0 mock examinations | `0` |
| `single_exam` | Unlocks strictly `1` specific checked `examId` with `attemptsPerExam` tries | `1 × attemptsPerExam` |
| `specific_exams` | Unlocks only the checked list of `mappedExamIds[]`; **blocks all other mocks even in the same country (`403`)** | `count(mappedExamIds) × attemptsPerExam` |
| `full_library` | Unlocks all published mocks matching `countryCode` + `examCategory`; respects `includeFuturePublishedExams` snapshot flag | Dynamic (Library size) |
| `flexible_credits` | Grants `pooledCredits` redeemable once per attempt on any eligible mock in the configured library | `pooledCredits × quantity` |
| `subscription` | Time-windowed access through `validUntil` supporting either capped or `unlimitedAttempts: true` | Unlimited or capped |

**Critical Distinction:** Never confuse *Number of Selected Mocks* with *Attempts Per Exam* or *Pooled Credits*. Example: selecting `5` mocks at `2` attempts each creates `10` tracked per-exam attempts (`2` per exam, NOT `10` runs of Exam #1).

---

## 5. Regional & Country-Wise Pricing Engine

![Country Pricing Overrides Annotated](../screenshots/annotated/fig-04-country-pricing-override-annotated.png)
*Figure 04 — India INR, Default International USD & Billing-Country Overrides (`fig-04-country-pricing-override-annotated.png`).*

**Authoritative Resolution Sequence (`pricingEngine.service.ts`):**
1. Resolve student's **validated billing country** (`overrideBillingCountry -> StudentProfile.billingCountry -> residentialCountry -> "IN"`). **Target career country is NEVER used to pick billing currency.** *(Example: Indian resident preparing for Canada CPTE pays in `INR`, not `CAD`/`USD`.)*
2. Check active **Country-Specific Override** (`findActiveCountryOverride`): if `countryCode` matches billing country, `isActive: true`, and current time is within `[effectiveFrom, effectiveUntil]`, use that currency (`GBP`, `CAD`, `AUD`, `EUR`, `AED`, `USD`, `INR`).
3. Otherwise if `billingCountry === "IN"`, use **India INR** row.
4. Otherwise use **Default International USD** flat price (never converted by FX rate from INR).
5. Evaluate same-currency `promotionalOffer` / `CouponModel` rules.
6. Calculate `calculateTaxSplit(netMinorUnits, taxRateBps, taxInclusive)`.
7. Generate immutable server quote & Razorpay order in integer minor units. Attempting to submit a mismatched `currency` from browser dev tools throws `HTTP 400 CURRENCY_BILLING_COUNTRY_MISMATCH`.

---

## 6. Admin 7-Step Predefined Package Builder

**Location:** `Admin Dashboard -> Commerce & Examinations -> Packages & Services -> Predefined Packages -> + Create Predefined Package` (`AdminPackagesAndFulfillmentPanel.tsx`)

![Predefined Package Builder Annotated](../screenshots/annotated/fig-05-predefined-package-builder-annotated.png)
*Figure 05 — 7-Step Predefined Package Builder & Auto Value Summary (`fig-05-predefined-package-builder-annotated.png`).*

### 7-Step Procedure
1. **Info:** Enter Package Code, Name, Category, Tier (`Diagnostic`, `Essential`, `Advanced`, `Professional`, `Elite`), Destination Country (`UK`, `IE`, `US`, `CA`, `AU`, `AE`, `NZ`), Licensing Authority, Exam Category, Highlight tag, Recommended toggle, and Applicable Student Goals.
2. **Services:** Search active Master Services (`eligibleForPredefinedPackage: true`), check inclusions, set `Qty`, and optional per-service `Validity Override Days`. Incompatible combinations and unresolved prerequisites are flagged automatically.
3. **Value:** Engine sums `Sum(Applicable Master Price × Qty)` across both **INR** and **USD** in real time.
4. **Pricing Model:** Select **`Fixed Selling Price`**, **`Percentage Discount`**, or **`Fixed Amount Off`**. Savings (`Value - Selling Price`) and Discount `%` calculate live; negative prices or discounts exceeding total value are blocked (`INVALID_PACKAGE_DISCOUNT`).
5. **Countries:** Review India INR price, International Flat USD price, and add optional Country Currency Overrides.
6. **Validity:** Keep each included service's own independent validity (recommended) OR enable *Apply Overall Package Expiry Override*, plus Grace Period, Renewal & Upgrade flags.
7. **Review & Publish:** Inspect combined value, savings, included mocks/sessions, portal features, Save Draft, or **Publish Package**.

> **Illustrative Numerical Pricing Example *(Demo Figures Only — Not Live Catalog Rates)*:**  
> Consultation (`₹1,599`) + Documentation Assistance (`₹6,500`) + Mock Test Package (`₹8,999`) + Question Bank (`₹4,999`) + Coaching (`₹15,000`) = **Combined Individual Service Value: `₹37,097`**.  
> With Fixed Package Selling Price = **`₹30,999`**:  
> **Total Student Savings = `₹37,097 - ₹30,999 = ₹6,098`** · **Discount Percentage = `6,098 / 37,097 × 100 ≈ 16.44%`** (backend rounds to 1 decimal place: `16.4%`).

---

## 7. Student Custom Package Builder ("Build Your Own Career Package")

**Location:** `Student Portal -> Services & Packages -> Build Custom Package (/student/custom-package/)` (`CustomPackageBuilderView.tsx`, `customPackage.service.ts`)

![Student Custom Package Unlocked Annotated](../screenshots/annotated/fig-06-student-custom-package-5pct-annotated.png)
*Figure 06 — Student Custom Package Builder with > ₹30,000 5% Discount Unlocked (`fig-06-student-custom-package-5pct-annotated.png`).*

- **Title & Copy:** *"Build Your Own Career Package — Your Career. Your Choices. Your Personalised Savings."*
- **Country & Goal Isolation:** `CA` students see only Canada + Global compatible services (`NOT` US/AU/AE exam services). Undecided (`not_decided`) students see only Global & Country Guidance services (`BR-03`).
- **Duplicate Purchase Awareness:** Active already-owned services (`activeOwnedCodes`) display an *Already Active* badge so students avoid accidental duplicate purchases unless repurchase/quantity is explicitly desired.
- **Sticky Summary & Persistence:** Click **Save Draft** to store progress cleanly (`POST /api/v1/custom-packages/draft`) and resume later; **Proceed to Checkout** verifies fresh server totals, warns if prices changed since draft, and launches Razorpay Checkout.
- **Admin Oversight:** Custom quotes and student custom packages are managed under `/admin/commerce/?tab=custom_packages`, where admins can also assemble and send bespoke quotations to students without charging silently.

---

## 8. Automatic Spending-Based Discount Engine & Dynamic Progress Bar

**Location:** `Admin Dashboard -> Commerce & Examinations -> Packages & Services -> Auto Discount Rules (/admin/commerce/?tab=discounts)` (`commerceConfig.service.ts`)

![Admin Discount Rules Engine Annotated](../screenshots/annotated/fig-12-admin-discount-rules-annotated.png)
*Figure 12 — Automatic Package Discount Rules Configuration (`fig-12-admin-discount-rules-annotated.png`).*

### Required Initial Active Tier vs Inactive Example Tiers
- **Tier #1 (Active):** `Custom Package 5% Savings` (`id: custom_package_5pct_gt_30k`) · `custom_only` · Billing Country `IN` · Currency `INR` · Operator **`Strictly Greater Than (>)`** · Threshold **`3,000,000` minor units (`₹30,000`)** · **`5%`** on **Entire Eligible Subtotal** · Coupon Stacking `Disabled`.
- **Tiers #2–#4 (Inactive Pending Admin Approval):** `> ₹50,000 (10%)`, `> ₹75,000 (15%)`, `> ₹1,00,000 (20%)` are stored with `isActive: false`. They do **not** apply at checkout and are **not** advertised in the Student Progress Bar until an authorised Admin toggles `Active` and clicks **Save Discount Rules**.
- **No Tier Stacking (`BR-08`):** When multiple tiers are active, `evaluateBestAutomaticDiscount()` picks the **single highest qualifying tier** (`10%`, never `5% + 10%`).

### Exact Verified Threshold Calculation Examples (Before Any Additional Exclusive Tax)
- **Example A (Below/At Threshold — ₹29,000 or ₹30,000):**
  - Subtotal: `₹29,000` (`2,900,000` paise) -> Strictly `> ₹30,000` is **False** -> Discount = **`₹0`** -> Final pre-tax = **`₹29,000`**.
  - Animated Progress Bar displays: *"Add ₹1,001 more in eligible services to unlock your exclusive 5% package discount."* (Note: strictly `> 30,000`, so `₹30,000` exact yields `₹0` and `Add ₹1 more`).
- **Example B (Above Threshold — ₹35,000):**
  - Subtotal: `₹35,000` (`3,500,000` paise) -> Strictly `> ₹30,000` is **True** -> Discount = `5% × ₹35,000 =` **`₹1,750`** -> Final pre-tax = **`₹33,250`**.
- **Example C (High Subtotal with Only Tier #1 Active — ₹50,000):**
  - Subtotal: `₹50,000` -> With Tiers #2–#4 inactive -> Discount = `5% × ₹50,000 =` **`₹2,500`** -> Final pre-tax = **`₹47,500`**. *(Verified live in Student Browser screenshot `fig-06` at `₹37,998 -> -₹1,899.9`.)*

---

## 9. Coupons, Promotions & Service/Bundle Stacking Compatibility

Under `/admin/commerce/?tab=coupons` and `?tab=promotions`:
- Supports Fixed (`flat_minor_units`) and Percentage coupons, min order value, max discount cap, per-student usage caps, currency locks (`INR`/`USD`), audience filters (`newly_registered`, `all`, `undecided_destination`, segment tags), and start/expiry timestamps.
- Individual service promotions (like `WELCOME-CONSULT-999` saving `₹600`) sync into `CouponModel` via `syncServicePromotionCoupon()`.
- Within packages, `ServiceItem.promotionCompatibility` (`best_discount`, `individual_only`, `package_only`, `stack_all`, `exclude`) resolves conflicts deterministically on the backend so unintended double-discounting is prevented by default (`best_discount`).

---

## 10. Student Entitlements & Independent Service Validity Lifecycle

Upon verified payment confirmation (`payments.service.ts`):
- Every service item in a standalone purchase, predefined package, or custom package generates an **independent `EntitlementModel` record**:
  - `validFrom` & `validUntil` calculated per `validityStartTrigger`:
    - **`confirmed_payment`:** Starts immediately when Razorpay confirms capture.
    - **`admin_activation`:** Starts `pending_setup` until staff activate fulfilment.
    - **`first_use`:** Clock starts on first mock attempt launch / appointment booking / resource open.
    - **`scheduled_start`:** Anchored to coaching cohort or future start date.
- **Independent Expiry Guarantee:** If Consultation (`30d`) expires on Day 31, the student's Documentation (`120d`) and CPTE Mock Tests (`180d`) in the very same package **remain `active`** (`BR-09`).
- **Admin Extensions & Refunds:** Admins extend any entitlement via `PATCH /api/v1/entitlements/:id/extend` (requires audit reason). Refunds mark linked unconsumed entitlements `revoked` (`WF-10`).
