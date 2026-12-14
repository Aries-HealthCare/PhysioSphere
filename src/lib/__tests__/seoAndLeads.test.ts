import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { canonicalPath, canonicalUrl, SITE_URL } from "@/lib/seo";
import {
  buildStructuredDataGraph,
  buildPathwayPageGraph,
  buildArticlePageGraph,
  buildGenericPageGraph,
} from "@/lib/structuredData";
import FounderPage from "@/app/founder/page";
import { normalizeAndValidatePhone, validateLeadInput } from "@/lib/leads";
import { deriveLeadSource, sanitizeAnalyticsParams } from "@/lib/analytics";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";

describe("SEO Canonicalization, Sitemap, Robots & Structured Data", () => {
  it("normalizes canonical paths and URLs consistently to https://www.physiosphere.in/ with trailing slash", () => {
    expect(SITE_URL).toBe("https://www.physiosphere.in");
    expect(canonicalPath("/")).toBe("/");
    expect(canonicalPath("/DHA-Physiotherapy-Exam")).toBe("/dha-physiotherapy-exam/");
    expect(canonicalUrl("/cpte-canada-physiotherapy-exam")).toBe(
      "https://www.physiosphere.in/cpte-canada-physiotherapy-exam/"
    );
  });

  it("generates robots.txt pointing to canonical www sitemap and disallowing /api/", () => {
    const r = robots();
    expect(r.sitemap).toBe("https://www.physiosphere.in/sitemap.xml");
    expect(r.host).toBe("https://www.physiosphere.in");
    const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rules.disallow).toContain("/api/");
  });

  it("generates complete XML sitemap with all 9 country pathways and zero non-www or API URLs", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(35);

    for (const entry of entries) {
      expect(entry.url).toMatch(/^https:\/\/www\.physiosphere\.in\/.*\/$|^https:\/\/www\.physiosphere\.in\/$/);
      expect(entry.url).not.toContain("/api/");
    }

    const urls = new Set(entries.map((e) => e.url));
    for (const p of ALL_PATHWAY_DETAILS) {
      expect(urls.has(canonicalUrl(p.slug))).toBe(true);
    }
    expect(urls.has("https://www.physiosphere.in/physiotherapy-career-evaluation/")).toBe(true);
    expect(urls.has("https://www.physiosphere.in/country-comparison/")).toBe(true);
    expect(urls.has("https://www.physiosphere.in/online-physiotherapy-exam-coaching-india/")).toBe(true);
  });

  it("produces clean JSON-LD without fabricated AggregateRating or non-www URLs", () => {
    const graphObj = buildStructuredDataGraph() as {
      "@graph": Array<Record<string, unknown>>;
    };
    const orgNode = graphObj["@graph"].find(
      (n) => n["@id"] === "https://www.physiosphere.in/#organization"
    );
    expect(orgNode).toBeDefined();
    expect(orgNode?.["@type"]).toBe("Organization");
    expect(orgNode?.image).toBeUndefined();
    expect(orgNode?.telephone).toBeUndefined();
    expect(orgNode?.contactPoint).toBeDefined();

    const homeGraph = JSON.stringify(graphObj);
    expect(homeGraph).toContain("https://www.physiosphere.in/");
    expect(homeGraph).not.toContain("https://physiosphere.in");
    expect(homeGraph).not.toContain("AggregateRating");
    expect(homeGraph).toContain('"@type":"Organization"');
    expect(homeGraph).not.toContain("EducationalOrganization");
    expect(homeGraph).not.toContain("LocalBusiness");
    expect(homeGraph).toContain("FAQPage");

    const pathwayGraph = JSON.stringify(
      buildPathwayPageGraph({
        name: "DHA Physiotherapy Exam",
        description: "DHA guide",
        path: "/dha-physiotherapy-exam/",
        serviceName: "DHA Coaching",
        routeType: "Exam Coaching",
        breadcrumbs: [{ name: "Home", path: "/" }],
        faqs: [{ question: "Q1?", answer: "A1" }],
        dateModified: "2026-12-05",
      })
    );
    expect(pathwayGraph).toContain("BreadcrumbList");
    expect(pathwayGraph).toContain("Course");

    const articleGraph = JSON.stringify(
      buildArticlePageGraph({
        title: "Test Guide",
        description: "Test desc",
        path: "/blog/test/",
        datePublished: "2026-12-01",
        dateModified: "2026-12-05",
        breadcrumbs: [{ name: "Home", path: "/" }],
      })
    );
    expect(articleGraph).toContain("BlogPosting");
  });

  it("includes mainEntity pointing to a valid Person on ProfilePage structured data for /founder/", () => {
    const { container } = render(FounderPage());
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();

    const parsed = JSON.parse(script!.textContent ?? "{}") as {
      "@graph": Array<Record<string, unknown>>;
    };
    const graph = parsed["@graph"];
    const profilePage = graph.find((node) => node["@type"] === "ProfilePage");
    expect(profilePage).toBeDefined();
    expect(profilePage?.mainEntity).toBeDefined();

    const mainEntity = profilePage?.mainEntity as Record<string, unknown>;
    const resolvedPerson =
      typeof mainEntity["@id"] === "string"
        ? graph.find((node) => node["@id"] === mainEntity["@id"])
        : mainEntity;

    expect(resolvedPerson).toBeDefined();
    expect(resolvedPerson?.["@type"]).toBe("Person");
    expect(resolvedPerson?.name).toBe("Dr. Khyati M. Shah");
    expect(profilePage?.dateModified).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/
    );

    const directGraph = buildGenericPageGraph({
      pageType: "ProfilePage",
      name: "Dr. Khyati M. Shah — PhysioSphere Founder",
      description: "Founder profile",
      path: "/founder/",
      breadcrumbs: [{ name: "Home", path: "/" }],
      mainEntity: { "@id": `${SITE_URL}/#founder` },
    }) as { "@graph": Array<Record<string, unknown>> };
    const directProfile = directGraph["@graph"].find((n) => n["@type"] === "ProfilePage");
    expect(directProfile?.mainEntity).toEqual({ "@id": `${SITE_URL}/#founder` });
  });
});

