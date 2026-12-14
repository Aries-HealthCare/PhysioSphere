"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { trackRegistrationFunnelEvent } from "@/lib/analytics";

interface VerifyEmailResponse {
  verified: boolean;
  studentId: string;
  redirectTo: string;
  message: string;
}

function VerifyEmailClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialToken = searchParams.get("token") || "";
  const initialEmail = searchParams.get("email") || "";

  const [token, setToken] = useState(initialToken);
  const [resendEmail, setResendEmail] = useState(initialEmail);
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">(
    initialToken ? "verifying" : "idle"
  );
  const [result, setResult] = useState<VerifyEmailResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const runVerification = async (targetToken: string) => {
    if (!targetToken.trim()) return;
    setStatus("verifying");
    setErrorMessage(null);
    try {
      const res = await apiClient.post<VerifyEmailResponse>(
        "/auth/verify-email",
        { token: targetToken.trim() },
        { skipAuth: true }
      );
      setResult(res);
      setStatus("success");
      trackRegistrationFunnelEvent("student_email_verified", {
        originatingPage: "/verify-email/",
        label: "email_verification_success",
      });
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : "Verification failed. Please request a fresh verification link."
      );
    }
  };

  useEffect(() => {
    if (initialToken) {
      void runVerification(initialToken);
    }
  }, [initialToken]);

  const handleResend = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResendMessage(null);
    setResending(true);
    try {
      const res = await apiClient.post<{ message: string }>(
        "/auth/resend-verification",
        { email: resendEmail.trim().toLowerCase() },
        { skipAuth: true }
      );
      setResendMessage({ tone: "success", text: res.message });
    } catch (err) {
      setResendMessage({
        tone: "error",
        text:
          err instanceof ApiClientError ? err.message : "Could not resend verification email.",
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="glass-obsidian mx-auto max-w-xl rounded-3xl p-8 text-center">
      {status === "verifying" && (
        <div className="flex flex-col items-center gap-4 py-6">
          <Loader2 className="h-10 w-10 animate-spin text-[#38BDF8]" />
          <p className="text-sm text-slate-200">
            Verifying your email address and activating your Student ID…
          </p>
        </div>
      )}

      {status === "success" && result && (
        <div className="space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#FAFAFC]">
            Email Verified
          </h1>
          <p className="text-sm leading-relaxed text-emerald-200">
            {result.message}
          </p>
          {result.studentId && (
            <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#071426] p-4">
              <p className="text-xs font-semibold text-[#D4AF37] uppercase">
                Active PhysioSphere Student ID
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#38BDF8]">
                {result.studentId}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => router.push(result.redirectTo || "/login/")}
            className="btn-gold inline-flex w-full items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold"
          >
            Continue to Login
          </button>
        </div>
      )}

      {(status === "idle" || status === "error") && (
        <div className="space-y-6 text-left">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#FAFAFC]">
              Verify Your Email Address
            </h1>
            <p className="mt-2 text-xs text-slate-300">
              Paste your verification token below or request a new verification email if your link expired.
            </p>
          </div>

          {errorMessage && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/50 bg-rose-950/50 p-3.5 text-xs text-rose-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-3">
            <label htmlFor="verify-token" className="block text-xs font-semibold text-slate-200 uppercase">
              Verification Token
            </label>
            <input
              id="verify-token"
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste verification token"
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void runVerification(token)}
              className="btn-gold w-full rounded-xl px-5 py-3 text-sm font-semibold"
            >
              Verify &amp; Activate Student ID
            </button>
          </div>

          <form onSubmit={handleResend} className="space-y-3 border-t border-white/10 pt-5">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8] uppercase">
              <Mail className="h-4 w-4" />
              <span>Resend Verification Email</span>
            </p>
            <input
              type="email"
              required
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={resending}
              className="btn-cerulean inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
            >
              {resending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>{resending ? "Sending Verification Link..." : "Send Fresh Verification Link"}</span>
            </button>
            {resendMessage && (
              <p
                className={`text-xs ${
                  resendMessage.tone === "success" ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {resendMessage.text}
              </p>
            )}
          </form>

          <p className="text-center text-xs text-slate-400">
            <Link href="/login/" className="text-[#FFE5A0] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <PageShell
      currentPath="/verify-email/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Verify Email", path: "/verify-email/" },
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
          <VerifyEmailClient />
        </Suspense>
      </section>
    </PageShell>
  );
}
