# PhysioSphere 3D Interactive Website — Design Specification (Final Approved)

**Date:** 2026-12-02  
**Project:** PhysioSphere Flagship Web Experience (`https://physiosphere.in`)  
**Repository:** `https://github.com/Aries-HealthCare/PhysioSphere.git`  
**Selected Approach:** Approach A (*The Global Licensure Sphere*) styled to the user-approved visual reference (`media_1796234241387_e88e42ec.jpg`)

---

## 1. Visual Direction (Locked to Approved Reference)

- **Aesthetic Identity:** *Midnight Sapphire, Liquid Champagne Gold & Porcelain Pearl Editorial Luxury* — marrying an authoritative medical/academic editorial serif with interactive WebGL 3D craftsmanship.
- **Typography:**
  - **Display, Brand Wordmark & Section Headings:** `Playfair Display` (`500`, `600`, `700`, plus `600/700 italic` for champagne-gold accents like *`First Attempt.`*) via `next/font/google`.
  - **Body & UI Controls:** `Inter` (`400`, `500`, `600`) via `next/font/google`, strictly left-aligned.
- **Color Palette (WCAG 2.1 AA+ Verified):**
  - Dark Obsidian / Midnight Sapphire canvas: `#050D1A` → `#0A1A33` atmospheric radial glow.
  - Liquid Champagne Gold accents: `#E5C16C` / `#D4AF37` / `#F3DC9B` (header `"Book Free Evaluation"` gold pill with `#07101F` dark text > 9:1 contrast, brand emblem & wordmark, eyebrow brackets, italic *"First Attempt."*, globe pedestal ring, section flanking hairlines).
  - Luminous Ice Cyan & Cerulean: `#38BDF8` (globe rim aura, active country highlights), `#0B63A8` → `#1684C6` (`"Try Sample Mock Test →"` CTA, `#FFFFFF` text > 4.8:1).
  - Clinical Emerald: `#15803D` → `#1B9854` (`"WhatsApp Counseling"` CTA, `#FFFFFF` text > 5.0:1).
  - Porcelain Pearl Light Canvas: `#F4F7FB` / `#FFFFFF` elevated cards with `#0B172A` navy serif headings and `#475569` slate body copy.

---

## 2. Verified Business, Contact & Asset Details

| Item | Verified Value |
| :--- | :--- |
| **Brand** | PhysioSphere (Est. 2012) |
| **Founder** | Dr. Khyati M. Shah (`BPTh — MUHS`, `MIAP`, `MSc Neurorehabilitation — Oxford Brookes University, UK`, `HCPC Registered`) |
| **Mobile Phone** | `+91 9769940263` (`tel:+919769940263`) |
| **WhatsApp** | `+91 9769940263` (`https://wa.me/919769940263`) |
| **Email** | `Physiosphereinc@gmail.com` (`mailto:Physiosphereinc@gmail.com`) |
| **Instagram** | `https://www.instagram.com/Physiospherein` (`@Physiospherein`) |
| **Founder Portrait** | User-uploaded clinical scrubs photo (`public/images/dr-khyati-shah.jpg`, white sidebars cropped out cleanly) |
| **Book #1** | *Question Bank for Physiotherapy Licensure & Entrance Exam* (`image02.jpg` → `public/images/books/book-1-question-bank.jpg`, `https://www.amazon.in/dp/9383794100`) |
| **Book #2** | *Physiotherapy Licensure Essentials — 'The Must Knows'* (`image03.jpg` cropped cleanly to front cover only → `public/images/books/book-2-essentials.jpg`, `https://www.amazon.in/dp/9392215908`) |
| **Book #3** | *Question Bank with Answer Key for Final BPTH — 'The Ultimate Companion'* (`image04.jpg` → `public/images/books/book-3-final-bpth.jpg`, `https://www.amazon.in/dp/9392215487`) |
| **Book #4** | *Advanced Question Bank for Physiotherapy Licensure & Entrance Exam* (`image05.jpg` → `public/images/books/book-4-advanced-qb.jpg`, pre-filled WhatsApp / Email inquiry link until Amazon URL is provided) |

*Note on MOH Flag Accuracy:* UAE's Ministry of Health (`MOH`) is accurately represented with the **UAE flag** and UAE licensure copy (correcting the visual artifact in the concept render).

---

## 3. Exact Section-by-Section Layout Architecture

1. **Sticky Glassmorphic Top Header (`<header>`):**
   - Gold wireframe sphere SVG emblem + gold serif `PhysioSphere` wordmark.
   - Center nav: `Pathways`, `Mock Tests`, `Process`, `Founder`, `Books`, `FAQ`, `Contact`.
   - Right CTA: Shimmering gold pill button **`Book Free Evaluation`** with calendar icon. Accessible mobile drawer.
2. **Command 3-Column Hero Stage (`#hero` — Midnight Sapphire):**
   - **Left:** Gold-bracketed eyebrow `EST. 2012 • 95% LICENSING & EXAM SUCCESS RATE`, large Playfair Display `<h1>` (*Clear Your Global Physiotherapy License —* **`First Attempt.`** in champagne-gold italic), concise subtitle, dual side-by-side CTAs (**`Try Sample Mock Test →`** + **`WhatsApp Counseling`**).
   - **Center:** Interactive WebGL **3D Global Licensure Sphere** hovering over a luminous **champagne-gold circular pedestal ring** with translucent cyan-sapphire glass rim, recognizable golden/cyan dot-matrix world continents, glowing **`Mumbai`** origin hub badge, luminous destination beacons, and animated golden geodesic flight arcs.
   - **Right (Desktop) / Compact Pill Grid (Mobile):** **Vertical 9-Country Glass Selector Rail** with circular SVG country flags (`DHA`, `DOH / HAAD`, `MOH`, `NPTE`, `PCE`, `APC`, `HCPC`, `CORU`, `Germany`). Clicking any country smoothly slerps the 3D globe to face that destination and highlights its flight arc.
   - **Bottom Frosted Gold-Bordered Glass Dock:** 4-stat summary (`Est. 2012` | `1,500+ Physiotherapists Guided` | `95% Licensing & Exam Success` | `9 Global Pathways`) paired on the right with the live-synced **Active Pathway Snapshot Card** (e.g., `HCPC – United Kingdom · Registration Assistance →`).
