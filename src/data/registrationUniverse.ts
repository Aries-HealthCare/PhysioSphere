import type { AnalyticsEventName } from "@/lib/analytics";

export type ServiceSphereMotif =
  | "consultation"
  | "career_guidance"
  | "country_guidance"
  | "credential_docs"
  | "intl_mocks"
  | "subject_mocks"
  | "learning"
  | "online_lectures";

export interface ServiceSphereSpec {
  id: ServiceSphereMotif;
  indexLabel: string;
  title: string;
  shortTitle: string;
  description: string;
  analyticsEvent: AnalyticsEventName;
  angleDeg: number;
  orbitRadius: number;
  orbitYOffset: number;
  accentHex: string;
  highlights: string[];
  disclosureNote: string;
  exploreHref: string;
  exploreLabel: string;
}

export interface RegistrationUniverseApiData {
  generatedAt: string;
  destinations: Array<{
    countryCode: string;
    countryName: string;
    authorityCode: string;
    authorityName: string;
    examName: string | null;
  }>;
  examLibraries: Array<{
    examCategory: string;
    countryCode: string;
    publishedPapers: number;
  }>;
  subjectCategories: {
    source: "database" | "curriculum_reference";
    items: string[];
  };
  welcomeConsultation: {
    serviceCode: string;
    serviceName: string;
    isFree: false;
    inrStandardInr: number;
    inrOfferInr: number | null;
    inrDiscountInr: number;
    usdFlatPrice: number;
    hasActiveIntroOffer: boolean;
    durationMinutes: number | null;
    eligibilityNote: string;
  } | null;
  onlineLectures: {
    hasActiveProgrammes: boolean;
    activeProgrammesCount: number;
    programmes: Array<{
      code: string;
      title: string;
      examCategory: string;
      upcomingSessionsCount: number;
    }>;
  };
}

export const REGISTRATION_UNIVERSE_COPY = {
  sectionLabel: "YOUR GLOBAL PHYSIOTHERAPY CAREER STARTS HERE",
  mainHeading: "One Free Registration. A Universe of Opportunities.",
  supportingHeading: "Discover. Learn. Prepare. Qualify. Go Global.",
  supportingDescription:
    "Whether you are a physiotherapy student, a fresh graduate or an experienced physiotherapist, PhysioSphere brings international career guidance, personalised consultations, country selection counselling, credential and documentation assistance, mock examinations, online lectures and professional learning opportunities together in one powerful platform.",
  supportingSecondLine:
    "Your international physiotherapy journey begins with one completely free student registration.",
  primaryHighlight: "100% FREE STUDENT REGISTRATION",
  primaryCtaLabel: "Register for Free",
  secondaryCtaLabel: "Discover What Registration Unlocks",
  conversionBarCta: "Register for Free — Start Your Global Journey",
  trustMessage:
    "No Registration Fees. No Compulsory Package Purchase. Your Career, Your Choice.",
  commercialTransparencyNote:
    "Creating a PhysioSphere student account is 100% free. Selected one-on-one consultations, mock examinations, online lectures and documentation services carry separate applicable charges shown transparently inside the Student Portal.",
} as const;

