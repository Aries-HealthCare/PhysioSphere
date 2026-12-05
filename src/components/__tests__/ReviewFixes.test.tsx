import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "fs";
import path from "path";
import { CountryFlag } from "@/components/Flags";
import { BrandMark } from "@/components/BrandMark";
import { PathwaysSection } from "@/components/PathwaysSection";
import { getCanvasInteractionStyle } from "@/components/globe/GlobeCanvas";
import { isPointOnFrontHemisphere } from "@/lib/geo";

describe("Final review regression tests", () => {
  it("generates unique SVG clipPath IDs across multiple Flag instances and renders the official BrandMark logo", () => {
    const { container } = render(
      <div>
        <CountryFlag code="ae" size={20} />
        <CountryFlag code="ae" size={20} />
        <CountryFlag code="ae" size={20} />
        <BrandMark />
        <BrandMark size="sm" />
      </div>
    );

    const ids = Array.from(container.querySelectorAll("[id]")).map((el) =>
      el.getAttribute("id")
    );
    expect(ids.length).toBeGreaterThanOrEqual(3);
    expect(new Set(ids).size).toBe(ids.length);

    const logos = screen.getAllByRole("img", { name: "PhysioSphere" });
    expect(logos).toHaveLength(2);
    logos.forEach((img) => {
      expect(img.getAttribute("src")).toBe("/images/physiosphere-logo.webp");
    });
  });

  it("moves focus into the Pathway detail dialog on open and restores focus to the opener on Escape", () => {
    render(<PathwaysSection activePathwayId="dha" onFocusOnGlobe={vi.fn()} />);

    const opener = screen.getAllByRole("button", {
      name: /View Pathway Details/i,
    })[0];
    opener.focus();
    fireEvent.click(opener);

    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(opener);
  });

  it("configures sticky-header scroll-padding-top in globals.css", () => {
    const css = readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf-8"
    );
    expect(css).toMatch(/scroll-padding-top:\s*5\.\d+rem/);
  });

  it("correctly detects front vs back hemisphere visibility for 3D globe HTML badges", () => {
    // Point directly toward camera (+Z) is visible; point away (-Z) is occluded
    expect(isPointOnFrontHemisphere([0, 0, 2.05], [0, 0, 7.5])).toBe(true);
    expect(isPointOnFrontHemisphere([0, 0, -2.05], [0, 0, 7.5])).toBe(false);
    // Point just behind the limb should be hidden
    expect(isPointOnFrontHemisphere([2.0, 0, -0.35], [0, 0, 7.5])).toBe(false);
  });

  it("enforces touch-safe pointerEvents and pan-y touchAction directly on the R3F Canvas style", () => {
    expect(getCanvasInteractionStyle(true)).toEqual({
      pointerEvents: "none",
      touchAction: "pan-y",
    });
    expect(getCanvasInteractionStyle(false)).toEqual({
      pointerEvents: "auto",
      touchAction: "none",
    });
  });
});
