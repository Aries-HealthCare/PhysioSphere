import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  DigitalStudentIdCard,
  type StudentIdCardData,
} from "@/components/student/DigitalStudentIdCard";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,FAKEQR"),
  },
}));

const SAMPLE_CARD: StudentIdCardData = {
  studentId: "PS-2026-000123",
  fullName: "Dr. Aditi Menon",
  avatarDataUrl: null,
  destinationLabel: "United Kingdom (HCPC)",
  targetExamination: "International Pathway",
  memberSince: "2026-12-01T00:00:00.000Z",
  accountVerificationStatus: "Email Verified",
  qrVerificationCode: "PSV-OPAQUE-TOKEN-9988",
  verificationUrl: "https://www.physiosphere.in/verify-id/?code=PSV-OPAQUE-TOKEN-9988",
  supportEmail: "Physiosphereinc@gmail.com",
  website: "https://www.physiosphere.in",
  disclaimer:
    "Educational Membership Card only. Not a professional licence, regulatory registration, or government-issued identity document.",
};

describe("DigitalStudentIdCard", () => {
  it("renders front and reverse details, displays educational disclaimer, and flips cleanly", async () => {
    render(<DigitalStudentIdCard card={SAMPLE_CARD} />);

    expect(screen.getByText("Dr. Aditi Menon")).toBeInTheDocument();
    expect(screen.getAllByText("PS-2026-000123").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Not a professional licence/i)).toBeInTheDocument();

    await waitFor(() => {
      const qrImg = screen.getByAltText("Opaque Student Verification QR Code");
      expect(qrImg.getAttribute("src")).toBe("data:image/png;base64,FAKEQR");
    });

    const flipBtn = screen.getByRole("button", { name: /Flip to Reverse Side/i });
    fireEvent.click(flipBtn);
    expect(
      screen.getByRole("button", { name: /Show Front Face/i })
    ).toBeInTheDocument();
  });

  it("renders Download Card PDF button and package validity when provided", () => {
    render(
      <DigitalStudentIdCard
        card={{
          ...SAMPLE_CARD,
          packageValidityUntil: "2027-06-30T00:00:00.000Z",
        }}
      />
    );

    expect(
      screen.getByRole("button", { name: /Download Card PDF/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Valid Until:/i)).toBeInTheDocument();
  });
});
