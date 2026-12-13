"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCcw, ShieldCheck, Sliders } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { EmptyState, ErrorState, PortalCard, TableSkeleton } from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface ExamProfileRow {
  _id?: string;
  examCategory: string;
  countryCode: string;
  authorityCode: string;
  displayName: string;
  layoutProfile: string;
  totalQuestions: number;
  totalDurationSeconds: number;
  allowBackNavigation?: boolean;
  allowQuestionTimerVisibility?: boolean;
  allowFlagging?: boolean;
  allowElimination?: boolean;
  isOfficialPracticeDisclaimer?: string;
}

export default function AdminExamConfigurationsPage() {
  const [profiles, setProfiles] = useState<ExamProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ profiles: ExamProfileRow[] }>("/examinations/profiles");
      setProfiles(res.profiles || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load examination profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  return (
    <AdminPortalShell
      title="Exam Configurations"
      subtitle="Independent Examination Profiles, Timing Rules, Navigation & Interface Blueprints"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Examination Configuration Profiles ({profiles.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Each licensing examination maintains independent CBT rules, section timers, and layouts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/exams/?tab=builder" className="ps-btn-accent rounded-xl px-4 py-2 text-xs font-semibold">
              Open Examination Builder →
            </Link>
            <button
              type="button"
              onClick={() => void loadProfiles()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && <ErrorState message={error} onRetry={() => void loadProfiles()} />}

        {loading ? (
          <PortalCard>
            <TableSkeleton rows={5} />
          </PortalCard>
        ) : profiles.length === 0 ? (
          <EmptyState
            title="No examination profiles found"
            description="Seed or configure examination profiles in the backend to manage NPTE, CPTE, APC, DHA, DOH, and MOHAP rules."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {profiles.map((p) => (
              <PortalCard key={p.examCategory} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{ backgroundColor: "var(--ps-blue-soft)", color: "var(--ps-blue)" }}
                    >
                      <Sliders className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold" style={{ color: "var(--ps-text-primary)" }}>
                        {p.displayName || p.examCategory}
                      </h2>
                      <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        {p.countryCode} · {p.authorityCode} · <code className="font-mono">{p.layoutProfile}</code>
                      </p>
                    </div>
                  </div>
                  <StatusBadge status="active" customLabel={p.examCategory} />
                </div>

                <div
                  className="grid grid-cols-2 gap-2 rounded-xl border p-3 text-xs"
                  style={{ backgroundColor: "var(--ps-surface-muted)", borderColor: "var(--ps-border)" }}
                >
                  <div>
                    <span className="block text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Questions
                    </span>
                    <strong className="tabular-nums">{p.totalQuestions}</strong>
                  </div>
                  <div>
                    <span className="block text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Duration
                    </span>
                    <strong className="tabular-nums">
                      {Math.round((p.totalDurationSeconds || 0) / 60)} min
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="ps-card-muted rounded-full px-2.5 py-0.5">
                    Back Nav: {p.allowBackNavigation === false ? "Locked" : "Allowed"}
                  </span>
                  <span className="ps-card-muted rounded-full px-2.5 py-0.5">
                    Flagging: {p.allowFlagging === false ? "Off" : "On"}
                  </span>
                  <span className="ps-card-muted rounded-full px-2.5 py-0.5">
                    Elimination: {p.allowElimination === false ? "Off" : "On"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--ps-emerald)" }} />
                  <span>Discreet PhysioSphere Practice Simulation profile</span>
                </div>
              </PortalCard>
            ))}
          </div>
        )}
      </div>
    </AdminPortalShell>
  );
}
