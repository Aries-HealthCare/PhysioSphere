"use client";

import type { LeadSource } from "@/lib/leads";

export type AnalyticsEventName =
  | "pathway_view"
  | "pathway_card_click"
  | "whatsapp_click"
  | "phone_click"
  | "evaluation_start"
  | "generate_lead"
  | "consultation_booked"
  | "mock_test_start"
  | "mock_test_complete"
  | "eligibility_check_start"
  | "eligibility_check_complete"
  | "book_view"
  | "resource_download";

export interface AnalyticsParams {
  pathway?: string;
  landing_page?: string;
  device_category?: "mobile" | "tablet" | "desktop";
  campaign?: string;
  traffic_source?: string;
  referring_channel?: string;
  label?: string;
  score_band?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface AttributionContext {
  landingPage: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
}

const ATTRIBUTION_KEY = "physiosphere_attribution_v1";

// Block any accidental PII keys from ever reaching GA4 / GTM dataLayer
const BLOCKED_PII_KEYS = new Set([
  "name",
  "full_name",
  "fullname",
  "email",
  "phone",
  "mobile",
  "mobilenumber",
  "callingcode",
  "countrycallingcode",
  "normalizedphone",
  "whatsapp",
  "address",
  "message",
  "enquirymessage",
]);

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    __physiosphereAnalyticsLoaded?: boolean;
  }
}

export function getDeviceCategory(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function captureAttribution(): AttributionContext {
  const empty: AttributionContext = {
    landingPage: typeof window !== "undefined" ? window.location.pathname : "/",
    referrer: typeof document !== "undefined" ? document.referrer || "direct" : "direct",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    utmTerm: "",
    utmContent: "",
  };

  if (typeof window === "undefined") return empty;

  try {
    const existingRaw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    const params = new URLSearchParams(window.location.search);
    const hasUtm =
      params.has("utm_source") ||
      params.has("utm_medium") ||
      params.has("utm_campaign");

    if (existingRaw && !hasUtm) {
      return JSON.parse(existingRaw) as AttributionContext;
    }

    const fresh: AttributionContext = {
      landingPage: window.location.pathname || "/",
      referrer: document.referrer || "direct",
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
      utmTerm: params.get("utm_term") || "",
      utmContent: params.get("utm_content") || "",
    };

    window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return empty;
  }
}

export function sanitizeAnalyticsParams(
  params: AnalyticsParams
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (BLOCKED_PII_KEYS.has(key.toLowerCase())) continue;
    clean[key] = value;
  }
  return clean;
}

export function deriveLeadSource(
  attr: AttributionContext,
  explicitSource?: LeadSource
): LeadSource {
  if (explicitSource) return explicitSource;

  const medium = (attr.utmMedium || "").trim().toLowerCase();
  const source = (attr.utmSource || "").trim().toLowerCase();
  const referrer = (attr.referrer || "").trim().toLowerCase();

  if (
    ["cpc", "ppc", "paid", "paid_search", "paid_social", "meta_ads", "google_ads"].includes(
      medium
    ) ||
    ["meta_ads", "google_ads", "ppc"].includes(source)
  ) {
    return "paid_ads";
  }

  if (medium === "email" || source.includes("email") || source.includes("newsletter")) {
    return "email_campaign";
  }

  if (source.includes("college") || source.includes("university") || medium === "campus") {
    return "college_campaign";
  }

  if (source.includes("student_ref") || medium === "student_referral") {
    return "student_referral";
  }

  if (source.includes("whatsapp") || source === "wa" || medium === "whatsapp") {
    return "whatsapp";
  }

  if (source.includes("instagram") || referrer.includes("instagram.com")) {
    return "instagram";
  }
  if (source.includes("facebook") || source === "fb" || referrer.includes("facebook.com")) {
    return "facebook";
  }
  if (source.includes("linkedin") || referrer.includes("linkedin.com")) {
    return "linkedin";
  }
  if (source.includes("youtube") || referrer.includes("youtube.com")) {
    return "youtube";
  }

  if (medium === "social" || source.includes("social")) {
    return "social_media";
  }

  if (medium === "referral" || source === "referral") {
    return "referral";
  }

  if (referrer.includes("google.")) {
    return "google_organic";
  }
  if (referrer.includes("bing.")) {
    return "bing_organic";
  }
  if (referrer.includes("duckduckgo.") || referrer.includes("yahoo.")) {
    return "organic_search";
  }

  if (!referrer || referrer === "direct" || referrer === "none") {
    return "direct_website";
  }

  if (referrer.startsWith("http")) {
    if (referrer.includes("physiosphere.in")) {
      return "direct_website";
    }
    return "referral";
  }

  return "unknown";
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: AnalyticsParams = {}
): void {
  if (typeof window === "undefined") return;

  const attribution = captureAttribution();
  const payload = sanitizeAnalyticsParams({
    landing_page: attribution.landingPage,
    device_category: getDeviceCategory(),
    traffic_source: attribution.utmSource || "organic_or_direct",
    campaign: attribution.utmCampaign || "(none)",
    referring_channel: attribution.utmMedium || attribution.referrer,
    ...params,
  });

  // Push to GTM dataLayer (always safe even if GTM/GA4 not yet configured)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...payload,
  });

  // Dispatch to GA4 gtag when configured
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  }
}
