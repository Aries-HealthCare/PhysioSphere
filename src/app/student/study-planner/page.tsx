"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

const EXAM_CATEGORIES = ["NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;

interface StudyTask {
  _id: string;
  title: string;
  subject: string;
  topic: string;
  taskType: string;
  priority: "high" | "medium" | "low";
  dueDate: string;
  estimatedMinutes: number;
  status: "pending" | "in_progress" | "completed" | "missed";
  assignedBy: "system" | "mentor" | "admin";
}

interface StudyPlan {
  _id: string;
  examCategory: string;
  availableHoursPerWeek: number;
  targetExamDate: string | null;
  recommendationNotice: string;
  weeklyGoals: { weekNumber: number; focusTopics: string[]; targetHours: number; targetMocks: number }[];
  tasks: StudyTask[];
}

function StudyPlannerContent() {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [examCategory, setExamCategory] = useState<string>("NPTE");
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(14);
  const [targetDate, setTargetDate] = useState<string>("");
  const [generating, setGenerating] = useState(false);

  const loadPlans = useCallback(async () => {
    try {
      const res = await apiClient.get<{ plans: StudyPlan[] }>("/study-planner/me");
      setPlans(res.plans);
    } catch {
      setPlans([]);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await apiClient.post("/study-planner/generate", {
        examCategory,
        availableHoursPerWeek: hoursPerWeek,
        targetExamDate: targetDate ? new Date(targetDate).toISOString() : null,
      });
      await loadPlans();
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (planId: string, task: StudyTask) => {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    await apiClient.patch(`/study-planner/${planId}/tasks/${task._id}`, { status: nextStatus });
    await loadPlans();
  };

  return (
    <div className="space-y-6">
      <div className="glass-sapphire-card rounded-3xl p-6">
        <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
          Intelligent Study Planner
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
          Personalised Preparation Schedule
        </h1>
        <form onSubmit={handleGenerate} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <select
            value={examCategory}
            onChange={(e) => setExamCategory(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          >
            {EXAM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replace("_", " ")}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={2}
            max={80}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value))}
            aria-label="Study hours per week"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
            placeholder="Hours / week"
          />
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            aria-label="Target exam date"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            disabled={generating}
            className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{generating ? "Generating..." : "Build / Refresh Plan"}</span>
          </button>
        </form>
      </div>

      {plans.length === 0 ? (
        <div className="glass-obsidian rounded-3xl p-6 text-xs text-slate-300">
          No active study plan yet. Select your examination category above to generate a data-backed plan.
        </div>
      ) : (
        plans.map((plan) => (
          <div key={plan._id} className="glass-obsidian rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {plan.examCategory.replace("_", " ")} Plan · {plan.availableHoursPerWeek} hrs/week
                </h2>
                <p className="mt-1 text-xs text-sky-200">{plan.recommendationNotice}</p>
              </div>
              {plan.targetExamDate && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 px-3 py-1 text-xs text-[#FFE5A0]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Target: {new Date(plan.targetExamDate).toLocaleDateString()}</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {plan.weeklyGoals.map((wg) => (
                <div key={wg.weekNumber} className="rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs">
                  <p className="font-semibold text-[#D4AF37]">
                    Week {wg.weekNumber} Goal ({wg.targetHours} hrs · {wg.targetMocks} mock)
                  </p>
                  <p className="mt-1 text-slate-300">{wg.focusTopics.join(" · ")}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              {plan.tasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#071426] px-4 py-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          task.priority === "high"
                            ? "bg-amber-500/20 text-amber-200"
                            : "bg-sky-500/20 text-sky-200"
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="font-semibold text-white">{task.title}</span>
                      {task.assignedBy === "mentor" && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-200">
                          Mentor Assigned
                        </span>
                      )}
                    </div>
                    <p className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{task.subject}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {task.estimatedMinutes} min
                      </span>
                      <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleToggleTask(plan._id, task)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      task.status === "completed"
                        ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-200"
                        : task.status === "missed"
                          ? "border border-rose-500/40 bg-rose-500/20 text-rose-200"
                          : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{task.status}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default function StudentStudyPlannerPage() {
  return (
    <PageShell
      currentPath="/student/study-planner/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Study Planner", path: "/student/study-planner/" },
      ]}
    >
      <section className="stage-sapphire-dark min-h-[70vh]">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <StudyPlannerContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
