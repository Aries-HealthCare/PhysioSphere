import React from "react";
import { PathwayLandingPage } from "@/components/PathwayLandingPage";
import { getPathwayDetailById } from "@/data/pathwayDetails";
import { buildPageMetadata } from "@/lib/seo";

const pathway = getPathwayDetailById("coru");

export const metadata = buildPageMetadata({
  title: pathway.seoTitle,
  description: pathway.seoDescription,
  path: pathway.slug,
  keywords: pathway.keywords,
});

export default function CoruRegistrationPhysiotherapyPage() {
  return <PathwayLandingPage pathway={pathway} />;
}
