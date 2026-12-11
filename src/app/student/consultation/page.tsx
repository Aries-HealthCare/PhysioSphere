"use client";

import React, { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Compass, Loader2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface ConsultationConfig {
  feeMinorUnits: number;
  currency: string;
  displayAmount: string;
  disclaimer: string;
}

interface ConsultationItem {
  requestId: string;
  preferredDestinations: string[];
  status: string;
  paymentStatus: string;
  feeMinorUnits: number;
  appointmentAt: string | null;
  counsellorRecommendations: string | null;
  recommendedCountryCode: string | null;
  recommendedAuthorityCode: string | null;
  createdAt: string;
}

function ConsultationContent() {
  const [config, setConfig] = useState<ConsultationConfig | null>(null);
  const [consultations, setConsultations] = useState<ConsultationItem[]>([]);
  const [qualifications, setQualifications] = useState("BPT");
  const [graduationYear, setGraduationYear] = useState("2024");
  const [university, setUniversity] = useState("");
  const [internshipDetails, setInternshipDetails] = useState("");
  const [professionalExperience, setProfessionalExperience] = useState("");
  const [professionalRegistration, setProfessionalRegistration] = useState("");
  const [englishProficiency, setEnglishProficiency] = useState("");
  const [preferredDestinations, setPreferredDestinations] = useState<string[]>(["UK", "AE"]);
  const [budget, setBudget] = useState("");
  const [expectedTimeline, setExpectedTimeline] = useState("");
  const [careerObjectives, setCareerObjectives] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    const [cfg, list] = await Promise.all([
      apiClient.get<ConsultationConfig>("/consultations/config", { skipAuth: true }),
      apiClient.get<{ consultations: ConsultationItem[] }>("/consultations/me"),
    ]);
    setConfig(cfg);
    setConsultations(list.consultations);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const toggleDest = (code: string) => {
    setPreferredDestinations((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setError(null);

    try {
      await apiClient.post("/consultations", {
        qualifications,
        graduationYear: Number(graduationYear),
        university,
        internshipDetails,
        professionalExperience,
        professionalRegistration,
        englishProficiency,
        preferredDestinations,
        budget,
        expectedTimeline,
        careerObjectives,
      });
      await loadData();
      setFeedback("Consultation request created. Complete payment verification to unlock appointment booking.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not submit consultation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="glass-sapphire-card rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
              <Compass className="h-4 w-4" />
              <span>Paid Country Selection Guidance</span>
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              1-on-1 International Pathway Assessment
            </h1>
          </div>
          {config && (
            <div className="rounded-2xl border border-[#D4AF37]/50 bg-[#071426] px-5 py-3 text-right">
              <p className="text-[11px] text-slate-400 uppercase">Consultation Fee</p>
              <p className="font-mono text-2xl font-bold text-[#FFE5A0]">
                {config.displayAmount}
              </p>
            </div>
          )}
        </div>
        {config && (
          <p className="mt-3 text-xs text-slate-300">{config.disclaimer}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="glass-obsidian space-y-5 rounded-3xl p-6 sm:p-8">
        <h2 className="font-serif text-lg font-semibold text-white">
          Submit Academic &amp; Career Profile
        </h2>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Qualifications *
            </label>
            <input
              type="text"
              required
              value={qualifications}
              onChange={(e) => setQualifications(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Graduation Year *
            </label>
            <input
              type="number"
              required
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              University *
            </label>
            <input
              type="text"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Internship Details *
            </label>
            <input
              type="text"
              required
              value={internshipDetails}
              onChange={(e) => setInternshipDetails(e.target.value)}
              placeholder="e.g., 6 months rotating clinical internship"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Professional Experience *
            </label>
            <input
              type="text"
              required
              value={professionalExperience}
              onChange={(e) => setProfessionalExperience(e.target.value)}
              placeholder="e.g., 2 years MSK outpatient"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Professional Registration *
            </label>
            <input
              type="text"
              required
              value={professionalRegistration}
              onChange={(e) => setProfessionalRegistration(e.target.value)}
              placeholder="e.g., State OTPT Council / IAP"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              English Proficiency *
            </label>
            <input
              type="text"
              required
              value={englishProficiency}
              onChange={(e) => setEnglishProficiency(e.target.value)}
              placeholder="e.g., IELTS 7.0 / Not taken yet"
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Budget &amp; Expected Timeline *
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Budget"
                className="w-1/2 rounded-xl border border-white/15 bg-[#071426] px-3 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                value={expectedTimeline}
                onChange={(e) => setExpectedTimeline(e.target.value)}
                placeholder="6–12 months"
                className="w-1/2 rounded-xl border border-white/15 bg-[#071426] px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-300 uppercase">
            Preferred Destinations *
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {["UK", "US", "CA", "AU", "IE", "AE"].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => toggleDest(code)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  preferredDestinations.includes(code)
                    ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#FFE5A0]"
                    : "border-white/15 text-slate-400"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase">
            Career Objectives *
          </label>
          <textarea
            required
            rows={3}
            value={careerObjectives}
            onChange={(e) => setCareerObjectives(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Submit Consultation Request</span>
        </button>
      </form>

      {consultations.length > 0 && (
        <div className="glass-obsidian space-y-3 rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Calendar className="h-5 w-5 text-[#38BDF8]" />
            <span>Your Consultation Requests</span>
          </h2>
          {consultations.map((c) => (
            <div
              key={c.requestId}
              className="rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs text-slate-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="font-mono text-[#38BDF8]">{c.requestId}</strong>
                <span>
                  Status: <strong className="text-white">{c.status}</strong> · Payment:{" "}
                  <strong className="text-[#FFE5A0]">{c.paymentStatus}</strong>
                </span>
              </div>
              {c.counsellorRecommendations && (
                <p className="mt-2 rounded-lg bg-white/5 p-2.5 text-slate-200">
                  <strong>Counsellor Recommendation:</strong> {c.counsellorRecommendations}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StudentConsultationPage() {
  return (
    <PageShell
      currentPath="/student/consultation/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Country Selection Guidance", path: "/student/consultation/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <ConsultationContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
