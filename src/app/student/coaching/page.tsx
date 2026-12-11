"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, GraduationCap, Loader2, Users } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

interface CoachingSession {
  _id?: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  topic: string;
  status: string;
}

interface CoachingProgramme {
  _id: string;
  code: string;
  title: string;
  examCategory: string;
  description: string;
  scheduleSummary: string;
  isEnrolled?: boolean;
  enrolledCount?: number;
  sessions: CoachingSession[];
}

function CoachingContent() {
  const [programmes, setProgrammes] = useState<CoachingProgramme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<{ programmes: CoachingProgramme[] }>("/coaching")
      .then((res) => setProgrammes(res.programmes))
      .catch(() => setProgrammes([]))
      .finally(() => setLoading(false));
  }, []);

  const enrolled = programmes.filter((p) => p.isEnrolled);
  const catalogue = programmes.filter((p) => !p.isEnrolled);

  if (loading) {
    return (
      <div className="flex min-h-[35vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Faculty-Led Live Preparation
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              My Coaching Programme
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Live clinical reasoning workshops, blueprint walkthroughs, and cohort schedules assigned to your account.
            </p>
          </div>
          <Link
            href="/student/appointments/"
            className="btn-cerulean inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>1-on-1 Appointments</span>
          </Link>
        </div>
      </div>

      {/* Enrolled Programmes */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-semibold text-white">
          Enrolled Cohorts ({enrolled.length})
        </h2>
        {enrolled.length === 0 ? (
          <div className="glass-obsidian rounded-3xl border border-white/10 p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-[#38BDF8]" />
            <p className="mt-3 text-sm font-semibold text-white">
              You are not currently enrolled in a live coaching cohort.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Explore available preparation packs or book a 1-on-1 mentor session below.
            </p>
            <Link
              href="/student/packages/"
              className="btn-gold mt-4 inline-block rounded-xl px-5 py-2 text-xs font-semibold"
            >
              Explore Coaching Packages →
            </Link>
          </div>
        ) : (
          enrolled.map((prog) => (
            <div
              key={prog._id}
              className="glass-obsidian rounded-3xl border border-[#D4AF37]/30 p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
                      <CheckCircle2 className="mr-1 inline h-3 w-3" />
                      Enrolled
                    </span>
                    <span className="rounded-full bg-[#163D73] px-2.5 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
                      {prog.examCategory}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-white">
                    {prog.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">{prog.description}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#071426] px-4 py-2 text-xs">
                  <p className="text-[10px] font-bold text-[#D4AF37] uppercase">Schedule</p>
                  <p className="mt-0.5 text-white">{prog.scheduleSummary}</p>
                </div>
              </div>

              {prog.sessions.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                  <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Cohort Sessions ({prog.sessions.length})
                  </p>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {prog.sessions.map((s, idx) => (
                      <div
                        key={s._id || idx}
                        className="rounded-2xl border border-white/10 bg-[#071426]/65 p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">{s.title}</span>
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase text-[#7DD3FC]">
                            {s.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-300">{s.topic}</p>
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock className="h-3 w-3 text-[#D4AF37]" />
                          {new Date(s.scheduledAt).toLocaleString()} ({s.durationMinutes} min)
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Other Available Programmes */}
      {catalogue.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-serif text-lg font-semibold text-white">
            Available PhysioSphere Coaching Cohorts
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {catalogue.map((prog) => (
              <div
                key={prog._id}
                className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-5 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-[#38BDF8]">
                      {prog.code}
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                      {prog.examCategory}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-semibold text-white">
                    {prog.title}
                  </h3>
                  <p className="mt-1 text-slate-300">{prog.description}</p>
                  <p className="mt-2 text-[11px] text-[#FFE5A0]">
                    <GraduationCap className="mr-1 inline h-3.5 w-3.5" />
                    {prog.scheduleSummary}
                  </p>
                </div>
                <Link
                  href="/student/packages/"
                  className="btn-cerulean mt-4 inline-block w-fit rounded-xl px-4 py-2 text-[11px] font-semibold"
                >
                  View Enrolment Options →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudentCoachingPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="My Coaching Programme"
        subtitle="Active clinical coaching cohorts, live workshops, and exam training schedules"
      >
        <CoachingContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
