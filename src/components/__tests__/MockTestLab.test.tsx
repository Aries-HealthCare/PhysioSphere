import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MockTestLab } from "@/components/MockTestLab";
import { MOCK_QUESTIONS } from "@/data/mockQuestions";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

describe("MockTestLab", () => {
  it("runs through 5 questions without double-counting locked answers and resets cleanly", () => {
    render(<MockTestLab activePathwayName="DHA (Dubai, UAE)" />);

    // Initial launch card
    expect(
      screen.getByRole("heading", { name: /Sample Mock Test Lab/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Start Mock Test/i }));

    // Answer all 5 questions (clicking a second option after answering must not overwrite)
    MOCK_QUESTIONS.forEach((q, idx) => {
      expect(screen.getByText(new RegExp(`Question ${idx + 1} of 5`, "i"))).toBeInTheDocument();
      const correctOption = screen.getByRole("button", {
        name: new RegExp(escapeRegex(q.options[q.correctIndex].slice(0, 18)), "i"),
      });
      fireEvent.click(correctOption);

      // Clinical rationale appears in aria-live region
      expect(screen.getByTestId("mock-rationale")).toHaveTextContent(
        q.rationale.slice(0, 24)
      );

      // Attempt repeat click on wrong option — must remain locked
      const wrongIndex = (q.correctIndex + 1) % 4;
      const wrongOption = screen.getByRole("button", {
        name: new RegExp(escapeRegex(q.options[wrongIndex].slice(0, 18)), "i"),
      });
      fireEvent.click(wrongOption);

      const nextBtn = screen.getByRole("button", {
        name: idx === 4 ? /View Score Summary/i : /Next Question/i,
      });
      fireEvent.click(nextBtn);
    });

    // Score summary reflects 5/5 with score-aware WhatsApp link
    expect(screen.getByTestId("mock-score-summary")).toHaveTextContent("5 / 5");
    const waLink = screen.getByRole("link", { name: /Discuss Score on WhatsApp/i });
    expect(waLink.getAttribute("href")).toContain("5%2F5");

    // Retake resets back to Q1
    fireEvent.click(screen.getByRole("button", { name: /Retake Sample Test/i }));
    expect(screen.getByText(/Question 1 of 5/i)).toBeInTheDocument();
  });
});
