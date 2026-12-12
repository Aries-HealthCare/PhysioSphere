"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  Download,
  Eye,
  Layers,
  RefreshCcw,
  Search,
  ShieldCheck,
  Tag,
  UserPlus,
  Users,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { SlideOverDrawer } from "@/components/admin/ui/SlideOverDrawer";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient } from "@/lib/apiClient";

interface StudentRow {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  avatarDataUrl: string | null;
  emailVerified: boolean;
  accountStatus: string;
  lastLoginAt: string | null;
  destinationDecision: "decided" | "not_decided";
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  targetExamCode: string | null;
  targetState: string | null;
  assignedMentorId: string | null;
  tags: string[];
  archivedAt: string | null;
  profileVerificationStatus: string;
  academicVerificationStatus: string;
  registrationVerificationStatus: string;
  pathwayProgressPercent: number;
  currentMilestone: string | null;
  isPaid: boolean;
  readinessClassification: string;
  createdAt: string;
}

interface CrmKpis {
  total: number;
  verified: number;
  unverified: number;
  decided: number;
  notDecided: number;
  activePathways: number;
  paying: number;
}

const TABS = [
  ["all", "All Students"],
  ["decided", "Decided"],
  ["not_decided", "Not Decided"],
  ["verified", "Email Verified"],
  ["unverified", "Unverified"],
  ["active_pathways", "Active Pathways"],
  ["intervention", "Intervention Required"],
  ["suspended", "Suspended"],
  ["archived", "Archived"],
] as const;

function AllStudentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<string>(searchParams.get("tab") || "all");
  const [search, setSearch] = useState<string>(searchParams.get("search") || "");
  const [countryCode, setCountryCode] = useState<string>("");
  const [authorityCode, setAuthorityCode] = useState<string>("");
  const [tagFilter, setTagFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<"createdAt" | "fullName" | "studentId">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [students, setStudents] = useState<StudentRow[]>([]);
  const [kpis, setKpis] = useState<CrmKpis | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerStudent, setDrawerStudent] = useState<StudentRow | null>(null);
  const [tagsList, setTagsList] = useState<{ slug: string; name: string }[]>([]);
  const [drawerTagInput, setDrawerTagInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    const s = searchParams.get("search");
    if (t) setTab(t);
    if (s) setSearch(s);
  }, [searchParams]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "20",
      tab,
      sortBy,
      sortOrder,
    });
    if (search.trim()) params.set("search", search.trim());
    if (countryCode) params.set("countryCode", countryCode);
    if (authorityCode) params.set("authorityCode", authorityCode);
    if (tagFilter) params.set("tag", tagFilter);

    try {
      const res = await apiClient.get<{
        students: StudentRow[];
        kpis?: CrmKpis;
      }>(`/dashboard/crm/students?${params.toString()}`);
      setStudents(res.students);
      if (res.kpis) setKpis(res.kpis);
      setTotalPages(Math.max(1, Math.ceil((res.students.length === 20 ? page + 1 : page))));
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [page, tab, sortBy, sortOrder, search, countryCode, authorityCode, tagFilter]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    apiClient
      .get<{ tags: { slug: string; name: string }[] }>("/admin/tags")
      .then((res) => setTagsList(res.tags))
      .catch(() => {});
  }, []);

  const toggleSelectAll = () => {
    if (selectedIds.length === students.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(students.map((s) => s.studentUserId));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleQuickAddTag = async (student: StudentRow) => {
    if (!drawerTagInput.trim()) return;
    const nextTags = Array.from(new Set([...student.tags, drawerTagInput.trim()]));
    await apiClient.patch(`/admin/students/${student.studentUserId}`, {
      tags: nextTags,
      reason: "Tag updated from All Students Quick Drawer",
    });
    setFeedback(`Added tag "${drawerTagInput.trim()}" to ${student.studentId}.`);
    setDrawerTagInput("");
    setDrawerStudent({ ...student, tags: nextTags });
    await loadStudents();
  };

  const handleArchiveStudent = async (student: StudentRow) => {
    const nextArchived = !student.archivedAt;
    await apiClient.patch(`/admin/students/${student.studentUserId}`, {
      archived: nextArchived,
      reason: nextArchived ? "Archived via Student CRM" : "Restored from archive",
    });
    setFeedback(
      `${student.studentId} ${nextArchived ? "archived" : "restored"} successfully.`
    );
    setDrawerStudent(null);
    await loadStudents();
  };

  const exportSelectedCsv = () => {
    const rows =
      selectedIds.length > 0
        ? students.filter((s) => selectedIds.includes(s.studentUserId))
        : students;
    const header = ["Student ID", "Full Name", "Email", "Country", "Authority", "Email Verified", "Status"];
    const csv = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.studentId,
          `"${r.fullName.replace(/"/g, '""')}"`,
          r.email,
          r.targetCountryCode || "UNDECIDED",
          r.targetAuthorityCode || "",
          r.emailVerified ? "Yes" : "No",
          r.accountStatus,
        ].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "physiosphere-students.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        <KpiCard label="Total" value={kpis?.total ?? 0} tone="navy" onClick={() => setTab("all")} />
        <KpiCard
          label="Email Verified"
          value={kpis?.verified ?? 0}
          tone="emerald"
          onClick={() => setTab("verified")}
        />
        <KpiCard
          label="Unverified"
          value={kpis?.unverified ?? 0}
          tone="amber"
          onClick={() => setTab("unverified")}
        />
        <KpiCard
          label="Decided"
          value={kpis?.decided ?? 0}
          tone="blue"
          onClick={() => setTab("decided")}
        />
        <KpiCard
          label="Not Decided"
          value={kpis?.notDecided ?? 0}
          tone="amber"
          onClick={() => setTab("not_decided")}
        />
        <KpiCard
          label="Active Pathways"
          value={kpis?.activePathways ?? 0}
          tone="blue"
          onClick={() => setTab("active_pathways")}
        />
        <KpiCard
          label="Paying"
          value={kpis?.paying ?? 0}
          tone="gold"
          onClick={() => setTab("all")}
        />
      </div>

      {/* Action Toolbar & Tabs */}
      <div className="glass-obsidian rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setPage(1);
                }}
                className={`rounded-xl px-3 py-1.5 font-semibold transition-colors ${
                  tab === key
                    ? "bg-[#071426] text-[#FFE5A0]"
                    : "border border-slate-200/40 text-slate-400 hover:bg-slate-500/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/admin/students/bulk-actions/?ids=${encodeURIComponent(selectedIds.join(","))}`
                  )
                }
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-semibold"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Bulk Action ({selectedIds.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={exportSelectedCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 font-semibold hover:bg-slate-500/10"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <Link
              href="/admin/students/new/"
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add New Student</span>
            </Link>
          </div>
        </div>

        {/* Multi-Filter Controls */}
        <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, Student ID (PS-...), country..."
              className="w-full rounded-xl border border-white/15 bg-[#050E1D] py-2 pr-3 pl-9"
            />
          </div>

          <select
            value={countryCode}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
          >
            <option value="">All Target Countries</option>
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="AU">Australia</option>
            <option value="UK">United Kingdom</option>
            <option value="IE">Ireland</option>
            <option value="AE">UAE</option>
            <option value="UNDECIDED">Undecided</option>
          </select>

          <select
            value={authorityCode}
            onChange={(e) => {
              setAuthorityCode(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
          >
            <option value="">All Authorities</option>
            <option value="HCPC">HCPC (UK)</option>
            <option value="CORU">CORU (Ireland)</option>
            <option value="FSBPT">FSBPT (USA)</option>
            <option value="CAPR">CAPR (Canada)</option>
            <option value="APC">APC (Australia)</option>
            <option value="DHA">DHA (Dubai)</option>
            <option value="DOH">DOH (Abu Dhabi)</option>
            <option value="MOHAP">MOHAP (UAE)</option>
          </select>

          <select
            value={tagFilter}
            onChange={(e) => {
              setTagFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
          >
            <option value="">All Tags</option>
            {tagsList.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "createdAt" | "fullName" | "studentId")
              }
              className="flex-1 rounded-xl border border-white/15 bg-[#050E1D] px-2.5 py-2"
            >
              <option value="createdAt">Sort: Registered</option>
              <option value="fullName">Sort: Name</option>
              <option value="studentId">Sort: PS ID</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
              className="rounded-xl border border-white/15 px-2.5 py-2 font-semibold"
            >
              {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
          {feedback}
        </p>
      )}

      {/* Enterprise Table */}
      <div className="glass-obsidian overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#050E1D] text-[11px] text-slate-400 uppercase">
                <th className="p-3">
                  <input
                    type="checkbox"
                    aria-label="Select all students on page"
                    checked={students.length > 0 && selectedIds.length === students.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="p-3">Candidate &amp; PS ID</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Destination</th>
                <th className="p-3">Pathway</th>
                <th className="p-3">Verifications</th>
                <th className="p-3">Readiness &amp; Payment</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    <RefreshCcw className="mx-auto mb-2 h-5 w-5 animate-spin text-[#38BDF8]" />
                    Loading student directory...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No students match the selected filters.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr
                    key={s.studentUserId}
                    className="border-b border-white/10 hover:bg-slate-500/5"
                  >
                    <td className="p-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${s.fullName}`}
                        checked={selectedIds.includes(s.studentUserId)}
                        onChange={() => toggleSelectOne(s.studentUserId)}
                      />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#163D73] text-[11px] font-bold text-white">
                          {s.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-white">{s.fullName}</div>
                          <div className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                            {s.studentId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-slate-300">{s.email}</div>
                      <div className="text-[11px] text-slate-400">
                        {s.phoneCountryCode} {s.phoneNumber}
                      </div>
                    </td>
                    <td className="p-3">
                      {s.destinationDecision === "decided" ? (
                        <div>
                          <StatusBadge status="decided" customLabel={s.targetCountryCode || "Decided"} />
                          <div className="mt-1 text-[11px] text-slate-400">
                            {s.targetAuthorityCode || "Authority Pending"}
                          </div>
                        </div>
                      ) : (
                        <StatusBadge status="not_decided" />
                      )}
                    </td>
                    <td className="p-3 min-w-[130px]">
                      <div className="flex items-center justify-between text-[11px]">
                        <span>{s.pathwayProgressPercent}%</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-500/20">
                        <div
                          className="h-full rounded-full bg-[#163D73]"
                          style={{ width: `${s.pathwayProgressPercent}%` }}
                        />
                      </div>
                      {s.currentMilestone && (
                        <div className="mt-1 truncate max-w-[130px] text-[10px] text-slate-400">
                          {s.currentMilestone}
                        </div>
                      )}
                    </td>
                    <td className="p-3 space-y-1">
                      <div>
                        <StatusBadge
                          status={s.emailVerified ? "verified" : "pending"}
                          customLabel={s.emailVerified ? "Email Active" : "Email Pending"}
                        />
                      </div>
                      <div>
                        <StatusBadge
                          status={s.profileVerificationStatus}
                          customLabel={`Profile: ${s.profileVerificationStatus.replace(/_/g, " ")}`}
                        />
                      </div>
                    </td>
                    <td className="p-3 space-y-1">
                      <div>
                        <StatusBadge
                          status={s.isPaid ? "paid" : "unpaid"}
                          customLabel={s.isPaid ? "Paid Customer" : "Unpaid / Lead"}
                        />
                      </div>
                      <div className="text-[11px] text-slate-400">{s.readinessClassification}</div>
                    </td>
                    <td className="p-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setDrawerStudent(s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 font-semibold hover:bg-slate-500/10"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Quick View</span>
                      </button>
                      <Link
                        href={`/admin/crm/?search=${encodeURIComponent(s.studentId)}`}
                        className="btn-cerulean inline-flex items-center rounded-lg px-2.5 py-1.5 font-semibold"
                      >
                        360° CRM
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs">
          <span className="text-slate-400">Page {page}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-white/15 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={students.length < 20}
              onClick={() => setPage((p) => (p < totalPages ? p + 1 : p + 1))}
              className="rounded-lg border border-white/15 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Student Quick Preview Drawer */}
      <SlideOverDrawer
        open={Boolean(drawerStudent)}
        onClose={() => setDrawerStudent(null)}
        title={drawerStudent ? drawerStudent.fullName : ""}
        subtitle={
          drawerStudent
            ? `${drawerStudent.studentId} · ${drawerStudent.email}`
            : undefined
        }
        footer={
          drawerStudent ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => void handleArchiveStudent(drawerStudent)}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 px-3 py-2 font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{drawerStudent.archivedAt ? "Restore Account" : "Archive Account"}</span>
              </button>
              <Link
                href={`/admin/crm/?search=${encodeURIComponent(drawerStudent.studentId)}`}
                className="btn-gold inline-flex items-center gap-1 rounded-xl px-4 py-2 font-semibold"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Open Full Student 360°</span>
              </Link>
            </div>
          ) : undefined
        }
      >
        {drawerStudent && (
          <div className="space-y-5 text-xs text-slate-700">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <span className="text-[11px] text-slate-500">Destination</span>
                <p className="mt-0.5 font-semibold text-[#071426]">
                  {drawerStudent.destinationDecision === "decided"
                    ? `${drawerStudent.targetCountryCode} (${drawerStudent.targetAuthorityCode || ""})`
                    : "Not Decided"}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Pathway Progress</span>
                <p className="mt-0.5 font-semibold text-[#071426]">
                  {drawerStudent.pathwayProgressPercent}% · {drawerStudent.currentMilestone || "No active milestone"}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Email Verification</span>
                <div className="mt-1">
                  <StatusBadge status={drawerStudent.emailVerified ? "verified" : "pending"} />
                </div>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Academic Verification</span>
                <div className="mt-1">
                  <StatusBadge status={drawerStudent.academicVerificationStatus} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 font-semibold text-[#071426]">
                <Tag className="h-4 w-4 text-[#D4AF37]" />
                <span>Assigned CRM Tags</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {drawerStudent.tags.length === 0 ? (
                  <span className="text-slate-500">No tags assigned.</span>
                ) : (
                  drawerStudent.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-800"
                    >
                      {t}
                    </span>
                  ))
                )}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={drawerTagInput}
                  onChange={(e) => setDrawerTagInput(e.target.value)}
                  placeholder="Add tag slug (e.g. exam-approaching)"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5"
                />
                <button
                  type="button"
                  onClick={() => void handleQuickAddTag(drawerStudent)}
                  className="btn-cerulean rounded-xl px-3 py-1.5 font-semibold text-white"
                >
                  Add Tag
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="flex items-center gap-1.5 font-semibold text-[#071426]">
                <ShieldCheck className="h-4 w-4 text-[#059669]" />
                <span>Verification Quick Link</span>
              </h3>
              <p className="text-slate-600">
                Review profile, academic credentials, and regulatory documents from the dedicated verification desk.
              </p>
              <Link
                href="/admin/students/verification/"
                className="inline-block font-semibold text-[#163D73] hover:underline"
              >
                Open Student Verification Operations →
              </Link>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}

export default function AdminAllStudentsPage() {
  return (
    <AdminPortalShell
      title="All Students"
      subtitle="Enterprise Student Directory, Multi-Filter Segmentation, Quick Drawer & Exports"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading students...</div>}>
        <AllStudentsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
