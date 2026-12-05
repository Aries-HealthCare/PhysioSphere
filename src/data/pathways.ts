export type RegionKey =
  | "all"
  | "middle-east"
  | "north-america"
  | "uk-europe"
  | "australia";

export type FlagCode = "ae" | "us" | "ca" | "au" | "gb" | "ie" | "de";

export type LandmarkKey =
  | "dubai"
  | "abudhabi"
  | "uae"
  | "usa"
  | "canada"
  | "australia"
  | "uk"
  | "ireland"
  | "germany";

export interface Pathway {
  id: string;
  slug: string;
  code: string;
  shortLabel: string;
  authority: string;
  country: string;
  region: Exclude<RegionKey, "all">;
  regionLabel: string;
  flag: FlagCode;
  landmark: LandmarkKey;
  landmarkImage: string;
  hubId: "uae" | "usa" | "canada" | "australia" | "uk" | "ireland" | "germany";
  lat: number;
  lon: number;
  routeType: "Exam Coaching" | "Registration Assistance" | "End-to-End Guidance";
  summary: string;
  supportHighlights: string[];
  whatsappPrompt: string;
}

export const PATHWAYS: Pathway[] = [
  {
    id: "dha",
    slug: "/dha-physiotherapy-exam/",
    code: "DHA",
    shortLabel: "DHA",
    authority: "Dubai Health Authority",
    country: "Dubai, UAE",
    region: "middle-east",
    regionLabel: "Middle East",
    flag: "ae",
    landmark: "dubai",
    landmarkImage: "/images/landmarks/dubai.jpg",
    hubId: "uae",
    lat: 25.2048,
    lon: 55.2708,
    routeType: "Exam Coaching",
    summary:
      "Targeted Prometric exam preparation, clinical concept mastery, and licensure guidance for physiotherapists aiming to practice in Dubai, UAE.",
    supportHighlights: [
      "1-to-1 DHA exam strategy & syllabus prioritization",
      "Prometric-style clinical MCQ drills & mock assessments",
      "DataFlow & eligibility application guidance",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I am interested in DHA (Dubai, UAE) physiotherapy exam coaching and licensing guidance.",
  },
  {
    id: "doh",
    slug: "/doh-haad-physiotherapy-exam/",
    code: "DOH / HAAD",
    shortLabel: "DOH / HAAD",
    authority: "Department of Health – Abu Dhabi",
    country: "Abu Dhabi, UAE",
    region: "middle-east",
    regionLabel: "Middle East",
    flag: "ae",
    landmark: "abudhabi",
    landmarkImage: "/images/landmarks/abudhabi.jpg",
    hubId: "uae",
    lat: 24.4539,
    lon: 54.3773,
    routeType: "Exam Coaching",
    summary:
      "Focused coaching and end-to-end licensing support for physiotherapists pursuing Department of Health (formerly HAAD) licensure in Abu Dhabi.",
    supportHighlights: [
      "High-yield clinical exam prep tailored to DOH/HAAD standards",
      "Personalized study plan & mock test feedback",
      "Step-by-step licensing & credentialing mentorship",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I would like guidance for DOH / HAAD (Abu Dhabi, UAE) physiotherapy licensing and exam coaching.",
  },
  {
    id: "moh",
    slug: "/moh-physiotherapy-exam/",
    code: "MOH",
    shortLabel: "MOH",
    authority: "Ministry of Health & Prevention",
    country: "Northern Emirates, UAE",
    region: "middle-east",
    regionLabel: "Middle East",
    flag: "ae",
    landmark: "uae",
    landmarkImage: "/images/landmarks/uae.jpg",
    hubId: "uae",
    lat: 25.3463,
    lon: 55.4209,
    routeType: "Exam Coaching",
    summary:
      "Structured exam coaching and registration roadmap for physiotherapists targeting Ministry of Health (MOH) healthcare licensure across the UAE.",
    supportHighlights: [
      "Complete MOH Prometric concept review & MCQ practice",
      "Country & emirate comparison (DHA vs. DOH vs. MOH)",
      "Dedicated mentorship until exam readiness",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I would like guidance for MOH (UAE) physiotherapy exam coaching and licensing.",
  },
  {
    id: "npte",
    slug: "/npte-exam-preparation/",
    code: "NPTE",
    shortLabel: "NPTE",
    authority: "National Physical Therapy Examination",
    country: "United States",
    region: "north-america",
    regionLabel: "North America",
    flag: "us",
    landmark: "usa",
    landmarkImage: "/images/landmarks/usa.jpg",
    hubId: "usa",
    lat: 38.9072,
    lon: -77.0369,
    routeType: "Exam Coaching",
    summary:
      "In-depth clinical reasoning coaching and credentialing direction for international physiotherapists preparing for the U.S. NPTE licensure pathway.",
    supportHighlights: [
      "Evidence-based NPTE clinical reasoning & differential diagnosis",
      "Structured 1-to-1 guidance on credentialing & exam readiness",
      "Targeted mock testing & weak-area remediation",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I want guidance and coaching for the NPTE (United States) physiotherapy exam.",
  },
  {
    id: "cpte",
    slug: "/cpte-canada-physiotherapy-exam/",
    code: "CPTE",
    shortLabel: "CPTE",
    authority: "Canadian Physiotherapy Examination",
    country: "Canada",
    region: "north-america",
    regionLabel: "North America",
    flag: "ca",
    landmark: "canada",
    landmarkImage: "/images/landmarks/canada.jpg",
    hubId: "canada",
    lat: 43.6532,
    lon: -79.3832,
    routeType: "Exam Coaching",
    summary:
      "Comprehensive mentorship covering Canadian physiotherapy exam strategy, clinical vignettes, and licensure planning for the CPTE.",
    supportHighlights: [
      "Targeted CPTE preparation built around clinical vignettes",
      "Academic evaluation & Canadian pathway strategy",
      "Continuous 1-to-1 mentorship & practice reviews",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I am planning for CPTE (Canada) physiotherapy licensure and would like coaching details.",
  },
  {
    id: "apc",
    slug: "/apc-australia-physiotherapy/",
    code: "APC",
    shortLabel: "APC",
    authority: "Australian Physiotherapy Council",
    country: "Australia",
    region: "australia",
    regionLabel: "Australia",
    flag: "au",
    landmark: "australia",
    landmarkImage: "/images/landmarks/australia.jpg",
    hubId: "australia",
    lat: -33.8688,
    lon: 151.2093,
    routeType: "Exam Coaching",
    summary:
      "Structured guidance for Australian Physiotherapy Council assessment stages, clinical reasoning standards, and international registration planning.",
    supportHighlights: [
      "Focused APC written & clinical preparation mentorship",
      "Evidence-based Australian clinical reasoning alignment",
      "End-to-end roadmap from assessment to registration",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I would like guidance for APC (Australia) physiotherapy exam coaching.",
  },
  {
    id: "hcpc",
    slug: "/hcpc-registration-physiotherapy/",
    code: "HCPC",
    shortLabel: "HCPC",
    authority: "Health & Care Professions Council",
    country: "United Kingdom",
    region: "uk-europe",
    regionLabel: "UK & Europe",
    flag: "gb",
    landmark: "uk",
    landmarkImage: "/images/landmarks/uk.jpg",
    hubId: "uk",
    lat: 51.5074,
    lon: -0.1278,
    routeType: "Registration Assistance",
    summary:
      "Our founding specialty since 2012—personalized HCPC registration assistance and UK placement readiness led by a UK-trained HCPC physiotherapist.",
    supportHighlights: [
      "Step-by-step HCPC application & competency mapping",
      "Mentorship by Dr. Khyati Shah (MSc Oxford Brookes, HCPC)",
      "Support from registration dossier to UK job readiness",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I am interested in HCPC (United Kingdom) physiotherapy registration assistance.",
  },
  {
    id: "coru",
    slug: "/coru-registration-physiotherapy/",
    code: "CORU",
    shortLabel: "CORU",
    authority: "Health & Social Care Professionals",
    country: "Ireland",
    region: "uk-europe",
    regionLabel: "UK & Europe",
    flag: "ie",
    landmark: "ireland",
    landmarkImage: "/images/landmarks/ireland.jpg",
    hubId: "ireland",
    lat: 53.3498,
    lon: -6.2603,
    routeType: "Registration Assistance",
    summary:
      "Dedicated CORU qualification recognition and registration support helping physiotherapists navigate Ireland's documentation and standards cleanly.",
    supportHighlights: [
      "Structured CORU recognition & documentation guidance",
      "Academic syllabus alignment & competency support",
      "1-to-1 ongoing mentorship through registration",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I would like guidance for CORU (Ireland) physiotherapy registration assistance.",
  },
  {
    id: "germany",
    slug: "/germany-physiotherapy-recognition/",
    code: "Germany",
    shortLabel: "Germany",
    authority: "Physiotherapy Recognition & Licensure",
    country: "Germany",
    region: "uk-europe",
    regionLabel: "UK & Europe",
    flag: "de",
    landmark: "germany",
    landmarkImage: "/images/landmarks/germany.jpg",
    hubId: "germany",
    lat: 52.52,
    lon: 13.405,
    routeType: "End-to-End Guidance",
    summary:
      "End-to-end country selection, recognition roadmap, and mentorship for physiotherapists building an international healthcare career in Germany.",
    supportHighlights: [
      "Academic profile evaluation for European recognition",
      "Personalized step-by-step licensure planning",
      "Continuous 1-to-1 guidance from country selection to readiness",
    ],
    whatsappPrompt:
      "Hello Dr. Khyati, I would like end-to-end guidance for working as a physiotherapist in Germany.",
  },
];

export const REGION_FILTERS: ReadonlyArray<{
  key: RegionKey;
  label: string;
  count: number;
}> = [
  { key: "all", label: "All", count: PATHWAYS.length },
  {
    key: "middle-east",
    label: "Middle East",
    count: PATHWAYS.filter((p) => p.region === "middle-east").length,
  },
  {
    key: "north-america",
    label: "North America",
    count: PATHWAYS.filter((p) => p.region === "north-america").length,
  },
  {
    key: "uk-europe",
    label: "UK & Europe",
    count: PATHWAYS.filter((p) => p.region === "uk-europe").length,
  },
  {
    key: "australia",
    label: "Australia",
    count: PATHWAYS.filter((p) => p.region === "australia").length,
  },
];

export function filterPathwaysByRegion(region: RegionKey): Pathway[] {
  if (region === "all") return PATHWAYS;
  return PATHWAYS.filter((p) => p.region === region);
}

export interface GlobeHub {
  hubId: Pathway["hubId"];
  label: string;
  lat: number;
  lon: number;
  pathwayIds: string[];
}

export const GLOBE_HUBS: GlobeHub[] = [
  {
    hubId: "uae",
    label: "UAE (DHA • DOH • MOH)",
    lat: 25.2,
    lon: 55.27,
    pathwayIds: ["dha", "doh", "moh"],
  },
  {
    hubId: "uk",
    label: "UK (HCPC)",
    lat: 51.51,
    lon: -0.13,
    pathwayIds: ["hcpc"],
  },
  {
    hubId: "ireland",
    label: "Ireland (CORU)",
    lat: 53.35,
    lon: -6.26,
    pathwayIds: ["coru"],
  },
  {
    hubId: "germany",
    label: "Germany",
    lat: 52.52,
    lon: 13.41,
    pathwayIds: ["germany"],
  },
  {
    hubId: "usa",
    label: "USA (NPTE)",
    lat: 38.91,
    lon: -77.04,
    pathwayIds: ["npte"],
  },
  {
    hubId: "canada",
    label: "Canada (CPTE)",
    lat: 43.65,
    lon: -79.38,
    pathwayIds: ["cpte"],
  },
  {
    hubId: "australia",
    label: "Australia (APC)",
    lat: -33.87,
    lon: 151.21,
    pathwayIds: ["apc"],
  },
];
