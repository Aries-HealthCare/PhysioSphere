"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Command, FileText, GraduationCap, Search, Users, X } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

interface SearchResultPayload {
  students: {
    studentUserId: string;
    studentId: string;
    fullName: string;
    targetCountryCode: string | null;
    targetAuthorityCode: string | null;
  }[];
  leads: {
    leadId: string;
    fullName: string;
    email: string;
    status: string;
    preferredPathway: string;
  }[];
  orders: {
    orderNumber: string;
    studentId: string;
    currency: string;
    totalMinorUnits: number;
    status: string;
  }[];
  services: { code: string; name: string; category: string }[];
  packages: { code: string; name: string; tier: string }[];
  examinations: { examCode: string; title: string; examCategory: string }[];
  pathways: { templateKey: string; name: string; countryCode: string; authorityCode: string }[];
}

const QUICK_ROUTES = [
  { label: "Executive Dashboard", href: "/admin/", group: "Executive Workspace" },
  { label: "Lead Management & CRM", href: "/admin/leads/", group: "Executive Workspace" },
  { label: "Student Management", href: "/admin/students/", group: "Executive Workspace" },
  { label: "Add New Student", href: "/admin/students/new/", group: "Executive Workspace" },
  { label: "Student 360° CRM", href: "/admin/crm/", group: "Executive Workspace" },
  { label: "Paths & Steps Builder", href: "/admin/pathways/", group: "Executive Workspace" },
  { label: "Packages & Services", href: "/admin/commerce/?tab=services", group: "Commerce" },
  { label: "Mock Tests & XML Import", href: "/admin/exams/", group: "Examinations" },
  { label: "Exam Configurations", href: "/admin/exam-configurations/", group: "Examinations" },
  { label: "Payments & Pricing", href: "/admin/revenue/", group: "Commerce" },
  { label: "Invoices", href: "/admin/invoices/", group: "Commerce" },
  { label: "Refunds & Reconciliation", href: "/admin/refunds/", group: "Commerce" },
  { label: "Professors & Mentorship", href: "/admin/mentorship/", group: "Operations" },
  { label: "Reports & Analytics", href: "/admin/analytics/", group: "Operations" },
  { label: "Communications", href: "/admin/communications/", group: "Operations" },
  { label: "Support Tickets", href: "/admin/support/", group: "Operations" },
  { label: "Admin Management", href: "/admin/admin-management/", group: "Administration" },
  { label: "Role Management", href: "/admin/roles/", group: "Administration" },
  { label: "Website Content", href: "/admin/content/", group: "Administration" },
  { label: "System Health", href: "/admin/system-health/", group: "Administration" },
  { label: "System Settings", href: "/admin/settings/", group: "Administration" },
  { label: "Audit Logs", href: "/admin/audit-logs/", group: "Administration" },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultPayload | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiClient.get<SearchResultPayload>(
          `/admin/search?q=${encodeURIComponent(trimmed)}`
        );
        setResults(res);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [open, query]);

  if (!open) return null;

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const filteredRoutes = query.trim()
    ? QUICK_ROUTES.filter((r) =>
        `${r.label} ${r.group}`.toLowerCase().includes(query.trim().toLowerCase())
      )
    : QUICK_ROUTES;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Global CRM Command Palette"
    >
      <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: "var(--ps-surface, #FFFFFF)",
          borderColor: "var(--ps-border, #E2E8F0)",
          color: "var(--ps-text-primary, #182638)",
        }}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--ps-border, #E2E8F0)" }}
        >
          <Search className="h-4 w-4" style={{ color: "var(--ps-blue, #2563EB)" }} />
          <input
            type="text"
            name="command-palette-search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students, PS IDs, leads, orders, exams, or jump to module..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
            style={{ color: "var(--ps-text-primary, #182638)" }}
          />
          {loading && (
            <span className="text-[11px]" style={{ color: "var(--ps-blue, #2563EB)" }}>
              Searching...
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 hover:opacity-80"
            style={{ color: "var(--ps-text-secondary, #66758A)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-3 text-xs">
          {results && results.students.length > 0 && (
            <div className="space-y-1">
              <p
                className="px-2 text-[10px] font-bold tracking-wider uppercase"
                style={{ color: "var(--ps-accent, #B89A58)" }}
              >
                Students
              </p>
              {results.students.map((s) => (
                <button
                  key={s.studentUserId}
                  type="button"
                  onClick={() => go(`/admin/crm/?search=${encodeURIComponent(s.studentId)}`)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-500/10"
                >
                  <span className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" style={{ color: "var(--ps-blue)" }} />
                    <strong>{s.fullName}</strong>
                    <code style={{ color: "var(--ps-accent)" }}>{s.studentId}</code>
                  </span>
                  <span style={{ color: "var(--ps-text-secondary)" }}>
                    {s.targetCountryCode || "UNDECIDED"}{" "}
                    {s.targetAuthorityCode ? `(${s.targetAuthorityCode})` : ""}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results && results.leads.length > 0 && (
            <div className="space-y-1">
              <p
                className="px-2 text-[10px] font-bold tracking-wider uppercase"
                style={{ color: "var(--ps-accent, #B89A58)" }}
              >
                Leads
              </p>
              {results.leads.map((l) => (
                <button
                  key={l.leadId}
                  type="button"
                  onClick={() => go("/admin/leads/")}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-500/10"
                >
                  <span>
                    <strong>{l.fullName}</strong> ·{" "}
                    <span style={{ color: "var(--ps-text-secondary)" }}>{l.email}</span>
                  </span>
                  <span style={{ color: "var(--ps-blue)" }}>{l.status}</span>
                </button>
              ))}
            </div>
          )}

          {results && results.orders.length > 0 && (
            <div className="space-y-1">
              <p
                className="px-2 text-[10px] font-bold tracking-wider uppercase"
                style={{ color: "var(--ps-accent, #B89A58)" }}
              >
                Orders
              </p>
              {results.orders.map((o) => (
                <button
                  key={o.orderNumber}
                  type="button"
                  onClick={() => go("/admin/commerce/?tab=orders")}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-500/10"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5" style={{ color: "var(--ps-accent)" }} />
                    <code>{o.orderNumber}</code>
                    <span style={{ color: "var(--ps-text-secondary)" }}>({o.studentId})</span>
                  </span>
                  <span style={{ color: "var(--ps-emerald)" }}>{o.status}</span>
                </button>
              ))}
            </div>
          )}

          {results && results.examinations.length > 0 && (
            <div className="space-y-1">
              <p
                className="px-2 text-[10px] font-bold tracking-wider uppercase"
                style={{ color: "var(--ps-accent, #B89A58)" }}
              >
                Examinations
              </p>
              {results.examinations.map((ex) => (
                <button
                  key={ex.examCode}
                  type="button"
                  onClick={() => go("/admin/exams/")}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-500/10"
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="h-3.5 w-3.5" style={{ color: "var(--ps-blue)" }} />
                    <strong>{ex.title}</strong>
                  </span>
                  <span style={{ color: "var(--ps-text-secondary)" }}>{ex.examCategory}</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-1">
            <p
              className="px-2 text-[10px] font-bold tracking-wider uppercase"
              style={{ color: "var(--ps-text-muted, #8B9BB0)" }}
            >
              Quick Navigation
            </p>
            {filteredRoutes.map((route) => (
              <button
                key={route.href}
                type="button"
                onClick={() => go(route.href)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-500/10"
              >
                <span className="flex items-center gap-2">
                  <Command className="h-3.5 w-3.5" style={{ color: "var(--ps-accent)" }} />
                  <span className="font-medium">{route.label}</span>
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[10px]"
                  style={{ color: "var(--ps-text-secondary)" }}
                >
                  <span>{route.group}</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