export const REGISTRATION_SERVICE_SPHERES: ServiceSphereSpec[] = [
  {
    id: "consultation",
    indexLabel: "01",
    title: "1-on-1 Consultation",
    shortTitle: "1-on-1 Consultation",
    description:
      "Access personalised consultations to discuss your international physiotherapy career, professional qualifications, licensing requirements and examination preparation.",
    analyticsEvent: "consultation_sphere_selected",
    angleDeg: 270,
    orbitRadius: 3.35,
    orbitYOffset: 0.42,
    accentHex: "#D4AF70",
    highlights: [
      "Private 1-on-1 online sessions with global licensure mentors",
      "Personalised qualification & experience eligibility review",
      "Consultations are paid services booked transparently inside your portal",
    ],
    disclosureNote: "Paid service — applicable welcome or standard pricing is shown after registration.",
    exploreHref: "/physiotherapy-career-evaluation/",
    exploreLabel: "Explore Consultation Options",
  },
  {
    id: "career_guidance",
    indexLabel: "02",
    title: "Career Guidance",
    shortTitle: "Career Guidance",
    description:
      "Understand your professional opportunities and develop a personalised roadmap towards your international physiotherapy career.",
    analyticsEvent: "career_guidance_sphere_selected",
    angleDeg: 315,
    orbitRadius: 3.45,
    orbitYOffset: 0.25,
    accentHex: "#76C7DF",
    highlights: [
      "Stage-by-stage international pathway milestones & timelines",
      "BPT internship, fresh graduate & clinical experience planning",
      "Dedicated mentor tracking inside your PhysioSphere Student Portal",
    ],
    disclosureNote: "Free portal career overview available upon registration; guided mentorship services are optional.",
    exploreHref: "/international-physiotherapy-careers/",
    exploreLabel: "Explore Career Roadmaps",
  },
  {
    id: "country_guidance",
    indexLabel: "03",
    title: "Country Selection Guidance",
    shortTitle: "Country Guidance",
    description:
      "Explore international physiotherapy opportunities and receive guidance on selecting a country that aligns with your qualifications, goals and circumstances.",
    analyticsEvent: "country_guidance_sphere_selected",
    angleDeg: 0,
    orbitRadius: 3.55,
    orbitYOffset: -0.05,
    accentHex: "#62B5E5",
    highlights: [
      "United States (NPTE), United Kingdom (HCPC), Canada (CPTE)",
      "Australia (APC), United Arab Emirates (DHA, DOH, MOHAP), Ireland (CORU)",
      "Germany & undecided-destination counselling support",
    ],
    disclosureNote: "Only active PhysioSphere-configured destinations and pathways are represented.",
    exploreHref: "/country-comparison/",
    exploreLabel: "Compare Supported Countries",
  },
  {
    id: "credential_docs",
    indexLabel: "04",
    title: "Credential & Documentation",
    shortTitle: "Credentials & Docs",
    description:
      "Explore professional assistance with credential evaluation, documentation requirements, application preparation and international licensing pathways.",
    analyticsEvent: "credential_documentation_sphere_selected",
    angleDeg: 45,
    orbitRadius: 3.45,
    orbitYOffset: -0.35,
    accentHex: "#E2C07D",
    highlights: [
      "Structured checklists for university transcripts, clinical hours & DataFlow/PSV",
      "UK HCPC Standards of Proficiency (SOP) & Ireland CORU recognition guidance",
      "Independent guidance — regulatory licensing approval remains with official boards",
    ],
    disclosureNote: "Assistance covers preparation and verification readiness only; PhysioSphere does not guarantee regulatory approval.",
    exploreHref: "/physiotherapy-licensing-abroad/",
    exploreLabel: "View Licensing Requirements",
  },
  {
    id: "intl_mocks",
    indexLabel: "05",
    title: "International Mock Tests",
    shortTitle: "Intl Mock Tests",
    description:
      "Prepare for international physiotherapy licensing examinations through available realistic mock examination experiences and performance analysis.",
    analyticsEvent: "mock_tests_sphere_selected",
    angleDeg: 90,
    orbitRadius: 3.35,
    orbitYOffset: -0.46,
    accentHex: "#76C7DF",
    highlights: [
      "Authentic CBT interfaces tailored for NPTE, CPTE, DHA, DOH, MOHAP & APC",
      "Timed multi-section simulations, flagging & detailed clinical rationales",
      "Paid examination products with transparent validity & analytics",
    ],
    disclosureNote: "Mock examinations are paid commercial products selectable individually or in packages.",
    exploreHref: "/mock-tests/",
    exploreLabel: "Explore Mock Examination Series",
  },
  {
    id: "subject_mocks",
    indexLabel: "06",
    title: "Subject-wise Mock Tests",
    shortTitle: "Subject Mock Tests",
    description:
      "Strengthen your knowledge through targeted subject-specific assessments, identify learning gaps and improve examination readiness.",
    analyticsEvent: "subject_mock_tests_sphere_selected",
    angleDeg: 135,
    orbitRadius: 3.45,
    orbitYOffset: -0.35,
    accentHex: "#F2D99C",
    highlights: [
      "Musculoskeletal, Neurological, Cardiopulmonary & Paediatric Physiotherapy",
      "Clinical Reasoning, Professional Practice, Research & Anatomy",
      "Topic-wise readiness analytics & weakness remediation",
    ],
    disclosureNote: "Subject categories sync from active question bank configurations.",
    exploreHref: "/mock-tests/",
    exploreLabel: "Explore Subject Assessments",
  },
  {
    id: "learning",
    indexLabel: "07",
    title: "Learning & Education",
    shortTitle: "Learning & Books",
    description:
      "Explore structured learning resources, study materials, question banks and educational programmes designed to support your professional development.",
    analyticsEvent: "learning_sphere_selected",
    angleDeg: 180,
    orbitRadius: 3.55,
    orbitYOffset: -0.05,
    accentHex: "#76C7DF",
    highlights: [
      "Structured preparatory books & curated examination study guides",
      "Topic question banks & evidence-based clinical rationales",
      "Personalised study planners built around target exam dates",
    ],
    disclosureNote: "Includes free educational articles plus paid books, question banks & coaching services.",
    exploreHref: "/books/",
    exploreLabel: "Browse Learning Resources",
  },
  {
    id: "online_lectures",
    indexLabel: "08",
    title: "Online Lectures",
    shortTitle: "Online Lectures",
    description:
      "Explore available online lectures, examination coaching and professional learning sessions delivered through PhysioSphere.",
    analyticsEvent: "online_lectures_sphere_selected",
    angleDeg: 225,
    orbitRadius: 3.45,
    orbitYOffset: 0.25,
    accentHex: "#D4AF70",
    highlights: [
      "Mentor-led examination coaching cohorts & live clinical reasoning sessions",
      "Structured assignments & session materials inside Student Portal",
      "Cohort schedules & availability displayed only for active programmes",
    ],
    disclosureNote: "Availability reflects active PhysioSphere coaching cohorts and scheduled sessions.",
    exploreHref: "/online-physiotherapy-exam-coaching-india/",
    exploreLabel: "Explore Coaching Programmes",
  },
];

