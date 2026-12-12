"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Columns3,
  Compass,
  MessageSquare,
  Search,
  Table2,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { SlideOverDrawer } from "@/components/admin/ui/SlideOverDrawer";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const LEAD_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "FollowUp",
  "Converted",
  "Lost",
  "Archived",
] as const;

const KANBAN_STAGES = ["New", "Contacted", "Qualified", "FollowUp", "Converted"] as const;

const TASK_TYPES = [
  { value: "call", label: "Phone Call" },
  { value: "whatsapp", label: "WhatsApp Follow-up" },
  { value: "email", label: "Email Follow-up" },
  { value: "document_followup", label: "Document Review Follow-up" },
  { value: "demo_session", label: "Counselling / Demo" },
  { value: "other", label: "Other Task" },
] as const;

interface LeadNoteRecord {
  _id?: string;
  authorName: string;
  body: string;
  createdAt: string;
}

interface LeadTaskRecord {
  _id?: string;
  title: string;
  taskType: string;
  dueAt: string;
  status: "open" | "completed" | "cancelled";
  assignedToName?: string | null;
  completedAt?: string | null;
  completionNote?: string | null;
}

interface LeadStageHistoryRecord {
  fromStage: string | null;
  toStage: string;
  changedByName: string;
  reason?: string | null;
  changedAt: string;
}

interface LeadRow {
  _id: string;
  leadId: string;
  fullName: string;
  email: string;
  normalizedPhone?: string;
  phoneNumber?: string;
  preferredPathway?: string;
  targetCountry?: string;
  qualification?: string;
  leadSource?: string;
  sourcePage?: string;
  landingPage?: string;
  referrer?: string;
  formId?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  message?: string;
  status: string;
  priority?: "low" | "medium" | "high";
  assignedToName?: string | null;
  nextFollowUpAt?: string | null;
  notes?: LeadNoteRecord[];
  tasks?: LeadTaskRecord[];
  stageHistory?: LeadStageHistoryRecord[];
  createdAt: string;
}

interface LeadReportSummary {
  totalLeads: number;
  convertedCount: number;
  conversionRatePercent: number;
  byStage: { stage: string; count: number; sharePercent: number }[];
  bySource: {
    source: string;
    total: number;
    converted: number;
    conversionRatePercent: number;
  }[];
  byPathway: { pathway: string; count: number }[];
  followUps: {
    overdueCount: number;
    dueTodayCount: number;
    upcoming7DaysCount: number;
    openTasksCount: number;
    completedTasksCount: number;
  };
  overdueLeads: {
    leadId: string;
    fullName: string;
    email: string;
    status: string;
    leadSource: string;
    preferredPathway: string;
    nextFollowUpAt: string | null;
    openTaskCount: number;
    assignedToName: string | null;
  }[];
}

interface ConsultationRow {
  requestId: string;
  studentId: string;
  preferredDestinations: string[];
  paymentStatus: string;
  status: string;
  feeMinorUnits: number;
  currency: string;
  createdAt: string;
}

function LeadsConsultationsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "leads");
  const [leadViewMode, setLeadViewMode] = useState<"kanban" | "table">("kanban");

  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [report, setReport] = useState<LeadReportSummary | null>(null);
  const [consultations, setConsultations] = useState<ConsultationRow[]>([]);
  const [feeInr, setFeeInr] = useState<string>("499");

  // Filters
  const [searchText, setSearchText] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [followUpFilter, setFollowUpFilter] = useState("");

  // Selected Lead CRM Drawer
  const [selectedLead, setSelectedLead] = useState<LeadRow | null>(null);
  const [stageDraft, setStageDraft] = useState<string>("New");
  const [priorityDraft, setPriorityDraft] = useState<"low" | "medium" | "high">("medium");
  const [followUpDateDraft, setFollowUpDateDraft] = useState("");
  const [stageReasonDraft, setStageReasonDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [taskTitleDraft, setTaskTitleDraft] = useState("");
  const [taskTypeDraft, setTaskTypeDraft] = useState("call");
  const [taskDueDraft, setTaskDueDraft] = useState("");

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const syncDrawerLead = (lead: LeadRow) => {
    setSelectedLead(lead);
    setStageDraft(lead.status);
    setPriorityDraft(lead.priority ?? "medium");
    setFollowUpDateDraft(
      lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toISOString().slice(0, 16) : ""
    );
    setStageReasonDraft("");
  };

  const loadData = useCallback(async () => {
    const leadQuery = new URLSearchParams({ limit: "60" });
    if (searchText.trim()) leadQuery.set("q", searchText.trim());
    if (stageFilter) leadQuery.set("status", stageFilter);
    if (sourceFilter) leadQuery.set("leadSource", sourceFilter);
    if (followUpFilter) leadQuery.set("followUp", followUpFilter);

    const [lRes, rRes, cRes, cfgRes] = await Promise.allSettled([
      apiClient.get<{ leads: LeadRow[] }>(`/leads?${leadQuery.toString()}`),
      apiClient.get<LeadReportSummary>("/leads/reports/summary"),
      apiClient.get<{ consultations?: ConsultationRow[]; requests?: ConsultationRow[] }>(
        "/consultations/admin/list"
      ),
      apiClient.get<{ feeMinorUnits: number }>("/consultations/config"),
    ]);

    if (lRes.status === "fulfilled") {
      setLeads(lRes.value.leads);
    }
    if (rRes.status === "fulfilled") {
      setReport(rRes.value);
    }
    if (cRes.status === "fulfilled") {
      setConsultations(cRes.value.consultations ?? cRes.value.requests ?? []);
    }
    if (cfgRes.status === "fulfilled" && typeof cfgRes.value.feeMinorUnits === "number") {
      setFeeInr(String(Math.round(cfgRes.value.feeMinorUnits / 100)));
    }
  }, [searchText, stageFilter, sourceFilter, followUpFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openLeadDrawer = async (leadOrId: LeadRow | string) => {
    const id = typeof leadOrId === "string" ? leadOrId : leadOrId.leadId || leadOrId._id;
    setErrMsg(null);
    if (typeof leadOrId !== "string") {
      syncDrawerLead(leadOrId);
    }
    try {
      const res = await apiClient.get<{ lead: LeadRow }>(`/leads/${id}`);
      if (res.lead) syncDrawerLead(res.lead);
    } catch {
      // Keep list row fallback if single fetch fails
    }
  };

  const handleQuickStageChange = async (leadId: string, nextStatus: string) => {
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.patch<{ lead: LeadRow }>(`/leads/${leadId}`, {
        status: nextStatus,
        reason: `Stage moved to ${nextStatus} from Lead Pipeline`,
      });
      if (selectedLead?.leadId === leadId) syncDrawerLead(res.lead);
      setStatusMsg(`Updated lead ${leadId} stage to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update lead stage.");
    }
  };

  const handleSaveDrawerStageAndFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.patch<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}`,
        {
          status: stageDraft,
          priority: priorityDraft,
          nextFollowUpAt: followUpDateDraft ? new Date(followUpDateDraft).toISOString() : null,
          reason: stageReasonDraft.trim() || undefined,
        }
      );
      syncDrawerLead(res.lead);
      setStatusMsg(`Saved CRM stage & follow-up schedule for ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update lead.");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !noteDraft.trim()) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/notes`,
        { body: noteDraft.trim() }
      );
      setNoteDraft("");
      syncDrawerLead(res.lead);
      setStatusMsg(`Added counsellor note to ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to add note.");
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !taskTitleDraft.trim()) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const dueIso = taskDueDraft
        ? new Date(taskDueDraft).toISOString()
        : new Date(Date.now() + 24 * 3600_000).toISOString();
      const res = await apiClient.post<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/tasks`,
        {
          title: taskTitleDraft.trim(),
          taskType: taskTypeDraft,
          dueAt: dueIso,
        }
      );
      setTaskTitleDraft("");
      setTaskDueDraft("");
      syncDrawerLead(res.lead);
      setStatusMsg(`Scheduled follow-up task for ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to create follow-up task.");
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    if (!selectedLead) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.patch<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/tasks/${taskId}`,
        {
          status: "completed",
          completionNote: "Completed from Admin Lead CRM",
        }
      );
      syncDrawerLead(res.lead);
      setStatusMsg("Marked follow-up task completed.");
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to complete task.");
    }
  };

  const handleUpdateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiClient.patch("/consultations/admin/config", {
      feeMinorUnits: Math.round(Number(feeInr) * 100),
      currency: "INR",
    });
    setStatusMsg(`Updated Country Selection Consultation fee to ₹${feeInr}.`);
  };

  return (
    <div className="space-y-6">
      {/* Executive Lead KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Total Leads"
          value={report?.totalLeads ?? leads.length}
          subtitle={`${report?.convertedCount ?? 0} converted`}
        />
        <KpiCard
          label="Conversion Rate"
          value={`${report?.conversionRatePercent ?? 0}%`}
          subtitle="Lead-to-enrolled conversion"
        />
        <KpiCard
          label="Overdue Follow-Ups"
          value={report?.followUps.overdueCount ?? 0}
          subtitle="Requires immediate callback"
        />
        <KpiCard
          label="Due Today"
          value={report?.followUps.dueTodayCount ?? 0}
          subtitle={`${report?.followUps.upcoming7DaysCount ?? 0} due next 7d`}
        />
        <KpiCard
          label="Open Tasks"
          value={report?.followUps.openTasksCount ?? 0}
          subtitle={`${report?.followUps.completedTasksCount ?? 0} completed`}
        />
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["leads", `Lead Pipeline (${leads.length})`],
          ["reports", "Stage & Source Reporting"],
          ["consultations", `Country Consultations (${consultations.length})`],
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

      {statusMsg && (
        <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
          {statusMsg}
        </p>
      )}
      {errMsg && (
        <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
          {errMsg}
        </p>
      )}

      {tab === "leads" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <MessageSquare className="h-5 w-5 text-[#38BDF8]" />
              <span>Lead Pipeline &amp; Attribution CRM ({leads.length})</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  aria-label="Search leads"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Name, email, phone, ID..."
                  className="rounded-xl border border-white/15 bg-[#050E1D] py-1.5 pl-8 pr-3 text-white"
                />
              </div>
              <select
                aria-label="Filter by stage"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5 text-white"
              >
                <option value="">All Stages</option>
                {LEAD_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by source"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5 text-white"
              >
                <option value="">All Sources</option>
                <option value="paid_ads">Paid Ads</option>
                <option value="organic_search">Organic Search</option>
                <option value="social_media">Social Media</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="referral">Referral</option>
                <option value="direct_website">Direct Website</option>
              </select>
              <select
                aria-label="Filter follow-up schedule"
                value={followUpFilter}
                onChange={(e) => setFollowUpFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5 text-white"
              >
                <option value="">All Follow-Ups</option>
                <option value="overdue">Overdue Follow-Ups</option>
                <option value="due_today">Due Today</option>
                <option value="upcoming">Upcoming</option>
              </select>
              <button
                type="button"
                onClick={() => setLeadViewMode("kanban")}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold ${
                  leadViewMode === "kanban"
                    ? "bg-[#071426] text-[#FFE5A0]"
                    : "border border-white/15 text-slate-400"
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" />
                <span>Kanban Board</span>
              </button>
              <button
                type="button"
                onClick={() => setLeadViewMode("table")}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold ${
                  leadViewMode === "table"
                    ? "bg-[#071426] text-[#FFE5A0]"
                    : "border border-white/15 text-slate-400"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table View</span>
              </button>
            </div>
          </div>

          {leads.length === 0 ? (
            <p className="mt-4 text-slate-400">No leads match the current filters.</p>
          ) : leadViewMode === "kanban" ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
              {KANBAN_STAGES.map((colStatus) => {
                const colLeads = leads.filter(
                  (l) => l.status.toLowerCase() === colStatus.toLowerCase()
                );
                return (
                  <div
                    key={colStatus}
                    className="rounded-2xl border border-white/10 bg-[#050E1D] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <strong className="text-white">{colStatus}</strong>
                      <span className="rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-bold text-[#FFE5A0]">
                        {colLeads.length}
                      </span>
                    </div>
                    {colLeads.length === 0 ? (
                      <p className="text-[11px] text-slate-400">No leads in {colStatus}.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {colLeads.map((l) => {
                          const openTasks = (l.tasks || []).filter((t) => t.status === "open").length;
                          return (
                            <div
                              key={l._id}
                              className="glass-obsidian rounded-xl p-3 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <strong className="truncate text-white">{l.fullName}</strong>
                                <StatusBadge status={l.status} />
                              </div>
                              <p className="truncate text-[11px] text-slate-400">{l.email}</p>
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                <span className="rounded bg-[#38BDF8]/15 px-1.5 py-0.5 text-[#38BDF8]">
                                  {l.leadSource || "direct_website"}
                                </span>
                                {openTasks > 0 && (
                                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">
                                    {openTasks} open task(s)
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#FFE5A0]">
                                {l.preferredPathway || l.targetCountry || "General"}
                              </p>
                              <button
                                type="button"
                                onClick={() => void openLeadDrawer(l)}
                                className="w-full rounded-lg border border-white/15 bg-white/5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#D4AF37]/50 hover:text-white"
                              >
                                Manage CRM
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                    <th className="py-2 pr-3">Lead / ID</th>
                    <th className="py-2 pr-3">Contact</th>
                    <th className="py-2 pr-3">Source &amp; UTM</th>
                    <th className="py-2 pr-3">Stage</th>
                    <th className="py-2 pr-3">Next Follow-Up</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {leads.map((l) => (
                    <tr key={l._id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-white">{l.fullName}</div>
                        <div className="font-mono text-[10px] text-slate-400">{l.leadId}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        <div>{l.email}</div>
                        <div className="text-[11px] text-slate-400">
                          {l.normalizedPhone || l.phoneNumber || "—"}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        <span className="text-[#38BDF8]">{l.leadSource || "direct_website"}</span>
                        <div className="text-[11px] text-slate-400">
                          {l.preferredPathway || "—"}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          aria-label={`Stage for ${l.leadId}`}
                          value={l.status}
                          onChange={(e) => void handleQuickStageChange(l.leadId, e.target.value)}
                          className="rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-[11px] text-white"
                        >
                          {LEAD_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-400">
                        {l.nextFollowUpAt
                          ? new Date(l.nextFollowUpAt).toLocaleString()
                          : "Unscheduled"}
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => void openLeadDrawer(l)}
                          className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-[11px] font-semibold text-[#FFE5A0]"
                        >
                          Manage CRM
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "reports" && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="glass-obsidian rounded-3xl p-6 space-y-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <BarChart3 className="h-5 w-5 text-[#D4AF37]" />
                <span>Stage Funnel &amp; Distribution</span>
              </h2>
              <div className="space-y-2.5">
                {(report?.byStage || []).map((row) => (
                  <div key={row.stage} className="space-y-1">
                    <div className="flex items-center justify-between text-slate-200">
                      <span>{row.stage}</span>
                      <span className="font-mono text-[#FFE5A0]">
                        {row.count} ({row.sharePercent}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#38BDF8]"
                        style={{ width: `${Math.max(row.sharePercent, row.count > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-obsidian rounded-3xl p-6 space-y-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Compass className="h-5 w-5 text-[#38BDF8]" />
                <span>Source Attribution &amp; Conversion Rate</span>
              </h2>
              {!report || report.bySource.length === 0 ? (
                <p className="text-slate-400">No source attribution data recorded yet.</p>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                      <th className="py-2 pr-3">Acquisition Source</th>
                      <th className="py-2 pr-3">Leads</th>
                      <th className="py-2 pr-3">Converted</th>
                      <th className="py-2">Conv. Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {report.bySource.map((s) => (
                      <tr key={s.source}>
                        <td className="py-2 pr-3 font-medium text-white">{s.source}</td>
                        <td className="py-2 pr-3 text-slate-300">{s.total}</td>
                        <td className="py-2 pr-3 text-emerald-300">{s.converted}</td>
                        <td className="py-2 font-mono text-[#FFE5A0]">
                          {s.conversionRatePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className="glass-obsidian rounded-3xl p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <CalendarClock className="h-5 w-5 text-amber-400" />
              <span>Overdue Follow-Ups Queue ({report?.overdueLeads.length ?? 0})</span>
            </h2>
            {!report || report.overdueLeads.length === 0 ? (
              <p className="text-slate-400">No overdue follow-up tasks or callbacks.</p>
            ) : (
              <div className="space-y-2">
                {report.overdueLeads.map((item) => (
                  <div
                    key={item.leadId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-[#050E1D] px-4 py-2.5"
                  >
                    <div>
                      <strong className="text-white">{item.fullName}</strong>
                      <span className="ml-2 font-mono text-[#38BDF8]">{item.leadId}</span>
                      <span className="ml-2 text-slate-400">
                        {item.preferredPathway} · {item.leadSource}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <button
                        type="button"
                        onClick={() => void openLeadDrawer(item.leadId)}
                        className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-[11px] font-semibold text-[#FFE5A0]"
                      >
                        Open CRM
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "consultations" && (
        <div className="space-y-4">
          <form
            onSubmit={handleUpdateFee}
            className="glass-obsidian flex flex-wrap items-center gap-3 rounded-2xl p-4 text-xs"
          >
            <Compass className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-slate-200">Consultation Fee (INR):</span>
            <input
              type="number"
              min={0}
              value={feeInr}
              onChange={(e) => setFeeInr(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5 text-white"
            />
            <button type="submit" className="btn-gold rounded-xl px-3.5 py-1.5 font-semibold">
              Save Fee
            </button>
          </form>

          <div className="glass-obsidian rounded-3xl p-6 text-xs">
            <h2 className="text-base font-semibold text-white">
              Country Selection Consultation Queue ({consultations.length})
            </h2>
            {consultations.length === 0 ? (
              <p className="mt-4 text-slate-400">No consultation requests yet.</p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {consultations.map((c) => (
                  <div
                    key={c.requestId}
                    className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3.5"
                  >
                    <div>
                      <strong className="font-mono text-[#D4AF37]">{c.requestId}</strong>
                      <span className="ml-2 text-white">{c.studentId}</span>
                      <span className="ml-2 text-slate-400">
                        Preferred: {(c.preferredDestinations || []).join(", ") || "Open"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={c.paymentStatus} />
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <SlideOverDrawer
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead ? `${selectedLead.fullName} (${selectedLead.leadId})` : "Lead CRM"}
        subtitle={
          selectedLead
            ? `${selectedLead.preferredPathway || "General"} · Source: ${
                selectedLead.leadSource || "direct_website"
              }`
            : undefined
        }
      >
        {selectedLead && (
          <div className="space-y-5 text-xs text-slate-800">
            {/* Attribution Summary */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1">
              <div className="flex flex-wrap justify-between gap-2">
                <strong>Contact &amp; Attribution</strong>
                <span className="font-mono text-[11px] text-slate-500">
                  {selectedLead.leadId}
                </span>
              </div>
              <p>
                Email: <strong>{selectedLead.email}</strong> · Phone:{" "}
                <strong>{selectedLead.normalizedPhone || selectedLead.phoneNumber || "—"}</strong>
              </p>
              <p>
                Page: <code>{selectedLead.sourcePage || "/"}</code> · Form:{" "}
                <code>{selectedLead.formId || "smart_enquiry_form"}</code>
                {selectedLead.utmSource ? ` · UTM: ${selectedLead.utmSource}/${selectedLead.utmMedium}` : ""}
              </p>
              {selectedLead.message && (
                <p className="mt-1 rounded-lg bg-white p-2 text-slate-700 border border-slate-200">
                  &ldquo;{selectedLead.message}&rdquo;
                </p>
              )}
            </div>

            {/* Stage & Follow-Up Schedule Form */}
            <form
              onSubmit={handleSaveDrawerStageAndFollowUp}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
            >
              <strong className="block text-sm text-[#071426]">
                Pipeline Stage &amp; Next Follow-Up
              </strong>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">Stage</label>
                  <select
                    aria-label="Drawer lead stage"
                    value={stageDraft}
                    onChange={(e) => setStageDraft(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                  >
                    {LEAD_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Priority</label>
                  <select
                    aria-label="Drawer lead priority"
                    value={priorityDraft}
                    onChange={(e) =>
                      setPriorityDraft(e.target.value as "low" | "medium" | "high")
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Next Follow-Up</label>
                  <input
                    type="datetime-local"
                    aria-label="Next follow-up timestamp"
                    value={followUpDateDraft}
                    onChange={(e) => setFollowUpDateDraft(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                  />
                </div>
              </div>
              <input
                type="text"
                value={stageReasonDraft}
                onChange={(e) => setStageReasonDraft(e.target.value)}
                placeholder="Stage transition note / reason (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#071426] px-4 py-2 font-semibold text-[#FFE5A0]"
              >
                Save Stage &amp; Schedule
              </button>
            </form>

            {/* Follow-Up Tasks */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <strong className="flex items-center gap-1.5 text-sm text-[#071426]">
                <ClipboardList className="h-4 w-4" />
                <span>Follow-Up Tasks ({(selectedLead.tasks || []).length})</span>
              </strong>
              <form onSubmit={handleAddTask} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  value={taskTitleDraft}
                  onChange={(e) => setTaskTitleDraft(e.target.value)}
                  placeholder="Task title (e.g. Call regarding HCPC CIF)"
                  className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
                <select
                  aria-label="Follow-up task type"
                  value={taskTypeDraft}
                  onChange={(e) => setTaskTypeDraft(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                >
                  {TASK_TYPES.map((tt) => (
                    <option key={tt.value} value={tt.value}>
                      {tt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="datetime-local"
                  aria-label="Task due date"
                  value={taskDueDraft}
                  onChange={(e) => setTaskDueDraft(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="sm:col-span-4 rounded-xl bg-[#102B50] px-3 py-1.5 font-semibold text-white"
                >
                  Add Follow-Up Task
                </button>
              </form>

              <div className="space-y-2">
                {(selectedLead.tasks || []).map((t, idx) => (
                  <div
                    key={t._id || idx}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{t.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {t.taskType} · Due: {new Date(t.dueAt).toLocaleString()} · Status: {t.status}
                      </div>
                    </div>
                    {t.status === "open" && t._id && (
                      <button
                        type="button"
                        onClick={() => void handleCompleteTask(t._id!)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Complete</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Counsellor Notes */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <strong className="block text-sm text-[#071426]">
                Counsellor Notes ({(selectedLead.notes || []).length})
              </strong>
              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  rows={2}
                  required
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record counselling notes, objections, or exam timeline..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#071426] px-4 py-1.5 font-semibold text-[#FFE5A0]"
                >
                  Save Note
                </button>
              </form>

              <div className="space-y-2">
                {(selectedLead.notes || []).map((n, idx) => (
                  <div
                    key={n._id || idx}
                    className="rounded-lg border border-slate-200 bg-white p-2.5"
                  >
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <strong>{n.authorName}</strong>
                      <span>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-1 text-slate-800">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage History */}
            {(selectedLead.stageHistory || []).length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <strong className="block text-sm text-[#071426]">Stage History</strong>
                {(selectedLead.stageHistory || []).map((h, idx) => (
                  <div key={idx} className="text-[11px] text-slate-600">
                    {h.fromStage ? `${h.fromStage} → ` : ""}
                    <strong>{h.toStage}</strong> by {h.changedByName}
                    {h.reason ? ` (${h.reason})` : ""}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}

export default function AdminLeadsPage() {
  return (
    <AdminPortalShell
      title="Lead CRM & Country Consultations"
      subtitle="Multi-Source Attribution, Pipeline Kanban, Notes, Follow-Up Tasks & Stage Reporting"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading Lead CRM...</div>}>
        <LeadsConsultationsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
