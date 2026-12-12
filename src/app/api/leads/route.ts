import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs/promises";
import {
  validateLeadInput,
  type LeadRecord,
  type LeadSubmissionPayload,
} from "@/lib/leads";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;

// In-memory runtime protection guards (resets on cold start; pairs with upstream CRM/webhook)
const ipHitLog = new Map<string, number[]>();
const recentLeadFingerprints = new Map<string, number>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string, now: number): boolean {
  const hits = (ipHitLog.get(ip) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (hits.length >= RATE_LIMIT_MAX) {
    ipHitLog.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipHitLog.set(ip, hits);
  return false;
}

function isDuplicateLead(fingerprint: string, now: number): boolean {
  // Prune expired entries
  for (const [key, ts] of recentLeadFingerprints.entries()) {
    if (now - ts > DUPLICATE_WINDOW_MS) {
      recentLeadFingerprints.delete(key);
    }
  }
  const existing = recentLeadFingerprints.get(fingerprint);
  if (existing && now - existing < DUPLICATE_WINDOW_MS) {
    return true;
  }
  recentLeadFingerprints.set(fingerprint, now);
  return false;
}

export async function POST(request: NextRequest) {
  const now = Date.now();
  const ip = getClientIp(request);

  if (isRateLimited(ip, now)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        message:
          "Too many enquiry attempts in a short window. Please wait a few minutes or message us directly on WhatsApp (+91 97699 40263).",
      },
      { status: 429 }
    );
  }

  let body: Partial<LeadSubmissionPayload>;
  try {
    body = (await request.json()) as Partial<LeadSubmissionPayload>;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid enquiry request format." },
      { status: 400 }
    );
  }

  // Honeypot check (silently reject spam bots without storing)
  if (body.companyWebsite && body.companyWebsite.trim().length > 0) {
    return NextResponse.json(
      {
        ok: false,
        code: "SPAM_BLOCKED",
        message: "Enquiry could not be processed. Please contact us via WhatsApp or phone.",
      },
      { status: 400 }
    );
  }

  // Minimum human dwell-time check (1.2s)
  if (typeof body.elapsedMs === "number" && body.elapsedMs < 1200) {
    return NextResponse.json(
      {
        ok: false,
        code: "SUBMISSION_TOO_FAST",
        message: "Please review your details briefly before submitting.",
      },
      { status: 400 }
    );
  }

  const validation = validateLeadInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Please fix the highlighted fields and try again.",
        errors: validation.errors,
      },
      { status: 422 }
    );
  }

  const emailClean = (body.email || "").trim().toLowerCase();
  const pathwayClean = (body.preferredPathway || "").trim();
  const fingerprint = crypto
    .createHash("sha256")
    .update(`${validation.normalizedPhone}|${emailClean}|${pathwayClean.toLowerCase()}`)
    .digest("hex");

  if (isDuplicateLead(fingerprint, now)) {
    return NextResponse.json(
      {
        ok: false,
        code: "DUPLICATE_LEAD",
        message:
          "We already received your recent enquiry for this pathway. Our team will reach out shortly, or you can message us directly on WhatsApp (+91 97699 40263) for immediate assistance.",
      },
      { status: 409 }
    );
  }

  const record: LeadRecord = {
    leadId: `PS-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
    status: "New",
    leadSource: body.leadSource || "direct_website",
    fullName: (body.fullName || "").trim().slice(0, 100),
    normalizedPhone: validation.normalizedPhone,
    email: emailClean.slice(0, 160),
    cityState: (body.cityState || "").trim().slice(0, 120),
    qualification: (body.qualification || "").trim().slice(0, 80),
    preferredPathway: pathwayClean.slice(0, 80),
    consultationTime: (body.consultationTime || "").trim().slice(0, 80),
    experienceYears: (body.experienceYears || "Not specified").trim().slice(0, 40),
    message: (body.message || "").trim().slice(0, 1000),
    sourcePage: (body.sourcePage || "/").trim().slice(0, 200),
    landingPage: (body.landingPage || "/").trim().slice(0, 200),
    referrer: (body.referrer || "direct").trim().slice(0, 300),
    formId: (body.formId || "smart_enquiry_form").trim().slice(0, 80),
    utmSource: (body.utmSource || "").trim().slice(0, 100),
    utmMedium: (body.utmMedium || "").trim().slice(0, 100),
    utmCampaign: (body.utmCampaign || "").trim().slice(0, 100),
    utmTerm: (body.utmTerm || "").trim().slice(0, 100),
    utmContent: (body.utmContent || "").trim().slice(0, 100),
    submittedAt: new Date(now).toISOString(),
  };

  // 0. Forward to independent PhysioSphere-Backend when configured
  const backendApiUrl = (
    process.env.BACKEND_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    ""
  ).replace(/\/$/, "");
  if (backendApiUrl) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${backendApiUrl}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.status === 409) {
        return NextResponse.json(
          {
            ok: false,
            code: "DUPLICATE_LEAD",
            message:
              "We already received your recent enquiry for this pathway. Our team will reach out shortly, or you can message us directly on WhatsApp (+91 97699 40263) for immediate assistance.",
          },
          { status: 409 }
        );
      }

      if (res.ok) {
        const payload = (await res.json()) as { data?: { leadId?: string; status?: string } };
        return NextResponse.json(
          {
            ok: true,
            persisted: true,
            storageMode: "physiosphere_backend",
            leadId: payload.data?.leadId ?? record.leadId,
            status: payload.data?.status ?? record.status,
            message:
              "Your evaluation enquiry has been recorded. Dr. Khyati M. Shah's team will contact you during your preferred slot.",
          },
          { status: 201 }
        );
      }
    } catch {
      // Fall through to configured fallback storage if backend is temporarily unreachable
    }
  }

  // 1. Optional configured CRM / Webhook destination (never exposes credentials to frontend)
  const webhookUrl = process.env.LEADS_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.LEADS_WEBHOOK_SECRET
            ? { "X-PhysioSphere-Secret": process.env.LEADS_WEBHOOK_SECRET }
            : {}),
        },
        body: JSON.stringify(record),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            code: "UPSTREAM_STORAGE_ERROR",
            message:
              "Our lead inbox is temporarily unavailable. Your enquiry was NOT saved—please click 'Send via WhatsApp' below so we receive your details immediately.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json(
        {
          ok: true,
          persisted: true,
          storageMode: "webhook",
          leadId: record.leadId,
          status: record.status,
          message:
            "Your evaluation enquiry has been recorded. Dr. Khyati M. Shah's team will contact you during your preferred slot.",
        },
        { status: 201 }
      );
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_STORAGE_ERROR",
          message:
            "Could not reach our lead inbox right now. Your enquiry was NOT saved—please use the instant WhatsApp button below.",
        },
        { status: 502 }
      );
    }
  }

  // 2. Optional durable local JSONL file storage when explicitly configured
  const storagePath = process.env.LEADS_STORAGE_PATH?.trim();
  if (storagePath) {
    try {
      await fs.appendFile(storagePath, `${JSON.stringify(record)}\n`, "utf8");
      return NextResponse.json(
        {
          ok: true,
          persisted: true,
          storageMode: "file",
          leadId: record.leadId,
          status: record.status,
          message:
            "Your evaluation enquiry has been recorded. Our team will reach out during your preferred slot.",
        },
        { status: 201 }
      );
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "STORAGE_WRITE_ERROR",
          message:
            "Unable to save your enquiry right now. Please tap 'Send via WhatsApp' below for instant counseling.",
        },
        { status: 500 }
      );
    }
  }

  // 3. Honest transparent mode when no external CRM webhook/database env var is configured yet
  return NextResponse.json(
    {
      ok: true,
      persisted: false,
      storageMode: "direct_handoff_required",
      leadId: record.leadId,
      status: record.status,
      message:
        "Your details are validated and formatted (Ref: " +
        record.leadId +
        "). Direct CRM sync is not yet connected on this deployment—please tap 'Confirm on WhatsApp' or 'Send via Email' below to complete delivery directly to PhysioSphere.",
    },
    { status: 202 }
  );
}
