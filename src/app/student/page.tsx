"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Compass,
  Globe2,
  LogOut,
  MonitorSmartphone,
  Shield,
  Trash2,
  UserCheck,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

interface SessionItem {
  id: string;
  userAgent: string;
  ipAddress: string;
  createdAt: string;
  expiresAt: string;
}

function StudentPortalContent() {
  const { user, studentProfile, logout, logoutAll } = useAuth();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  const loadSessions = async () => {
    setLoadingSessions(true);
    try {
      const res = await apiClient.get<{ sessions: SessionItem[] }>("/auth/sessions");
      setSessions(res.sessions);
    } catch {
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    void loadSessions();
  }, []);

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await apiClient.delete(`/auth/sessions/${sessionId}`);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch {
      // Ignore transient errors
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="glass-sapphire-card flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <BadgeCheck className="h-3.5 w-3.5" />
            <span>Verified Student Account</span>
          </span>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-white sm:text-3xl">
            Welcome, {studentProfile?.fullName || user?.email}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Student ID:{" "}
            <strong className="font-mono text-[#38BDF8]">
              {studentProfile?.studentId || "Pending"}
            </strong>{" "}
            · Residential Country: {studentProfile?.residentialCountry || "—"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/student/profile/" className="btn-gold rounded-xl px-5 py-2.5 text-xs font-semibold">
            My Profile &amp; ID Card
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="glass-obsidian rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Globe2 className="h-5 w-5" />
            <h2 className="text-sm font-semibold text-white">Target Destination</h2>
          </div>
          {studentProfile?.destinationDecision === "decided" ? (
            <div className="mt-4 space-y-1.5 text-sm text-slate-300">
              <p>
                Country:{" "}
                <strong className="text-white">{studentProfile.targetCountryCode}</strong>
              </p>
              <p>
                Authority:{" "}
                <strong className="text-[#38BDF8]">
                  {studentProfile.targetAuthorityCode || "Assigned"}
                </strong>
              </p>
              <p>
                Target Exam:{" "}
                <strong className="text-white">
                  {studentProfile.targetExamCode || "Registration Pathway"}
                </strong>
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3 text-xs text-slate-300">
              <p>
                Destination status: <strong className="text-[#FFE5A0]">Not Decided</strong>
              </p>
              <Link
                href="/country-comparison/"
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Compare Countries</span>
              </Link>
            </div>
          )}
        </div>

        <div className="glass-obsidian rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#38BDF8]">
            <UserCheck className="h-5 w-5" />
            <h2 className="text-sm font-semibold text-white">Account Security</h2>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-300">
            Email verification activates your educational membership account. Academic credentials and licensing documents will be reviewed in the Document Vault.
          </p>
          <button
            type="button"
            onClick={() => void logoutAll()}
            className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
          >
            Sign Out All Devices
          </button>
        </div>

        <div className="glass-obsidian rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Shield className="h-5 w-5" />
            <h2 className="text-sm font-semibold text-white">Next Milestone Modules</h2>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-300">
            Authenticated foundation active. Upcoming modules: Interactive 3D Digital ID, Visual Licensing Pathway Engine, Private Document Vault, and 6 Authentic Mock Exam Interfaces.
          </p>
        </div>
      </div>

      <div className="glass-obsidian rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MonitorSmartphone className="h-5 w-5 text-[#38BDF8]" />
            <h2 className="text-base font-semibold text-white">Active Sessions</h2>
          </div>
          <span className="text-xs text-slate-400">{sessions.length} active</span>
        </div>

        {loadingSessions ? (
          <p className="mt-4 text-xs text-slate-400">Loading active sessions…</p>
        ) : sessions.length === 0 ? (
          <p className="mt-4 text-xs text-slate-400">No active refresh sessions recorded.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#071426] p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium text-slate-200">{s.userAgent}</p>
                  <p className="text-slate-400">
                    IP: {s.ipAddress} · Started: {new Date(s.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRevokeSession(s.id)}
                  className="inline-flex items-center gap-1 self-start rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10 sm:self-center"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Revoke</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentPortalPage() {
  return (
    <PageShell
      currentPath="/student/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-12 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalContent />
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
