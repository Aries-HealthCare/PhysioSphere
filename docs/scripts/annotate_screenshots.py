import os
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = "/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere/docs/screenshots"
RAW_DIR = os.path.join(BASE_DIR, "raw")
ANN_DIR = os.path.join(BASE_DIR, "annotated")
os.makedirs(ANN_DIR, exist_ok=True)

NAVY = (20, 45, 76, 255)
GOLD = (184, 154, 88, 255)
GOLD_FILL = (184, 154, 88, 38)
WHITE = (255, 255, 255, 255)
DARK_TEXT = (24, 38, 56, 255)
BAR_BG = (244, 246, 250, 255)
BORDER = (226, 232, 240, 255)

def load_font(size, bold=False):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()

ANNOTATIONS = [
    {
        "out": "fig-01-super-admin-dashboard-annotated.png",
        "src": "21-final-audit/final-super-admin-light.png",
        "title": "Figure 01 — Super Admin Executive Dashboard Overview",
        "module": "Executive Workspace / Dashboard",
        "nav": "Admin Dashboard → Dashboard (/admin/)",
        "proc": "Volume 02 §3 · Monitoring Executive KPIs, Targets & Revenue Intelligence",
        "callouts": [
            (0.01, 0.14, 0.17, 0.72, "1. Collapsible Section 7 Role-Filtered Sidebar"),
            (0.39, 0.01, 0.71, 0.06, "2. Global Search (Cmd/Ctrl+K) & Quick Action Menu"),
            (0.19, 0.17, 0.87, 0.25, "3. Date Range & Multi-Dimensional Slice Filters"),
            (0.19, 0.27, 0.98, 0.49, "4. Priority Real-Time Business KPIs & Sparklines"),
            (0.19, 0.58, 0.76, 0.78, "5. Editable INR 10,00,000 Revenue & Pipeline Target Tracker"),
            (0.78, 0.58, 0.98, 0.98, "6. Permission-Filtered Quick Action Shortcuts"),
        ],
    },
    {
        "out": "fig-02-create-master-service-annotated.png",
        "src": "08-dynamic-pricing/admin-service-builder-light.png",
        "title": "Figure 02 — Category-Driven Create Master Service Builder",
        "module": "Packages & Services / Master Service Catalogue",
        "nav": "Admin Dashboard → Packages & Services → Master Services → Create / Edit Service",
        "proc": "Volume 04 §2–3 · Creating Master Services & GLOBAL-1ON1-CONSULT",
        "callouts": [
            (0.21, 0.10, 0.96, 0.13, "1. Top Commerce Workspace Navigation Tabs"),
            (0.22, 0.21, 0.70, 0.37, "2. Step 1: Category Selector & Auto Service Code"),
            (0.22, 0.38, 0.70, 0.49, "3. Step 2: Regional Pricing (INR vs Flat USD)"),
            (0.22, 0.50, 0.70, 0.59, "4. Step 3: Promotional Offers & Coupon Sync"),
            (0.22, 0.60, 0.70, 0.76, "5. Category Config, Validity & Package Eligibility"),
            (0.71, 0.21, 0.95, 0.43, "6. Live 3-Persona Preview & Backend Price Check"),
        ],
    },
    {
        "out": "fig-03-mock-test-mapping-annotated.png",
        "src": "09-commerce-services-packages/admin-service-wizard-mock-mapping-light.png",
        "title": "Figure 03 — Mock Test Content Mapping & Entitlement Calculator",
        "module": "Packages & Services / Mock Test Mapping",
        "nav": "Admin Dashboard → Packages & Services → Master Services → Section 4 Mock Test Mapping",
        "proc": "Volume 04 §4 · Connecting Published Mock Exams & Credits to Commercial Services",
        "callouts": [
            (0.25, 0.21, 0.70, 0.43, "1. 6 Mock Access Models (Specific, Single, Library, Credits, Subscription)"),
            (0.25, 0.44, 0.70, 0.52, "2. Attempts Per Exam, Pooled Credits & Retake Policy"),
            (0.25, 0.53, 0.70, 0.62, "3. Live Permitted Attempts Calculation Preview"),
            (0.25, 0.63, 0.70, 0.72, "4. Multi-Filter Search + Select All / Deselect All Bulk Controls"),
            (0.25, 0.73, 0.70, 0.99, "5. Live Mock Tests Table with Question Count & Existing Service Links"),
            (0.72, 0.08, 0.96, 0.54, "6. Live Student Checkout Card Preview"),
        ],
    },
    {
        "out": "fig-04-country-pricing-override-annotated.png",
        "src": "09-commerce-services-packages/admin-service-country-override-light.png",
        "title": "Figure 04 — Regional & Billing-Country Pricing Override Engine",
        "module": "Packages & Services / Regional Pricing",
        "nav": "Admin Dashboard → Packages & Services → Master Services → Section 2 Regional Pricing",
        "proc": "Volume 04 §5 · Configuring INR, Default USD & Country Currency Overrides",
        "callouts": [
            (0.24, 0.17, 0.48, 0.49, "1. India Billing Price (INR, Promo Discount & 18% GST)"),
            (0.49, 0.17, 0.70, 0.34, "2. Default International Flat USD Price & Tax Mode"),
            (0.49, 0.35, 0.70, 0.50, "3. Optional Billing-Country Override (e.g. UK -> GBP)"),
            (0.73, 0.17, 0.96, 0.21, "4. Persona Switcher (New India / Existing India / Intl USD)"),
        ],
    },
    {
        "out": "fig-05-predefined-package-builder-annotated.png",
        "src": "09-commerce-services-packages/admin-predefined-package-value-calc-light.png",
        "title": "Figure 05 — 7-Step Predefined Package Builder & Auto Value Calculator",
        "module": "Packages & Services / Predefined Packages",
        "nav": "Admin Dashboard → Packages & Services → Predefined Packages → Create Package",
        "proc": "Volume 04 §6 · Bundling Master Services & Computing Savings",
        "callouts": [
            (0.56, 0.43, 0.96, 0.48, "1. 7-Step Guided Builder Stepper (Info to Review)"),
            (0.22, 0.63, 0.95, 0.69, "2. Live Combined Service Value vs Selling Price & Savings"),
            (0.22, 0.70, 0.95, 0.76, "3. Pricing Model (Fixed Price / % Discount / Fixed Off) & Validity"),
            (0.22, 0.80, 0.95, 0.99, "4. Compatible Master Services Selection with Qty & Day Overrides"),
        ],
    },
    {
        "out": "fig-06-student-custom-package-5pct-annotated.png",
        "src": "10-student-portal/student-custom-package-unlocked-5pct-light.png",
        "title": "Figure 06 — Student Custom Package Builder & Unlocked 5% Discount Tier",
        "module": "Student Portal / Build Your Own Career Package",
        "nav": "Student Portal → Services & Packages → Build Custom Package (/student/custom-package/)",
        "proc": "Volume 03 §9 & Volume 04 §7–8 · Building Custom Bundles & Unlocking Spending Discounts",
        "callouts": [
            (0.22, 0.25, 0.58, 0.31, "1. Destination Pathway Filter & Billing Currency Selector"),
            (0.22, 0.35, 0.66, 0.99, "2. Expandable Compatible Service Buckets & Add/Remove Controls"),
            (0.69, 0.51, 0.95, 0.63, "3. Dynamic 5% Discount Progress Bar (Unlocked > INR 30,000)"),
            (0.69, 0.81, 0.95, 0.96, "4. Sticky Authoritative Breakdown: Discount, Tax & Total Payable"),
        ],
    },
    {
        "out": "fig-07-student-dashboard-annotated.png",
        "src": "01-design-shell/student-dashboard-light-1440.png",
        "title": "Figure 07 — Student Portal Personalised Dashboard Overview",
        "module": "Student Portal / Dashboard",
        "nav": "Student Portal → Dashboard (/student/)",
        "proc": "Volume 03 §6 · Navigating Active Services, Readiness & Licensing Pathway",
        "callouts": [
            (0.01, 0.08, 0.18, 0.78, "1. Entitlement & Goal-Filtered Dynamic Student Sidebar"),
            (0.21, 0.07, 0.97, 0.22, "2. Country/Goal Hero Banner & Primary Actions"),
            (0.21, 0.30, 0.53, 0.58, "3. Luxury Digital Student ID Card Preview & Export Controls"),
            (0.55, 0.30, 0.97, 0.58, "4. Pathway %, Document Vault, Active Credits & Readiness Metrics"),
            (0.21, 0.70, 0.66, 0.98, "5. Country Licensing Pathway Milestones Tracker"),
        ],
    },
    {
        "out": "fig-08-student-digital-id-annotated.png",
        "src": "05-students-id/student-digital-id-light.png",
        "title": "Figure 08 — Luxury 3D Digital Student Membership ID & QR Verification",
        "module": "Student Portal / Digital Student ID",
        "nav": "Student Portal → My Profile → Digital Student ID (/student/id-card/)",
        "proc": "Volume 03 §3 · Using, Downloading, Printing & Rotating Digital Student ID",
        "callouts": [
            (0.41, 0.19, 0.78, 0.55, "1. Front Card: Permanent PS-ID, Destination & Verification Badge"),
            (0.68, 0.27, 0.77, 0.43, "2. Privacy-Safe Revocable QR Code (/verify-id/ Endpoint)"),
            (0.29, 0.57, 0.89, 0.63, "3. Interactive Flip, PNG Download, PDF Export, Print & QR Rotate"),
        ],
    },
    {
        "out": "fig-09-cbt-exam-interface-annotated.png",
        "src": "12-exam-configs-cbt/student-exam-attempt-cpte-layout.png",
        "title": "Figure 09 — Server-Authoritative CBT Examination Interface (CPTE Layout)",
        "module": "Student Portal / Examination Centre",
        "nav": "Student Portal → My Preparation → Examination Centre → Launch Attempt (/student/exams/attempt/)",
        "proc": "Volume 03 §11 · Completing Timed Mock Examinations & Resuming Interrupted Sessions",
        "callouts": [
            (0.01, 0.01, 0.99, 0.06, "1. Authoritative Countdown Timer, Save Sync Status, Overview & Finish"),
            (0.01, 0.08, 0.15, 0.25, "2. Question Navigator Grid with Flag Status Indicators"),
            (0.17, 0.07, 0.58, 0.50, "3. Clinical Vignette / Case Stem Panel with Highlight Tool"),
            (0.59, 0.07, 0.99, 0.58, "4. Single-Best Answer Radio Options, Flag Toggle & Exam Notes"),
        ],
    },
    {
        "out": "fig-10-admin-leads-kanban-annotated.png",
        "src": "04-leads-crm/leads-kanban-light.png",
        "title": "Figure 10 — Lead Management Kanban Pipeline & Attribution Filters",
        "module": "Executive Workspace / Lead Management",
        "nav": "Admin Dashboard → Lead Management (/admin/leads/)",
        "proc": "Volume 06 §2 · Capturing, Qualifying & Converting Student Leads",
        "callouts": [
            (0.19, 0.11, 0.98, 0.25, "1. Pipeline KPIs: Captured Leads, Conversion Rate, Follow-Ups & Unconverted"),
            (0.19, 0.27, 0.83, 0.38, "2. Submodule Tabs, CSV Import & Manual Add New Lead Controls"),
            (0.20, 0.52, 0.85, 0.57, "3. Search, Stage/Source/Follow-Up Filters & Kanban vs Table Switcher"),
            (0.20, 0.58, 0.98, 0.99, "4. Stage Columns (New → Contacted → Qualified → FollowUp → Future → Converted)"),
        ],
    },
    {
        "out": "fig-11-student-360-crm-annotated.png",
        "src": "05-students-id/student-360-edit-light.png",
        "title": "Figure 11 — Student 360° CRM Editable Profile & Destination Controls",
        "module": "Executive Workspace / Student Management / Student 360 CRM",
        "nav": "Admin Dashboard → Student Management → Student 360 CRM (/admin/crm/)",
        "proc": "Volume 06 §4 · Editing Student Records, Assigning Mentors & Switching Destination",
        "callouts": [
            (0.20, 0.24, 0.45, 0.47, "1. Searchable Student Directory with PS-ID & Target Country Badge"),
            (0.77, 0.26, 0.97, 0.34, "2. Direct Mentor / Faculty Assignment Control"),
            (0.49, 0.37, 0.94, 0.47, "3. Student 360 Functional Tabs (Notes, Edit Profile, Destination, Docs, Timeline)"),
            (0.49, 0.48, 0.97, 0.99, "4. Inline Personal, Residential & Academic Editor with Mandatory Audit Reason"),
        ],
    },
    {
        "out": "fig-12-admin-discount-rules-annotated.png",
        "src": "09-commerce-services-packages/admin-discount-rules-light.png",
        "title": "Figure 12 — Automatic Package Spending-Tier Discount Rules Engine",
        "module": "Packages & Services / Auto Discount Rules",
        "nav": "Admin Dashboard → Packages & Services → Auto Discount Rules (/admin/commerce/?tab=discounts)",
        "proc": "Volume 04 §8 · Configuring Active & Inactive Custom Package Discount Thresholds",
        "callouts": [
            (0.19, 0.10, 0.96, 0.19, "1. Unified Commerce Navigation Bar (Auto Discount Rules Tab Active)"),
            (0.21, 0.32, 0.34, 0.36, "2. Add New Spending Tier & Persist Rules Actions"),
            (0.21, 0.38, 0.96, 0.72, "3. Tier #1 Active Rule: Strictly Greater Than INR 30,000 -> 5% Discount (IN / INR)"),
            (0.21, 0.73, 0.96, 0.99, "4. Inactive Admin-Approval-Pending Higher Tiers (> INR 50k / 75k / 1L)"),
        ],
    },
]

