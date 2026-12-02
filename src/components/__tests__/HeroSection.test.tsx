import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HeroSection } from "@/components/HeroSection";
import { GlobeFallback } from "@/components/globe/GlobeFallback";
import { PATHWAYS } from "@/data/pathways";

describe("HeroSection & 3D Globe fallback", () => {
  it("renders a single H1, all 9 pathway selectors, and updates active pathway snapshot", () => {
    const onSelectPathway = vi.fn();
    const onStartMockTest = vi.fn();
    const onExplorePathway = vi.fn();

    render(
      <HeroSection
        activePathwayId="hcpc"
        onSelectPathway={onSelectPathway}
        onStartMockTest={onStartMockTest}
        onExplorePathway={onExplorePathway}
      />
    );

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/Clear Your Global/i);
    expect(headings[0]).toHaveTextContent(/First Attempt\./i);

    // Every pathway appears in the interactive selector rail
    for (const p of PATHWAYS) {
      expect(
        screen.getAllByRole("button", { name: new RegExp(p.shortLabel, "i") }).length
      ).toBeGreaterThanOrEqual(1);
    }

    // Active snapshot reflects HCPC
    const liveRegion = screen.getByTestId("active-pathway-snapshot");
    expect(liveRegion).toHaveTextContent("HCPC");
    expect(liveRegion).toHaveTextContent("United Kingdom");
    expect(liveRegion).toHaveTextContent("Registration Assistance");

    // Clicking MOH invokes selection callback
    const mohButtons = screen.getAllByRole("button", { name: /MOH/i });
    fireEvent.click(mohButtons[0]);
    expect(onSelectPathway).toHaveBeenCalledWith("moh");
  });

  it("renders SVG continent globe fallback cleanly when WebGL is unavailable", () => {
    const onSelectPathway = vi.fn();
    render(
      <GlobeFallback activePathwayId="dha" onSelectPathway={onSelectPathway} />
    );
    expect(screen.getByText(/Mumbai/i)).toBeInTheDocument();
  });
});
