"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, FileCheck2, FolderLock } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient } from "@/lib/apiClient";

interface DocRow {
  _id: string;
  studentId: string;
  category: string;
  title: string;
  status: string;
  updatedAt: string;
}

interface HcpcMappingRow {
  _id: string;
  studentId: string;
  submissionStatus: string;
  entries?: unknown[];
}

interface CoruCaseRow {
  _id: string;
  studentId: string;
  qualificationRecognition: { status: string };
  registrationApplication: { status: string };
}

function ComplianceContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "documents");
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [hcpcList, setHcpcList] = useState<HcpcMappingRow[]>([]);
  const [coruList, setCoruList] = useState<CoruCaseRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [dRes, hRes, cRes] = await Promise.allSettled([
      apiClient.get<{ documents: DocRow[] }>("/documents/admin/all"),
      apiClient.get<{ mappings: HcpcMappingRow[] }>("/hcpc/admin/list"),
      apiClient.get<{ cases: CoruCaseRow[] }>("/coru/admin/list"),
    ]);
    if (dRes.status === "fulfilled") setDocs(dRes.value.documents);
    if (hRes.status === "fulfilled") setHcpcList(hRes.value.mappings);
    if (cRes.status === "fulfilled") setCoruList(cRes.value.cases);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleReviewDoc = async (docId: string, status: "approved" | "correction_required") => {
    await apiClient.patch(`/documents/${docId}/review`, {
      status,
      comments:
        status === "approved"
          ? "Verified during compliance review."
          : "Correction requested by Documentation Specialist.",
    });
    setMsg(`Document marked as ${status}.`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["documents", `Document Vault (${docs.length})`],
          ["hcpc", `HCPC SOP Mappings (${hcpcList.length})`],
          ["coru", `CORU Recognition vs Reg (${coruList.length})`],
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

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}

      {tab === "documents" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <FolderLock className="h-5 w-5 text-[#D4AF37]" />
            <span>Private Student Document Vault Queue ({docs.length})</span>
          </h2>
          {docs.length === 0 ? (
            <p className="text-slate-400">No documents uploaded yet.</p>
          ) : (
            docs.map((d) => (
              <div
                key={d._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] p-3.5"
              >
                <div>
                  <strong className="text-white">{d.title}</strong>
                  <span className="ml-2 font-mono text-[#38BDF8]">{d.studentId}</span>
                  <span className="ml-2 text-slate-400">{d.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 uppercase text-slate-200">
                    {d.status}
                  </span>
                  {d.status !== "approved" && (
                    <button
                      type="button"
                      onClick={() => void handleReviewDoc(d._id, "approved")}
                      className="btn-gold rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                    >
                      Approve
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleReviewDoc(d._id, "correction_required")}
                    className="rounded-lg border border-amber-400/40 px-2.5 py-1 text-[11px] text-amber-200 hover:bg-amber-500/20"
                  >
                    Request Fix
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "hcpc" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <FileCheck2 className="h-5 w-5 text-[#38BDF8]" />
            <span>HCPC Standards of Proficiency Workspaces ({hcpcList.length})</span>
          </h2>
          {hcpcList.length === 0 ? (
            <p className="text-slate-400">No HCPC SOP mappings created yet.</p>
          ) : (
            hcpcList.map((m) => (
              <div
                key={m._id}
                className="flex justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3.5"
              >
                <span className="font-mono text-[#D4AF37]">{m.studentId}</span>
                <span className="text-[#38BDF8] uppercase">
                  {m.submissionStatus} · {(m.entries ?? []).length} mapped standards
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "coru" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Building2 className="h-5 w-5 text-[#D4AF37]" />
            <span>CORU Ireland Cases — Recognition vs Registration ({coruList.length})</span>
          </h2>
          {coruList.length === 0 ? (
            <p className="text-slate-400">No CORU cases started yet.</p>
          ) : (
            coruList.map((c) => (
              <div
                key={c._id}
                className="flex flex-wrap justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3.5"
              >
                <span className="font-mono text-[#D4AF37]">{c.studentId}</span>
                <span className="text-slate-200">
                  Recognition: <strong>{c.qualificationRecognition?.status}</strong> · Registration:{" "}
                  <strong>{c.registrationApplication?.status}</strong>
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminCompliancePage() {
  return (
    <AdminPortalShell
      title="Documents, HCPC SOP & CORU"
      subtitle="Regulatory Vault Review, Standards Mapping & Irish Recognition Workflows"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading compliance...</div>}>
        <ComplianceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
