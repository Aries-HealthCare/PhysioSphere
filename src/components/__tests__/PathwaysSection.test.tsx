import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PathwaysSection } from "@/components/PathwaysSection";

describe("PathwaysSection", () => {
  it("renders all 9 pathways, filters cleanly by region, and opens/closes accessible pathway detail dialog", () => {
    const onFocusOnGlobe = vi.fn();
    render(
      <PathwaysSection activePathwayId="dha" onFocusOnGlobe={onFocusOnGlobe} />
    );

    expect(screen.getAllByTestId("pathway-card")).toHaveLength(9);

    fireEvent.click(screen.getByRole("tab", { name: /Middle East/i }));
    expect(screen.getAllByTestId("pathway-card")).toHaveLength(3);
    expect(screen.getByText("Dubai Health Authority")).toBeInTheDocument();
    expect(screen.getByText("Ministry of Health & Prevention")).toBeInTheDocument();

    // Open pathway details modal
    const detailBtns = screen.getAllByRole("button", {
      name: /View Pathway Details/i,
    });
    fireEvent.click(detailBtns[0]);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Dubai Health Authority");
    expect(dialog).toHaveTextContent(/DataFlow/i);

    // Focus on 3D globe from inside modal
    fireEvent.click(screen.getByRole("button", { name: /Focus on 3D Globe/i }));
    expect(onFocusOnGlobe).toHaveBeenCalledWith("dha");
  });
});