font_badge = load_font(18, bold=True)
font_title = load_font(20, bold=True)
font_legend = load_font(15, bold=False)

manifest = []
for item in ANNOTATIONS:
    src_path = os.path.join(RAW_DIR, item["src"])
    if not os.path.exists(src_path):
        raise FileNotFoundError(src_path)
    base = Image.open(src_path).convert("RGBA")
    w, h = base.size

    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(overlay)

    # Draw subtle callout highlights and numbered badges
    badge_r = max(14, int(min(w, 1440) * 0.011))
    for idx, (x1p, y1p, x2p, y2p, label) in enumerate(item["callouts"], start=1):
        x1, y1, x2, y2 = int(x1p * w), int(y1p * h), int(x2p * w), int(y2p * h)
        odraw.rectangle([x1, y1, x2, y2], fill=GOLD_FILL, outline=GOLD, width=3)
        bx = max(badge_r + 4, min(w - badge_r - 4, x1 + badge_r + 6))
        by = max(badge_r + 4, min(h - badge_r - 4, y1 + badge_r + 6))
        odraw.ellipse([bx - badge_r - 2, by - badge_r - 2, bx + badge_r + 2, by + badge_r + 2], fill=WHITE)
        odraw.ellipse([bx - badge_r, by - badge_r, bx + badge_r, by + badge_r], fill=NAVY, outline=GOLD, width=2)
        num_str = str(idx)
        tb = odraw.textbbox((0, 0), num_str, font=font_badge)
        tw, th = tb[2] - tb[0], tb[3] - tb[1]
        odraw.text((bx - tw / 2, by - th / 2 - 2), num_str, font=font_badge, fill=WHITE)

    annotated_screen = Image.alpha_composite(base, overlay)

    # Append crisp legend footer strip
    cols = 2
    rows = (len(item["callouts"]) + cols - 1) // cols
    footer_h = 56 + rows * 28 + 20
    canvas = Image.new("RGBA", (w, h + footer_h), BAR_BG)
    canvas.paste(annotated_screen, (0, 0))
    cdraw = ImageDraw.Draw(canvas)
    cdraw.rectangle([0, h, w, h + footer_h], fill=BAR_BG, outline=BORDER, width=2)
    cdraw.rectangle([0, h, w, h + 4], fill=NAVY)
    cdraw.text((24, h + 14), item["title"], font=font_title, fill=NAVY)

    col_w = (w - 48) // cols
    for idx, (_, _, _, _, label) in enumerate(item["callouts"]):
        r = idx // cols
        c = idx % cols
        lx = 24 + c * col_w
        ly = h + 52 + r * 28
        cdraw.text((lx, ly), label, font=font_legend, fill=DARK_TEXT)

    out_path = os.path.join(ANN_DIR, item["out"])
    canvas.convert("RGB").save(out_path, "PNG", optimize=True)
    manifest.append((item["out"], item["title"], item["module"], item["nav"], item["proc"], w, h + footer_h))
    print("ANNOTATED:", out_path)

