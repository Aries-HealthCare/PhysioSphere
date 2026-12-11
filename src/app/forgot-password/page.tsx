"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      const res = await apiClient.post<{ message: string }>(
        "/auth/forgot-password",
        { email: email.trim().toLowerCase() },
        { skipAuth: true }
      );
      setMessage(res.message);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not process request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell
      currentPath="/forgot-password/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Forgot Password", path: "/forgot-password/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-obsidian mx-auto max-w-md rounded-3xl p-8">
          <h1 className="font-serif text-2xl font-semibold text-white">
            Reset Your Password
          </h1>
          <p className="mt-2 text-xs text-slate-300">
            Enter your registered email address and we will send a secure single-use reset link.
          </p>

          {message ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-emerald-400/40 bg-emerald-950/40 p-4 text-xs text-emerald-100">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{message}</span>
              </div>
              <Link href="/reset-password/" className="inline-block font-semibold text-[#38BDF8] hover:underline">
                Already have a reset token? Enter it here →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <p className="rounded-xl border border-rose-400/40 bg-rose-950/50 p-3 text-xs text-rose-100">
                  {error}
                </p>
              )}
              <div>
                <label htmlFor="fp-email" className="block text-xs font-semibold text-slate-200 uppercase">
                  Email Address
                </label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                <span>Send Reset Link</span>
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-xs text-slate-400">
            <Link href="/login/" className="text-[#FFE5A0] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
