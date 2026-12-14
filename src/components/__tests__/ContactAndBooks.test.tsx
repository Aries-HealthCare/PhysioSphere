import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BooksSection } from "@/components/BooksSection";
import { FaqSection } from "@/components/FaqSection";
import { ContactFooterSection } from "@/components/ContactFooterSection";

describe("BooksSection, FaqSection, and ContactFooterSection", () => {
  it("renders all 4 books with descriptive alt text and verified Amazon / WhatsApp links", () => {
    render(<BooksSection />);

    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(4);
    images.forEach((img) => {
      expect(img.getAttribute("alt")?.length).toBeGreaterThan(15);
    });

    const amazonLinks = screen.getAllByRole("link", { name: /Buy on Amazon/i });
    expect(amazonLinks).toHaveLength(3);
    amazonLinks.forEach((link) => {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/www\.amazon\.in\/dp\//);
      expect(link.getAttribute("rel")).toContain("noopener");
    });

    const inquireLink = screen.getByRole("link", { name: /Inquire on WhatsApp/i });
    expect(inquireLink.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/919769940263\?text=/);
  });

  it("toggles FAQ accordion items accessibly via aria-expanded", () => {
    render(<FaqSection />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBe(6);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(buttons[1]);
    expect(buttons[1]).toHaveAttribute("aria-expanded", "true");
    expect(buttons[0]).toHaveAttribute("aria-expanded", "false");
  });

  it("renders centralised LeadCaptureForm in ContactFooterSection and verified contact/credit channels", () => {
    render(<ContactFooterSection defaultPathwayId="dha" />);

    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mobile \/ WhatsApp Number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Submit My Enquiry/i })).toBeInTheDocument();

    // Verified direct contact channels
    expect(screen.getAllByRole("link", { name: /\+91 97699 40263/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: /Physiosphereinc@gmail\.com/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: /@Physiospherein/i }).length).toBeGreaterThanOrEqual(1);

    // Floating WhatsApp Us pill & Aries HealthCare WhatsApp credit link
    const floatingWa = screen.getByRole("link", { name: /Chat with PhysioSphere on WhatsApp/i });
    expect(floatingWa.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/919769940263\?text=/);

    const ariesCredit = screen.getByRole("link", {
      name: /Contact Aries HealthCare International Pvt Ltd on WhatsApp/i,
    });
    expect(ariesCredit.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/919372681410\?text=/);
    expect(ariesCredit.getAttribute("target")).toBe("_blank");
    expect(ariesCredit.getAttribute("rel")).toContain("noopener");
  });
});
