import type { FlagCode } from "@/data/pathways";

export interface OfficialAuthorityLink {
  name: string;
  url: string;
  purpose: string;
}

export interface PathwayFaq {
  question: string;
  answer: string;
}

export interface PathwayDetail {
  id: string;
  slug: string;
  code: string;
  country: string;
  flag: FlagCode;
  landmarkImage: string;
  routeType: "Exam Coaching" | "Registration Assistance" | "End-to-End Guidance";
  routeBadge: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  h1: string;
  heroSubtitle: string;
  directAnswer: string;
  overview: string;
  whoShouldApply: string[];
  eligibilityIndia: string[];
  bptMptRequirements: string;
  clinicalExperience: string;
  credentialEvaluation: {
    body: string;
    summary: string;
    steps: string[];
  };
  examOrAssessment: {
    isStandaloneExam: boolean;
    title: string;
    summary: string;
    pattern: string[];
    syllabusHighlights: string[];
  };
  applicationProcess: string[];
  documentationChecklist: string[];
  feesGuidance: string;
  estimatedDuration: string;
  languageRequirements: string;
  preparationStrategy: string[];
  commonMistakes: string[];
  physiosphereSupport: string[];
  recommendedBookIds: string[];
  officialLinks: OfficialAuthorityLink[];
  faqs: PathwayFaq[];
  relatedIds: string[];
  comparisonRow: {
    qualificationRecognition: string;
    examRequirement: string;
    language: string;
    experience: string;
    verifiedFeeNote: string;
    estimatedTimeline: string;
    registrationBody: string;
  };
}
