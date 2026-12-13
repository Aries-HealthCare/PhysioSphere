"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileCheck,
  FileText,
  GraduationCap,
  HelpCircle,
  Lock,
  MessageSquare,
  Receipt,
  Route,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  Video,
} from "lucide-react";
import type { EmployeeWorkspacePayload } from "@/components/admin/AdminPortalShell";
import {
  DonutDistributionChart,
  PathwayProgressBars,
} from "@/components/admin/ui/EnterpriseCharts";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { EmptyState, PortalCard, SectionHeader } from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";

function num(kpis: Record<string, number | string>, key: string): number {
  const val = kpis[key];
  return typeof val === "number" ? val : Number(val ?? 0) || 0;
}

function formatInrFromMinor(minorUnits: number): string {
  const rupees = Math.round(minorUnits / 100);
  return `₹${rupees.toLocaleString("en-IN")}`;
}

function formatMinor(minorUnits: number, currency = "INR"): string {
  const major = Math.round(minorUnits / 100);
  if (currency === "USD") return `$${major.toLocaleString("en-US")}`;
  if (currency === "GBP") return `£${major.toLocaleString("en-GB")}`;
  return `₹${major.toLocaleString("en-IN")}`;
}

function strVal(row: Record<string, unknown>, key: string, fallback = "—"): string {
  const v = row[key];
  if (v === null || v === undefined || v === "") return fallback;
  return String(v);
}