describe("Lead Validation & Analytics PII Protection", () => {
  it("normalizes valid Indian mobile numbers and rejects malformed numbers", () => {
    expect(normalizeAndValidatePhone("9769940263")).toEqual({
      valid: true,
      normalized: "+919769940263",
      isIndianMobile: true,
      callingCode: "+91",
      error: undefined,
    });
    expect(normalizeAndValidatePhone("+91 98201-12345").normalized).toBe("+919820112345");
    expect(normalizeAndValidatePhone("12345").valid).toBe(false);
  });

  it("validates required lead fields and consent strictly", () => {
    const invalid = validateLeadInput({
      fullName: "A",
      phone: "123",
      email: "bad-email",
      cityState: "",
      qualification: "",
      preferredPathway: "",
      consultationTime: "",
      consent: false,
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.fullName).toBeDefined();
    expect(invalid.errors.phone).toBeDefined();
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.consent).toBeDefined();

    const valid = validateLeadInput({
      fullName: "Dr. Meera Patel",
      phone: "9876543210",
      email: "meera.patel@example.com",
      cityState: "Ahmedabad, Gujarat",
      qualification: "BPT Graduate",
      preferredPathway: "DHA (Dubai, UAE)",
      consultationTime: "Evening (5:30 PM – 8:30 PM IST)",
      consent: true,
    });
    expect(valid.valid).toBe(true);
    expect(valid.normalizedPhone).toBe("+919876543210");
  });

  it("strips all PII keys from analytics event payloads", () => {
    const clean = sanitizeAnalyticsParams({
      pathway: "CPTE",
      landing_page: "/cpte-canada-physiotherapy-exam/",
      name: "Secret Name",
      email: "secret@example.com",
      phone: "+919876543210",
      mobile: "9876543210",
    });
    expect(clean.pathway).toBe("CPTE");
    expect(clean.landing_page).toBe("/cpte-canada-physiotherapy-exam/");
    expect(clean.name).toBeUndefined();
    expect(clean.email).toBeUndefined();
    expect(clean.phone).toBeUndefined();
    expect(clean.mobile).toBeUndefined();
  });

  it("derives explicit and UTM/referrer lead sources cleanly without losing explicit overrides", () => {
    expect(
      deriveLeadSource(
        {
          landingPage: "/npte-exam-preparation/",
          referrer: "https://www.google.com/",
          utmSource: "google",
          utmMedium: "cpc",
          utmCampaign: "npte_2026",
          utmTerm: "",
          utmContent: "",
        },
        "partner_university"
      )
    ).toBe("partner_university");

    expect(
      deriveLeadSource({
        landingPage: "/dha-exam-coaching/",
        referrer: "direct",
        utmSource: "google",
        utmMedium: "cpc",
        utmCampaign: "dha_2026",
        utmTerm: "",
        utmContent: "",
      })
    ).toBe("paid_ads");

    expect(
      deriveLeadSource({
        landingPage: "/hcpc-registration-physiotherapy/",
        referrer: "https://www.google.com/search?q=hcpc+india",
        utmSource: "",
        utmMedium: "",
        utmCampaign: "",
        utmTerm: "",
        utmContent: "",
      })
    ).toBe("google_organic");

    expect(
      deriveLeadSource({
        landingPage: "/",
        referrer: "direct",
        utmSource: "",
        utmMedium: "",
        utmCampaign: "",
        utmTerm: "",
        utmContent: "",
      })
    ).toBe("direct_website");
  });
});
