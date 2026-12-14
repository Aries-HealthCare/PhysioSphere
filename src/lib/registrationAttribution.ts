"use client";

import { captureAttribution, getDeviceCategory } from "@/lib/analytics";

export interface RegistrationUniverseAttribution {
  source: string;
  campaign: string;
  component: string;
  originatingPage: string;
  careerInterest: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  referrer: string | null;
  deviceType: "desktop" | "tablet" | "mobile";
  capturedAt: number;
}

const REG_ATTR_STORAGE_KEY = "physiosphere_reg_universe_attr_v1";
const REG_ATTR_TTL_MS = 60 * 60 * 1000; // 60 minutes

export function saveRegistrationUniverseAttribution(input: {
  component: string;
  originatingPage: string;
  careerInterest?: string | null;
  campaign?: string;
}): void {
  if (typeof window === "undefined") return;
  try {
    const attr = captureAttribution();
    const record: RegistrationUniverseAttribution = {
      source: "Website",
      campaign: input.campaign || "Free Student Registration",
      component: input.component,
      originatingPage: input.originatingPage || window.location.pathname || "/",
      careerInterest: input.careerInterest ?? null,
      utmSource: attr.utmSource || null,
      utmMedium: attr.utmMedium || null,
      utmCampaign: attr.utmCampaign || null,
      referrer: attr.referrer || null,
      deviceType: getDeviceCategory(),
      capturedAt: Date.now(),
    };
    window.sessionStorage.setItem(REG_ATTR_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage failures
  }
}

export function peekRegistrationUniverseAttribution():
  | Omit<RegistrationUniverseAttribution, "capturedAt">
  | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(REG_ATTR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RegistrationUniverseAttribution;
    if (!parsed || Date.now() - Number(parsed.capturedAt || 0) > REG_ATTR_TTL_MS) {
      window.sessionStorage.removeItem(REG_ATTR_STORAGE_KEY);
      return null;
    }
    return {
      source: parsed.source,
      campaign: parsed.campaign,
      component: parsed.component,
      originatingPage: parsed.originatingPage,
      careerInterest: parsed.careerInterest,
      utmSource: parsed.utmSource,
      utmMedium: parsed.utmMedium,
      utmCampaign: parsed.utmCampaign,
      referrer: parsed.referrer,
      deviceType: parsed.deviceType,
    };
  } catch {
    return null;
  }
}

export function clearRegistrationUniverseAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(REG_ATTR_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