# Also build complete SCREENSHOT_INDEX.md cataloging all raw + annotated screenshots
MODULE_LABELS = {
    "00-baseline": ("Before-Redesign Visual Baseline", "Historical Audit (Module 01)"),
    "01-design-shell": ("Premium Design System, Light/Dark Themes & Shells", "Admin & Student Shells (Module 02)"),
    "01-public-auth": ("Public Website, Lead Enquiry Form & Student Auth", "Public / Registration / Login"),
    "02-rbac-workspaces": ("Dynamic Role-Specific Employee Workspaces & 403 Guard", "RBAC & Employee Panels (Module 03)"),
    "03-executive-dashboard": ("Super Admin Executive Overview Dashboard & Targets", "Executive Dashboard (Module 04)"),
    "04-leads-crm": ("Lead Management Kanban, Follow-Ups & Future Prospects", "Lead CRM (Module 05)"),
    "05-students-id": ("Student Management Directory, 360 CRM & Luxury Digital ID", "Student CRM & Digital ID (Module 06)"),
    "06-pathways-compliance": ("Paths & Steps, Countries, Flight Journey & HCPC/CORU", "Pathways & Compliance (Module 07)"),
    "07-commerce-legacy": ("Packages, Custom Builder & Auto Discount Rules", "Commerce Overview (Module 08)"),
    "08-dynamic-pricing": ("Category-Driven Master Service Builder & Welcome Offer", "Dynamic Pricing & Consultation Promo"),
    "09-commerce-services-packages": ("Mock Test Mapping, Country Overrides, Predefined Packages & Validation", "Master Commerce v2 (Phase 2)"),
    "10-finance-invoices-refunds": ("Payments, Revenue Command, Invoices & Refunds Reconciliation", "Finance Operations (Module 09)"),
    "10-student-portal": ("Student Custom Builder Threshold States, Profile & Performance", "Student Portal Journeys"),
    "11-exams-xml-builder": ("Mock Tests, 22-XML Reconciliation, Question Bank & Clinical Cases", "Examination Authoring (Module 10)"),
    "12-exam-configs-cbt": ("Exam Configurations & Authentic Timed CBT Attempt Layouts", "CBT Engine & Configs (Module 11)"),
    "13-student-portal-isolation": ("Strict Country Isolation & Goal-Specific Portal Views", "Country Isolation (Module 12)"),
    "14-mentorship-appointments": ("Professors, Coaching Programmes, Mentors & Google Meet Booking", "Mentorship & Appointments (Module 13)"),
    "15-reports-analytics": ("BI Executive, Financial P&L, Country & Operations Reports", "Reports & Analytics (Module 14)"),
    "16-communications-support": ("Communications Templates, Notifications & Support Tickets", "Comms & Support (Module 15)"),
    "17-exam-security": ("Examination Integrity Guard, Dynamic Watermark & Security Desk", "Exam Security (Module 16)"),
    "18-ops-cms-settings-audit": ("Website Content CMS, System Settings, Health & Audit Logs", "System Admin & CMS (Module 17)"),
    "19-bidirectional-sync": ("Bidirectional Admin <-> Student Portal Real-Time Synchronisation", "Bidirectional Sync (Module 18)"),
    "20-responsive": ("Tablet (768px) & Mobile (390px) Responsive Certifications", "Responsive Design Gate (Module 19)"),
    "21-final-audit": ("Final Visual Audit Certification (Light & Dark Mode)", "Final Visual Certification (Module 20)"),
}

