"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  MonitorSmartphone,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { useAuth } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface SessionItem {
  id: string;
  userAgent: string;
  ipAddress: string;
  createdAt: string;
}

function SettingsContent() {
  const { user, studentProfile, refreshProfile, logoutAll } = useAuth();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [marketingConsent, setMarketingConsent] = useState(
    Boolean(studentProfile?.marketingConsent)
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiClient
      .get<{ sessions: SessionItem[] }>("/auth/sessions")
      .then((res) => setSessions(res.sessions))
      .catch(() => setSessions([]));
  }, []);

  const handleToggleMarketing = async () => {
    const nextVal = !marketingConsent;
    setFeedback(null);
    setError(null);
    try {
      await apiClient.patch("/students/me/profile", { marketingConsent: nextVal });
      setMarketingConsent(nextVal);
      await refreshProfile();
      setFeedback("Communication preferences updated.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not update preference.");
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post("/auth/forgot-password", { email: user.email }, { skipAuth: true });
      setFeedback(`Password reset instructions sent to ${user.email}.`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not send reset email.");
    }
  };

  const handleRevokeSession = async (id: string) => {
    await apiClient.delete(`/auth/sessions/${id}`).catch(() => {});
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
          Security &amp; Preferences
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
          Account Settings
        </h1>
        <p className="mt-1 text-xs text-slate-300">
          Manage your active device sessions, security recovery, and educational communications.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/30 p-4 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Account Security Controls */}
        <div className="glass-obsidian space-y-4 rounded-3xl border border-white/10 p-6 text-xs">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-[#D4AF37]" /> Authentication &amp; Recovery
          </h2>

          <div className="rounded-2xl border border-white/10 bg-[#071426]/65 p-4">
            <p className="text-[11px] text-slate-400">Signed-in Account</p>
            <p className="mt-0.5 font-semibold text-white">{user?.email}</p>
            <p className="mt-1 font-mono text-[11px] text-[#38BDF8]">
              {studentProfile?.studentId}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#071426]/65 p-4">
            <div>
              <p className="font-semibold text-white">Password Management</p>
              <p className="text-[11px] text-slate-400">
                Receive a secure single-use password reset link via verified email.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handlePasswordReset()}
              className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
            >
              <KeyRound className="h-3.5 w-3.5" /> Send Reset Link
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#071426]/65 p-4">
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-white">
                <Mail className="h-3.5 w-3.5 text-[#38BDF8]" /> Educational Updates Consent
              </p>
              <p className="text-[11px] text-slate-400">
                Receive scholarship announcements, exam date advisories, and batch alerts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleToggleMarketing()}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold ${
                marketingConsent
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                  : "bg-white/10 text-slate-300 border border-white/15"
              }`}
            >
              {marketingConsent ? "Subscribed" : "Transactional Only"}
            </button>
          </div>
        </div>

        {/* Active Device Sessions */}
        <div className="glass-obsidian space-y-4 rounded-3xl border border-white/10 p-6 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-white">
              <MonitorSmartphone className="h-4 w-4 text-[#38BDF8]" /> Active Device Sessions (
              {sessions.length})
            </h2>
            <button
              type="button"
              onClick={() => void logoutAll()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-950/30 px-3 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-950/60"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout All Devices
            </button>
          </div>

          <div className="space-y-2.5">
            {sessions.length === 0 ? (
              <p className="text-slate-400">Current session is active.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#071426]/65 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {s.userAgent || "Web Browser Session"}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      IP: {s.ipAddress || "Private"} · Started{" "}
                      {new Date(s.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRevokeSession(s.id)}
                    aria-label="Revoke session"
                    className="rounded-lg border border-white/15 p-2 text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentSettingsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Account Settings"
        subtitle="Manage active device sessions, communication preferences, and security recovery"
      >
        <SettingsContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
