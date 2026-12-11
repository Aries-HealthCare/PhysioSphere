"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe2,
  Loader2,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { COUNTRY_META, StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

interface AuthorityComparison {
  countryCode: string;
  countryName: string;
  authorityCode: string;
  authorityName: string;
  examName: string | null;
  serviceScopeNote: string;
  academicEligibility: string;
  experienceRequirements: string;
  englishRequirements: string;
  examinationRequirements: string;
  documentationRequirements: string;
  estimatedTimeline: string;
  officialAuthorityFees: string;
  physioSphereServiceSummary: string;
  lastReviewedAt?: string;
  officialLinks: { label: string; url: string }[];
}

function CountriesContent() {
  const router = useRouter();
  const { refreshProfile, studentProfile } = useAuth();
  const [comparison, setComparison] = useState<AuthorityComparison[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([
    "UK",
    "US",
    "CA",
    "AU",
    "IE",
    "AE",
  ]);
  const [shortlist, setShortlist] = useState<string[]>(
    studentProfile?.shortlistedCountries || []
  );
  const [shortlistOnly, setShortlistOnly] = useState(false);
  const [usState, setUsState] = useState(studentProfile?.targetState || "");
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiClient
      .get<{ comparison: AuthorityComparison[] }>(
        `/countries/compare?codes=${selectedCodes.join(",")}`,
        { skipAuth: true }
      )
      .then((res) => setComparison(res.comparison))
      .finally(() => setLoading(false));
  }, [selectedCodes]);

  const toggleCountry = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleToggleShortlist = async (countryCode: string) => {
    const next = shortlist.includes(countryCode)
      ? shortlist.filter((c) => c !== countryCode)
      : [...shortlist, countryCode];
    setShortlist(next);
    try {
      const res = await apiClient.patch<{ shortlistedCountries: string[] }>(
        "/students/me/shortlist",
        { countryCodes: next }
      );
      setShortlist(res.shortlistedCountries);
      await refreshProfile();
    } catch {
      // ignore
    }
  };

  const handleActivate = async (countryCode: string, authorityCode: string) => {
    setActivating(authorityCode);
    try {
      await apiClient.post("/students/me/destination", {
        targetCountryCode: countryCode,
        ...(countryCode === "AE" ? { targetAuthorityCode: authorityCode } : {}),
        ...(countryCode === "US" && usState.trim() ? { targetState: usState.trim() } : {}),
      });
      await refreshProfile();
      router.push("/student/journey/");
    } finally {
      setActivating(null);
    }
  };

  const visibleList = shortlistOnly
    ? comparison.filter((c) => shortlist.includes(c.countryCode))
    : comparison;

  return (
    <div className="space-y-6">
      <div className="glass-obsidian flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 p-6">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
            International Licensing Matrix
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Explore &amp; Compare Licensing Countries
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Official regulator fees are shown strictly separate from PhysioSphere preparation and documentation charges.
          </p>
        </div>
        <Link
          href="/student/consultation/"
          className="btn-cerulean inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Need Guidance? Book Consultation</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { code: "UK", label: "🇬🇧 UK (HCPC)" },
            { code: "US", label: "🇺🇸 USA (NPTE)" },
            { code: "CA", label: "🇨🇦 Canada (CPTE)" },
            { code: "AU", label: "🇦🇺 Australia (APC)" },
            { code: "IE", label: "🇮🇪 Ireland (CORU)" },
            { code: "AE", label: "🇦🇪 UAE (DHA/DOH/MOHAP)" },
          ].map((item) => {
            const active = selectedCodes.includes(item.code);
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => toggleCountry(item.code)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#D4AF37]/70 bg-[#D4AF37]/15 text-[#FFE5A0]"
                    : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShortlistOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold ${
            shortlistOnly
              ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#FFE5A0]"
              : "border-white/15 bg-white/5 text-slate-300"
          }`}
        >
          <BookmarkCheck className="h-3.5 w-3.5" />
          <span>Shortlisted Only ({shortlist.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
        </div>
      ) : visibleList.length === 0 ? (
        <div className="glass-obsidian rounded-3xl p-8 text-center text-xs text-slate-400">
          No countries shortlisted yet. Click &ldquo;Shortlist&rdquo; on any country card below to save it for comparison.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleList.map((item) => {
            const isCurrent = studentProfile?.targetAuthorityCode === item.authorityCode;
            const isShortlisted = shortlist.includes(item.countryCode);
            const meta = COUNTRY_META[item.countryCode];

            return (
              <div
                key={item.authorityCode}
                className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
                        <Globe2 className="h-3.5 w-3.5" />
                        <span>
                          {meta?.flag} {item.countryName}
                        </span>
                      </p>
                      <h2 className="mt-1 font-serif text-lg font-semibold text-white">
                        {item.authorityCode} — {item.authorityName}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleShortlist(item.countryCode)}
                        aria-label={`Shortlist ${item.countryName}`}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          isShortlisted
                            ? "border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#FFE5A0]"
                            : "border-white/15 bg-white/5 text-slate-300"
                        }`}
                      >
                        {isShortlisted ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        <span>{isShortlisted ? "Saved" : "Shortlist"}</span>
                      </button>
                      {item.examName && (
                        <span className="rounded-lg bg-[#38BDF8]/15 px-2.5 py-1 text-[11px] font-semibold text-[#7DD3FC]">
                          {item.examName}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl border border-amber-300/25 bg-amber-950/25 p-2.5 text-[11px] text-amber-100">
                    {item.serviceScopeNote}
                  </p>

                  <dl className="mt-4 space-y-2 text-xs text-slate-300">
                    <div>
                      <dt className="font-semibold text-white">Academic Eligibility:</dt>
                      <dd>{item.academicEligibility}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Experience:</dt>
                      <dd>{item.experienceRequirements}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">English:</dt>
                      <dd>{item.englishRequirements}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Examination:</dt>
                      <dd>{item.examinationRequirements}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Documentation:</dt>
                      <dd>{item.documentationRequirements}</dd>
                    </div>
                    <div className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-[#071426] p-3 sm:grid-cols-2">
                      <div>
                        <dt className="text-[10px] font-bold text-slate-400 uppercase">
                          Official Authority Fee (Separate)
                        </dt>
                        <dd className="mt-0.5 text-slate-200">{item.officialAuthorityFees}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-bold text-[#D4AF37] uppercase">
                          PhysioSphere Services &amp; Timeline
                        </dt>
                        <dd className="mt-0.5 text-slate-200">
                          {item.physioSphereServiceSummary} ({item.estimatedTimeline})
                        </dd>
                      </div>
                    </div>
                  </dl>

                  {item.countryCode === "US" && (
                    <div className="mt-3">
                      <input
                        type="text"
                        value={usState}
                        onChange={(e) => setUsState(e.target.value)}
                        placeholder="Optional target US State (e.g. New York)"
                        className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-xs text-white placeholder:text-slate-500"
                      />
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  {item.officialLinks[0] && (
                    <a
                      href={item.officialLinks[0].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#38BDF8] hover:underline"
                    >
                      <span>{item.officialLinks[0].label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={isCurrent || activating !== null}
                    onClick={() => void handleActivate(item.countryCode, item.authorityCode)}
                    className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {isCurrent
                        ? "Active Destination"
                        : activating === item.authorityCode
                        ? "Activating…"
                        : "Select Destination"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StudentCountriesPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Explore & Compare Countries"
        subtitle="Side-by-side regulatory requirements, timelines, official fees, and destination selection"
      >
        <CountriesContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
