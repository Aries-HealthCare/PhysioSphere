"use client";

import React, { useState } from "react";
import { PATHWAYS } from "@/data/pathways";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { PathwaysSection } from "@/components/PathwaysSection";
import { WhyChooseSection } from "@/components/WhyChooseSection";
import { MockTestLab } from "@/components/MockTestLab";
import { JourneySection } from "@/components/JourneySection";
import { FounderSection } from "@/components/FounderSection";
import { BooksSection } from "@/components/BooksSection";
import { FaqSection } from "@/components/FaqSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { RegistrationUniverseSection } from "@/components/universe/RegistrationUniverseSection";

export function PhysioSphereExperience() {
  const [activePathwayId, setActivePathwayId] = useState<string>("hcpc");
  const [resetFilterSignal, setResetFilterSignal] = useState<number>(0);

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
    setResetFilterSignal((n) => n + 1);
    scrollToElement("pathways");
  };

  return (
    <div className="min-h-screen bg-[#060D1A]">
      <Header
        onBookClick={() => scrollToElement("contact")}
        onSelectPathway={handleExplorePathway}
      />
      <main>
        {/* Section 02: Cinematic Global Licensure Hero & 3D Globe */}
        <HeroSection
          activePathwayId={activePathwayId}
          onSelectPathway={setActivePathwayId}
          onStartMockTest={() => scrollToElement("mock-test")}
          onExplorePathway={handleExplorePathway}
        />

        {/* Signature 3D Registration Universe — 100% Free Student Registration Ecosystem */}
        <RegistrationUniverseSection originatingPage="/" />

        {/* Section 03: Global Licensure Pathway Explorer (9 Landmark Cards) */}
        <PathwaysSection
          activePathwayId={activePathwayId}
          onFocusOnGlobe={handleFocusOnGlobe}
          resetFilterSignal={resetFilterSignal}
        />

        {/* Section 04: Why Choose PhysioSphere (9 Illuminated Feature Cards + Benefit Strip) */}
        <WhyChooseSection onBookCounseling={() => scrollToElement("contact")} />

        {/* Section 05: Dedicated Interactive Sample Mock Test Lab + 5 Clinical Anatomy Visuals */}
        <MockTestLab
          activePathwayName={`${activePathway.code} (${activePathway.country})`}
        />

        {/* Section 06: 5-Step Global Registration Journey */}
        <JourneySection
          activePathwayId={activePathwayId}
          onSelectPathway={handleExplorePathway}
          onStartJourney={() => scrollToElement("contact")}
        />

        {/* Section 07: Founder Authority Spotlight (Dr. Khyati M. Shah) */}
        <FounderSection />

        {/* Section 08: Interactive 3D Published Books Showroom */}
        <BooksSection />

        {/* Section 09: Dark Luxury Interactive FAQ */}
        <FaqSection />

        {/* Sections 10 & 11: Contact, Free Profile Evaluation, Footer & Design Credit */}
        <ContactFooterSection defaultPathwayId={activePathwayId} />
      </main>
    </div>
  );
}
