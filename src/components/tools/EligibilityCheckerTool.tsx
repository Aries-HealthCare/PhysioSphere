"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { CountryFlag } from "@/components/Flags";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildWhatsAppUrl } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";

interface EligibilityInput {
  qualification: "bpt-student" | "bpt" | "mpt-student" | "mpt";
  graduationYear: string;
  experience: "0" | "1" | "2plus" | "5plus";
  destination: "any" | "uae" | "uk" | "ireland" | "usa" | "canada" | "australia" | "germany";
  registration: "active" | "in-process" | "student";
  language: "english-strong" | "ielts-oet" | "german-b2" | "planning";
  timeline: "6m" | "12m" | "24m";
}

interface PathwayRecommendation {
  id: string;
  code: string;
  country: string;
  slug: string;
  fitLabel: "Strong Indicative Fit" | "Good Fit (Milestone Needed)" | "Longer-Horizon Option";
  reason: string;
  roadmapSteps: string[];
}

function evaluatePathways(input: EligibilityInput): PathwayRecommendation[] {
  const hasTwoYearsExp = input.experience === "2plus" || input.experience === "5plus";
  const isGraduated = input.qualification === "bpt" || input.qualification === "mpt";
  const hasGerman = input.language === "german-b2";
  const hasEnglishScore = input.language === "ielts-oet";
  const isMpt = input.qualification === "mpt";

  const scored: Array<{ score: number; rec: PathwayRecommendation }> = [];

  for (const p of ALL_PATHWAY_DETAILS) {
    let score = 50;
    const notes: string[] = [];
    const steps: string[] = [];

    // Destination preference weighting
    if (
      (input.destination === "uae" && ["dha", "doh", "moh"].includes(p.id)) ||
      (input.destination === "uk" && p.id === "hcpc") ||
      (input.destination === "ireland" && p.id === "coru") ||
      (input.destination === "usa" && p.id === "npte") ||
      (input.destination === "canada" && p.id === "cpte") ||
      (input.destination === "australia" && p.id === "apc") ||
      (input.destination === "germany" && p.id === "germany")
    ) {
      score += 32;
    }

    if (["dha", "doh", "moh"].includes(p.id)) {
      if (isGraduated && hasTwoYearsExp && input.registration === "active") {
        score += 30;
        notes.push("Meets standard 2+ years post-qualification clinical experience and active registration profile for UAE PQR.");
      } else {
        score -= 15;
        notes.push("UAE PQR typically requires completed BPT + internship, active registration, and 2 years post-qualification experience.");
      }
      if (input.timeline === "6m") score += 12;
      steps.push(
        "Verify exact UAE PQR eligibility on the official authority portal.",
        "Compile degree, internship, Good Standing, and 2-year experience letters for DataFlow PSV.",
        "Complete 8–12 weeks of structured Prometric/Pearson VUE clinical MCQ coaching.",
        "Clear the CBT exam to secure your Eligibility Letter."
      );
    } else if (p.id === "hcpc") {
      score += isGraduated ? 24 : 10;
      if (hasEnglishScore) score += 12;
      notes.push(
        "Documentary qualification scrutiny route (no universal exam)—well-suited for both fresh BPT and experienced Indian clinicians with thorough university syllabus records."
      );
      steps.push(
        "Audit your BPT/MPT syllabus and supervised clinical placement hours against HCPC Standards of Proficiency.",
        "Prepare university Course Information Form (CIF) and clinical referee verification.",
        "Complete HCPC English proficiency requirement (if applicable) and submit online scrutiny dossier."
      );
    } else if (p.id === "coru") {
      score += isGraduated ? 20 : 8;
      if (hasEnglishScore) score += 14;
      notes.push(
        "Two-stage Ireland qualification recognition + registration route requiring strong documented clinical placement hours and OET/IELTS."
      );
      steps.push(
        "Collect university-stamped module syllabus and clinical placement hour breakdown for Stage 1 Qualification Recognition.",
        "Submit CORU Stage 1 application and obtain your Letter of Recognition.",
        "Achieve required OET Physiotherapy / IELTS Academic cutoffs and complete Stage 2 Registration & eVetting."
      );
    } else if (p.id === "cpte") {
      score += isGraduated ? 22 : 10;
      if (hasEnglishScore) score += 10;
      if (input.timeline !== "6m") score += 10;
      notes.push(
        "Canada's modern CPTE (Written + Oral) replaced the PCE; requires CAPR Credentialling first."
      );
      steps.push(
        "Complete CAPR Credentialling using official Indian university transcripts and clinical hour logs.",
        "Train systematically for both Written clinical vignettes and Oral clinical scenarios under the CPTE Blueprint.",
        "Pass the remotely proctored CPTE and apply to your chosen Canadian provincial college."
      );
    } else if (p.id === "apc") {
      score += isGraduated ? 20 : 8;
      if (hasEnglishScore) score += 12;
      if (input.timeline !== "6m") score += 10;
      notes.push(
        "Sequential APEP pathway (Eligibility, Cultural Safety, Written, Online Capability, In-Person Workshop) leading to Ahpra registration."
      );
      steps.push(
        "Submit APC Eligibility Assessment and finish Cultural Safety Training.",
        "Prepare for the 2-paper Written Assessment and Online Capability Assessment from India.",
        "Complete the in-person Clinical Workshop in Australia and apply to Ahpra with English scores."
      );
    } else if (p.id === "npte") {
      score += isMpt ? 24 : 12;
      if (input.timeline === "24m") score += 12;
      notes.push(
        isMpt
          ? "MPT credits can help strengthen U.S. Coursework Tool (CWT) comparability during FCCPT evaluation."
          : "Requires FCCPT credential audit under the FSBPT Coursework Tool (CWT); BPT holders often need to review potential credit gaps."
      );
      steps.push(
        "Select a target U.S. state board and initiate FCCPT Type 1 / Educational Credentials Review.",
        "Address any CWT coursework gaps and TOEFL iBT requirements.",
        "Secure state board authorization and prepare rigorously for the FSBPT NPTE."
      );
    } else if (p.id === "germany") {
      score += hasGerman ? 34 : 6;
      if (input.timeline === "24m") score += 10;
      notes.push(
        hasGerman
          ? "Existing German proficiency significantly accelerates your Bundesland Anerkennung timeline."
          : "Strong European demand, but requires dedicated German language preparation to B2 level before final Erlaubnis."
      );
      steps.push(
        "Use anerkennung-in-deutschland.de to identify your target Bundesland's Zuständige Stelle.",
        "Build German language proficiency to CEFR B2 (and check state Fachsprachenprüfung rules).",
        "Submit sworn-translated academic & clinical documents for Anerkennung equivalence review."
      );
    }

    const fitLabel: PathwayRecommendation["fitLabel"] =
      score >= 82
        ? "Strong Indicative Fit"
        : score >= 62
        ? "Good Fit (Milestone Needed)"
        : "Longer-Horizon Option";

    scored.push({
      score,
      rec: {
        id: p.id,
        code: p.code,
        country: p.country,
        slug: p.slug,
        fitLabel,
        reason: notes.join(" "),
        roadmapSteps: steps,
      },
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((s) => s.rec);
}

export function EligibilityCheckerTool() {
  const [form, setForm] = useState<EligibilityInput>({
    qualification: "bpt",
    graduationYear: "2023",
    experience: "2plus",
    destination: "any",
    registration: "active",
    language: "english-strong",
    timeline: "12m",
  });
  const [results, setResults] = useState<PathwayRecommendation[] | null>(null);
  const [started, setStarted] = useState(false);

  const onFieldTouch = () => {
    if (!started) {
      setStarted(true);
      trackEvent("eligibility_check_start");
    }
  };

  const handleCalculate = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const recs = evaluatePathways(form);
    setResults(recs);
    trackEvent("eligibility_check_complete", {
      pathway: recs[0]?.code || "general",
      label: form.destination,
    });
  };

  const topRec = results?.[0];
  const waSummaryUrl = topRec
    ? buildWhatsAppUrl(
        `Hello PhysioSphere, I completed the Eligibility Checker on physiosphere.in.\nQualification: ${form.qualification.toUpperCase()} (${form.graduationYear})\nExperience: ${form.experience}\nTop Indicative Match: ${topRec.code} (${topRec.country})\nPlease help me with a detailed 1-on-1 profile evaluation.`
      )
    : "";

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCalculate}
        className="rounded-3xl border border-[#E2B765]/40 bg-[#07152B]/92 p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Interactive Tool • Preliminary Guidance</span>
        </div>
        <h2 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
          International Physiotherapy Career Eligibility Checker &amp; Roadmap
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Answer 7 quick questions to receive an indicative shortlist of suitable countries and a
          step-by-step career roadmap.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="ec-qual" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Current Qualification
            </label>
            <select
              id="ec-qual"
              value={form.qualification}
              onFocus={onFieldTouch}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  qualification: e.target.value as EligibilityInput["qualification"],
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              <option value="bpt-student">BPT Student / Intern</option>
              <option value="bpt">BPT Graduate</option>
              <option value="mpt-student">MPT Student</option>
              <option value="mpt">MPT Graduate</option>
            </select>
          </div>

          <div>
            <label htmlFor="ec-year" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Graduation Year (or Expected)
            </label>
            <input
              id="ec-year"
              type="number"
              min={1995}
              max={2032}
              value={form.graduationYear}
              onFocus={onFieldTouch}
              onChange={(e) => setForm((f) => ({ ...f, graduationYear: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ec-exp" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Post-Qualification Clinical Experience
            </label>
            <select
              id="ec-exp"
              value={form.experience}
              onFocus={onFieldTouch}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  experience: e.target.value as EligibilityInput["experience"],
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              <option value="0">Fresher / Internship only</option>
              <option value="1">1 to 2 years</option>
              <option value="2plus">2 to 5 years</option>
              <option value="5plus">5+ years</option>
            </select>
          </div>

          <div>
            <label htmlFor="ec-dest" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Preferred Destination
            </label>
            <select
              id="ec-dest"
              value={form.destination}
              onFocus={onFieldTouch}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  destination: e.target.value as EligibilityInput["destination"],
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              <option value="any">Open — Show My Best Indicative Matches</option>
              <option value="uae">UAE (Dubai DHA / Abu Dhabi DOH / MOH)</option>
              <option value="uk">United Kingdom (HCPC)</option>
              <option value="ireland">Ireland (CORU)</option>
              <option value="canada">Canada (CPTE / CAPR)</option>
              <option value="australia">Australia (APC / Ahpra)</option>
              <option value="usa">United States (NPTE / FCCPT)</option>
              <option value="germany">Germany (Anerkennung)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ec-reg" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Current Indian Registration Status
            </label>
            <select
              id="ec-reg"
              value={form.registration}
              onFocus={onFieldTouch}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  registration: e.target.value as EligibilityInput["registration"],
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              <option value="active">Active State Council / Professional Registration</option>
              <option value="in-process">Registration In Progress</option>
              <option value="student">Student / Not Yet Registered</option>
            </select>
          </div>

          <div>
            <label htmlFor="ec-lang" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Language Proficiency
            </label>
            <select
              id="ec-lang"
              value={form.language}
              onFocus={onFieldTouch}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  language: e.target.value as EligibilityInput["language"],
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              <option value="english-strong">Fluent English (No IELTS/OET yet)</option>
              <option value="ielts-oet">Valid IELTS / OET / TOEFL Score Ready</option>
              <option value="german-b2">German B1/B2 Proficiency</option>
              <option value="planning">Planning to Prepare for Language Test</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="ec-time" className="block text-xs font-semibold text-[#FFE5A0] uppercase">
              Preferred Relocation / Licensing Timeline
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { val: "6m", label: "Fast Track (3–6 months)" },
                { val: "12m", label: "Balanced (6–12 months)" },
                { val: "24m", label: "Long-Term (12–24 months)" },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    onFieldTouch();
                    setForm((f) => ({
                      ...f,
                      timeline: opt.val as EligibilityInput["timeline"],
                    }));
                  }}
                  className={`cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                    form.timeline === opt.val
                      ? "border-[#E2B765] bg-[#E2B765]/18 text-[#FFE5A0]"
                      : "border-white/15 bg-[#040E1E] text-slate-300 hover:border-white/30"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Generate My Indicative Pathway Shortlist &amp; Roadmap</span>
          </button>
          <p className="text-xs text-slate-400">
            Instant results — no login required.
          </p>
        </div>
      </form>

      {results ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-400/35 bg-amber-950/30 p-4 text-xs leading-relaxed text-amber-100">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <p>
                <strong>Preliminary Guidance Notice:</strong> This shortlist is an indicative career
                planning estimate based on general published criteria—NOT an official regulatory
                eligibility determination. Final eligibility is assessed exclusively by the official
                licensing authority (DHA, DOH, MOHAP, FSBPT/FCCPT, CAPR, APC, Ahpra, HCPC, CORU, or
                German state offices).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {results.map((rec, index) => {
              const detail = ALL_PATHWAY_DETAILS.find((p) => p.id === rec.id)!;
              return (
                <div
                  key={rec.id}
                  className={`rounded-3xl border p-6 ${
                    index === 0
                      ? "border-[#E2B765]/65 bg-linear-to-br from-[#0A1E3D] to-[#061226]"
                      : "border-white/12 bg-[#07152B]/85"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CountryFlag code={detail.flag} size={22} />
                      <div>
                        <h3 className="font-serif text-xl font-bold text-white">
                          {rec.code} — {rec.country}
                        </h3>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        rec.fitLabel === "Strong Indicative Fit"
                          ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                          : rec.fitLabel === "Good Fit (Milestone Needed)"
                          ? "bg-sky-500/20 text-sky-200 border border-sky-400/40"
                          : "bg-white/10 text-slate-300 border border-white/15"
                      }`}
                    >
                      {rec.fitLabel}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    {rec.reason}
                  </p>

                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                      Indicative Next Milestones
                    </p>
                    <ol className="mt-2.5 space-y-2 text-xs text-slate-300">
                      {rec.roadmapSteps.map((step, i) => (
                        <li key={step} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E2B765]"
                            aria-hidden="true"
                          />
                          <span>
                            <strong>Step {i + 1}:</strong> {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Link
                      href={rec.slug}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2B765]/55 bg-[#E2B765]/15 px-4 py-2 text-xs font-semibold text-[#FFE5A0] hover:bg-[#E2B765]/25"
                    >
                      <span>Read Full {rec.code} Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-400/35 bg-emerald-950/25 p-6">
            <div>
              <h3 className="font-serif text-xl font-bold text-white">
                Want Dr. Khyati M. Shah to Verify Your Exact Syllabus &amp; Eligibility?
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Share your indicative match on WhatsApp or complete the profile evaluation form below
                for a personalized 1-on-1 profile review.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (topRec?.id) {
                    window.dispatchEvent(
                      new CustomEvent("physiosphere:select-pathway", {
                        detail: { pathwayId: topRec.id },
                      })
                    );
                  }
                  const el = document.getElementById("career-evaluation-form");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <span>Get Personalised Guidance for {topRec?.code || "My Pathway"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={waSummaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    pathway: topRec?.code || "general",
                    label: "eligibility_checker_result",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-500/25"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Discuss on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
