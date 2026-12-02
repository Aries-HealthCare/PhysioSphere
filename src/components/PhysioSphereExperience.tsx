"use client";

import React, { useState } from "react";
import { PATHWAYS } from "@/data/pathways";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { PathwaysSection } from "@/components/PathwaysSection";
import { JourneySection } from "@/components/JourneySection";
import { FounderSection } from "@/components/FounderSection";
import { BooksSection } from "@/components/BooksSection";
import { FaqSection } from "@/components/FaqSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";

export function PhysioSphereExperience() {
  const [activePathwayId, setActivePathwayId] = useState<string>("hcpc");

  const activePathway =
    PATHWAYS.find((p) => p.id === activePathwayId) ?? PATHWAYS[0];

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFocusOnGlobe = (pathwayId: string) => {
    setActivePathwayId(pathwayId);
    scrollToElement("hero");
  };

  const handleExplorePathway = (pathwayId: string) => {
    setActivePathwayId(pathwayId);
    scrollToElement("pathways");
  };

  return (
    <div className="min-h-screen bg-[#050D1A]">
      <Header onBookClick={() => scrollToElement("contact")} />
      <main>
        <HeroSection
          activePathwayId={activePathwayId}
          onSelectPathway={setActivePathwayId}
          onStartMockTest={() => scrollToElement("mock-test")}
          onExplorePathway={handleExplorePathway}
        />
        <PathwaysSection
          activePathwayId={activePathwayId}
          onFocusOnGlobe={handleFocusOnGlobe}
        />
        <JourneySection
          activePathwayName={`${activePathway.code} (${activePathway.country})`}
        />
        <FounderSection />
        <BooksSection />
        <FaqSection />
        <ContactFooterSection defaultPathwayId={activePathwayId} />
      </main>
    </div>
  );
}
