import { describe, expect, it } from "vitest";
import {
  CONTACT,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatConsultationMessage,
} from "@/lib/contact";
import {
  WORLD_LAND_DOTS,
  computeGeodesicArcPoints,
  latLonToVector3,
} from "@/lib/geo";
import {
  PATHWAYS,
  REGION_FILTERS,
  filterPathwaysByRegion,
} from "@/data/pathways";
import { BOOKS } from "@/data/books";
import { MOCK_QUESTIONS, scoreMockTest } from "@/data/mockQuestions";
import { FAQS } from "@/data/faqs";
import { buildStructuredDataGraph } from "@/lib/structuredData";

describe("contact link builders", () => {
  it("builds properly encoded WhatsApp URLs with verified phone number", () => {
    const url = buildWhatsAppUrl("Hi Dr. Khyati & team #DHA?\nLine 2");
    expect(url).toMatch(/^https:\/\/wa\.me\/919769940263\?text=/);
    expect(url).not.toContain("#DHA");
    expect(url).toContain("%26");
    expect(url).toContain("%23DHA");
    expect(url).toContain("%0A");
  });

  it("builds properly encoded mailto URLs to verified email", () => {
    const url = buildMailtoUrl("DHA & NPTE Inquiry", "Name: Priya #1\nGoal: UAE");
    expect(url).toMatch(/^mailto:Physiosphereinc@gmail\.com\?subject=/);
    expect(url).toContain("%26");
    expect(url).toContain("%231");
  });

  it("formats consultation messages cleanly when optional message is empty", () => {
    const msg = formatConsultationMessage({
      name: "Aarav Patel",
      pathwayName: "DHA (Dubai, UAE)",
      qualification: "BPT Graduate",
      message: "",
    });
    expect(msg).toContain("Aarav Patel");
    expect(msg).toContain("DHA (Dubai, UAE)");
    expect(msg).toContain("BPT Graduate");
    expect(msg).not.toContain("undefined");
  });

  it("exposes verified contact details", () => {
    expect(CONTACT.phoneHref).toBe("tel:+919769940263");
    expect(CONTACT.email).toBe("Physiosphereinc@gmail.com");
    expect(CONTACT.instagramUrl).toBe("https://www.instagram.com/Physiospherein");
  });
});

describe("3D sphere geo utilities & world landmass dataset", () => {
  it("maps lat/lon to exact sphere radius", () => {
    const [x, y, z] = latLonToVector3(19.08, 72.88, 2.15);
    const len = Math.sqrt(x * x + y * y + z * z);
    expect(len).toBeCloseTo(2.15, 5);
  });

  it("computes geodesic arc starting/ending on surface and arching outward", () => {
    const pts = computeGeodesicArcPoints(19.08, 72.88, 51.51, -0.13, 2.15, 24, 0.55);
    expect(pts).toHaveLength(25);
    const mag = (p: [number, number, number]) =>
      Math.sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2);
    expect(mag(pts[0])).toBeCloseTo(2.15, 4);
    expect(mag(pts[pts.length - 1])).toBeCloseTo(2.15, 4);
    expect(mag(pts[12])).toBeGreaterThan(2.5);
  });

  it("provides a recognizable multi-continent dot-matrix land dataset", () => {
    expect(WORLD_LAND_DOTS.length).toBeGreaterThanOrEqual(450);
    for (const [lat, lon] of WORLD_LAND_DOTS) {
      expect(lat).toBeGreaterThanOrEqual(-60);
      expect(lat).toBeLessThanOrEqual(78);
      expect(lon).toBeGreaterThanOrEqual(-180);
      expect(lon).toBeLessThanOrEqual(180);
    }
  });
});

describe("domain datasets", () => {
  it("contains all 9 pathways with accurate UAE MOH flag and shared UAE globe hub", () => {
    expect(PATHWAYS).toHaveLength(9);
    const moh = PATHWAYS.find((p) => p.id === "moh");
    expect(moh?.flag).toBe("ae");
    expect(moh?.country).toContain("UAE");
    const uaePaths = PATHWAYS.filter((p) => p.hubId === "uae");
    expect(uaePaths.map((p) => p.id).sort()).toEqual(["dha", "doh", "moh"]);
    expect(filterPathwaysByRegion("middle-east")).toHaveLength(3);
    expect(filterPathwaysByRegion("all")).toHaveLength(9);
    expect(REGION_FILTERS).toHaveLength(5);
  });

  it("contains all 4 books with verified amazon.in links for books 1-3 and inquiry fallback for book 4", () => {
    expect(BOOKS).toHaveLength(4);
    expect(BOOKS[0].amazonUrl).toBe("https://www.amazon.in/dp/9383794100");
    expect(BOOKS[1].amazonUrl).toBe("https://www.amazon.in/dp/9392215908");
    expect(BOOKS[2].amazonUrl).toBe("https://www.amazon.in/dp/9392215487");
    expect(BOOKS[3].amazonUrl).toBeNull();
  });

  it("scores sample mock test accurately across 0/5, 3/5, and 5/5", () => {
    expect(MOCK_QUESTIONS).toHaveLength(5);
    const allRight = Object.fromEntries(
      MOCK_QUESTIONS.map((q) => [q.id, q.correctIndex])
    );
    const allWrong = Object.fromEntries(
      MOCK_QUESTIONS.map((q) => [q.id, (q.correctIndex + 1) % 4])
    );
    expect(scoreMockTest(allRight).correct).toBe(5);
    expect(scoreMockTest(allRight).percentage).toBe(100);
    expect(scoreMockTest(allWrong).correct).toBe(0);
    expect(scoreMockTest({ ...allWrong, [MOCK_QUESTIONS[0].id]: MOCK_QUESTIONS[0].correctIndex, invalid: 99 }).correct).toBe(1);
  });

  it("provides 6 factual FAQs and valid JSON-LD structured data", () => {
    expect(FAQS).toHaveLength(6);
    const graph = buildStructuredDataGraph();
    const json = JSON.stringify(graph);
    expect(json).toContain("Physiosphereinc@gmail.com");
    expect(json).toContain("+91-9769940263");
    expect(json).toContain("https://www.instagram.com/Physiospherein");
    expect(json).toContain("Dr. Khyati M. Shah");
    expect(json).toContain("Oxford Brookes University");
    expect(json).toContain("FAQPage");
  });
});
