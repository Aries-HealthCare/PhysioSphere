"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  GraduationCap,
  Loader2,
  Users,
  Video,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

interface CoachingSession {
  _id?: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  topic: string;
  meetingUrl?: string;
  status: string;
}

interface CoachingMaterial {
  _id?: string;
  title: string;
  resourceType: string;
  url: string;
  description: string;
}

interface CoachingAssignment {
  _id?: string;
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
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
  materials?: CoachingMaterial[];
  assignments?: CoachingAssignment[];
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
        <Loader2 className="h-8 w-8 animate-spin text-[var(--ps-blue)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="ps-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--ps-accent)] uppercase">
              Faculty-Led Live Preparation
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ps-text-primary)]">
              My Coaching Classes, Materials &amp; Assignments
            </h1>
            <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
              Live clinical reasoning workshops, professor study resources, and cohort assignments.
            </p>
          </div>
          <Link
            href="/student/appointments/"
            className="ps-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>1-on-1 Appointments</span>
          </Link>
        </div>
      </div>

      {/* Enrolled Programmes */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
          Enrolled Cohorts ({enrolled.length})
        </h2>
        {enrolled.length === 0 ? (
          <div className="ps-card rounded-2xl p-8 text-center">
            <Users className="mx-auto h-10 w-10 text-[var(--ps-blue)]" />
            <p className="mt-3 text-sm font-semibold text-[var(--ps-text-primary)]">
              You are not currently enrolled in a live coaching cohort.
            </p>
            <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
              Explore available preparation packs or book a 1-on-1 mentor session.
            </p>
            <Link
              href="/student/packages/"
              className="ps-btn-accent mt-4 inline-block rounded-xl px-5 py-2 text-xs font-semibold"
            >
              Explore Coaching Packages →
            </Link>
          </div>
        ) : (
          enrolled.map((prog) => (
            <div key={prog._id} className="ps-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase bg-[var(--ps-badge-emerald-bg)] text-[var(--ps-badge-emerald-text)]">
                      <CheckCircle2 className="mr-1 inline h-3 w-3" />
                      Enrolled
                    </span>
                    <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-[var(--ps-badge-blue-bg)] text-[var(--ps-badge-blue-text)]">
                      {prog.examCategory.replace(/_/g, " ")}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[var(--ps-text-primary)]">
                    {prog.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">{prog.description}</p>
                </div>
                <div className="ps-card-muted rounded-2xl px-4 py-2 text-xs">
                  <p className="text-[10px] font-bold text-[var(--ps-accent)] uppercase">Schedule</p>
                  <p className="mt-0.5 font-medium text-[var(--ps-text-primary)]">
                    {prog.scheduleSummary}
                  </p>
                </div>
              </div>

              {prog.sessions.length > 0 && (
                <div className="space-y-2 border-t border-[var(--ps-border)] pt-4">
                  <p className="text-[11px] font-bold tracking-wider text-[var(--ps-text-secondary)] uppercase">
                    Live Online Classes ({prog.sessions.length})
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {prog.sessions.map((s, idx) => (
                      <div key={s._id || idx} className="ps-card-muted rounded-2xl p-3.5 text-xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--ps-text-primary)]">
                            {s.title}
                          </span>
                          <span className="rounded-full px-2 py-0.5 text-[10px] uppercase bg-[var(--ps-badge-blue-bg)] text-[var(--ps-badge-blue-text)]">
                            {s.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ps-text-secondary)]">{s.topic}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="flex items-center gap-1 text-[11px] text-[var(--ps-text-muted)]">
                            <Clock className="h-3 w-3 text-[var(--ps-accent)]" />
                            {new Date(s.scheduledAt).toLocaleString()} ({s.durationMinutes} min)
                          </span>
                          {s.meetingUrl ? (
                            <a
                              href={s.meetingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="ps-btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-semibold"
                            >
                              <Video className="h-3 w-3" /> Join Class
                            </a>
                          ) : (
                            <span className="text-[10px] text-[var(--ps-text-muted)]">
                              Meet link synced via Calendar
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {prog.materials && prog.materials.length > 0 && (
                <div className="space-y-2 border-t border-[var(--ps-border)] pt-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--ps-text-secondary)] uppercase">
                    <BookOpen className="h-3.5 w-3.5 text-[var(--ps-blue)]" />
                    <span>Study Materials ({prog.materials.length})</span>
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {prog.materials.map((m, idx) => (
                      <div key={m._id || idx} className="ps-card-muted rounded-2xl p-3.5 text-xs flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase bg-[var(--ps-badge-gold-bg)] text-[var(--ps-badge-gold-text)]">
                            {m.resourceType}
                          </span>
                          <p className="mt-1 font-semibold text-[var(--ps-text-primary)]">{m.title}</p>
                          {m.description && (
                            <p className="mt-0.5 text-[11px] text-[var(--ps-text-secondary)]">
                              {m.description}
                            </p>
                          )}
                        </div>
                        <a
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          className="ps-btn-secondary shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          Open <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {prog.assignments && prog.assignments.length > 0 && (
                <div className="space-y-2 border-t border-[var(--ps-border)] pt-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--ps-text-secondary)] uppercase">
                    <ClipboardCheck className="h-3.5 w-3.5 text-[var(--ps-emerald)]" />
                    <span>Cohort Assignments ({prog.assignments.length})</span>
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {prog.assignments.map((a, idx) => (
                      <div key={a._id || idx} className="ps-card-muted rounded-2xl p-3.5 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <strong className="text-[var(--ps-text-primary)]">{a.title}</strong>
                          <span className="text-[10px] font-semibold text-[var(--ps-accent)]">
                            Max {a.maxScore} pts
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ps-text-secondary)]">{a.instructions}</p>
                        <p className="text-[11px] text-[var(--ps-text-muted)]">
                          Due: {new Date(a.dueDate).toLocaleString()}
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
          <h2 className="font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
            Available PhysioSphere Coaching Cohorts
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {catalogue.map((prog) => (
              <div
                key={prog._id}
                className="ps-card flex flex-col justify-between rounded-2xl p-5 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-[var(--ps-blue)]">
                      {prog.code}
                    </span>
                    <span className="rounded-full px-2 py-0.5 text-[10px] bg-[var(--ps-badge-slate-bg)] text-[var(--ps-badge-slate-text)]">
                      {prog.examCategory.replace(/_/g, " ")}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
                    {prog.title}
                  </h3>
                  <p className="mt-1 text-[var(--ps-text-secondary)]">{prog.description}</p>
                  <p className="mt-2 text-[11px] font-medium text-[var(--ps-accent)]">
                    <GraduationCap className="mr-1 inline h-3.5 w-3.5" />
                    {prog.scheduleSummary}
                  </p>
                </div>
                <Link
                  href="/student/packages/"
                  className="ps-btn-primary mt-4 inline-block w-fit rounded-xl px-4 py-2 text-[11px] font-semibold"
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
        subtitle="Active clinical coaching cohorts, live workshops, study materials & assignments"
      >
        <CoachingContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