function CountryScopeBadges({ codes }: { codes: string[] }) {
  if (!codes || codes.length === 0) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
        style={{ backgroundColor: "var(--ps-blue-soft)", color: "var(--ps-blue)" }}
      >
        Global Scope
      </span>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {codes.map((c) => (
        <span
          key={c}
          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{ backgroundColor: "var(--ps-accent-soft)", color: "var(--ps-accent)" }}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

function WorkspaceHero({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  return (
    <PortalCard className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase"
            style={{ backgroundColor: "var(--ps-accent-soft)", color: "var(--ps-accent)" }}
          >
            {workspace.workspaceBadge} Workspace
          </span>
          <CountryScopeBadges codes={workspace.assignedCountryCodes} />
        </div>
        <h2
          className="text-xl font-bold tracking-tight"
          style={{ color: "var(--ps-text-primary)" }}
        >
          {workspace.workspaceTitle}
        </h2>
        <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
          {workspace.workspaceSubtitle}
          {userEmail ? ` · Signed in as ${userEmail}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {workspace.navigationGroups[0]?.items.slice(1, 4).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors hover:opacity-90"
            style={{
              borderColor: "var(--ps-border)",
              backgroundColor: "var(--ps-surface-muted)",
              color: "var(--ps-text-primary)",
            }}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </PortalCard>
  );
}

function ProfessorDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList, secondaryList = [] } = workspace;
  const assignedStudents = summaryList;
  const recentResults = secondaryList;

  const subjectWeakCounts = recentResults.reduce<Record<string, number>>((acc, row) => {
    const topics = Array.isArray(row.weakTopics) ? (row.weakTopics as unknown[]) : [];
    for (const t of topics) {
      const label = String(t || "").trim();
      if (label) acc[label] = (acc[label] || 0) + 1;
    }
    return acc;
  }, {});

  const weakTopicItems = Object.entries(subjectWeakCounts)
    .slice(0, 5)
    .map(([label, value]) => ({ label, value }));

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-professor">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Assigned Students"
          value={num(kpis, "assignedStudentsCount")}
          subtitle="Active cohort in your roster"
          icon={<Users className="h-4 w-4" />}
          tone="blue"
          href="/admin/students/"
        />
        <KpiCard
          label="Active Classes & Batches"
          value={num(kpis, "activeClassesCount")}
          subtitle="Running coaching programmes"
          icon={<BookOpen className="h-4 w-4" />}
          tone="emerald"
          href="/admin/coaching/"
        />
        <KpiCard
          label="Average Exam Score"
          value={`${num(kpis, "averageScorePercent")}%`}
          subtitle={`${num(kpis, "assessmentsReviewed")} graded attempt${num(kpis, "assessmentsReviewed") === 1 ? "" : "s"}`}
          icon={<Award className="h-4 w-4" />}
          tone="gold"
          href="/admin/exams/"
        />
        <KpiCard
          label="Assigned Study Plans"
          value={num(kpis, "studyPlansCount")}
          subtitle="Structured preparation tracks"
          icon={<ClipboardCheck className="h-4 w-4" />}
          tone="indigo"
          href="/admin/coaching/?tab=study-plans"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <PortalCard className="xl:col-span-7">
          <SectionHeader
            title="Assigned Students"
            subtitle="Students mapped to your teaching & evaluation scope"
            action={
              <Link
                href="/admin/students/"
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--ps-blue)" }}
              >
                Open Roster
              </Link>
            }
          />
          <div className="mt-4 overflow-x-auto">
            {assignedStudents.length === 0 ? (
              <EmptyState
                title="No assigned students yet"
                description="Super Admin can assign specific students or country scopes to your faculty profile."
              />
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                  >
                    <th className="py-2 pr-3 font-semibold">Student ID</th>
                    <th className="py-2 pr-3 font-semibold">Student Name</th>
                    <th className="py-2 pr-3 font-semibold">Target</th>
                    <th className="py-2 font-semibold">Academic Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                  {assignedStudents.map((s, idx) => (
                    <tr key={strVal(s, "studentId", String(idx))}>
                      <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                        {strVal(s, "studentId")}
                      </td>
                      <td className="py-2.5 pr-3 font-medium" style={{ color: "var(--ps-text-primary)" }}>
                        {strVal(s, "fullName")}
                      </td>
                      <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                        {strVal(s, "targetCountryCode", "Undecided")} · {strVal(s, "targetExamCode", strVal(s, "targetAuthorityCode", "—"))}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={strVal(s, "academicVerificationStatus", "pending")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </PortalCard>

        <PortalCard className="xl:col-span-5 space-y-5">
          <SectionHeader
            title="Weak Areas & Recent Evaluations"
            subtitle="Topics needing faculty review across recent attempts"
          />
          <DonutDistributionChart
            items={weakTopicItems}
            centerValue={num(kpis, "assessmentsReviewed")}
            centerLabel="Attempts"
            emptyText="No weak-topic alerts recorded in recent attempts."
          />
          {recentResults.length > 0 && (
            <div className="space-y-2 border-t pt-3" style={{ borderColor: "var(--ps-border)" }}>
              {recentResults.slice(0, 4).map((r, i) => (
                <div
                  key={`${strVal(r, "studentId")}-${i}`}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-xs"
                  style={{ backgroundColor: "var(--ps-surface-muted)" }}
                >
                  <div>
                    <p className="font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(r, "examTitle", strVal(r, "examCode"))}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Student {strVal(r, "studentId")}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums" style={{ color: "var(--ps-blue)" }}>
                    {Number(r.percentage ?? 0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </PortalCard>
      </div>
    </div>
  );
}

function MentorDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList, secondaryList = [] } = workspace;
  const mentees = summaryList;
  const consultations = secondaryList;

  const verifiedCount = mentees.filter(
    (m) => strVal(m, "profileVerificationStatus") === "verified"
  ).length;
  const decidedCount = mentees.filter(
    (m) => strVal(m, "destinationDecision") === "decided"
  ).length;

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-mentor">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="My Mentees"
          value={num(kpis, "menteesCount")}
          subtitle="Students under mentorship guidance"
          icon={<UserCheck className="h-4 w-4" />}
          tone="blue"
          href="/admin/students/"
        />
        <KpiCard
          label="Active Student Pathways"
          value={num(kpis, "activePathwaysCount")}
          subtitle="Tracked country milestones"
          icon={<Route className="h-4 w-4" />}
          tone="emerald"
          href="/admin/pathways/"
        />
        <KpiCard
          label="Upcoming Consultations"
          value={num(kpis, "upcomingConsultationsCount")}
          subtitle="Pending & scheduled sessions"
          icon={<Video className="h-4 w-4" />}
          tone="gold"
          href="/admin/coaching/?tab=consultations"
        />
        <KpiCard
          label="Active Study Plans"
          value={num(kpis, "studyPlansCount")}
          subtitle="Custom weekly milestones"
          icon={<Calendar className="h-4 w-4" />}
          tone="indigo"
          href="/admin/coaching/?tab=study-plans"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <PortalCard className="xl:col-span-7">
          <SectionHeader
            title="Mentee Roster & Pathway Status"
            subtitle="Monitor destination readiness and verification progress"
          />
          <div className="mt-4 overflow-x-auto">
            {mentees.length === 0 ? (
              <EmptyState
                title="No mentees assigned"
                description="Assigned students will appear here once linked to your mentorship roster."
              />
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                  >
                    <th className="py-2 pr-3 font-semibold">Student ID</th>
                    <th className="py-2 pr-3 font-semibold">Mentee</th>
                    <th className="py-2 pr-3 font-semibold">Destination</th>
                    <th className="py-2 font-semibold">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                  {mentees.map((m, idx) => (
                    <tr key={strVal(m, "studentId", String(idx))}>
                      <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                        {strVal(m, "studentId")}
                      </td>
                      <td className="py-2.5 pr-3 font-medium" style={{ color: "var(--ps-text-primary)" }}>
                        {strVal(m, "fullName")}
                      </td>
                      <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                        {strVal(m, "targetCountryCode", "Undecided")} ({strVal(m, "targetAuthorityCode", "—")})
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={strVal(m, "profileVerificationStatus", "pending")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </PortalCard>

        <PortalCard className="xl:col-span-5 space-y-5">
          <SectionHeader
            title="Mentee Readiness & Upcoming Sessions"
            subtitle="Verification split and active consultation queue"
          />
          <PathwayProgressBars
            steps={[
              {
                label: "Destination Confirmed",
                count: decidedCount,
                total: Math.max(1, mentees.length),
              },
              {
                label: "Profile Verified",
                count: verifiedCount,
                total: Math.max(1, mentees.length),
              },
            ]}
          />
          <div className="space-y-2 border-t pt-3" style={{ borderColor: "var(--ps-border)" }}>
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--ps-text-muted)" }}>
              Upcoming Consultations
            </p>
            {consultations.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                No pending consultation bookings right now.
              </p>
            ) : (
              consultations.slice(0, 5).map((c, idx) => (
                <div
                  key={`${strVal(c, "studentId")}-${idx}`}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-xs"
                  style={{ backgroundColor: "var(--ps-surface-muted)" }}
                >
                  <div>
                    <p className="font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(c, "fullName", strVal(c, "studentId"))}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Preferred: {strVal(c, "preferredCountry", "Not Specified")}
                    </p>
                  </div>
                  <StatusBadge status={strVal(c, "status", "pending")} />
                </div>
              ))
            )}
          </div>
        </PortalCard>
      </div>
    </div>
  );
}

function CounsellorDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList } = workspace;
  const totalLeads = num(kpis, "totalLeads");
  const qualifiedLeads = num(kpis, "qualifiedLeads");
  const convertedLeads = num(kpis, "convertedLeads");
  const followUpLeads = num(kpis, "followUpLeads");
  const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-counsellor">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Active Pipeline Leads"
          value={totalLeads}
          subtitle={`${followUpLeads} awaiting follow-up`}
          icon={<MessageSquare className="h-4 w-4" />}
          tone="blue"
          href="/admin/leads/"
        />
        <KpiCard
          label="Qualified Prospects"
          value={qualifiedLeads}
          subtitle="Destination & service matched"
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="indigo"
          href="/admin/leads/?tab=pipeline"
        />
        <KpiCard
          label="Converted Admissions"
          value={convertedLeads}
          subtitle={`${conversionRate}% lead-to-student conversion`}
          icon={<TrendingUp className="h-4 w-4" />}
          tone="emerald"
          href="/admin/leads/?tab=converted"
        />
        <KpiCard
          label="Pending Consultations"
          value={num(kpis, "pendingConsultations")}
          subtitle="Discovery & counselling queue"
          icon={<Video className="h-4 w-4" />}
          tone="gold"
          href="/admin/coaching/?tab=consultations"
        />
      </div>

      <PortalCard>
        <SectionHeader
          title="Recent Enquiries & Follow-up Queue"
          subtitle="Click through to Lead Management to update counselling status or convert to student"
          action={
            <Link
              href="/admin/leads/"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--ps-blue)" }}
            >
              Open Pipeline
            </Link>
          }
        />
        <div className="mt-4 overflow-x-auto">
          {summaryList.length === 0 ? (
            <EmptyState
              title="No leads captured yet"
              description="Website enquiries and manually entered leads will populate here."
            />
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                >
                  <th className="py-2 pr-3 font-semibold">Lead ID</th>
                  <th className="py-2 pr-3 font-semibold">Prospective Student</th>
                  <th className="py-2 pr-3 font-semibold">Preferred Pathway</th>
                  <th className="py-2 pr-3 font-semibold">Source</th>
                  <th className="py-2 font-semibold">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                {summaryList.map((lead, idx) => (
                  <tr key={strVal(lead, "leadId", String(idx))}>
                    <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(lead, "leadId")}
                    </td>
                    <td className="py-2.5 pr-3">
                      <p className="font-medium" style={{ color: "var(--ps-text-primary)" }}>
                        {strVal(lead, "fullName")}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        {strVal(lead, "email")}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                      {strVal(lead, "preferredPathway", "Undecided")}
                    </td>
                    <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                      {strVal(lead, "leadSource", "website")}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={strVal(lead, "status", "New")} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </PortalCard>
    </div>
  );
}

function FinanceDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList, secondaryList = [] } = workspace;
  const gross = num(kpis, "grossInrMinorUnits");
  const refunds = num(kpis, "refundsInrMinorUnits");
  const net = num(kpis, "netInrMinorUnits");
  const target = Math.max(100, num(kpis, "monthlyTargetInrMinorUnits"));
  const targetPct = Math.min(100, Math.round((net / target) * 100));

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-finance">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Gross Collections (INR)"
          value={formatInrFromMinor(gross)}
          subtitle="Verified captured payments"
          icon={<CreditCard className="h-4 w-4" />}
          tone="blue"
          href="/admin/commerce/?tab=payments"
        />
        <KpiCard
          label="Net Collections (INR)"
          value={formatInrFromMinor(net)}
          subtitle={`${targetPct}% of ${formatInrFromMinor(target)} target`}
          icon={<TrendingUp className="h-4 w-4" />}
          tone="emerald"
          href="/admin/analytics/"
        />
        <KpiCard
          label="Processed Refunds"
          value={formatInrFromMinor(refunds)}
          subtitle="Gateway reconciled deductions"
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="rose"
          href="/admin/refunds/"
        />
        <KpiCard
          label="Invoices Issued"
          value={num(kpis, "invoicesIssuedCount")}
          subtitle="Authoritative tax & fee records"
          icon={<Receipt className="h-4 w-4" />}
          tone="gold"
          href="/admin/invoices/"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <PortalCard className="xl:col-span-7">
          <SectionHeader
            title="Recent Orders & Payment Ledger"
            subtitle="Verified backend checkout orders (non-student clinical data excluded)"
            action={
              <Link
                href="/admin/commerce/?tab=payments"
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--ps-blue)" }}
              >
                Reconcile Ledger
              </Link>
            }
          />
          <div className="mt-4 overflow-x-auto">
            {summaryList.length === 0 ? (
              <EmptyState title="No orders recorded" description="Student orders will appear here." />
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                  >
                    <th className="py-2 pr-3 font-semibold">Order #</th>
                    <th className="py-2 pr-3 font-semibold">Student</th>
                    <th className="py-2 pr-3 font-semibold">Amount</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                  {summaryList.map((o, idx) => (
                    <tr key={strVal(o, "orderNumber", String(idx))}>
                      <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                        {strVal(o, "orderNumber")}
                      </td>
                      <td className="py-2.5 pr-3 font-mono" style={{ color: "var(--ps-text-secondary)" }}>
                        {strVal(o, "studentId")}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums" style={{ color: "var(--ps-text-primary)" }}>
                        {formatMinor(Number(o.totalMinorUnits ?? 0), strVal(o, "currency", "INR"))}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={strVal(o, "status", "pending")} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </PortalCard>

        <PortalCard className="xl:col-span-5">
          <SectionHeader
            title="Recent Invoices"
            subtitle="Tax-compliant student billing documents"
            action={
              <Link
                href="/admin/invoices/"
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--ps-blue)" }}
              >
                All Invoices
              </Link>
            }
          />
          <div className="mt-4 space-y-2.5">
            {secondaryList.length === 0 ? (
              <EmptyState title="No invoices issued" description="Confirmed payments generate invoices automatically." />
            ) : (
              secondaryList.map((inv, idx) => (
                <div
                  key={strVal(inv, "invoiceNumber", String(idx))}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs"
                  style={{ backgroundColor: "var(--ps-surface-muted)" }}
                >
                  <div>
                    <p className="font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(inv, "invoiceNumber")}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      {strVal(inv, "studentName")} · {strVal(inv, "studentId")}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums" style={{ color: "var(--ps-emerald)" }}>
                    {formatMinor(Number(inv.totalMinorUnits ?? 0), strVal(inv, "currency", "INR"))}
                  </span>
                </div>
              ))
            )}
          </div>
        </PortalCard>
      </div>
    </div>
  );
}

function ExamManagerDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList } = workspace;

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-examination">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Published Mock Tests"
          value={num(kpis, "publishedExamsCount")}
          subtitle="Live paid exam simulations"
          icon={<GraduationCap className="h-4 w-4" />}
          tone="blue"
          href="/admin/exams/"
        />
        <KpiCard
          label="Approved Questions"
          value={num(kpis, "approvedQuestionsCount")}
          subtitle="Clinically vetted bank items"
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="emerald"
          href="/admin/exams/?tab=bank"
        />
        <KpiCard
          label="Clinical Case Bank"
          value={num(kpis, "clinicalCasesCount")}
          subtitle="Multi-question case scenarios"
          icon={<BookOpen className="h-4 w-4" />}
          tone="indigo"
          href="/admin/exams/?tab=cases"
        />
        <KpiCard
          label="Submitted Attempts"
          value={num(kpis, "attemptsCompletedCount")}
          subtitle="Scored student simulations"
          icon={<Award className="h-4 w-4" />}
          tone="gold"
          href="/admin/exams/?tab=analytics"
        />
      </div>

      <PortalCard>
        <SectionHeader
          title="Examination Catalogue & Pricing Overview"
          subtitle="Paid-only mock examination policy enforced across all jurisdictions"
          action={
            <Link
              href="/admin/exams/?tab=imports"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--ps-blue)" }}
            >
              XML Import Centre
            </Link>
          }
        />
        <div className="mt-4 overflow-x-auto">
          {summaryList.length === 0 ? (
            <EmptyState title="No examinations configured" description="Create an exam or import Moodle XML questions." />
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                >
                  <th className="py-2 pr-3 font-semibold">Code</th>
                  <th className="py-2 pr-3 font-semibold">Examination Title</th>
                  <th className="py-2 pr-3 font-semibold">Category</th>
                  <th className="py-2 pr-3 font-semibold">Questions</th>
                  <th className="py-2 pr-3 font-semibold">Price</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                {summaryList.map((ex, idx) => (
                  <tr key={strVal(ex, "examCode", String(idx))}>
                    <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(ex, "examCode")}
                    </td>
                    <td className="py-2.5 pr-3 font-medium" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(ex, "title")}
                    </td>
                    <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                      {strVal(ex, "examCategory", "Standard")}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums" style={{ color: "var(--ps-text-primary)" }}>
                      {Number(ex.questionCount ?? 0)}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold tabular-nums" style={{ color: "var(--ps-text-primary)" }}>
                      {formatMinor(Number(ex.sellingPriceMinorUnits ?? 0), strVal(ex, "currency", "INR"))}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={strVal(ex, "status", "draft")} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </PortalCard>
    </div>
  );
}

function DocumentationDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList } = workspace;

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-documentation">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Pending Document Reviews"
          value={num(kpis, "pendingDocsCount")}
          subtitle="Awaiting compliance verification"
          icon={<FileCheck className="h-4 w-4" />}
          tone="blue"
          href="/admin/pathways/?tab=documents"
        />
        <KpiCard
          label="Correction Requests"
          value={num(kpis, "correctionDocsCount")}
          subtitle="Returned to students for resubmission"
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="amber"
          href="/admin/pathways/?tab=documents"
        />
        <KpiCard
          label="UK HCPC SOP Cases"
          value={num(kpis, "hcpcCasesCount")}
          subtitle="Standards of Proficiency mappings"
          icon={<ShieldCheck className="h-4 w-4" />}
          tone="emerald"
          href="/admin/pathways/?tab=hcpc"
        />
        <KpiCard
          label="Ireland CORU Files"
          value={num(kpis, "coruCasesCount")}
          subtitle="International credentialing folders"
          icon={<FileText className="h-4 w-4" />}
          tone="indigo"
          href="/admin/pathways/?tab=coru"
        />
      </div>

      <PortalCard>
        <SectionHeader
          title="Document Review & Resubmission Queue"
          subtitle="Internal compliance review status (distinct from regulatory authority outcomes)"
          action={
            <Link
              href="/admin/pathways/?tab=documents"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--ps-blue)" }}
            >
              Open Review Queue
            </Link>
          }
        />
        <div className="mt-4 overflow-x-auto">
          {summaryList.length === 0 ? (
            <EmptyState
              title="All uploaded documents reviewed"
              description="New student uploads and resubmissions will appear in this queue."
            />
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                >
                  <th className="py-2 pr-3 font-semibold">Student ID</th>
                  <th className="py-2 pr-3 font-semibold">Document Title</th>
                  <th className="py-2 pr-3 font-semibold">Category</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                {summaryList.map((d, idx) => (
                  <tr key={`${strVal(d, "studentId")}-${idx}`}>
                    <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(d, "studentId")}
                    </td>
                    <td className="py-2.5 pr-3 font-medium" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(d, "title")}
                    </td>
                    <td className="py-2.5 pr-3 capitalize" style={{ color: "var(--ps-text-secondary)" }}>
                      {strVal(d, "category").replace(/_/g, " ")}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={strVal(d, "status", "uploaded")} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </PortalCard>
    </div>
  );
}

function SupportDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, summaryList } = workspace;

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-support">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Open Support Tickets"
          value={num(kpis, "openTicketsCount")}
          subtitle="Awaiting initial response"
          icon={<HelpCircle className="h-4 w-4" />}
          tone="blue"
          href="/admin/support/"
        />
        <KpiCard
          label="High / Urgent Priority"
          value={num(kpis, "highPriorityTicketsCount")}
          subtitle="SLA escalation focus"
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="rose"
          href="/admin/support/"
        />
        <KpiCard
          label="In Progress"
          value={num(kpis, "inProgressTicketsCount")}
          subtitle="Actively being resolved"
          icon={<MessageSquare className="h-4 w-4" />}
          tone="amber"
          href="/admin/support/"
        />
        <KpiCard
          label="Resolved Tickets"
          value={num(kpis, "resolvedTicketsCount")}
          subtitle="Closed with student confirmation"
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="emerald"
          href="/admin/support/"
        />
      </div>

      <PortalCard>
        <SectionHeader
          title="Active Student Support Queue"
          subtitle="Ticket updates sync directly to the Student Portal"
          action={
            <Link
              href="/admin/support/"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--ps-blue)" }}
            >
              Respond in Ticket Desk
            </Link>
          }
        />
        <div className="mt-4 overflow-x-auto">
          {summaryList.length === 0 ? (
            <EmptyState title="Support queue clear" description="No open student tickets require action right now." />
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                >
                  <th className="py-2 pr-3 font-semibold">Ticket #</th>
                  <th className="py-2 pr-3 font-semibold">Student</th>
                  <th className="py-2 pr-3 font-semibold">Subject</th>
                  <th className="py-2 pr-3 font-semibold">Priority</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                {summaryList.map((t, idx) => (
                  <tr key={strVal(t, "ticketNumber", String(idx))}>
                    <td className="py-2.5 pr-3 font-mono font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(t, "ticketNumber")}
                    </td>
                    <td className="py-2.5 pr-3 font-mono" style={{ color: "var(--ps-text-secondary)" }}>
                      {strVal(t, "studentId")}
                    </td>
                    <td className="py-2.5 pr-3 font-medium" style={{ color: "var(--ps-text-primary)" }}>
                      {strVal(t, "subject")}
                    </td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={strVal(t, "priority", "normal")} />
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={strVal(t, "status", "open")} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </PortalCard>
    </div>
  );
}

function CustomRoleDashboard({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  const { kpis, permissions, navigationGroups } = workspace;

  return (
    <div className="space-y-6" data-testid="workspace-dashboard-custom">
      <WorkspaceHero workspace={workspace} userEmail={userEmail} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Granted Scopes"
          value={num(kpis, "grantedPermissionsCount")}
          subtitle="Dynamic RBAC permissions active"
          icon={<Lock className="h-4 w-4" />}
          tone="gold"
        />
        {permissions.some((p) => p.startsWith("students:") || p === "*") && (
          <KpiCard
            label="Authorised Students"
            value={num(kpis, "studentsCount")}
            subtitle="Scoped student records"
            icon={<Users className="h-4 w-4" />}
            tone="blue"
            href="/admin/students/"
          />
        )}
        {permissions.some((p) => p.startsWith("leads:") || p === "*") && (
          <KpiCard
            label="Visible Leads"
            value={num(kpis, "leadsCount")}
            subtitle="CRM enquiry records"
            icon={<MessageSquare className="h-4 w-4" />}
            tone="emerald"
            href="/admin/leads/"
          />
        )}
        {permissions.some((p) => p.startsWith("exams:") || p === "*") && (
          <KpiCard
            label="Published Exams"
            value={num(kpis, "examsCount")}
            subtitle="Mock examination catalogue"
            icon={<GraduationCap className="h-4 w-4" />}
            tone="indigo"
            href="/admin/exams/"
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <PortalCard className="xl:col-span-6 space-y-3">
          <SectionHeader
            title="Authorised Navigation Modules"
            subtitle="Generated dynamically from your backend RBAC permissions"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {navigationGroups
              .flatMap((g) => g.items)
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors hover:opacity-90"
                  style={{
                    borderColor: "var(--ps-border)",
                    backgroundColor: "var(--ps-surface-muted)",
                    color: "var(--ps-text-primary)",
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ color: "var(--ps-accent)" }}>Open →</span>
                </Link>
              ))}
          </div>
        </PortalCard>

        <PortalCard className="xl:col-span-6 space-y-3">
          <SectionHeader
            title="Effective Backend Permission Scopes"
            subtitle="Live policy enforced across every API request and menu item"
          />
          <div className="flex flex-wrap gap-1.5">
            {permissions.map((perm) => (
              <span
                key={perm}
                className="rounded-lg border px-2 py-1 font-mono text-[11px]"
                style={{
                  borderColor: "var(--ps-border)",
                  backgroundColor: "var(--ps-surface-muted)",
                  color: "var(--ps-text-secondary)",
                }}
              >
                {perm}
              </span>
            ))}
          </div>
        </PortalCard>
      </div>
    </div>
  );
}

export function RoleWorkspaceDashboards({
  workspace,
  userEmail,
}: {
  workspace: EmployeeWorkspacePayload;
  userEmail?: string;
}) {
  switch (workspace.workspaceType) {
    case "professor":
      return <ProfessorDashboard workspace={workspace} userEmail={userEmail} />;
    case "mentor":
      return <MentorDashboard workspace={workspace} userEmail={userEmail} />;
    case "counsellor":
      return <CounsellorDashboard workspace={workspace} userEmail={userEmail} />;
    case "finance":
      return <FinanceDashboard workspace={workspace} userEmail={userEmail} />;
    case "examination":
      return <ExamManagerDashboard workspace={workspace} userEmail={userEmail} />;
    case "documentation":
      return <DocumentationDashboard workspace={workspace} userEmail={userEmail} />;
    case "support":
      return <SupportDashboard workspace={workspace} userEmail={userEmail} />;
    case "custom":
    default:
      return <CustomRoleDashboard workspace={workspace} userEmail={userEmail} />;
  }
}
