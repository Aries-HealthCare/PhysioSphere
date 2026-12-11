"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Globe2, Loader2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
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

  const handleActivate = async (countryCode: string, authorityCode: string) => {
    setActivating(authorityCode);
    try {
      await apiClient.post("/students/me/destination", {
        targetCountryCode: countryCode,
        ...(countryCode === "AE" ? { targetAuthorityCode: authorityCode } : {}),
      });
      await refreshProfile();
      router.push("/student/journey/");
    } finally {
      setActivating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
          Explore &amp; Compare Licensing Countries
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Verified regulatory authorities, eligibility rules, timelines, official fees, and PhysioSphere service scope.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { code: "UK", label: "UK (HCPC)" },
          { code: "US", label: "USA (NPTE)" },
          { code: "CA", label: "Canada (CPTE)" },
          { code: "AU", label: "Australia (APC)" },
          { code: "IE", label: "Ireland (CORU)" },
          { code: "AE", label: "UAE (DHA/DOH/MOHAP)" },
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

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {comparison.map((item) => {
            const isCurrent = studentProfile?.targetAuthorityCode === item.authorityCode;
            return (
              <div key={item.authorityCode} className="glass-obsidian flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
                        <Globe2 className="h-3.5 w-3.5" />
                        <span>{item.countryName}</span>
                      </p>
                      <h2 className="mt-1 font-serif text-lg font-semibold text-white">
                        {item.authorityCode} — {item.authorityName}
                      </h2>
                    </div>
                    {item.examName && (
                      <span className="rounded-lg bg-[#38BDF8]/15 px-2.5 py-1 text-[11px] font-semibold text-[#7DD3FC]">
                        {item.examName}
                      </span>
                    )}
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
                      <dt className="font-semibold text-white">Timeline &amp; Official Fees:</dt>
                      <dd>
                        {item.estimatedTimeline} · {item.officialAuthorityFees}
                      </dd>
                    </div>
                  </dl>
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
    <PageShell
      currentPath="/student/countries/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Explore Countries", path: "/student/countries/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <CountriesContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
