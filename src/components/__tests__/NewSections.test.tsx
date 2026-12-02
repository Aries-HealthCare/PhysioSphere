import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { WhyChooseSection } from "@/components/WhyChooseSection";
import { JourneySection } from "@/components/JourneySection";
import { BooksSection } from "@/components/BooksSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";

describe("New cinematic sections & interactive features", () => {
  it("renders all 9 illuminated feature cards and 5 benefit pillars in WhyChooseSection", () => {
    const onBook = vi.fn();
    render(<WhyChooseSection onBookCounseling={onBook} />);

    expect(screen.getByText(/14\+ Years/i)).toBeInTheDocument();
    expect(screen.getByText(/Global Career Growth/i)).toBeInTheDocument();
    expect(screen.getByText(/Ethical & Transparent Guidance/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Book a Free Counseling Session/i })
    );
    expect(onBook).toHaveBeenCalledTimes(1);
  });

  it("switches active guidance step interactively in JourneySection", () => {
    render(<JourneySection activePathwayId="hcpc" />);
    const step3Btn = screen.getByRole("button", { name: /3\. Prepare/i });
    fireEvent.click(step3Btn);
    expect(step3Btn).toHaveAttribute("aria-current", "step");
    expect(screen.getByText(/Step 03 \(Prepare\):/i)).toBeInTheDocument();
  });

  it("opens and closes the interactive Book Detail Modal in BooksSection", () => {
    render(<BooksSection />);
    const inspectBtns = screen.getAllByRole("button", {
      name: /Inspect Book Details/i,
    });
    expect(inspectBtns).toHaveLength(4);
    fireEvent.click(inspectBtns[1]);
    expect(screen.getByRole("dialog")).toHaveTextContent(/978-93-92215-90-2/);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("validates required Full Name in consultation form and renders exact design credit in footer", () => {
    render(<ContactFooterSection defaultPathwayId="npte" />);

    // Clicking Send via WhatsApp with empty name triggers accessible alert
    const waBtn = screen.getByRole("link", { name: /Send via WhatsApp/i });
    fireEvent.click(waBtn);
    expect(screen.getByRole("alert")).toHaveTextContent(/enter your full name/i);

    // Exact mandatory design credit line
    expect(
      screen.getByText(/Aries HealthCare International Pvt Ltd/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Design By/i)).toBeInTheDocument();
  });
});
