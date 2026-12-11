"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Route } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  StudentPathwayFlow,
  type StudentStageNodeData,
} from "@/components/pathways/StudentPathwayFlow";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface PathwayApiPayload {
  pathway: {
    name: string;
    countryCode: string;
    authorityCode: string;
    templateVersion: number;
    scopeLimitationNote: string;
    stages: StudentStageNodeData[];
    dependencies: { fromStageKey: string; toStageKey: string; condition?: string }[];
  };
  progressByDomain: {
    category: string;
    label: string;
    total: number;
    completed: number;
    percentage: number;
  }[];
}

function JourneyContent() {
  const [data, setData] = useState<PathwayApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notAssignedMessage, setNotAssignedMessage] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<PathwayApiPayload>("/pathways/me")
      .then((res) => setData(res))
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 404) {
          setNotAssignedMessage(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-obsidian rounded-3xl p-8 text-center">
        <Route className="mx-auto h-10 w-10 text-[#D4AF37]" />
        <h1 className="mt-3 font-serif text-2xl font-semibold text-white">
          No Active Licensing Pathway Assigned Yet
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          {notAssignedMessage || "Select your target country to initialize your interactive pathway."}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/student/countries/" className="btn-gold rounded-xl px-5 py-2.5 text-xs font-semibold">
            Explore &amp; Select Country
          </Link>
          <Link href="/student/consultation/" className="btn-cerulean rounded-xl px-5 py-2.5 text-xs font-semibold">
            Country Selection Guidance
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
          {data.pathway.countryCode} · {data.pathway.authorityCode} (Template v{data.pathway.templateVersion})
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
          {data.pathway.name}
        </h1>
        {data.pathway.scopeLimitationNote && (
          <p className="mt-2 rounded-xl border border-amber-300/30 bg-amber-950/25 p-3 text-xs text-amber-100">
            {data.pathway.scopeLimitationNote}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {data.progressByDomain.map((p) => (
          <div key={p.category} className="glass-obsidian rounded-2xl p-3.5 text-xs">
            <p className="font-semibold text-slate-200">{p.label}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#38BDF8]">
              {p.percentage}% ({p.completed}/{p.total})
            </p>
          </div>
        ))}
      </div>

      <StudentPathwayFlow
        stages={data.pathway.stages}
        dependencies={data.pathway.dependencies}
      />
    </div>
  );
}

export default function StudentJourneyPage() {
  return (
    <PageShell
      currentPath="/student/journey/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "My Career Journey", path: "/student/journey/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <JourneyContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
