"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Route } from "lucide-react";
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
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "var(--ps-blue)" }} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="ps-card rounded-2xl p-8 text-center">
        <Route className="mx-auto h-10 w-10" style={{ color: "var(--ps-accent)" }} />
        <h1 className="mt-3 font-serif text-2xl font-semibold" style={{ color: "var(--ps-text)" }}>
          No Active Licensing Pathway Assigned Yet
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--ps-text-muted)" }}>
          {notAssignedMessage || "Select your target country to initialize your interactive pathway."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/student/countries/" className="ps-btn-accent rounded-xl px-5 py-2.5 text-xs font-semibold">
            Explore &amp; Select Country
          </Link>
          <Link href="/student/consultation/" className="ps-btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold">
            Country Selection Guidance
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="ps-card rounded-2xl p-5">
        <p
          className="text-xs font-bold tracking-[0.2em] uppercase"
          style={{ color: "var(--ps-accent)" }}
        >
          {data.pathway.countryCode} · {data.pathway.authorityCode} (Template v{data.pathway.templateVersion})
        </p>
        <h1
          className="mt-1 font-serif text-2xl font-semibold sm:text-3xl"
          style={{ color: "var(--ps-text)" }}
        >
          {data.pathway.name}
        </h1>
        {data.pathway.scopeLimitationNote && (
          <p
            className="mt-3 rounded-xl border p-3 text-xs"
            style={{
              borderColor: "var(--ps-amber)",
              background: "var(--ps-amber-soft)",
              color: "var(--ps-text)",
            }}
          >
            {data.pathway.scopeLimitationNote}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {data.progressByDomain.map((p) => (
          <div key={p.category} className="ps-card rounded-2xl p-3.5 text-xs">
            <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
              {p.label}
            </p>
            <p className="mt-1 font-mono text-base font-bold" style={{ color: "var(--ps-blue)" }}>
              {p.percentage}% ({p.completed}/{p.total})
            </p>
          </div>
        ))}
      </div>

      <StudentPathwayFlow
        stages={data.pathway.stages}
        dependencies={data.pathway.dependencies}
        countryCode={data.pathway.countryCode}
        authorityCode={data.pathway.authorityCode}
        pathwayName={data.pathway.name}
      />
    </div>
  );
}

export default function StudentJourneyPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Flight to Your Future"
        subtitle="Sequential international physiotherapy licensing journey and verified milestones"
      >
        <JourneyContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
