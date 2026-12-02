# PhysioSphere 3D Interactive Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify the premium 3D interactive flagship website for PhysioSphere (`https://physiosphere.in`) implementing Approach A (*The Global Licensure Sphere*) styled to the approved Midnight Sapphire, Liquid Champagne Gold & Porcelain Pearl visual reference.

**Architecture:** Static-exported Next.js 15 App Router application (`output: 'export'`, `trailingSlash: true`) with a procedural Three.js / React Three Fiber interactive 3D Global Licensure Sphere (dot-matrix world continents, Fresnel glow shader, gold pedestal rings, animated geodesic arcs from Mumbai to 9 global pathways) synced to a vertical country-flag rail and pathway explorer, paired with interactive 3D tilt cards, a live 5-question Sample Mock Test Lab, a Founder Spotlight using the uploaded clinical portrait, CSS-3D standing hardcover books using Dr. Khyati Shah's 4 real covers, an FAQ accordion, and a multi-channel consultation builder.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Three.js, `@react-three/fiber`, `@react-three/drei`, Framer Motion, Lucide React, Vitest.

**Spec:** [2026-12-02-physiosphere-3d-website-design.md](file:///Volumes/Personal/PhysioSphere/docs/superpowers/specs/2026-12-02-physiosphere-3d-website-design.md)

## Global Constraints

- Static export targeting domain root (`output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, optional `NEXT_PUBLIC_BASE_PATH`).
- Fonts: `Playfair Display` (headings, wordmark, gold italic accent) and `Inter` (body, UI), strictly left-aligned body copy (never `text-align: justify`).
- Verified Contact Details: Phone `+91 9769940263` (`tel:+919769940263`), WhatsApp `+91 9769940263` (`https://wa.me/919769940263`), Email `Physiosphereinc@gmail.com`, Instagram `https://www.instagram.com/Physiospherein`.
- Verified Authentic Content Only: Zero fabricated testimonials or unverified operational claims; UAE `MOH` uses the accurate UAE flag; Book #1–#3 link to verified `https://www.amazon.in/dp/...` URLs; Book #4 routes to pre-filled WhatsApp/Email inquiry.
- Accessibility & Resilience: WCAG 2.1 AA+ button/text contrast, single `<h1>`, strict `<h2>`/`<h3>` hierarchy, semantic landmarks & lists, descriptive `alt` text on every image, `prefers-reduced-motion` support, WebGL ErrorBoundary + SVG globe fallback, and mobile touch-safe globe (`touch-action: pan-y`).

## Review Focus

1. **WebGL unavailable / blocked context:** When a headless browser or low-end device fails to initialize WebGL, `GlobeCanvas` must catch the error cleanly and render the interactive SVG continent globe fallback without crashing the page.
2. **Mobile vertical scroll trap on 3D canvas:** On narrow touch viewports (`< 768px`), touching/swiping vertically over the 3D globe area must scroll the page naturally (`pointer-events: none` / `touch-action: pan-y`) while country selection remains fully interactive via the pathway pills.
3. **UAE multi-pathway beacon collision (`DHA`, `DOH / HAAD`, `MOH`):** Selecting any of the 3 UAE pathways must focus the shared UAE globe hub cleanly without overlapping 3D markers while updating the Active Pathway Snapshot Card with that specific authority's details and pre-filled WhatsApp text.
4. **Special characters & empty optional fields in Consultation Builder:** User input containing `&`, `#`, `?`, line breaks, or empty optional message fields must URL-encode safely in both `wa.me` and `mailto:` links without breaking query strings or showing `"undefined"`.
5. **Sample Mock Test repeat-click & boundary states:** Clicking an option after answering a question must not double-count scores, and completing question 5 must transition cleanly to the score summary with a reset/retake action and score-aware WhatsApp link.

---

## File Structure

- `next.config.ts`, `package.json`, `tsconfig.json`, `vitest.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/icon.svg` — project config, fonts, luxury palette tokens, SEO metadata, JSON-LD injection, favicon.
- `public/images/dr-khyati-shah.jpg`, `public/images/books/book-1..4.jpg`, `public/images/og-physiosphere.png` — cropped & processed real media assets.
- `src/lib/contact.ts`, `src/lib/geo.ts`, `src/lib/structuredData.ts` — URL formatters, spherical math & dot-matrix world continent coordinates, JSON-LD generator.
- `src/data/pathways.ts`, `src/data/books.ts`, `src/data/mockQuestions.ts`, `src/data/faqs.ts` — typed domain data models.
- `src/components/BrandMark.tsx`, `src/components/Flags.tsx`, `src/components/Landmarks.tsx`, `src/components/TiltCard.tsx` — bespoke brand SVG, circular SVG country flags, architectural silhouettes, 3D tilt wrapper.
- `src/components/Header.tsx` — sticky frosted glass header + gold CTA + accessible mobile drawer.
- `src/components/globe/LicensureGlobeScene.tsx`, `src/components/globe/GlobeFallback.tsx`, `src/components/globe/GlobeCanvas.tsx` — interactive WebGL 3D Global Licensure Sphere + ErrorBoundary fallback.
- `src/components/HeroSection.tsx` — 3-column luxury hero, 9-country flag rail, bottom frosted stats & active pathway dock.
- `src/components/PathwaysSection.tsx` — filterable 9-pathway explorer with 3D-tilt skyline cards & interactive Pathway Detail modal.
- `src/components/MockTestLab.tsx`, `src/components/JourneySection.tsx` — interactive 5-question Sample Mock Test Lab + 5-step numbered journey + Pain-Point vs. Advantage comparison.
- `src/components/FounderSection.tsx` — Dr. Khyati M. Shah authority spotlight card with uploaded portrait & credential badges.
- `src/components/Book3DCard.tsx`, `src/components/BooksSection.tsx` — 4 interactive CSS-3D standing hardcover books with real covers.
- `src/components/FaqSection.tsx`, `src/components/ContactFooterSection.tsx` — FAQ accordion, multi-channel Consultation Builder, full dark footer, floating WhatsApp pill.
- `src/components/PhysioSphereExperience.tsx`, `src/app/page.tsx` — top-level interactive state bridge syncing 3D globe focus with pathway explorer & mock test navigation.

---

### Task 1: Project Scaffold, Asset Preparation & Luxury Design Tokens

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `postcss.config.mjs`, `.gitignore`
- Create: `public/images/dr-khyati-shah.jpg`, `public/images/books/book-1-question-bank.jpg`, `public/images/books/book-2-essentials.jpg`, `public/images/books/book-3-final-bpth.jpg`, `public/images/books/book-4-advanced-qb.jpg`, `public/images/og-physiosphere.png`
- Create: `src/app/icon.svg`, `src/app/globals.css`, `src/app/layout.tsx`

**Interfaces:**
- Produces: Configured Next.js 15 + Tailwind v4 + Three.js + R3F + Framer Motion + Vitest workspace, processed real images under `public/images/`, and CSS custom properties (`--bg-obsidian`, `--accent-gold`, `--accent-cyan`, `--accent-cerulean`, `--accent-emerald`, `--bg-porcelain`) + font classes (`--font-serif`, `--font-sans`).

- [ ] **Step 1: Initialize Next.js 15 TypeScript + Tailwind CSS project files and install dependencies**
  Create `package.json`, `next.config.ts` (`output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, optional `basePath: process.env.NEXT_PUBLIC_BASE_PATH || ''`), `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, and `.gitignore`. Install `next`, `react`, `react-dom`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion`, `lucide-react`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`, `@types/react`, `@types/node`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
- [ ] **Step 2: Run Python image-processing script to prepare real assets**
  Crop the white sidebars cleanly off `/Users/akshay/.gemini/antigravity/brain/db675e1f-5ba2-442f-92c3-3cebd1ebd866/.user_uploaded/media_1796233359583_87c167ca.jpg` → `public/images/dr-khyati-shah.jpg`. Copy/crop the 4 real book covers from `/Users/akshay/.gemini/antigravity/brain/db675e1f-5ba2-442f-92c3-3cebd1ebd866/scratch/images/image02..05.jpg` (cropping `image03.jpg` cleanly to its right ~46% front cover only) → `public/images/books/book-1..4.jpg`. Generate a clean `1200×630` branded Midnight Sapphire & Gold `public/images/og-physiosphere.png`. Visually inspect cropped outputs to verify zero clipped text or leftover white margins.
- [ ] **Step 3: Create `src/app/icon.svg`, `src/app/globals.css`, and `src/app/layout.tsx`**
  Configure `Playfair Display` (`--font-serif`) and `Inter` (`--font-sans`) via `next/font/google`, complete SEO metadata & Open Graph tags, design tokens, 3D book/card utilities, gold shimmer button utilities, and `prefers-reduced-motion` overrides.
- [ ] **Step 4: Verify TypeScript and Vitest run cleanly**
  Run: `npx tsc --noEmit && npx vitest --version`
  Expected: Exit code `0`.
- [ ] **Step 5: Commit**
  Commit design spec, plan, scaffold, and processed assets.

---

### Task 2: Domain Data Models, Contact Builders, Geo Math & World Continent Data (TDD)

**Files:**
- Create: `src/lib/contact.ts`, `src/lib/geo.ts`, `src/lib/structuredData.ts`
- Create: `src/data/pathways.ts`, `src/data/books.ts`, `src/data/mockQuestions.ts`, `src/data/faqs.ts`
- Test: `src/lib/__tests__/domain.test.ts`

**Interfaces:**
- Produces:
  - `CONTACT`: `{ phoneDisplay, phoneHref, whatsappNumber, email, emailHref, instagramUrl, instagramHandle }`
  - `buildWhatsAppUrl(message: string): string`
  - `buildMailtoUrl(subject: string, body: string): string`
  - `formatConsultationMessage(input: ConsultationInput): string`
  - `latLonToVector3(lat: number, lon: number, radius: number): [number, number, number]`
  - `computeGeodesicArcPoints(fromLat: number, fromLon: number, toLat: number, toLon: number, radius: number, segments?: number, altitude?: number): [number, number, number][]`
  - `WORLD_LAND_DOTS: ReadonlyArray<[number, number]>` (recognizable geographic continent lat/lon point cloud)
  - `PATHWAYS: Pathway[]`, `REGION_FILTERS`, `filterPathwaysByRegion(region: RegionKey): Pathway[]`
  - `BOOKS: BookItem[]`
  - `MOCK_QUESTIONS: MockQuestion[]`, `scoreMockTest(answers: Record<string, number>): { correct: number; total: number; percentage: number; readinessLabel: string }`
  - `FAQS: FaqItem[]`
  - `buildStructuredDataGraph(): Record<string, unknown>`

- [ ] **Step 1: Write failing unit tests in `src/lib/__tests__/domain.test.ts`**
  Assert:
  - `buildWhatsAppUrl` uses `https://wa.me/919769940263?text=...` and safely encodes `&`, `#`, `?`, newlines.
  - `formatConsultationMessage` handles empty optional message cleanly with zero `"undefined"` strings.
  - `latLonToVector3(0, 0, 2)` lies on radius `2` within `1e-5` tolerance; `computeGeodesicArcPoints` starts/ends on `radius` and peaks above `radius`.
  - `WORLD_LAND_DOTS` has >= 400 valid geographic points spanning all inhabited continents (`lat` in `[-60, 75]`, `lon` in `[-180, 180]`).
  - `PATHWAYS` has exactly 9 items, `MOH` uses `flag: 'ae'`, and all 3 UAE pathways share `hubId: 'uae'` with distinct `id`s and WhatsApp prompts.
  - `BOOKS` has 4 items, Books 1–3 point to verified `https://www.amazon.in/dp/...` URLs, Book 4 has `amazonUrl: null`.
  - `scoreMockTest` ignores out-of-range/duplicate keys and returns accurate score + readiness label for 0/5, 3/5, and 5/5.
  - `buildStructuredDataGraph` includes `EducationalOrganization` with `Physiosphereinc@gmail.com`, `+91-9769940263`, and `https://www.instagram.com/Physiospherein`, `Person` (Dr. Khyati M. Shah), 4 `Book` entries, and `FAQPage`.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/lib/__tests__/domain.test.ts`
  Expected: FAIL (modules not found).
- [ ] **Step 3: Implement `contact.ts`, `geo.ts`, `structuredData.ts`, `pathways.ts`, `books.ts`, `mockQuestions.ts`, and `faqs.ts`**
  Include a compact high-fidelity geographic dot-matrix landmass table in `src/lib/geo.ts` (generated accurately from world continent polygons via Python/simplified geographic masks so continents—Americas, Europe, Africa, Middle East, India, Asia, Australia—are unmistakably crisp on the 3D globe!).
- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run src/lib/__tests__/domain.test.ts`
  Expected: All tests PASS.
- [ ] **Step 5: Commit**

---

### Task 3: Brand UI Primitives, Header & 3D Interactive Global Licensure Sphere Hero

**Files:**
- Create: `src/components/BrandMark.tsx`, `src/components/Flags.tsx`, `src/components/Header.tsx`
- Create: `src/components/globe/LicensureGlobeScene.tsx`, `src/components/globe/GlobeFallback.tsx`, `src/components/globe/GlobeCanvas.tsx`
- Create: `src/components/HeroSection.tsx`
- Test: `src/components/__tests__/HeroSection.test.tsx`

**Interfaces:**
- Consumes: `PATHWAYS`, `CONTACT`, `buildWhatsAppUrl`, `latLonToVector3`, `computeGeodesicArcPoints`, `WORLD_LAND_DOTS`
- Produces:
  - `Header({ onBookClick }: { onBookClick: () => void })`
  - `HeroSection({ activePathwayId, onSelectPathway, onStartMockTest, onExplorePathway }: HeroSectionProps)`

- [ ] **Step 1: Write failing component test in `src/components/__tests__/HeroSection.test.tsx`**
  Mock `GlobeCanvas` / WebGL failure fallback and verify:
  - Single `<h1>` containing `"Clear Your Global Physiotherapy License"` and `"First Attempt."`.
  - All 9 country/exam buttons render (`DHA`, `DOH / HAAD`, `MOH`, `NPTE`, `PCE`, `APC`, `HCPC`, `CORU`, `Germany`).
  - Clicking `MOH` or `HCPC` calls `onSelectPathway` and updates the Active Pathway Snapshot Card (`aria-live="polite"`) with the exact selected pathway title and route type.
  - `GlobeFallback` renders cleanly without throwing when WebGL is unavailable.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/components/__tests__/HeroSection.test.tsx`
  Expected: FAIL.
- [ ] **Step 3: Implement `BrandMark.tsx`, `Flags.tsx`, `Header.tsx`, `LicensureGlobeScene.tsx`, `GlobeFallback.tsx`, `GlobeCanvas.tsx`, and `HeroSection.tsx`**
  Craft the Three.js `LicensureGlobeScene` to match the approved luxury reference:
  - Translucent deep sapphire metallic-glass core sphere + subtle meridian/latitude grid.
  - Crisp instanced glowing cyan/champagne-gold dot-matrix world continents (`WORLD_LAND_DOTS`).
  - Custom GLSL Fresnel cyan atmospheric rim halo.
  - Luminous layered **champagne-gold circular pedestal rings** beneath the globe (`y = -2.42`).
  - Glowing **Mumbai** origin beacon + crisp floating HTML glass label + 7 regional destination beacons (handling all 9 pathways with zero marker overlap) + smooth animated golden geodesic flight arcs with traveling glowing particles.
  - Smooth quaternion/Euler rotation slerp toward the active pathway's lat/lon; desktop damped pointer orbit (`enableZoom={false}`, `enablePan={false}`); mobile `touch-action: pan-y` / `pointer-events: none` on canvas so page scroll is never trapped; `prefers-reduced-motion` pauses auto-spin.
  - Hero 3-column desktop layout matching the uploaded reference: Left editorial headline + dual Cerulean/Emerald CTAs, Center 3D Globe on gold pedestal, Right Vertical 9-Country Flag Selector Rail, Bottom frosted gold-bordered 4-stat bar + Active Pathway Snapshot Card.
- [ ] **Step 4: Run tests to verify pass**
  Run: `npx vitest run src/components/__tests__/HeroSection.test.tsx`
  Expected: PASS.
- [ ] **Step 5: Commit**

---

### Task 4: Global Licensure Pathways Explorer & 3D Tilt Landmark Cards

**Files:**
- Create: `src/components/Landmarks.tsx`, `src/components/TiltCard.tsx`, `src/components/PathwaysSection.tsx`
- Test: `src/components/__tests__/PathwaysSection.test.tsx`

**Interfaces:**
- Consumes: `PATHWAYS`, `REGION_FILTERS`, `filterPathwaysByRegion`, `CountryFlag`, `buildWhatsAppUrl`
- Produces:
  - `TiltCard({ children, className, glowColor }: TiltCardProps)` (cursor-reactive 3D micro-tilt + radial sheen respecting `prefers-reduced-motion`)
  - `PathwaysSection({ activePathwayId, onFocusOnGlobe }: PathwaysSectionProps)`

- [ ] **Step 1: Write failing test in `src/components/__tests__/PathwaysSection.test.tsx`**
  Assert:
  - Renders all 9 pathway cards under `All (9)`.
  - Clicking `Middle East (3)` filters strictly to `DHA`, `DOH / HAAD`, and `MOH`.
  - Clicking `"View Pathway Details"` opens the accessible pathway detail dialog with eligibility/coaching overview, `"Focus on 3D Globe"`, and pathway-specific WhatsApp link; pressing `Escape` closes it.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/components/__tests__/PathwaysSection.test.tsx`
  Expected: FAIL.
- [ ] **Step 3: Implement `Landmarks.tsx`, `TiltCard.tsx`, and `PathwaysSection.tsx`**
  Design crisp elevated Porcelain White cards with circular SVG country flags, delicate ice-blue architectural silhouettes (Burj Khalifa/Dubai, Abu Dhabi Mosque, UAE skyline, US Capitol, CN Tower, Sydney Opera House, Big Ben, Dublin Ha'penny Bridge, Brandenburg Gate), subtle 3D hover tilt, and interactive Pathway Detail modal.
- [ ] **Step 4: Run test to verify pass**
  Run: `npx vitest run src/components/__tests__/PathwaysSection.test.tsx`
  Expected: PASS.
- [ ] **Step 5: Commit**

---

### Task 5: Interactive Sample Mock Test Lab, 5-Step Journey & Founder Spotlight

**Files:**
- Create: `src/components/MockTestLab.tsx`, `src/components/JourneySection.tsx`, `src/components/FounderSection.tsx`
- Test: `src/components/__tests__/MockTestLab.test.tsx`

**Interfaces:**
- Consumes: `MOCK_QUESTIONS`, `scoreMockTest`, `buildWhatsAppUrl`, `buildMailtoUrl`, `TiltCard`
- Produces:
  - `MockTestLab({ activePathwayName }: { activePathwayName: string })`
  - `JourneySection({ activePathwayName }: { activePathwayName: string })`
  - `FounderSection()`

- [ ] **Step 1: Write failing test in `src/components/__tests__/MockTestLab.test.tsx`**
  Assert:
  - Initially renders sleek dark glass launch view (`"Sample Mock Test Lab"` + `"Start Mock Test"` button).
  - Clicking `"Start Mock Test"` renders Question 1 of 5; selecting an option locks that question (second click on another option does not change score) and reveals clinical rationale inside an `aria-live="polite"` region.
  - Completing all 5 questions displays score summary (`X / 5`), score-aware WhatsApp link, and `"Retake Sample Test"` button that cleanly resets state.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/components/__tests__/MockTestLab.test.tsx`
  Expected: FAIL.
- [ ] **Step 3: Implement `MockTestLab.tsx`, `JourneySection.tsx`, and `FounderSection.tsx`**
  Match the approved reference:
  - Side-by-side split section pairing the Dark Obsidian `Sample Mock Test Lab` card (with subtle animated glowing neural/clinical graphic) on the left with the crisp white `"Your Journey to Global Registration in 5 Simple Steps"` numbered gold-outline stepper on the right, plus a refined Pain-Point vs. PhysioSphere Advantage bar beneath.
  - Full-width rounded Midnight Sapphire **Founder Authority Spotlight** card showcasing Dr. Khyati M. Shah's uploaded portrait (`public/images/dr-khyati-shah.jpg`), authentic 2012 story + Oxford Brookes UK MSc, and stacked dark glass credential & pathway pills.
- [ ] **Step 4: Run test to verify pass**
  Run: `npx vitest run src/components/__tests__/MockTestLab.test.tsx`
  Expected: PASS.
- [ ] **Step 5: Commit**

---

### Task 6: 3D Standing Hardcover Books, FAQ Accordion, Multi-Channel Contact & Footer

**Files:**
- Create: `src/components/Book3DCard.tsx`, `src/components/BooksSection.tsx`, `src/components/FaqSection.tsx`, `src/components/ContactFooterSection.tsx`
- Test: `src/components/__tests__/ContactAndBooks.test.tsx`

**Interfaces:**
- Consumes: `BOOKS`, `FAQS`, `PATHWAYS`, `CONTACT`, `buildWhatsAppUrl`, `buildMailtoUrl`, `formatConsultationMessage`, `BrandMark`
- Produces:
  - `BooksSection()`
  - `FaqSection()`
  - `ContactFooterSection({ defaultPathwayId }: { defaultPathwayId: string })`

- [ ] **Step 1: Write failing test in `src/components/__tests__/ContactAndBooks.test.tsx`**
  Assert:
  - Renders all 4 books with non-empty descriptive `alt` text; Books 1–3 have `amazon.in` purchase links (`target="_blank" rel="noopener noreferrer"`); Book 4 has pre-filled WhatsApp inquiry link.
  - Consultation form validates Name, builds properly encoded `wa.me/919769940263` and `mailto:Physiosphereinc@gmail.com` links when Name contains `&` / `#` and Message is empty, and exposes direct clickable `+91 9769940263`, `Physiosphereinc@gmail.com`, and `https://www.instagram.com/Physiospherein` links.
  - FAQ accordion toggles `aria-expanded` properly on click.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/components/__tests__/ContactAndBooks.test.tsx`
  Expected: FAIL.
- [ ] **Step 3: Implement `Book3DCard.tsx`, `BooksSection.tsx`, `FaqSection.tsx`, and `ContactFooterSection.tsx`**
  Build genuine CSS-3D standing hardcover book volumes (3D front cover, angled extruded spine, paper edge thickness, soft shelf reflection, cursor-reactive tilt & specular gloss) displaying Dr. Khyati's 4 real covers; minimalist FAQ accordion; Dark Obsidian `"Have a Question? Get in Touch With Us"` banner with interactive Quick Consultation Builder + full structured footer + scroll-triggered floating WhatsApp quick action pill.
- [ ] **Step 4: Run test to verify pass**
  Run: `npx vitest run src/components/__tests__/ContactAndBooks.test.tsx`
  Expected: PASS.
- [ ] **Step 5: Commit**

---

### Task 7: Full Experience Integration, Static Export Build & Multi-Viewport Visual Verification

**Files:**
- Create: `src/components/PhysioSphereExperience.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: All section components + `buildStructuredDataGraph`
- Produces: Complete assembled flagship experience with synchronized 3D globe state, smooth anchor scrolling, and verified static bundle in `out/`.

- [ ] **Step 1: Implement `src/components/PhysioSphereExperience.tsx` and `src/app/page.tsx`**
  Coordinate shared `activePathwayId` state (defaulting to `'dha'`) across Hero 3D Globe, Vertical 9-Country Rail, Active Snapshot Card, Pathways Explorer (`onFocusOnGlobe` scrolls to `#hero` and smoothly slerps the 3D globe to the chosen country), Mock Test Lab, and Contact Builder. Embed JSON-LD `<script type="application/ld+json">` in `src/app/page.tsx`.
- [ ] **Step 2: Run full automated test suite, typecheck, and production static build**
  Run: `npx vitest run && npx tsc --noEmit && npm run build`
  Expected: All unit & component tests PASS, zero TypeScript errors, clean static export generated in `out/` with `out/index.html` and `out/images/...`.
- [ ] **Step 3: Live Visual & Interactive Verification across Desktop (1440px) & Mobile (500px/390px)**
  Serve `out/` on a local HTTP port, capture rendered screenshots of Desktop Hero, Desktop Full Scroll, and Mobile Viewport via headless Chrome (with WebGL enabled), inspect screenshots visually with `read_file` to verify 3D globe quality, book renders, Dr. Khyati's portrait crop, contrast, typography, and zero horizontal overflow. Fix any visual rough edges immediately and re-verify.
- [ ] **Step 4: Final commit & push summary**
  Commit clean verified code to `main` (ask user before pushing if they haven't requested push yet, or confirm readiness).
