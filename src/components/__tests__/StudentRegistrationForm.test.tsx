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

    // Country remains independent
    const resCountry = screen.getByLabelText(/^Country \*/i);
    fireEvent.change(resCountry, { target: { value: "India" } });

    // Fill required fields & structured full address
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Dr. Kavya Sharma" },
    });
    fireEvent.change(screen.getByLabelText(/Age/i), { target: { value: "25" } });
    fireEvent.change(screen.getByLabelText(/^Address \*/i), {
      target: { value: "Flat 402, Emerald Residency" },
    });
    fireEvent.change(screen.getByLabelText(/^Street Address \*/i), {
      target: { value: "10 MG Road, Camp" },
    });
    fireEvent.change(screen.getByLabelText(/^State \/ Province \*/i), {
      target: { value: "Maharashtra" },
    });
    fireEvent.change(screen.getByLabelText(/^City \*/i), {
      target: { value: "Pune" },
    });
    fireEvent.change(screen.getByLabelText(/^PIN \/ Postal Code \*/i), {
      target: { value: "411001" },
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
    expect(sentBody.addressLine1).toBe("Flat 402, Emerald Residency");
    expect(sentBody.streetAddress).toBe("10 MG Road, Camp");
    expect(sentBody.state).toBe("Maharashtra");
    expect(sentBody.city).toBe("Pune");
    expect(sentBody.pinCode).toBe("411001");
    expect(sentBody.residentialAddress).toBe(
      "Flat 402, Emerald Residency, 10 MG Road, Camp, Pune, Maharashtra, 411001"
    );
  });

  it("blocks submission when required structured address fields or Indian PIN code are invalid", async () => {
    const fetchMock = vi.fn();
    global.fetch = fetchMock as unknown as typeof fetch;

    render(<StudentRegistrationForm />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Dr. Kabir Mehta" },
    });
    fireEvent.change(screen.getByLabelText(/Age/i), { target: { value: "26" } });
    fireEvent.change(screen.getByLabelText(/^Address \*/i), {
      target: { value: "14 Residency Road" },
    });
    fireEvent.change(screen.getByLabelText(/^Street Address \*/i), {
      target: { value: "Navrangpura" },
    });
    fireEvent.change(screen.getByLabelText(/^State \/ Province \*/i), {
      target: { value: "Gujarat" },
    });
    fireEvent.change(screen.getByLabelText(/^City \*/i), {
      target: { value: "Ahmedabad" },
    });
    fireEvent.change(screen.getByLabelText(/^PIN \/ Postal Code \*/i), {
      target: { value: "1234" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "kabir@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: "StrongPass#2026" },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "StrongPass#2026" },
    });
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    fireEvent.click(screen.getByRole("button", { name: /^Register$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Enter a valid 6-digit Indian PIN code/i)).toBeInTheDocument();
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
