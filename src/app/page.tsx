import React from "react";
import { PhysioSphereExperience } from "@/components/PhysioSphereExperience";
import { buildStructuredDataGraph } from "@/lib/structuredData";

export default function HomePage() {
  const structuredData = buildStructuredDataGraph();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PhysioSphereExperience />
    </>
  );
}