export const REGISTRATION_UNIVERSE_FAQS = [
  {
    question: "Is PhysioSphere student registration completely free?",
    answer:
      "Yes. You can create your PhysioSphere Student Account completely free of charge with zero registration fees. Selected one-on-one consultations, mock examinations, online coaching programmes and documentation services carry separate charges clearly disclosed before any checkout.",
  },
  {
    question: "What can I access after registering on PhysioSphere?",
    answer:
      "Once registered and email-verified, you receive a unique PhysioSphere Student ID and Student Portal access to explore international career pathways, country comparison guides, consultation booking options, mock examination libraries, study resources and customisable service packages.",
  },
  {
    question: "Can I register if I have not selected a country?",
    answer:
      "Yes. Choose 'Not Decided Yet' during registration to unlock country selection guidance tools, compare regulatory pathways across supported destinations and optionally book a Country Selection Counselling session.",
  },
  {
    question: "Can BPT and MPT students register?",
    answer:
      "Yes. Currently enrolled BPT and MPT students, BPT interns, fresh graduates, DPT holders and practicing physiotherapists can all register for free to plan their international preparation timelines early.",
  },
  {
    question: "Does PhysioSphere provide international mock examinations?",
    answer:
      "Yes. PhysioSphere offers paid computer-based mock examinations and question practice packages aligned with supported licensing libraries including NPTE (USA), CPTE (Canada), APC (Australia) and UAE pathways (DHA, DOH and MOHAP), complete with rationales and performance analytics.",
  },
  {
    question: "Can I access subject-wise mock tests?",
    answer:
      "Yes. Depending on active examination configurations and purchased services, students can practise across clinical domains such as Musculoskeletal, Neurological, Cardiopulmonary, Paediatric Physiotherapy, Clinical Reasoning, Professional Practice, Evidence-Based Research and Anatomy.",
  },
  {
    question: "Does PhysioSphere offer one-on-one consultations?",
    answer:
      "Yes. Individual online 1-on-1 career and country consultations are available as dedicated paid bookings conducted via Google Meet, with counsellor availability, transparent pricing and rescheduling policies managed inside your Student Portal.",
  },
  {
    question: "Does PhysioSphere provide online lectures and learning resources?",
    answer:
      "Yes. PhysioSphere offers structured study guides, preparatory books, question banks and scheduled mentor-led examination coaching cohorts where active programmes are configured inside the platform.",
  },
  {
    question: "Can international students register?",
    answer:
      "Yes. Both Indian and international physiotherapy students and clinicians can create a free account. Pricing inside the commerce catalogue automatically reflects your validated billing region (INR for India, USD or configured regional pricing for international students).",
  },
  {
    question: "Is purchasing a package compulsory after registration?",
    answer:
      "No. Registration carries zero compulsory package purchase obligation. You can explore the ecosystem freely and select individual mock tests, consultations, coaching or custom packages only if and when you choose.",
  },
] as const;

export function getCountryRegistrationBannerCopy(pathwayCode: string, countryName: string): {
  heading: string;
  subheading: string;
} {
  const code = pathwayCode.toUpperCase();
  if (code === "CPTE") {
    return {
      heading: "Start Your Canadian Physiotherapy Career With Free Registration.",
      subheading:
        "Create your free PhysioSphere Student Account to explore CAPR credential evaluation steps, CPTE preparation, and personalised 1-on-1 Canada career guidance.",
    };
  }
  if (code === "HCPC") {
    return {
      heading: "Begin Your UK Physiotherapy Career Journey.",
      subheading:
        "Register for free to explore UK HCPC Standards of Proficiency documentation readiness, clinical portfolio mapping and career consultations.",
    };
  }
  if (code === "NPTE") {
    return {
      heading: "Your NPTE Preparation Journey Starts Here.",
      subheading:
        "Create a free PhysioSphere Student Account to review FCCPT credential rules, NPTE mock tests, subject drills and 1-on-1 USA mentorship.",
    };
  }
  return {
    heading: `Start Your ${countryName} (${pathwayCode}) Physiotherapy Journey With Free Registration.`,
    subheading: `Open your free PhysioSphere Student Account to review ${countryName} licensing requirements, mock tests, documentation guidance and consultation options.`,
  };
}
