import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RegistrationUniverseSection } from "@/components/universe/RegistrationUniverseSection";
import { RegistrationUniverseFallback } from "@/components/universe/RegistrationUniverseFallback";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import {
  REGISTRATION_SERVICE_SPHERES,
  REGISTRATION_UNIVERSE_COPY,
  REGISTRATION_UNIVERSE_FAQS,
} from "@/data/registrationUniverse";
import {
  clearRegistrationUniverseAttribution,
  peekRegistrationUniverseAttribution,
} from "@/lib/registrationAttribution";

describe("PhysioSphere Registration Universe — 3D Ecosystem, Conversion & SEO", () => {
  beforeEach(() => {
    clearRegistrationUniverseAttribution();
    window.dataLayer = [];
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: false }), { status: 404 })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all required editorial copy, 8 service titles, accessible CTAs, and 10 FAQs in HTML", () => {
    render(<RegistrationUniverseSection originatingPage="/" />);

    expect(screen.getByText(REGISTRATION_UNIVERSE_COPY.sectionLabel)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: REGISTRATION_UNIVERSE_COPY.mainHeading })
    ).toBeInTheDocument();
    expect(screen.getByText(REGISTRATION_UNIVERSE_COPY.supportingHeading)).toBeInTheDocument();
    expect(screen.getAllByText(REGISTRATION_UNIVERSE_COPY.primaryHighlight).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(REGISTRATION_UNIVERSE_COPY.trustMessage)).toBeInTheDocument();

    const regLinks = screen.getAllByRole("link", {
      name: new RegExp(REGISTRATION_UNIVERSE_COPY.primaryCtaLabel, "i"),
    });
    expect(regLinks.length).toBeGreaterThanOrEqual(2);
    for (const l of regLinks) {
      expect(l).toHaveAttribute("href", expect.stringMatching(/^\/register\/?$/));
    }

    for (const s of REGISTRATION_SERVICE_SPHERES) {
      expect(screen.getAllByText(s.title).length).toBeGreaterThanOrEqual(1);
    }

    for (const faq of REGISTRATION_UNIVERSE_FAQS) {
      expect(screen.getByText(faq.question)).toBeInTheDocument();
    }
  });

  it("updates active service details, records zero-PII telemetry & attribution on sphere selection and CTA click", () => {
    render(<RegistrationUniverseSection originatingPage="/" />);

    // Select Sphere 05 (International Mock Tests) in mobile/fallback interactive control
    const sphereButtons = screen.getAllByRole("button", { name: /Intl Mock Tests/i });
    fireEvent.click(sphereButtons[0]);

    expect(screen.getByText(/Sphere 05 of 08/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole("heading", { name: "International Mock Tests" }).length
    ).toBeGreaterThanOrEqual(2);

    const registerBtns = screen.getAllByRole("link", { name: /Register for Free/i });
    fireEvent.click(registerBtns[0]);

    const attr = peekRegistrationUniverseAttribution();
    expect(attr).not.toBeNull();
    expect(attr?.component).toBe("Registration Universe");
    expect(attr?.originatingPage).toBe("/");
    expect(attr?.careerInterest).toBe("intl_mocks");

    const pushed = (window.dataLayer || []).map((e) => e.event);
    expect(pushed).toContain("mock_tests_sphere_selected");
    expect(pushed).toContain("free_registration_cta_clicked");
  });

  it("renders accessible desktop & mobile WebGL fallbacks cleanly", () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <RegistrationUniverseFallback
        selectedId="consultation"
        onSelectSphere={onSelect}
        onCentralClick={() => {}}
        variant="desktop"
      />
    );
    expect(screen.getByText("1-on-1 Consultation")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Online Lectures/i }));
    expect(onSelect).toHaveBeenCalledWith("online_lectures");

    rerender(
      <RegistrationUniverseFallback
        selectedId="country_guidance"
        onSelectSphere={onSelect}
        onCentralClick={() => {}}
        variant="mobile"
      />
    );
    expect(screen.getByText(/Student Registration/i)).toBeInTheDocument();
  });

  it("renders country-specific headings in CompactRegistrationBanner and saves attribution", () => {
    render(
      <CompactRegistrationBanner
        originatingPage="/cpte-canada-physiotherapy-exam/"
        pathwayCode="CPTE"
        countryName="Canada"
        careerInterest="pathway_cpte"
      />
    );

    expect(
      screen.getByRole("heading", {
        name: "Start Your Canadian Physiotherapy Career With Free Registration.",
      })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /Register for Free/i }));
    const attr = peekRegistrationUniverseAttribution();
    expect(attr?.component).toBe("Compact Registration Banner");
    expect(attr?.originatingPage).toBe("/cpte-canada-physiotherapy-exam/");
    expect(attr?.careerInterest).toBe("pathway_cpte");
  });
});
