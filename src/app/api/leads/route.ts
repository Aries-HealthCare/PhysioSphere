import { NextRequest, NextResponse } from "next/server";
import { validateLeadInput, type LeadSubmissionPayload } from "@/lib/leads";

export async function POST(request: NextRequest) {
  let body: Partial<LeadSubmissionPayload> & Record<string, unknown>;
  try {
    body = (await request.json()) as Partial<LeadSubmissionPayload> & Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, persisted: false, code: "INVALID_JSON", message: "Invalid enquiry request format." },
      { status: 400 }
    );
  }

  // Honeypot check (never accept spam bots)
  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim().length > 0) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: "SPAM_BLOCKED",
        message: "Enquiry could not be processed. Please contact PhysioSphere directly.",
      },
      { status: 400 }
    );
  }

  // Minimum human dwell-time check (0.8s)
  if (typeof body.elapsedMs === "number" && body.elapsedMs < 800) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: "SUBMISSION_TOO_FAST",
        message: "Please take a moment to review your details before submitting.",
      },
      { status: 400 }
    );
  }

  const validation = validateLeadInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: "VALIDATION_ERROR",
        message: "Please check the highlighted fields and try again.",
        errors: validation.errors,
      },
      { status: 422 }
    );
  }

  const backendApiUrl = (
    process.env.BACKEND_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    "http://localhost:4000/api/v1"
  ).replace(/\/$/, "");

  const idempotencyKey =
    request.headers.get("x-idempotency-key") ||
    (typeof body.idempotencyKey === "string" ? body.idempotencyKey : "");

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`${backendApiUrl}/public/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "x-idempotency-key": idempotencyKey } : {}),
        ...(request.headers.get("x-forwarded-for")
          ? { "x-forwarded-for": request.headers.get("x-forwarded-for")! }
          : {}),
      },
      body: JSON.stringify({
        fullName: (body.fullName || "").trim(),
        countryCallingCode: validation.callingCode,
        mobileNumber: body.mobileNumber || body.phone || "",
        normalizedPhone: validation.normalizedPhone,
        email: (body.email || "").trim().toLowerCase(),
        cityState: (body.cityState || "").trim(),
        countryOfResidence: (body.countryOfResidence || "").trim(),
        qualification: (body.qualification || "").trim(),
        qualificationOther: (body.qualificationOther || "").trim(),
        graduationYear: (body.graduationYear || "").trim(),
        preferredPathway: (body.preferredPathway || "").trim(),
        targetCareerCountry: (body.targetCareerCountry || body.preferredPathway || "").trim(),
        licensingPathway: (body.licensingPathway || body.preferredPathway || "").trim(),
        interestedExamination: (body.interestedExamination || "").trim(),
        examTimeline: (body.examTimeline || "").trim(),
        consultationTime: (body.consultationTime || "").trim(),
        experienceYears: (body.experienceYears || "").trim(),
        preferredContactMethod: (body.preferredContactMethod || "").trim(),
        howDidYouHear: (body.howDidYouHear || "").trim(),
        message: (body.message || "").trim(),
        consent: {
          contactPermission: body.consent === true,
          marketingConsent: body.marketingConsent === true,
          privacyPolicyVersion: body.privacyPolicyVersion || "2026-04-v1",
        },
        leadSource: body.leadSource,
        leadSubsource: body.leadSubsource,
        formType: body.formType,
        formName: body.formName,
        originatingPage: body.originatingPage || body.sourcePage || "/",
        sourcePage: body.sourcePage || body.originatingPage || "/",
        landingPage: body.landingPage || "/",
        referrer: body.referrer || "direct",
        formId: body.formId || body.formType || "lead_capture_form",
        interestedServiceId: body.interestedServiceId,
        interestedServiceName: body.interestedServiceName,
        interestedPackageId: body.interestedPackageId,
        interestedPackageName: body.interestedPackageName,
        utmSource: body.utmSource || "",
        utmMedium: body.utmMedium || "",
        utmCampaign: body.utmCampaign || "",
        utmTerm: body.utmTerm || "",
        utmContent: body.utmContent || "",
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const payload = (await res.json().catch(() => null)) as {
      success?: boolean;
      data?: {
        leadId?: string;
        enquiryRef?: string;
        status?: string;
        pipelineStatus?: string;
        leadSource?: string;
        isRepeatEnquiry?: boolean;
        idempotentReplay?: boolean;
        hasDuplicateConflict?: boolean;
        acknowledgementEmailStatus?: string;
        persisted?: boolean;
        message?: string;
      };
      error?: {
        code?: string;
        message?: string;
        details?: Record<string, string[]>;
      };
    } | null;

    if (!res.ok || !payload?.success || !payload.data?.persisted) {
      const flatErrors: Record<string, string> = {};
      if (payload?.error?.details) {
        for (const [k, msgs] of Object.entries(payload.error.details)) {
          if (Array.isArray(msgs) && msgs.length > 0) flatErrors[k] = msgs[0];
        }
      }
      return NextResponse.json(
        {
          ok: false,
          persisted: false,
          code: payload?.error?.code || "BACKEND_LEAD_ERROR",
          message:
            payload?.error?.message ||
            "We could not save your enquiry right now. Your entered details have been kept—please try again in a moment.",
          ...(Object.keys(flatErrors).length > 0 ? { errors: flatErrors } : {}),
        },
        { status: res.status >= 400 ? res.status : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        persisted: true,
        storageMode: "physiosphere_backend",
        ...payload.data,
      },
      { status: res.status }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        code: "BACKEND_UNREACHABLE",
        message:
          "Unable to reach the PhysioSphere server to save your enquiry. Your details are preserved—please retry shortly.",
      },
      { status: 503 }
    );
  }
}
