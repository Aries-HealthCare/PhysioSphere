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
  { label: "Executive Overview Dashboard", href: "/admin/", group: "Executive" },
  { label: "Revenue Command Centre (₹10L+)", href: "/admin/revenue/", group: "Finance" },
  { label: "All Students CRM", href: "/admin/students/", group: "Students" },
  { label: "Add New Student Wizard", href: "/admin/students/new/", group: "Students" },
  { label: "Student Verification Desk", href: "/admin/students/verification/", group: "Students" },
  { label: "Bulk Student Actions", href: "/admin/students/bulk-actions/", group: "Students" },
  { label: "Student Tags & Segments", href: "/admin/students/segments/", group: "Students" },
  { label: "Student 360° Intelligence", href: "/admin/crm/", group: "Students" },
  { label: "Intervention Centre", href: "/admin/analytics/?tab=interventions", group: "BI" },
  { label: "Visual Pathway Builder", href: "/admin/pathways/", group: "Pathways" },
  { label: "HCPC SOP & CORU Compliance", href: "/admin/compliance/", group: "Compliance" },
  { label: "Question Bank & Mock Builder", href: "/admin/exams/", group: "Exams" },
  { label: "System Health & Hostinger SMTP", href: "/admin/governance/?tab=health", group: "System" },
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
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global CRM Command Palette"
    >
      <div className="fixed inset-0 bg-[#071426]/75 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#071426] text-slate-100 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-[#38BDF8]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students, PS IDs, leads, orders, exams, or jump to module..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
          {loading && <span className="text-[11px] text-[#38BDF8]">Searching...</span>}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4 text-xs">
          {results && results.students.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                Students
              </p>
              {results.students.map((s) => (
                <button
                  key={s.studentUserId}
                  type="button"
                  onClick={() => go(`/admin/crm/?search=${encodeURIComponent(s.studentId)}`)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/10"
                >
                  <span className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <strong className="text-white">{s.fullName}</strong>
                    <code className="text-[#FFE5A0]">{s.studentId}</code>
                  </span>
                  <span className="text-slate-400">
                    {s.targetCountryCode || "UNDECIDED"}{" "}
                    {s.targetAuthorityCode ? `(${s.targetAuthorityCode})` : ""}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results && results.leads.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                Leads
              </p>
              {results.leads.map((l) => (
                <button
                  key={l.leadId}
                  type="button"
                  onClick={() => go("/admin/leads/")}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/10"
                >
                  <span>
                    <strong className="text-white">{l.fullName}</strong> ·{" "}
                    <span className="text-slate-400">{l.email}</span>
                  </span>
                  <span className="text-[#38BDF8]">{l.status}</span>
                </button>
              ))}
            </div>
          )}

          {results && results.orders.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                Orders
              </p>
              {results.orders.map((o) => (
                <button
                  key={o.orderNumber}
                  type="button"
                  onClick={() => go("/admin/commerce/?tab=orders")}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/10"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <code className="text-white">{o.orderNumber}</code>
                    <span className="text-slate-400">({o.studentId})</span>
                  </span>
                  <span className="text-emerald-300">{o.status}</span>
                </button>
              ))}
            </div>
          )}

          {results && results.examinations.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                Examinations
              </p>
              {results.examinations.map((ex) => (
                <button
                  key={ex.examCode}
                  type="button"
                  onClick={() => go("/admin/exams/")}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/10"
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <strong className="text-white">{ex.title}</strong>
                  </span>
                  <span className="text-slate-400">{ex.examCategory}</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-1">
            <p className="px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Quick Navigation
            </p>
            {filteredRoutes.map((route) => (
              <button
                key={route.href}
                type="button"
                onClick={() => go(route.href)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/10"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <Command className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span>{route.label}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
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
