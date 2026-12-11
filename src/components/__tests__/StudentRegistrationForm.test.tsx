import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StudentRegistrationForm } from "@/components/auth/StudentRegistrationForm";

describe("StudentRegistrationForm", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("shows UAE sub-authorities when UAE selected, hides and clears destination when Not Decided selected, and displays generated Student ID", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            studentId: "PS-2026-000042",
            email: "kavya@example.com",
            destinationDecision: "not_decided",
            targetCountryCode: null,
            targetAuthorityCode: null,
            verificationRequired: true,
            message: "Verification email sent.",
          },
        }),
        { status: 201 }
      )
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    render(<StudentRegistrationForm />);

    // Decided is default -> Target Destination Country is visible
    const countrySelect = screen.getByLabelText(/Target Destination Country/i);
    expect(countrySelect).toBeInTheDocument();

    // Selecting UAE reveals UAE Licensing Authority (DHA / DOH / MOHAP)
    fireEvent.change(countrySelect, { target: { value: "AE" } });
    const uaeSelect = screen.getByLabelText(/UAE Licensing Authority/i);
    expect(uaeSelect).toBeInTheDocument();
    fireEvent.change(uaeSelect, { target: { value: "DHA" } });

    // Switching to Not Decided hides destination selectors
    fireEvent.click(screen.getByRole("radio", { name: /Not Decided/i }));
    expect(screen.queryByLabelText(/Target Destination Country/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/UAE Licensing Authority/i)).not.toBeInTheDocument();

    // Residential Country remains independent
    const resCountry = screen.getByLabelText(/Residential Country/i);
    fireEvent.change(resCountry, { target: { value: "India" } });

    // Fill required fields & submit
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Dr. Kavya Sharma" },
    });
    fireEvent.change(screen.getByLabelText(/Age/i), { target: { value: "25" } });
    fireEvent.change(screen.getByLabelText(/Residential Address/i), {
      target: { value: "10 MG Road, Pune" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "kavya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: "StrongPass#2026" },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "StrongPass#2026" },
    });

    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]); // Terms
    fireEvent.click(checkboxes[1]); // Privacy

    fireEvent.click(screen.getByRole("button", { name: /^Register$/i }));

    await waitFor(() => {
      expect(screen.getByText("PS-2026-000042")).toBeInTheDocument();
    });

    const sentBody = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(sentBody.destinationDecision).toBe("not_decided");
    expect(sentBody.targetCountryCode).toBeNull();
    expect(sentBody.targetAuthorityCode).toBeNull();
    expect(sentBody.residentialCountry).toBe("India");
  });
});