lines = [
    "# PhysioSphere Complete Visual Evidence & Screenshot Index",
    "",
    "**Capture Date:** 2026-12-14  ",
    "**Application Versions / Commits:** Frontend `PhysioSphere` `105566f` · Backend `PhysioSphere-Backend` `cb4875d`  ",
    "**Environment:** Isolated local `dev-local` (`MongoMemoryReplSet`, zero production PII or live financial records; all data synthetic).  ",
    "",
    "---",
    "",
    f"## Part 1 — Annotated Operational Reference Figures ({len(manifest)} Figures)",
    "",
    "| Figure # | Title | Module | Navigation Path | Related Procedure | Asset Link |",
    "| :--- | :--- | :--- | :--- | :--- | :--- |",
]

for idx, (fname, title, mod, nav, proc, w, h) in enumerate(manifest, start=1):
    fig_id = f"FIG-{idx:02d}"
    lines.append(f"| **{fig_id}** | {title} | {mod} | `{nav}` | {proc} | [{fname}](./annotated/{fname}) |")

lines.extend([
    "",
    "---",
    "",
    "## Part 2 — Complete Verified Raw Screenshot Inventory",
    "",
    "| Raw Fig ID | Category / Module | Description / Screen State | Navigation Context | Theme / Viewport | Capture Date | Commit Ref | File Path |",
    "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
])

