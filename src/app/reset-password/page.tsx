"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [token, setToken] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiClient.post(
        "/auth/reset-password",
        { token: token.trim(), password, confirmPassword },
        { skipAuth: true }
      );
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not reset password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-obsidian mx-auto max-w-md rounded-3xl p-8">
      <h1 className="font-serif text-2xl font-semibold text-white">
        Set a New Password
      </h1>

      {done ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-950/40 p-4 text-xs text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>Your password has been updated and all previous sessions have been signed out.</span>
          </div>
          <button
            type="button"
            onClick={() => router.push("/login/")}
            className="btn-gold w-full rounded-xl px-6 py-3 text-sm font-semibold"
          >
            Sign In with New Password
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-950/50 p-3 text-xs text-rose-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label htmlFor="rp-token" className="block text-xs font-semibold text-slate-200 uppercase">
              Reset Token
            </label>
            <input
              id="rp-token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="rp-pass" className="block text-xs font-semibold text-slate-200 uppercase">
              New Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="rp-pass"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 pr-11 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide new password" : "Show new password"}
                className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              At least 10 characters with uppercase, lowercase, number, and symbol.
            </p>
          </div>
          <div>
            <label htmlFor="rp-confirm" className="block text-xs font-semibold text-slate-200 uppercase">
              Confirm Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="rp-confirm"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 pr-11 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-white"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            <span>Update Password</span>
          </button>
          <p className="text-center text-xs text-slate-400">
            <Link href="/login/" className="text-[#FFE5A0] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <PageShell
      currentPath="/reset-password/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Reset Password", path: "/reset-password/" },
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
          <ResetPasswordClient />
        </Suspense>
      </section>
    </PageShell>
  );
}