3. **Explore Your Global Licensure Pathways (`#pathways` — Porcelain Pearl):**
   - Gold-flanked Playfair Display heading + region filter pills with live counts: `All (9)`, `Middle East (3)`, `North America (2)`, `UK & Europe (3)`, `Australia (1)`.
   - 3-column elevated white cards featuring crisp SVG country flag badge, Authority code & full title, subtle custom architectural landmark silhouette illustration (Dubai Burj skyline, Abu Dhabi dome, Capitol, CN Tower, Sydney Opera House, Big Ben, Dublin bridge, Brandenburg Gate), verified scope copy, `"Focus on 3D Globe"`, and pathway-specific pre-filled WhatsApp CTA (`"View Pathway Details →"` opens an interactive Pathway Detail Drawer/Modal or focuses the globe).
4. **Split Feature Duo — Sample Mock Test Lab + 5-Step Journey (`#mock-test` & `#process` — Porcelain Pearl Band):**
   - **Left Dark Obsidian Glass Card (`Sample Mock Test Lab`):** Interactive 5-question clinical physiotherapy MCQ engine right inside the card (starting with a sleek intro view matching the reference with glowing clinical spine/neuro visual + 3 checkmarks + `"Start Mock Test →"`, expanding smoothly in-place into the 5-question interactive quiz with instant clinical rationales, score card, and pre-filled WhatsApp/Email handoff).
   - **Right White Editorial Card (`Your Journey to Global Registration in 5 Simple Steps`):** Clean numbered gold-outline circular step badges `01`–`05` (`Evaluate Eligibility` → `Plan Your Pathway` → `Prepare with Guidance` → `Apply & Register` → `Achieve Licensure`), paired with a concise Pain-Point vs. PhysioSphere Advantage comparison strip below.
5. **Founder Authority Spotlight (`#founder` — Rounded Full-Width Midnight Sapphire Card):**
   - Left: Uploaded clinical portrait of **Dr. Khyati M. Shah** (`public/images/dr-khyati-shah.jpg`, white sidebars cropped out cleanly) framed with subtle gold hairline & studio glow.
   - Center: Gold eyebrow `"Meet the Founder"`, serif heading `"Dr. Khyati M. Shah"`, role *"Physiotherapist, Educator & Global Licensure Mentor"*, authentic story since 2012 & Oxford Brookes UK MSc.
   - Right: Stacked dark glass credential & licensure badges (`MSc Oxford Brookes, UK`, `HCPC Registered`, `DHA / DOH / MOH (UAE)`, `NPTE / PCE / APC`, `CORU & Germany`).
6. **Published Books by Dr. Khyati M. Shah (`#books` — Porcelain Pearl):**
   - Gold-flanked serif heading + 4-column interactive **CSS 3D standing hardcover books** with realistic 3D spines, page blocks, soft reflective shelf shadows, cursor-reactive tilt & sheen, displaying Dr. Khyati's **real 4 book covers** and verified `amazon.in` purchase links (Books 1–3) + WhatsApp/Email inquiry link (Book 4).
7. **Frequently Asked Questions (`#faq` — Porcelain Pearl):**
   - Clean minimalist accordion with 6 factual FAQs and accessible keyboard controls.
8. **Multi-Channel Contact Banner & Luxury Footer (`#contact` — Midnight Sapphire):**
   - *"Have a Question? Get in Touch With Us"* with direct Gold `"Contact Us"` + Emerald `"WhatsApp Us"` CTAs, an interactive **Quick Counseling Form** (Name, Target Pathway, Qualification, Message → one-click pre-filled WhatsApp `+91 9769940263`, Email `Physiosphereinc@gmail.com`, or Copy Summary), direct clickable Phone/Email/Instagram `@Physiospherein` cards, full footer with gold PhysioSphere emblem, and subtle floating WhatsApp pill after hero scroll.

---

## 4. Technical Stack, Performance, SEO & Accessibility

- **Stack:** Next.js 15 (App Router, `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`), TypeScript, Tailwind CSS v4, Three.js (`@react-three/fiber`, `@react-three/drei`), Framer Motion, Lucide React.
- **3D Performance & Resilience:** Procedural globe + compact bundled geographic dot-matrix world map (~18 KB) + GLSL Fresnel atmosphere halo + animated geodesic arcs; dynamic client-only import (`ssr: false`); React `ErrorBoundary` + styled SVG continent globe fallback; mobile touch-safe (`touch-action: pan-y`); respects `prefers-reduced-motion`.
- **SEO & Metadata:** Complete `<title>`, authentic meta description, canonical `https://physiosphere.in`, custom SVG favicon (`app/icon.svg`), custom `1200×630` branded OG card, and JSON-LD (`EducationalOrganization`, `Person`, `Book` ×4, `FAQPage`).
- **Accessibility:** Single `<h1>`, strict `<h2>`/`<h3>` hierarchy, semantic landmarks & lists, descriptive `alt` text on all images, WCAG 2.1 AA+ verified contrast on every button and surface, `:focus-visible` outlines, and `aria-live="polite"` feedback regions.
