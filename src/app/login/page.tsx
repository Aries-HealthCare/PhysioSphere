"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, LogIn, Mail, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { useAuth, type AuthSessionPayload } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";

type LoginResponse =
  | (AuthSessionPayload & { mfaRequired?: false })
  | {
      mfaRequired: true;
      mfaSetupRequired: boolean;
      mfaToken: string;
      message: string;
    };

function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { setSessionFromAuth } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  // MFA states
  const [mfaStep, setMfaStep] = useState<"none" | "setup" | "challenge">("none");
  const [mfaToken, setMfaToken] = useState("");
  const [mfaQrUrl, setMfaQrUrl] = useState("");
  const [mfaSecretManual, setMfaSecretManual] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [pendingRedirect, setPendingRedirect] = useState<string>("/admin/");

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorCode(null);
    setErrorMessage(null);
    setResendFeedback(null);

    try {
      const res = await apiClient.post<LoginResponse>(
        "/auth/login",
        { email: email.trim().toLowerCase(), password },
        { skipAuth: true }
      );

      if ("mfaRequired" in res && res.mfaRequired) {
        setMfaToken(res.mfaToken);
        if (res.mfaSetupRequired) {
          const setup = await apiClient.post<{
            qrDataUrl: string;
            secretManual: string;
          }>("/auth/mfa/setup", { mfaToken: res.mfaToken }, { skipAuth: true });
          setMfaQrUrl(setup.qrDataUrl);
          setMfaSecretManual(setup.secretManual);
          setMfaStep("setup");
        } else {
          setMfaStep("challenge");
        }
        return;
      }

      const authPayload = res as AuthSessionPayload;
      setSessionFromAuth(authPayload);
      const target =
        nextPath && nextPath.startsWith("/")
          ? nextPath
          : authPayload.redirectTo ||
            (authPayload.user.accountType === "admin" ? "/admin/" : "/student/");
      router.push(target);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorCode(err.code);
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Sign-in failed. Please verify your network connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyMfa = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      if (mfaStep === "setup") {
        const res = await apiClient.post<
          AuthSessionPayload & { recoveryCodes: string[] }
        >(
          "/auth/mfa/verify-setup",
          { mfaToken, code: mfaCode.trim() },
          { skipAuth: true }
        );
        setSessionFromAuth(res);
        setRecoveryCodes(res.recoveryCodes);
        setPendingRedirect(nextPath && nextPath.startsWith("/") ? nextPath : "/admin/");
      } else {
        const res = await apiClient.post<AuthSessionPayload>(
          "/auth/mfa/verify-login",
          { mfaToken, code: mfaCode.trim() },
          { skipAuth: true }
        );
        setSessionFromAuth(res);
        router.push(nextPath && nextPath.startsWith("/") ? nextPath : "/admin/");
      }
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Invalid MFA verification code."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setResendFeedback({
        tone: "error",
        text: "Please enter your registered email address first.",
      });
      return;
    }
    setResendingVerification(true);
    setResendFeedback(null);
    try {
      const res = await apiClient.post<{ message: string }>(
        "/auth/resend-verification",
        { email: cleanEmail },
        { skipAuth: true }
      );
      setResendFeedback({
        tone: "success",
        text:
          res.message ||
          "A fresh verification link has been sent to your email address.",
      });
    } catch (err) {
      setResendFeedback({
        tone: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Unable to send verification email right now.",
      });
    } finally {
      setResendingVerification(false);
    }
  };

  if (recoveryCodes) {
    return (
      <div className="glass-obsidian mx-auto max-w-lg rounded-3xl p-8">
        <div className="flex items-center gap-2 text-[#D4AF37]">
          <ShieldCheck className="h-6 w-6" />
          <h1 className="font-serif text-2xl font-semibold text-white">
            Save Your MFA Recovery Codes
          </h1>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          Store these single-use backup codes safely. They will not be displayed again.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl border border-[#D4AF37]/40 bg-[#071426] p-4 font-mono text-xs text-[#38BDF8]">
          {recoveryCodes.map((code) => (
            <div key={code}>{code}</div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => router.push(pendingRedirect)}
          className="btn-gold mt-6 w-full rounded-xl px-6 py-3 text-sm font-semibold"
        >
          Proceed to Admin Portal
        </button>
      </div>
    );
  }

  return (
    <div className="glass-obsidian mx-auto max-w-md rounded-3xl p-8 shadow-2xl">
      <div className="text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
          PhysioSphere Portal Access
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#FAFAFC]">
          {mfaStep === "none"
            ? "Sign In"
            : mfaStep === "setup"
            ? "Set Up Admin MFA"
            : "Two-Factor Verification"}
        </h1>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-rose-400/50 bg-rose-950/50 p-3.5 text-xs text-rose-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{errorMessage}</span>
          </div>
          {errorCode === "EMAIL_NOT_VERIFIED" && (
            <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-rose-400/25 pt-2.5">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendingVerification}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/50 bg-[#071426] px-3 py-1.5 text-xs font-semibold text-[#7DD3FC] transition-colors hover:bg-[#102B50] disabled:opacity-60"
              >
                {resendingVerification ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Mail className="h-3.5 w-3.5" />
                )}
                <span>
                  {resendingVerification
                    ? "Sending Verification Link..."
                    : "Resend Verification Link"}
                </span>
              </button>
              <Link
                href={
                  email.trim()
                    ? `/verify-email/?email=${encodeURIComponent(email.trim().toLowerCase())}`
                    : "/verify-email/"
                }
                className="text-xs font-medium text-[#FFE5A0] hover:underline"
              >
                Enter Verification Token →
              </Link>
            </div>
          )}
          {resendFeedback && (
            <p
              className={`mt-2 flex items-center gap-1.5 font-medium ${
                resendFeedback.tone === "success" ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              {resendFeedback.tone === "success" && (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{resendFeedback.text}</span>
            </p>
          )}
        </div>
      )}

      {mfaStep === "none" ? (
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-200 uppercase">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-200 uppercase">
                Password
              </label>
              <Link
                href={
                  email.trim()
                    ? `/forgot-password/?email=${encodeURIComponent(email.trim().toLowerCase())}`
                    : "/forgot-password/"
                }
                className="text-xs text-[#38BDF8] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 pr-11 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In…</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </>
            )}
          </button>

          <div className="space-y-1.5 pt-2 text-center text-xs text-slate-400">
            <p>
              New to PhysioSphere?{" "}
              <Link href="/register/" className="font-semibold text-[#FFE5A0] hover:underline">
                Create a Student Account
              </Link>
            </p>
            <p>
              Haven&apos;t verified your student email yet?{" "}
              <Link
                href={
                  email.trim()
                    ? `/verify-email/?email=${encodeURIComponent(email.trim().toLowerCase())}`
                    : "/verify-email/"
                }
                className="font-semibold text-[#38BDF8] hover:underline"
              >
                Resend verification link
              </Link>
            </p>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyMfa} className="mt-6 space-y-4">
          {mfaStep === "setup" && mfaQrUrl && (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#071426] p-4 text-center">
              <p className="mb-3 text-xs text-slate-300">
                Scan this QR code with Google Authenticator, 1Password, or Authy:
              </p>
              <img
                src={mfaQrUrl}
                alt="Admin MFA TOTP QR Code"
                className="mx-auto h-44 w-44 rounded-xl bg-white p-2"
              />
              <p className="mt-3 text-[11px] text-slate-400">
                Manual key: <code className="text-[#38BDF8]">{mfaSecretManual}</code>
              </p>
            </div>
          )}

          <div>
            <label htmlFor="mfa-code" className="block text-xs font-semibold text-slate-200 uppercase">
              {mfaStep === "setup"
                ? "6-Digit Authenticator Code"
                : "6-Digit Code or Recovery Code"}
            </label>
            <input
              id="mfa-code"
              type="text"
              required
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              placeholder="123456"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-center font-mono text-lg tracking-widest text-white focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            <span>{submitting ? "Verifying…" : "Verify & Sign In"}</span>
          </button>
        </form>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <PageShell
      currentPath="/login/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Login", path: "/login/" },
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
          <LoginClient />
        </Suspense>
      </section>
    </PageShell>
  );
}
