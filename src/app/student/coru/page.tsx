"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, FileText, Lock, Save } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface CoruCaseData {
  qualificationRecognition: {
    status: string;
    applicationRef: string;
    curriculumDocsCompleted: boolean;
    competencySummary: string;
    compensationMeasureRequired: boolean;
    compensationMeasureDetails: string;
    officialOutcome: string;
  };
  registrationApplication: {
    status: string;
    applicationRef: string;
    officialOutcome: string;
  };
  appeal: {
    requested: boolean;
    reason: string;
    status: string;
    outcome: string;
  };
}

function CoruContent() {
  const [coruCase, setCoruCase] = useState<CoruCaseData | null>(null);
  const [recRef, setRecRef] = useState("");
  const [curriculumDocs, setCurriculumDocs] = useState(false);
  const [competencySummary, setCompetencySummary] = useState("");
  const [regRef, setRegRef] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient.get<{ coruCase: CoruCaseData }>("/coru/me").then((res) => {
      setCoruCase(res.coruCase);
      setRecRef(res.coruCase.qualificationRecognition.applicationRef || "");
      setCurriculumDocs(res.coruCase.qualificationRecognition.curriculumDocsCompleted);
      setCompetencySummary(res.coruCase.qualificationRecognition.competencySummary || "");
      setRegRef(res.coruCase.registrationApplication.applicationRef || "");
    });
  }, []);

  const handleSaveRecognition = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.patch<{ coruCase: CoruCaseData }>("/coru/me", {
        qualificationRecognition: {
          status: "in_progress",
          applicationRef: recRef,
          curriculumDocsCompleted: curriculumDocs,
          competencySummary,
        },
      });
      setCoruCase(res.coruCase);
      setFeedback("CORU Qualification Recognition details updated.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save recognition.");
    }
  };

  const handleSaveRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.patch<{ coruCase: CoruCaseData }>("/coru/me", {
        registrationApplication: {
          status: "in_progress",
          applicationRef: regRef,
        },
      });
      setCoruCase(res.coruCase);
      setFeedback("CORU Registration application updated.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Registration locked.");
    }
  };

  if (!coruCase) {
    return <p className="text-xs text-slate-300">Loading CORU workspace…</p>;
  }

  const isRegistrationLocked =
    coruCase.qualificationRecognition.status !== "approved";

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
          <FileText className="h-4 w-4" />
          <span>Ireland · CORU Pathway Assistance</span>
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
          Qualification Recognition &amp; Registration
        </h1>
        <p className="mt-1 text-xs text-slate-300">
          Qualification Recognition (Stage 1) and Physiotherapist Registration (Stage 2) are maintained as distinct CORU processes.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stage 1: Qualification Recognition */}
      <form onSubmit={handleSaveRecognition} className="glass-obsidian space-y-4 rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-white">
            1. Qualification Recognition
          </h2>
          <span className="rounded-full bg-[#38BDF8]/15 px-3 py-1 text-xs font-semibold text-[#7DD3FC]">
            {coruCase.qualificationRecognition.status}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              CORU Recognition Reference
            </label>
            <input
              type="text"
              value={recRef}
              onChange={(e) => setRecRef(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-xs text-white"
            />
          </div>
          <label className="flex items-center gap-2.5 self-end pb-2 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={curriculumDocs}
              onChange={(e) => setCurriculumDocs(e.target.checked)}
              className="h-4 w-4 accent-[#D4AF37]"
            />
            <span>University curriculum &amp; clinical hours documentation compiled</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase">
            Competency Mapping Summary
          </label>
          <textarea
            rows={3}
            value={competencySummary}
            onChange={(e) => setCompetencySummary(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-xs text-white"
          />
        </div>

        {coruCase.qualificationRecognition.compensationMeasureRequired && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-950/35 p-3 text-xs text-amber-100">
            <strong>Compensation Measure Required:</strong>{" "}
            {coruCase.qualificationRecognition.compensationMeasureDetails}
          </div>
        )}

        <button type="submit" className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold">
          <Save className="h-4 w-4" />
          <span>Save Recognition Progress</span>
        </button>
      </form>

      {/* Stage 2: Registration Application */}
      <form onSubmit={handleSaveRegistration} className="glass-obsidian space-y-4 rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-white">
            2. CORU Registration Application
          </h2>
          <span className="rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#FFE5A0]">
            {coruCase.registrationApplication.status}
          </span>
        </div>

        {isRegistrationLocked && (
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#071426] p-3.5 text-xs text-slate-300">
            <Lock className="h-4 w-4 shrink-0 text-[#D4AF37]" />
            <span>
              CORU Registration stays locked until official Qualification Recognition approval is recorded.
            </span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase">
            CORU Registration Reference
          </label>
          <input
            type="text"
            value={regRef}
            onChange={(e) => setRegRef(e.target.value)}
            disabled={isRegistrationLocked}
            className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-xs text-white disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={isRegistrationLocked}
          className="btn-cerulean inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-40"
        >
          <Save className="h-4 w-4" />
          <span>Update Registration Application</span>
        </button>
      </form>
    </div>
  );
}

export default function StudentCoruPage() {
  return (
    <PageShell
      currentPath="/student/coru/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "CORU Assistance", path: "/student/coru/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <CoruContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
