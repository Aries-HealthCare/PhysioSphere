"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Calendar, CheckSquare, GraduationCap, UserCheck } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient } from "@/lib/apiClient";

interface MentorRow {
  userId: string;
  email: string;
  fullName: string;
  designation: string;
  department: string;
  activeAssignedStudents: number;
  upcomingAppointments: number;
}

interface CoachingRow {
  _id: string;
  code: string;
  title: string;
  examCategory: string;
  scheduleSummary: string;
  enrolledCount: number;
  status: string;
}

interface AppointmentRow {
  _id: string;
  studentId: string;
  hostName: string;
  topic: string;
  scheduledFor: string;
  status: string;
}

function MentorshipContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "mentors");
  const [mentors, setMentors] = useState<MentorRow[]>([]);
  const [programmes, setProgrammes] = useState<CoachingRow[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [mRes, cRes, aRes] = await Promise.allSettled([
      apiClient.get<{ mentors: MentorRow[] }>("/mentors"),
      apiClient.get<{ programmes: CoachingRow[] }>("/coaching"),
      apiClient.get<{ appointments: AppointmentRow[] }>("/appointments"),
    ]);
    if (mRes.status === "fulfilled") setMentors(mRes.value.mentors);
    if (cRes.status === "fulfilled") setProgrammes(cRes.value.programmes);
    if (aRes.status === "fulfilled") setAppointments(aRes.value.appointments);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["mentors", `Mentors & Workload (${mentors.length})`],
          ["coaching", `Coaching Programmes (${programmes.length})`],
          ["appointments", `Appointments (${appointments.length})`],
          ["planner", "Study Planner Oversight"],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === k
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "mentors" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <UserCheck className="h-5 w-5 text-[#D4AF37]" />
            <span>Mentors, Counsellors &amp; Specialists ({mentors.length})</span>
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {mentors.map((m) => (
              <div
                key={m.userId}
                className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1.5"
              >
                <strong className="text-sm text-white">{m.fullName}</strong>
                <p className="text-slate-400">
                  {m.designation} · {m.department}
                </p>
                <p className="text-[11px] text-[#38BDF8]">{m.email}</p>
                <div className="flex justify-between pt-2 text-[11px] text-slate-300">
                  <span>Assigned Students: {m.activeAssignedStudents}</span>
                  <span>Upcoming Calls: {m.upcomingAppointments}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "coaching" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <GraduationCap className="h-5 w-5 text-[#38BDF8]" />
            <span>Active Coaching Cohorts ({programmes.length})</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {programmes.map((p) => (
              <div
                key={p._id}
                className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1"
              >
                <div className="flex justify-between">
                  <span className="font-mono text-[#D4AF37]">{p.code}</span>
                  <span className="text-emerald-300 uppercase">{p.status}</span>
                </div>
                <strong className="text-sm text-white">{p.title}</strong>
                <p className="text-slate-300">{p.scheduleSummary}</p>
                <p className="text-[11px] text-[#38BDF8]">
                  {p.examCategory} · {p.enrolledCount} enrolled student(s)
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "appointments" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Calendar className="h-5 w-5 text-[#D4AF37]" />
            <span>Scheduled Mentoring Appointments ({appointments.length})</span>
          </h2>
          {appointments.length === 0 ? (
            <p className="text-slate-400">No appointments booked yet.</p>
          ) : (
            appointments.map((a) => (
              <div
                key={a._id}
                className="flex flex-wrap justify-between rounded-xl border border-white/10 bg-[#050E1D] px-4 py-3"
              >
                <div>
                  <strong className="text-white">{a.topic}</strong>
                  <span className="ml-2 text-slate-400">
                    {a.studentId} with {a.hostName}
                  </span>
                </div>
                <span className="text-[#38BDF8]">
                  {new Date(a.scheduledFor).toLocaleString()} · {a.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "planner" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <CheckSquare className="h-5 w-5 text-[#38BDF8]" />
            <span>Student Study Plan Management</span>
          </h2>
          <p className="text-slate-300">
            Select an assigned student inside the 360° CRM directory to inspect their active mock-driven study plan or add faculty tasks.
          </p>
          <Link href="/admin/crm/" className="btn-gold inline-flex rounded-xl px-4 py-2 font-semibold">
            Open Student 360° CRM →
          </Link>
        </div>
      )}
    </div>
  );
}

export default function AdminMentorshipPage() {
  return (
    <AdminPortalShell
      title="Mentors, Coaching & Appointments"
      subtitle="Faculty Workload, Live Cohorts, Scheduling & Study Planning"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading mentorship...</div>}>
        <MentorshipContent />
      </Suspense>
    </AdminPortalShell>
  );
}
