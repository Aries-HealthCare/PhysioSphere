"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Compass, Columns3, MessageSquare, Table2 } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient } from "@/lib/apiClient";

interface LeadRow {
  _id: string;
  leadId?: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  normalizedPhone?: string;
  preferredPathway?: string;
  targetCountry?: string;
  sourcePage?: string;
  message?: string;
  status: string;
  createdAt: string;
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
  const [consultations, setConsultations] = useState<ConsultationRow[]>([]);
  const [feeInr, setFeeInr] = useState<string>("499");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [lRes, cRes, cfgRes] = await Promise.allSettled([
      apiClient.get<{ leads: LeadRow[] }>("/leads"),
      apiClient.get<{ requests: ConsultationRow[] }>("/consultations/admin/list"),
      apiClient.get<{ feeMinorUnits: number }>("/consultations/config"),
    ]);
    if (lRes.status === "fulfilled") setLeads(lRes.value.leads);
    if (cRes.status === "fulfilled") setConsultations(cRes.value.requests);
    if (cfgRes.status === "fulfilled" && typeof cfgRes.value.feeMinorUnits === "number") {
      setFeeInr(String(Math.round(cfgRes.value.feeMinorUnits / 100)));
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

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
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["leads", `Lead Management (${leads.length})`],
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

      {statusMsg && <p className="text-xs text-emerald-300">{statusMsg}</p>}

      {tab === "leads" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <MessageSquare className="h-5 w-5 text-[#38BDF8]" />
              <span>Website Enquiries &amp; Lead Pipeline ({leads.length})</span>
            </h2>
            <div className="flex gap-1.5">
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
            <p className="mt-4 text-slate-400">No leads submitted yet.</p>
          ) : leadViewMode === "kanban" ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {(["New", "Contacted", "Converted", "Archived"] as const).map((colStatus) => {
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
                        {colLeads.map((l) => (
                          <div
                            key={l._id}
                            className="glass-obsidian rounded-xl p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <strong className="truncate text-white">{l.fullName}</strong>
                              <StatusBadge status={l.status} />
                            </div>
                            <p className="truncate text-[11px] text-slate-400">{l.email}</p>
                            <p className="text-[11px] text-[#38BDF8]">
                              {l.preferredPathway || l.targetCountry || "General"}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {l.sourcePage ? `Source: ${l.sourcePage} · ` : ""}
                              {new Date(l.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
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
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Contact</th>
                    <th className="py-2 pr-3">Pathway / Source</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {leads.map((l) => (
                    <tr key={l._id}>
                      <td className="py-2.5 pr-3 font-medium text-white">{l.fullName}</td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        {l.email} {l.normalizedPhone || l.phoneNumber ? `· ${l.normalizedPhone || l.phoneNumber}` : ""}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        {l.preferredPathway || l.targetCountry || "—"}
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge status={l.status} />
                      </td>
                      <td className="py-2.5 text-slate-400">
                        {new Date(l.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-slate-200">
                        {c.paymentStatus}
                      </span>
                      <span className="rounded-full bg-[#38BDF8]/15 px-2.5 py-0.5 text-[#7DD3FC]">
                        {c.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminLeadsPage() {
  return (
    <AdminPortalShell
      title="Leads & Consultations"
      subtitle="Public Funnel Enquiries & Paid Country Selection Guidance"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading leads...</div>}>
        <LeadsConsultationsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