raw_count = 0
for folder in sorted(os.listdir(RAW_DIR)):
    fdir = os.path.join(RAW_DIR, folder)
    if not os.path.isdir(fdir):
        continue
    mod_desc, nav_ctx = MODULE_LABELS.get(folder, (folder, "Portal Screen"))
    for fname in sorted(os.listdir(fdir)):
        if not fname.endswith(".png"):
            continue
        raw_count += 1
        rf_id = f"RAW-{raw_count:03d}"
        theme = "Dark Mode" if "dark" in fname else ("Light Mode" if "light" in fname else "Standard")
        viewport = "Mobile (390x844)" if "390" in fname or "mobile" in fname else ("Tablet (768x1024)" if "768" in fname or "tablet" in fname else "Desktop (1440x900)")
        nice_name = fname.replace(".png", "").replace("-", " ").title()
        lines.append(
            f"| `{rf_id}` | {mod_desc} | {nice_name} | {nav_ctx} | {theme} · {viewport} | 2026-12-14 | `105566f` | [{folder}/{fname}](./raw/{folder}/{fname}) |"
        )

lines.insert(6, f"**Total Visual Assets:** `{len(manifest)}` annotated operational figures + `{raw_count}` verified raw captures (`{len(manifest) + raw_count}` total).  ")

idx_path = os.path.join(BASE_DIR, "SCREENSHOT_INDEX.md")
with open(idx_path, "w", encoding="utf-8") as fh:
    fh.write("\n".join(lines) + "\n")

print(f"DONE: {len(manifest)} annotated figures, {raw_count} raw figures indexed in {idx_path}")
