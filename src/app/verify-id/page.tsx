"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface PublicVerifyPayload {
  valid: boolean;
  studentId: string;
  displayName: string;
  verificationStatus: string;
  targetDestination: string;
  targetExam: string | null;
  memberSince: string;
  disclaimer: string;
}

function VerifyIdClient() {
  const params = useSearchParams();
  const code = params.get("code") || "";
  const [data, setData] = useState<PublicVerifyPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(code));

  useEffect(() => {
    if (!code) {
      setLoading(false);
      return;
    }
    apiClient
      .get<PublicVerifyPayload>(`/public/verify-student-id/${encodeURIComponent(code)}`, {
        skipAuth: true,
      })
      .then((res) => setData(res))
      .catch((err) =>
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Verification record could not be confirmed."
        )
      )
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <div className="glass-obsidian mx-auto max-w-lg rounded-3xl p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#FFE5A0]">
        <ShieldCheck className="h-7 w-7" />
      </div>
      <h1 className="mt-4 font-serif text-2xl font-semibold text-white">
        PhysioSphere Student ID Verification
      </h1>

      {loading && (
        <div className="mt-6 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
        </div>
      )}

      {!loading && !code && (
        <p className="mt-4 text-sm text-slate-300">
          Scan a PhysioSphere Digital Student ID QR code to verify membership status.
        </p>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-400/50 bg-rose-950/50 p-4 text-left text-xs text-rose-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {data && (
        <div className="mt-6 space-y-4 text-left">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Active PhysioSphere Educational Membership Confirmed</span>
          </div>

          <div className="space-y-2 rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs text-slate-300">
            <p>
              <strong className="text-white">Student Name:</strong> {data.displayName}
            </p>
            <p>
              <strong className="text-white">Student ID:</strong>{" "}
              <span className="font-mono text-[#38BDF8]">{data.studentId}</span>
            </p>
            <p>
              <strong className="text-white">Account Status:</strong> {data.verificationStatus}
            </p>
            <p>
              <strong className="text-white">Target Pathway:</strong> {data.targetDestination}
            </p>
            <p>
              <strong className="text-white">Member Since:</strong>{" "}
              {new Date(data.memberSince).toLocaleDateString()}
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">{data.disclaimer}</p>
        </div>
      )}
    </div>
  );
}

export default function VerifyIdPage() {
  return (
    <PageShell
      currentPath="/verify-id/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Verify Student ID", path: "/verify-id/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-16 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
            </div>
          }
        >
          <VerifyIdClient />
        </Suspense>
      </section>
    </PageShell>
  );
}
