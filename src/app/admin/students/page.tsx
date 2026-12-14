"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  Download,
  Eye,
  Layers,
  Mail,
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
import { apiClient, ApiClientError } from "@/lib/apiClient";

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
  const [resendingUserId, setResendingUserId] = useState<string | null>(null);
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
      setTotalPages(Math.max(1, res.students.length === 20 ? page + 1 : page));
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
    setFeedback(`${student.studentId} ${nextArchived ? "archived" : "restored"} successfully.`);
    setDrawerStudent(null);
    await loadStudents();
  };

  const handleResendVerification = async (student: StudentRow) => {
    setResendingUserId(student.studentUserId);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ message: string }>(
        `/admin/students/${student.studentUserId}/resend-verification`,
        {}
      );
      setFeedback(res.message || `Verification link sent to ${student.email}.`);
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError
          ? err.message
          : `Could not resend verification link to ${student.email}.`
      );
    } finally {
      setResendingUserId(null);
    }
  };

  const exportSelectedCsv = () => {
    const rows =
      selectedIds.length > 0
        ? students.filter((s) => selectedIds.includes(s.studentUserId))
        : students;
    const header = [
      "Student ID",
      "Full Name",
      "Email",
      "Country",
      "Authority",
      "Email Verified",
      "Status",
    ];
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
      {/* KPI Cards — spacious responsive 4-column grid prevents label clipping (DEF-010) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <KpiCard label="Total Students" value={kpis?.total ?? 0} tone="navy" onClick={() => setTab("all")} />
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
          label="Decided Destination"
          value={kpis?.decided ?? 0}
          tone="blue"
          onClick={() => setTab("decided")}
        />
        <KpiCard
          label="Undecided"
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
          label="Paying Students"
          value={kpis?.paying ?? 0}
          tone="gold"
          onClick={() => setTab("all")}
        />
      </div>

      {/* Action Toolbar & Tabs */}
      <div className="ps-card rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {TABS.map(([key, label]) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key);
                    setPage(1);
                  }}
                  className="rounded-xl border px-3 py-1.5 font-semibold transition-colors"
                  style={{
                    borderColor: active ? "var(--ps-primary)" : "var(--ps-border)",
                    background: active ? "var(--ps-primary)" : "var(--ps-surface-muted)",
                    color: active ? "#FFFFFF" : "var(--ps-text)",
                  }}
                >
                  {label}
                </button>
              );
            })}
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
                className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-semibold"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Bulk Action ({selectedIds.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={exportSelectedCsv}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <Link
              href="/admin/students/new/"
              className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Add New Student</span>
            </Link>
          </div>
        </div>

        {/* Multi-Filter Controls */}
        <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5"
              style={{ color: "var(--ps-text-muted)" }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, Student ID (PS-...), country..."
              className="ps-input w-full rounded-xl py-2 pr-3 pl-9"
            />
          </div>

          <select
            value={countryCode}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setPage(1);
            }}
            className="ps-input rounded-xl px-3 py-2"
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
            className="ps-input rounded-xl px-3 py-2"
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
            className="ps-input rounded-xl px-3 py-2"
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
              className="ps-input flex-1 rounded-xl px-2.5 py-2"
            >
              <option value="createdAt">Sort: Registered</option>
              <option value="fullName">Sort: Name</option>
              <option value="studentId">Sort: PS ID</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
              className="ps-btn-secondary rounded-xl px-2.5 py-2 font-semibold"
              aria-label="Toggle sort order"
            >
              {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <p
          className="rounded-xl border px-4 py-2 text-xs font-medium"
          style={{
            borderColor: "var(--ps-emerald)",
            background: "var(--ps-emerald-soft)",
            color: "var(--ps-emerald)",
          }}
        >
          {feedback}
        </p>
      )}

      {/* Enterprise Table */}
      <div className="ps-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className="border-b text-[11px] uppercase"
                style={{
                  borderColor: "var(--ps-border)",
                  background: "var(--ps-surface-muted)",
                  color: "var(--ps-text-muted)",
                }}
              >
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
                  <td
                    colSpan={8}
                    className="p-8 text-center"
                    style={{ color: "var(--ps-text-muted)" }}
                  >
                    <RefreshCcw
                      className="mx-auto mb-2 h-5 w-5 animate-spin"
                      style={{ color: "var(--ps-blue)" }}
                    />
                    Loading student directory...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-8 text-center"
                    style={{ color: "var(--ps-text-muted)" }}
                  >
                    No students match the selected filters.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr
                    key={s.studentUserId}
                    className="border-b transition-colors hover:opacity-95"
                    style={{ borderColor: "var(--ps-border)" }}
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
                        <div
                          className="ps-preserve-white flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                          style={{ background: "var(--ps-primary)" }}
                        >
                          {s.fullName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold" style={{ color: "var(--ps-text)" }}>
                            {s.fullName}
                          </div>
                          <div
                            className="font-mono text-[11px] font-semibold"
                            style={{ color: "var(--ps-blue)" }}
                          >
                            {s.studentId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div style={{ color: "var(--ps-text)" }}>{s.email}</div>
                      <div className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                        {s.phoneCountryCode} {s.phoneNumber}
                      </div>
                    </td>
                    <td className="p-3">
                      {s.destinationDecision === "decided" ? (
                        <div>
                          <StatusBadge status="decided" customLabel={s.targetCountryCode || "Decided"} />
                          <div className="mt-1 text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                            {s.targetAuthorityCode || "Authority Pending"}
                          </div>
                        </div>
                      ) : (
                        <StatusBadge status="not_decided" />
                      )}
                    </td>
                    <td className="min-w-[130px] p-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span style={{ color: "var(--ps-text)" }}>{s.pathwayProgressPercent}%</span>
                      </div>
                      <div
                        className="mt-1 h-1.5 overflow-hidden rounded-full"
                        style={{ background: "var(--ps-surface-muted)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${s.pathwayProgressPercent}%`,
                            background: "var(--ps-blue)",
                          }}
                        />
                      </div>
                      {s.currentMilestone && (
                        <div
                          className="mt-1 max-w-[130px] truncate text-[10px]"
                          style={{ color: "var(--ps-text-muted)" }}
                        >
                          {s.currentMilestone}
                        </div>
                      )}
                    </td>
                    <td className="space-y-1 p-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          status={s.emailVerified ? "verified" : "pending"}
                          customLabel={s.emailVerified ? "Email Active" : "Email Pending"}
                        />
                        {!s.emailVerified && (
                          <button
                            type="button"
                            onClick={() => void handleResendVerification(s)}
                            disabled={resendingUserId === s.studentUserId}
                            className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors disabled:opacity-60"
                            style={{
                              borderColor: "var(--ps-blue)",
                              background: "var(--ps-blue-soft, rgba(56,189,248,0.12))",
                              color: "var(--ps-blue)",
                            }}
                          >
                            <Mail className="h-3 w-3" />
                            <span>
                              {resendingUserId === s.studentUserId
                                ? "Sending..."
                                : "Resend Link"}
                            </span>
                          </button>
                        )}
                      </div>
                      <div>
                        <StatusBadge
                          status={s.profileVerificationStatus}
                          customLabel={`Profile: ${s.profileVerificationStatus.replace(/_/g, " ")}`}
                        />
                      </div>
                    </td>
                    <td className="space-y-1 p-3">
                      <div>
                        <StatusBadge
                          status={s.isPaid ? "paid" : "unpaid"}
                          customLabel={s.isPaid ? "Paid Customer" : "Unpaid / Lead"}
                        />
                      </div>
                      <div className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                        {s.readinessClassification}
                      </div>
                    </td>
                    <td className="space-x-2 p-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setDrawerStudent(s)}
                        className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Quick View</span>
                      </button>
                      <Link
                        href={`/admin/crm/?search=${encodeURIComponent(s.studentId)}`}
                        className="ps-btn-primary inline-flex items-center rounded-lg px-2.5 py-1.5 font-semibold"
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
        <div
          className="flex items-center justify-between border-t px-4 py-3 text-xs"
          style={{ borderColor: "var(--ps-border)" }}
        >
          <span style={{ color: "var(--ps-text-muted)" }}>Page {page}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="ps-btn-secondary rounded-lg px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={students.length < 20}
              onClick={() => setPage((p) => (p < totalPages ? p + 1 : p + 1))}
              className="ps-btn-secondary rounded-lg px-3 py-1 disabled:opacity-40"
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
          drawerStudent ? `${drawerStudent.studentId} · ${drawerStudent.email}` : undefined
        }
        footer={
          drawerStudent ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => void handleArchiveStudent(drawerStudent)}
                className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 font-semibold"
                style={{
                  borderColor: "var(--ps-rose)",
                  background: "var(--ps-rose-soft)",
                  color: "var(--ps-rose)",
                }}
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{drawerStudent.archivedAt ? "Restore Account" : "Archive Account"}</span>
              </button>
              <Link
                href={`/admin/crm/?search=${encodeURIComponent(drawerStudent.studentId)}`}
                className="ps-btn-accent inline-flex items-center gap-1 rounded-xl px-4 py-2 font-semibold"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Open Full Student 360°</span>
              </Link>
            </div>
          ) : undefined
        }
      >
        {drawerStudent && (
          <div className="space-y-5 text-xs" style={{ color: "var(--ps-text)" }}>
            <div className="ps-card-muted grid grid-cols-2 gap-3 rounded-xl p-4">
              <div>
                <span className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                  Destination
                </span>
                <p className="mt-0.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                  {drawerStudent.destinationDecision === "decided"
                    ? `${drawerStudent.targetCountryCode} (${drawerStudent.targetAuthorityCode || ""})`
                    : "Not Decided"}
                </p>
              </div>
              <div>
                <span className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                  Pathway Progress
                </span>
                <p className="mt-0.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                  {drawerStudent.pathwayProgressPercent}% ·{" "}
                  {drawerStudent.currentMilestone || "No active milestone"}
                </p>
              </div>
              <div>
                <span className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                  Email Verification
                </span>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <StatusBadge status={drawerStudent.emailVerified ? "verified" : "pending"} />
                  {!drawerStudent.emailVerified && (
                    <button
                      type="button"
                      onClick={() => void handleResendVerification(drawerStudent)}
                      disabled={resendingUserId === drawerStudent.studentUserId}
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-60"
                      style={{
                        borderColor: "var(--ps-blue)",
                        color: "var(--ps-blue)",
                      }}
                    >
                      <Mail className="h-3 w-3" />
                      <span>
                        {resendingUserId === drawerStudent.studentUserId
                          ? "Sending..."
                          : "Resend Link"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <div>
                <span className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                  Academic Verification
                </span>
                <div className="mt-1">
                  <StatusBadge status={drawerStudent.academicVerificationStatus} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                <Tag className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                <span>Assigned CRM Tags</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {drawerStudent.tags.length === 0 ? (
                  <span style={{ color: "var(--ps-text-muted)" }}>No tags assigned.</span>
                ) : (
                  drawerStudent.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border px-2.5 py-0.5 font-semibold"
                      style={{
                        borderColor: "var(--ps-border)",
                        background: "var(--ps-surface-muted)",
                        color: "var(--ps-text)",
                      }}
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
                  className="ps-input flex-1 rounded-xl px-3 py-1.5"
                />
                <button
                  type="button"
                  onClick={() => void handleQuickAddTag(drawerStudent)}
                  className="ps-btn-primary rounded-xl px-3 py-1.5 font-semibold"
                >
                  Add Tag
                </button>
              </div>
            </div>

            <div className="ps-card-muted space-y-2 rounded-xl p-4">
              <h3 className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                <ShieldCheck className="h-4 w-4" style={{ color: "var(--ps-emerald)" }} />
                <span>Verification Quick Link</span>
              </h3>
              <p style={{ color: "var(--ps-text-muted)" }}>
                Review profile, academic credentials, and regulatory documents from the dedicated verification desk.
              </p>
              <Link
                href="/admin/students/verification/"
                className="inline-block font-semibold hover:underline"
                style={{ color: "var(--ps-blue)" }}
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
      <Suspense
        fallback={
          <div className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
            Loading students...
          </div>
        }
      >
        <AllStudentsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
