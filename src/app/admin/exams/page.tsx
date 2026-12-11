"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ClipboardList, Package } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface QuestionItem {
  _id: string;
  questionCode: string;
  subject: string;
  topic: string;
  approvalStatus: string;
  examCategories: string[];
}

interface PackageAdminItem {
  code: string;
  name: string;
  examCategory: string;
  status: string;
  clinicallyVerified: boolean;
  validityDays: number;
  prices: { currency: string; amountMinorUnits: number }[];
}

function AdminExamsContent() {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [packages, setPackages] = useState<PackageAdminItem[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    const [qRes, pRes] = await Promise.all([
      apiClient
        .get<{ questions: QuestionItem[] }>("/question-bank")
        .catch(() => ({ questions: [] })),
      apiClient
        .get<{ packages: PackageAdminItem[] }>("/packages/admin/all")
        .catch(() => ({ packages: [] })),
    ]);
    setQuestions(qRes.questions);
    setPackages(pRes.packages);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handlePublishPackage = async (code: string) => {
    try {
      await apiClient.patch(`/packages/${code}`, {
        clinicallyVerified: true,
        status: "published",
      });
      await loadData();
      setFeedback(`Published package ${code}.`);
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError ? err.message : "Insufficient permissions to publish."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <Link
        href="/admin/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Admin Portal</span>
      </Link>

      <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
        Question Bank &amp; Commercial Package Governance
      </h1>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-obsidian rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <ClipboardList className="h-5 w-5 text-[#38BDF8]" />
            <span>Question Bank ({questions.length})</span>
          </h2>
          <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1">
            {questions.map((q) => (
              <div
                key={q._id}
                className="rounded-xl border border-white/10 bg-[#071426] p-3 text-xs"
              >
                <div className="flex justify-between">
                  <strong className="font-mono text-[#FFE5A0]">{q.questionCode}</strong>
                  <span className="text-[#38BDF8] uppercase">{q.approvalStatus}</span>
                </div>
                <p className="mt-1 text-slate-300">
                  {q.subject} · {q.topic} ({q.examCategories.join(", ")})
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-obsidian rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Package className="h-5 w-5 text-[#D4AF37]" />
            <span>Packages &amp; Draft Pricing ({packages.length})</span>
          </h2>
          <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1">
            {packages.map((p) => (
              <div
                key={p.code}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#071426] p-3 text-xs"
              >
                <div>
                  <strong className="text-white">{p.name}</strong>
                  <p className="text-slate-400">
                    {p.status} · {p.validityDays}d ·{" "}
                    {p.prices
                      .map(
                        (pr) =>
                          `${pr.currency} ${(pr.amountMinorUnits / 100).toLocaleString()}`
                      )
                      .join(" / ")}
                  </p>
                </div>
                {p.status === "draft" && (
                  <button
                    type="button"
                    onClick={() => void handlePublishPackage(p.code)}
                    className="btn-gold shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                  >
                    Verify &amp; Publish
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminExamsPage() {
  return (
    <PageShell
      currentPath="/admin/exams/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Admin Portal", path: "/admin/" },
        { name: "Exams & Packages", path: "/admin/exams/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-12 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="admin">
          <AdminExamsContent />
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
