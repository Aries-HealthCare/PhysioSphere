import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { peekLeadRegistrationPrefill, clearLeadRegistrationPrefill } from "@/lib/leads";

describe("LeadCaptureForm — Standardised Website Enquiry Component", () => {
  beforeEach(() => {
    clearLeadRegistrationPrefill();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enforces mandatory Full Name, Mobile/WhatsApp Number, Email, and Contact Consent before calling /api/leads/", () => {
    render(
      <LeadCaptureForm
        formType="contact_us"
        formName="Contact Us Enquiry Form"
        originatingPage="/contact/"
        submitLabel="Submit My Enquiry"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Submit My Enquiry/i }));

    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter your Mobile \/ WhatsApp number/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
  });

  it("preserves user input and displays error alert without fake confirmation when backend fails", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = typeof input === "string" ? input : input instanceof Request ? input.url : "";
      if (url.includes("/public/form-options")) {
        return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 503 }));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            ok: false,
            persisted: false,
            message: "Lead inbox temporarily unavailable.",
          }),
          { status: 503 }
        )
      );
    });

    render(
      <LeadCaptureForm
        formType="homepage_enquiry"
        originatingPage="/"
        defaultPathwayId="dha"
        submitLabel="Submit My Enquiry"
      />
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Dr. Kavya Nair" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile \/ WhatsApp Number/i), {
      target: { value: "9820012345" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "kavya.nair@example.com" },
    });
    fireEvent.click(screen.getByLabelText(/I agree to PhysioSphere contacting me/i));
    fireEvent.click(screen.getByRole("button", { name: /Submit My Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/temporarily unavailable/i);
    });
    expect(screen.queryByText(/Thank You! Your Global Career Journey Starts Here\./i)).not.toBeInTheDocument();
    expect((screen.getByLabelText(/Full Name/i) as HTMLInputElement).value).toBe("Dr. Kavya Nair");
  });

  it("shows animated confirmation screen, saves safe sessionStorage prefill, and unlocks WhatsApp/Email/Copy ONLY after persistence", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = typeof input === "string" ? input : input instanceof Request ? input.url : "";
      if (url.includes("/public/form-options")) {
        return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 503 }));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            ok: true,
            persisted: true,
            leadId: "PS-TEST1234",
            enquiryRef: "ENQ-99887766",
            isRepeatEnquiry: false,
          }),
          { status: 201 }
        )
      );
    });

    render(
      <LeadCaptureForm
        formType="country_pathway_enquiry"
        originatingPage="/cpte-canada-physiotherapy-exam/"
        defaultPathwayId="cpte"
        submitLabel="Request Profile Evaluation"
      />
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Rohan-Mehta Patel" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile \/ WhatsApp Number/i), {
      target: { value: "9820055443" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "rohan.patel@example.com" },
    });
    fireEvent.click(screen.getByLabelText(/I agree to PhysioSphere contacting me/i));
    fireEvent.click(screen.getByRole("button", { name: /Request Profile Evaluation/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Thank You! Your Global Career Journey Starts Here\./i)
      ).toBeInTheDocument();
    });

    expect(screen.getByText("ENQ-99887766")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Create Your Free Student Account/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/register\/?$/)
    );
    expect(screen.getByRole("link", { name: /Continue on WhatsApp/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^https:\/\/wa\.me\/919769940263\?text=/)
    );

    const prefill = peekLeadRegistrationPrefill();
    expect(prefill).not.toBeNull();
    expect(prefill?.leadId).toBe("PS-TEST1234");
    expect(prefill?.email).toBe("rohan.patel@example.com");
    expect(prefill?.targetCountryCode).toBe("CA");
  });

  it("maps pathway aliases (cpte->capr, npte->fsbpt, moh->mohap, germany->germany) against live /public/form-options", async () => {
    const livePathways = [
      { id: "apc", code: "APC", label: "Australia — APC (APC Written)", countryCode: "AU", countryName: "Australia", authorityCode: "APC", examName: "APC Written" },
      { id: "capr", code: "CAPR", label: "Canada — CAPR (CPTE Written)", countryCode: "CA", countryName: "Canada", authorityCode: "CAPR", examName: "CPTE Written" },
      { id: "fsbpt", code: "FSBPT", label: "United States — FSBPT (NPTE-PT)", countryCode: "US", countryName: "United States", authorityCode: "FSBPT", examName: "NPTE-PT" },
      { id: "mohap", code: "MOHAP", label: "United Arab Emirates — MOHAP (MOHAP UAE)", countryCode: "AE", countryName: "United Arab Emirates", authorityCode: "MOHAP", examName: "MOHAP UAE" },
      { id: "undecided", code: "UNDECIDED", label: "Not Decided Yet — Need Country Selection Guidance", countryCode: "GLOBAL", countryName: "Not Decided Yet", authorityCode: "", examName: null },
      { id: "other", code: "OTHER", label: "Other International Destination", countryCode: "OTHER", countryName: "Other", authorityCode: "", examName: null },
    ];
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { pathways: livePathways } }), { status: 200 })
    );

    const { rerender } = render(
      <LeadCaptureForm defaultPathwayId="cpte" defaultCountry="Canada" defaultExamination="CPTE" originatingPage="/cpte-canada-physiotherapy-exam/" />
    );
    await waitFor(() => {
      expect((screen.getByLabelText(/Target Country \/ Licensing Pathway/i) as HTMLSelectElement).value).toBe("capr");
    });

    rerender(
      <LeadCaptureForm defaultPathwayId="npte" defaultCountry="United States" defaultExamination="NPTE" originatingPage="/npte-exam-preparation/" />
    );
    await waitFor(() => {
      expect((screen.getByLabelText(/Target Country \/ Licensing Pathway/i) as HTMLSelectElement).value).toBe("fsbpt");
    });

    rerender(
      <LeadCaptureForm defaultPathwayId="moh" defaultCountry="United Arab Emirates" defaultExamination="MOH" originatingPage="/moh-physiotherapy-exam/" />
    );
    await waitFor(() => {
      expect((screen.getByLabelText(/Target Country \/ Licensing Pathway/i) as HTMLSelectElement).value).toBe("mohap");
    });

    rerender(
      <LeadCaptureForm defaultPathwayId="germany" defaultCountry="Germany" defaultExamination="Anerkennung" originatingPage="/germany-physiotherapy-recognition/" />
    );
    await waitFor(() => {
      expect((screen.getByLabelText(/Target Country \/ Licensing Pathway/i) as HTMLSelectElement).value).toBe("germany");
    });
  });
});
