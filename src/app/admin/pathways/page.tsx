"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Globe2, Route } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { PathwayBuilderFlow } from "@/components/admin/PathwayBuilderFlow";
import { apiClient } from "@/lib/apiClient";

interface CountryRow {
  code: string;
  name: string;
  authorityCode: string;
  authorityName: string;
  processingTimeline: string;
}

function AdminPathwaysContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "builder";
  const [tab, setTab] = useState<string>(initialTab);
  const [countries, setCountries] = useState<CountryRow[]>([]);

  useEffect(() => {
    setTab(searchParams.get("tab") || "builder");
  }, [searchParams]);

  useEffect(() => {
    void apiClient
      .get<{ countries: CountryRow[] }>("/countries")
      .then((res) => setCountries(res.countries))
      .catch(() => setCountries([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["builder", "Visual Pathway Builder"],
          ["countries", "Countries & Authorities"],
          ["student-pathways", "Student Pathway Management"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === key
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "builder" && <PathwayBuilderFlow />}

      {tab === "countries" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-4">
          <div className="flex items-center gap-2 text-[#38BDF8]">
            <Globe2 className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Configured Destination Countries &amp; Licensing Authorities ({countries.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {countries.map((c) => (
              <div
                key={c.code}
                className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1.5"
              >
                <div className="flex justify-between">
                  <strong className="text-sm text-white">{c.name}</strong>
                  <span className="font-mono text-[#D4AF37]">{c.authorityCode}</span>
                </div>
                <p className="text-slate-300">{c.authorityName}</p>
                <p className="text-[11px] text-slate-400">Timeline: {c.processingTimeline}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "student-pathways" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Route className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Individual Student Pathway Customisation
            </h2>
          </div>
          <p className="text-slate-300">
            Inspect or customise an individual candidate&apos;s stage statuses, mentor assignments, and regulatory milestones directly inside their 360° CRM dossier.
          </p>
          <Link
            href="/admin/crm/"
            className="btn-gold inline-flex rounded-xl px-4 py-2 font-semibold"
          >
            Open Student 360° CRM →
          </Link>
        </div>
      )}
    </div>
  );
}

export default function AdminPathwaysPage() {
  return (
    <AdminPortalShell
      title="Pathway Builder & Countries"
      subtitle="XYFlow Stage Editor, Regulatory Authorities & Version Publishing"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading pathways...</div>}>
        <AdminPathwaysContent />
      </Suspense>
    </AdminPortalShell>
  );
}
