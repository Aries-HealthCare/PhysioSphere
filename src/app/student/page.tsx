"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  FolderLock,
  Globe2,
  MonitorSmartphone,
  Route,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

interface SessionItem {
  id: string;
  userAgent: string;
  ipAddress: string;
  createdAt: string;
}

interface CountryItem {
  code: string;
  name: string;
  region: string;
  summary: string;
  authorities: {
    code: string;
    name: string;
    examName: string | null;
    estimatedTimeline: string;
    serviceScopeNote: string;
  }[];
}

interface DomainProgress {
  category: string;
  label: string;
  total: number;
  completed: number;
  percentage: number;
}

interface PathwayResponse {
  pathway: {
    name: string;
    authorityCode: string;
    countryCode: string;
    scopeLimitationNote: string;
    stages: {
      stageKey: string;
      name: string;
      stageStatus: string;
      studentInstructions: string;
    }[];
  };
  progressByDomain: DomainProgress[];
}

function StudentDashboardContent() {
  const { user, studentProfile, refreshProfile, logoutAll } = useAuth();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [countries, setCountries] = useState<CountryItem[]>([]);
  const [pathwayData, setPathwayData] = useState<PathwayResponse | null>(null);
  const [docCount, setDocCount] = useState(0);
  const [selectingCode, setSelectingCode] = useState<string | null>(null);

  const isUndecided = studentProfile?.destinationDecision === "not_decided";

  useEffect(() => {
    void apiClient
      .get<{ sessions: SessionItem[] }>("/auth/sessions")
      .then((res) => setSessions(res.sessions))
      .catch(() => setSessions([]));

    void apiClient
      .get<{ documents: unknown[] }>("/documents/me")
      .then((res) => setDocCount(res.documents.length))
      .catch(() => setDocCount(0));

    if (isUndecided) {
      void apiClient
        .get<{ countries: CountryItem[] }>("/countries", { skipAuth: true })
        .then((res) => setCountries(res.countries))
        .catch(() => setCountries([]));
    } else {
      void apiClient
        .get<PathwayResponse>("/pathways/me")
        .then((res) => setPathwayData(res))
        .catch(() => setPathwayData(null));
    }
  }, [isUndecided]);

  const handleSelectDestination = async (
    targetCountryCode: string,
    targetAuthorityCode?: string
  ) => {
    setSelectingCode(`${targetCountryCode}-${targetAuthorityCode || ""}`);
    try {
      await apiClient.post("/students/me/destination", {
        targetCountryCode,
        ...(targetAuthorityCode ? { targetAuthorityCode } : {}),
      });
      await refreshProfile();
    } finally {
      setSelectingCode(null);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    await apiClient.delete(`/auth/sessions/${sessionId}`).catch(() => {});
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  const nextActionStage =
    pathwayData?.pathway.stages.find(
      (s) => s.stageStatus !== "Completed" && s.stageStatus !== "Verified" && s.stageStatus !== "Not Applicable"
    ) || null;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-sapphire-card flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <BadgeCheck className="h-3.5 w-3.5" />
            <span>Verified Student Account</span>
          </span>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-white sm:text-3xl">
            Welcome, {studentProfile?.fullName || user?.email}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Student ID:{" "}
            <strong className="font-mono text-[#38BDF8]">
              {studentProfile?.studentId}
            </strong>{" "}
            · Residential Country: {studentProfile?.residentialCountry}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/student/id-card/"
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>3D Digital Student ID</span>
          </Link>
          <Link
            href="/student/documents/"
            className="btn-cerulean inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <FolderLock className="h-4 w-4" />
            <span>Document Vault ({docCount})</span>
          </Link>
        </div>
      </div>

      {/* UNDECIDED DASHBOARD */}
      {isUndecided ? (
        <div className="space-y-6">
          <div className="glass-obsidian flex flex-col justify-between gap-4 rounded-3xl border border-[#D4AF37]/40 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#D4AF37] uppercase">
                Career Discovery Mode
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-white">
                Not Decided Yet? Explore &amp; Compare Licensing Pathways
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Compare requirements side-by-side or book personalised Country Selection Guidance with a PhysioSphere counsellor.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/student/countries/"
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <Globe2 className="h-4 w-4" />
                <span>Compare Countries</span>
              </Link>
              <Link
                href="/student/consultation/"
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <Compass className="h-4 w-4" />
                <span>Country Selection Guidance</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {countries.map((country) => (
              <div key={country.code} className="glass-obsidian rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-white">
                    {country.name}
                  </h3>
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-slate-300">
                    {country.region}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300">{country.summary}</p>
                <div className="mt-4 space-y-2.5">
                  {country.authorities.map((auth) => (
                    <div
                      key={auth.code}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#071426] p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#FFE5A0]">
                          {auth.code} — {auth.examName || "Registration Pathway"}
                        </p>
                        <p className="text-[11px] text-slate-400">{auth.estimatedTimeline}</p>
                      </div>
                      <button
                        type="button"
                        disabled={selectingCode !== null}
                        onClick={() =>
                          void handleSelectDestination(
                            country.code,
                            country.code === "AE" ? auth.code : undefined
                          )
                        }
                        className="btn-cerulean shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                      >
                        {selectingCode ===
                        `${country.code}-${country.code === "AE" ? auth.code : ""}`
                          ? "Activating…"
                          : "Select"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* DECIDED DASHBOARD */
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="glass-obsidian rounded-2xl p-6">
              <p className="text-xs font-semibold text-[#D4AF37] uppercase">
                Active Destination
              </p>
              <h2 className="mt-2 font-serif text-xl font-semibold text-white">
                {studentProfile?.targetCountryCode} · {studentProfile?.targetAuthorityCode}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {studentProfile?.targetExamCode || "Registration & Documentation Pathway"}
              </p>
              <Link
                href="/student/journey/"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                <Route className="h-4 w-4" />
                <span>Open Interactive Pathway Flowchart</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="glass-obsidian rounded-2xl p-6">
              <p className="text-xs font-semibold text-[#38BDF8] uppercase">
                Recommended Next Action
              </p>
              <h2 className="mt-2 text-base font-semibold text-white">
                {nextActionStage?.name || "All pathway stages up to date"}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {nextActionStage?.studentInstructions ||
                  "Review your pathway milestones and upload any outstanding documents."}
              </p>
            </div>

            <div className="glass-obsidian rounded-2xl p-6">
              <p className="text-xs font-semibold text-[#D4AF37] uppercase">
                Document Vault &amp; Guidance
              </p>
              <p className="mt-2 text-2xl font-bold text-white">{docCount} Uploaded</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <Link href="/student/documents/" className="text-[#38BDF8] hover:underline">
                  Manage Documents
                </Link>
                {studentProfile?.targetAuthorityCode === "HCPC" && (
                  <Link href="/student/hcpc-sop/" className="text-[#FFE5A0] hover:underline">
                    · HCPC SOP Mapping
                  </Link>
                )}
                {studentProfile?.targetAuthorityCode === "CORU" && (
                  <Link href="/student/coru/" className="text-[#FFE5A0] hover:underline">
                    · CORU Workspace
                  </Link>
                )}
              </div>
            </div>
          </div>

          {pathwayData && (
            <div className="glass-obsidian rounded-3xl p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-white">
                    Separate Pathway Progress Indicators
                  </h2>
                  <p className="text-xs text-slate-400">
                    Documentation, credentialing, preparation, and official regulatory outcomes are tracked independently.
                  </p>
                </div>
                <Link href="/student/journey/" className="text-xs font-semibold text-[#38BDF8] hover:underline">
                  View Full Flowchart →
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {pathwayData.progressByDomain.map((item) => (
                  <div
                    key={item.category}
                    className="rounded-2xl border border-white/10 bg-[#071426] p-4"
                  >
                    <p className="text-xs font-semibold text-slate-200">{item.label}</p>
                    <p className="mt-2 font-mono text-lg font-bold text-[#38BDF8]">
                      {item.percentage}%
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#D4AF37]"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {item.completed} of {item.total} stages
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Active Sessions */}
      <div className="glass-obsidian rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MonitorSmartphone className="h-5 w-5 text-[#38BDF8]" />
            <h2 className="text-base font-semibold text-white">Active Sessions</h2>
          </div>
          <button
            type="button"
            onClick={() => void logoutAll()}
            className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
          >
            Sign Out All Devices
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#071426] p-3.5 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-medium text-slate-200">{s.userAgent}</p>
                <p className="text-slate-400">
                  IP: {s.ipAddress} · Started: {new Date(s.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleRevokeSession(s.id)}
                className="inline-flex items-center gap-1 self-start rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10 sm:self-center"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Revoke</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function StudentPortalPage() {
  return (
    <PageShell
      currentPath="/student/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <StudentDashboardContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
