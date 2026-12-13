import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  StudentPathwayFlow,
  type StudentStageNodeData,
} from "@/components/pathways/StudentPathwayFlow";

const STAGES: StudentStageNodeData[] = [
  {
    stageKey: "eligibility",
    name: "Academic & Identity Verification",
    order: 1,
    description: "Initial eligibility and identity review.",
    category: "eligibility",
    stageStatus: "Completed",
    paymentStatus: "not_required",
    serviceStatus: "completed",
    regulatoryOutcomeStatus: "not_applicable",
    servicePriceMinorUnits: 0,
    regulatorFeeDisplay: "No official fee",
    currency: "INR",
    estimatedDuration: "1 week",
    requiredDocuments: ["degree_certificate"],
    studentInstructions: "Submit attested BPT certificate.",
    studentVisibleNotes: "Verified by admissions.",
    position: { x: 0, y: 0 },
  },
  {
    stageKey: "sop_mapping",
    name: "HCPC SOP Evidence Mapping",
    order: 2,
    description: "Evidence mapping against UK standards.",
    category: "documentation",
    stageStatus: "Verified",
    paymentStatus: "paid",
    serviceStatus: "completed",
    regulatoryOutcomeStatus: "not_applicable",
    servicePriceMinorUnits: 1200000,
    regulatorFeeDisplay: "GBP 539 official scrutiny fee separate",
    currency: "INR",
    estimatedDuration: "3 weeks",
    requiredDocuments: ["sop_mapping", "academic_transcripts"],
    studentInstructions: "Attach module descriptors with page numbers.",
    studentVisibleNotes: "",
    position: { x: 250, y: 0 },
  },
  {
    stageKey: "submission",
    name: "Application Filing & Submission",
    order: 3,
    description: "Filing complete application dossier.",
    category: "application",
    stageStatus: "Documents Required",
    paymentStatus: "pending",
    serviceStatus: "in_progress",
    regulatoryOutcomeStatus: "pending",
    servicePriceMinorUnits: 500000,
    regulatorFeeDisplay: "Official portal charge",
    currency: "INR",
    estimatedDuration: "2 weeks",
    requiredDocuments: ["good_standing_certificate"],
    studentInstructions: "Upload fresh Certificate of Good Standing.",
    studentVisibleNotes: "",
    position: { x: 500, y: 0 },
  },
  {
    stageKey: "decision",
    name: "Final Regulatory Assessment",
    order: 4,
    description: "HCPC scrutiny outcome.",
    category: "regulatory_outcome",
    stageStatus: "Not Started",
    paymentStatus: "not_required",
    serviceStatus: "not_started",
    regulatoryOutcomeStatus: "pending",
    servicePriceMinorUnits: 0,
    regulatorFeeDisplay: "Official renewal fee separate",
    currency: "INR",
    estimatedDuration: "12–16 weeks",
    requiredDocuments: [],
    studentInstructions: "Await official HCPC outcome letter.",
    studentVisibleNotes: "",
    position: { x: 750, y: 0 },
  },
];

describe("StudentPathwayFlow — Flight to Your Future", () => {
  it("renders the 6-level Flight progression with accurate completion % and separate statuses", () => {
    render(
      <StudentPathwayFlow
        stages={STAGES}
        dependencies={[{ fromStageKey: "eligibility", toStageKey: "sop_mapping" }]}
        countryCode="UK"
        authorityCode="HCPC"
        pathwayName="United Kingdom Physiotherapy Registration"
      />
    );

    expect(screen.getByText(/Flight to Your Future/i)).toBeInTheDocument();
    expect(screen.getByText("Check-in")).toBeInTheDocument();
    expect(screen.getByText("Destination Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Boarding Preparation")).toBeInTheDocument();
    expect(screen.getByText("Take-off")).toBeInTheDocument();
    expect(screen.getByText("International Journey")).toBeInTheDocument();
    expect(screen.getByText("Arrival")).toBeInTheDocument();

    const plane = screen.getByTestId("flight-progress-plane");
    expect(plane.getAttribute("data-progress")).toBe("50");
    expect(screen.getByText("50% (2/4)")).toBeInTheDocument();
    expect(screen.getByText("2 of 4")).toBeInTheDocument();

    expect(
      screen.getByText(/does not represent an official licensing decision/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /HCPC SOP Evidence Mapping/i }));
    expect(screen.getByText(/GBP 539 official scrutiny fee separate/i)).toBeInTheDocument();
  });
});
