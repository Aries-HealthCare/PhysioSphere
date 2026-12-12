"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Layers, Package, Plus, ShieldCheck } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import {
  type CustomPackageRecord,
  type MasterServiceRecord,
  type StudentEntitlementRecord,
  STUDENT_GOALS,
  STUDENT_GOAL_LABELS,
  type StudentGoal,
} from "@/types/personalisation";

export interface AdminPackageRow {
  code: string;
  name: string;
  tier: string;
  examCategory: string | null;
  countryCode: string | null;
  authorityCode: string | null;
  targetGoals: StudentGoal[];
  mockCredits: number;
  validityDays: number;
  discountPercent: number;
  allowInstallments: boolean;
  upgradeEligible: boolean;
  renewalEligible: boolean;
  displayPriority: number;
  includedServiceCodes: string[];
  includedServices: { serviceCode: string; quantity: number; validityDaysOverride?: number | null }[];
  deliverables: string[];
  exclusions: string[];
  prices: { currency: string; amountMinorUnits: number; taxRateBps?: number }[];
  status: "draft" | "published" | "archived";
}

const PACKAGE_TIERS = ["Diagnostic", "Essential", "Advanced", "Professional", "Elite"] as const;
const EXAM_CATEGORIES = ["DHA", "DOH", "MOHAP", "NPTE", "CPTE", "APC", "HCPC", "CORU", "MULTI"] as const;
const DELIVERY_STATUSES = [
  "pending_setup",
  "in_progress",
  "awaiting_student",
  "under_review",
  "completed",
  "cancelled",
] as const;

interface Props {
  mode: "predefined_packages" | "custom_packages";
  services: MasterServiceRecord[];
  packages: AdminPackageRow[];
  customPackages: CustomPackageRecord[];
  entitlements: StudentEntitlementRecord[];
  onRefresh: () => Promise<void>;
}

export function AdminPackagesAndFulfillmentPanel({
  mode,
  services,
  packages,
  customPackages,
  entitlements,
  onRefresh,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Predefined Package Builder state
  const [showBuilder, setShowBuilder] = useState(false);
  const [pkgCode, setPkgCode] = useState("");
  const [pkgName, setPkgName] = useState("");
  const [pkgTier, setPkgTier] = useState<(typeof PACKAGE_TIERS)[number]>("Professional");
  const [pkgExam, setPkgExam] = useState<(typeof EXAM_CATEGORIES)[number]>("HCPC");
  const [pkgCountry, setPkgCountry] = useState("GB");
  const [pkgAuthority, setPkgAuthority] = useState("HCPC");
  const [pkgValidityDays, setPkgValidityDays] = useState("180");
  const [pkgMockCredits, setPkgMockCredits] = useState("0");
  const [pkgDiscountPct, setPkgDiscountPct] = useState("10");
  const [pkgInrMajor, setPkgInrMajor] = useState("24999");
  const [pkgUsdMajor, setPkgUsdMajor] = useState("349");
  const [pkgPriority, setPkgPriority] = useState("10");
  const [pkgAllowInstallments, setPkgAllowInstallments] = useState(false);
  const [pkgTargetGoals, setPkgTargetGoals] = useState<StudentGoal[]>(["complete_licensing"]);
  const [selectedServices, setSelectedServices] = useState<
    Record<string, { quantity: number; validityDaysOverride: string }>
  >({});

  // Custom package note edits + entitlement extension modal state
  const [noteEdits, setNoteEdits] = useState<Record<string, string>>({});
  const [empEdits, setEmpEdits] = useState<Record<string, string>>({});
  const [entitlementStatusFilter, setEntitlementStatusFilter] = useState<string>("ALL");
  const [extendTargetId, setExtendTargetId] = useState<string | null>(null);
  const [extendDays, setExtendDays] = useState("30");
  const [extendReason, setExtendReason] = useState("Approved student study extension");

  const bundleEligibleServices = services.filter(
    (s) => s.eligibleForPredefinedPackage !== false && s.status !== "archived"
  );

  const toggleServiceSelection = (code: string) => {
    setSelectedServices((prev) => {
      if (prev[code]) {
        const next = { ...prev };
        delete next[code];
        return next;
      }
      return { ...prev, [code]: { quantity: 1, validityDaysOverride: "" } };
    });
  };

  const handleCreatePredefinedPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const includedServices = Object.entries(selectedServices).map(([serviceCode, cfg]) => ({
        serviceCode,
        quantity: cfg.quantity,
        validityDaysOverride: cfg.validityDaysOverride
          ? Number(cfg.validityDaysOverride)
          : null,
      }));
      await apiClient.post("/packages", {
        code: pkgCode.trim().toUpperCase(),
        name: pkgName.trim(),
        tier: pkgTier,
        examCategory: pkgExam,
        countryCode: pkgCountry.trim() ? pkgCountry.trim().toUpperCase() : null,
        authorityCode: pkgAuthority.trim() ? pkgAuthority.trim().toUpperCase() : null,
        targetGoals: pkgTargetGoals,
        mockCredits: Number(pkgMockCredits || 0),
        validityDays: Number(pkgValidityDays || 180),
        discountPercent: Number(pkgDiscountPct || 0),
        allowInstallments: pkgAllowInstallments,
        displayPriority: Number(pkgPriority || 100),
        includedServices,
        prices: [
          {
            currency: "INR",
            amountMinorUnits: Math.round(Number(pkgInrMajor || 0) * 100),
            taxRateBps: 1800,
          },
          {
            currency: "USD",
            amountMinorUnits: Math.round(Number(pkgUsdMajor || 0) * 100),
            taxRateBps: 0,
          },
        ],
      });
      setFeedback({
        kind: "ok",
        text: `Predefined package '${pkgCode.trim().toUpperCase()}' created in draft status.`,
      });
      setShowBuilder(false);
      setPkgCode("");
      setPkgName("");
      setSelectedServices({});
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to create predefined package.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePackageStatus = async (code: string, status: "draft" | "published" | "archived") => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.patch(`/packages/${code}`, { status });
      setFeedback({ kind: "ok", text: `Package '${code}' status updated to ${status}.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to update package.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCustomPkgAdmin = async (pkg: CustomPackageRecord) => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.patch(`/custom-packages/admin/${pkg.packageCode}`, {
        adminNotes: noteEdits[pkg.packageCode] ?? pkg.adminNotes ?? "",
        assignedEmployeeId:
          (empEdits[pkg.packageCode] ?? pkg.assignedEmployeeId ?? "").trim() || null,
      });
      setFeedback({ kind: "ok", text: `Custom package ${pkg.packageCode} CRM assignment saved.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to save custom package note.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleActivateEntitlement = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.post(`/entitlements/admin/${id}/activate`, {});
      setFeedback({ kind: "ok", text: "Entitlement activated and Student Portal access enabled." });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Activation failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleExtendEntitlement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendTargetId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.patch(`/entitlements/admin/${extendTargetId}/extend`, {
        additionalDays: Number(extendDays || 30),
        reason: extendReason.trim() || "Administrative extension",
      });
      setFeedback({ kind: "ok", text: `Extended entitlement validity by ${extendDays} days.` });
      setExtendTargetId(null);
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Extension failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateDelivery = async (id: string, deliveryStatus: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.patch(`/entitlements/admin/${id}/delivery`, { deliveryStatus });
      setFeedback({ kind: "ok", text: `Delivery workflow updated to ${deliveryStatus}.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Delivery status update failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  if (mode === "predefined_packages") {
    return (
      <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Package className="h-5 w-5 text-[#D4AF37]" />
              <span>Predefined Package Builder ({packages.length})</span>
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Assemble compatible services from Master Service Catalogue into country &amp; goal-targeted bundles with independent service quantities and validity overrides.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBuilder((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B68E23] px-4 py-2 text-xs font-semibold text-[#071426] hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>{showBuilder ? "Close Builder" : "New Predefined Package"}</span>
          </button>
        </div>

        {feedback && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs ${
              feedback.kind === "ok"
                ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                : "border-rose-400/30 bg-rose-500/10 text-rose-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {showBuilder && (
          <form
            onSubmit={handleCreatePredefinedPackage}
            className="rounded-2xl border border-[#D4AF37]/30 bg-[#050E1D] p-5 space-y-4"
          >
            <h3 className="text-sm font-semibold text-[#FFE5A0]">
              Assemble Multi-Service Predefined Package
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Package Code *</span>
                <input
                  type="text"
                  required
                  value={pkgCode}
                  onChange={(e) => setPkgCode(e.target.value)}
                  placeholder="e.g. UK-HCPC-COMPLETE"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1 md:col-span-2">
                <span className="text-[11px] text-slate-400">Package Name *</span>
                <input
                  type="text"
                  required
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  placeholder="e.g. UK HCPC Complete Licensing Suite"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Tier</span>
                <select
                  value={pkgTier}
                  onChange={(e) =>
                    setPkgTier(e.target.value as (typeof PACKAGE_TIERS)[number])
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                >
                  {PACKAGE_TIERS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Exam / Scope</span>
                <select
                  value={pkgExam}
                  onChange={(e) =>
                    setPkgExam(e.target.value as (typeof EXAM_CATEGORIES)[number])
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                >
                  {EXAM_CATEGORIES.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Country / Authority</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pkgCountry}
                    onChange={(e) => setPkgCountry(e.target.value)}
                    placeholder="GB"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                  />
                  <input
                    type="text"
                    value={pkgAuthority}
                    onChange={(e) => setPkgAuthority(e.target.value)}
                    placeholder="HCPC"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                  />
                </div>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">INR Price (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={pkgInrMajor}
                  onChange={(e) => setPkgInrMajor(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">USD Price ($)</span>
                <input
                  type="number"
                  min={0}
                  value={pkgUsdMajor}
                  onChange={(e) => setPkgUsdMajor(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Bundle Validity Days</span>
                <input
                  type="number"
                  min={1}
                  max={730}
                  value={pkgValidityDays}
                  onChange={(e) => setPkgValidityDays(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Mock Credits</span>
                <input
                  type="number"
                  min={0}
                  value={pkgMockCredits}
                  onChange={(e) => setPkgMockCredits(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Discount %</span>
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={pkgDiscountPct}
                  onChange={(e) => setPkgDiscountPct(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Display Priority</span>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={pkgPriority}
                  onChange={(e) => setPkgPriority(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Select Compatible Master Services ({Object.keys(selectedServices).length} selected)
              </p>
              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {bundleEligibleServices.map((svc) => {
                  const sel = selectedServices[svc.code];
                  return (
                    <div
                      key={svc.code}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                        sel
                          ? "border-[#38BDF8]/50 bg-[#102B50]/60"
                          : "border-white/10 bg-[#071426]"
                      }`}
                    >
                      <label className="flex items-center gap-2 text-white">
                        <input
                          type="checkbox"
                          checked={Boolean(sel)}
                          onChange={() => toggleServiceSelection(svc.code)}
                        />
                        <span className="font-mono text-[#D4AF37]">{svc.code}</span>
                        <span>{svc.name}</span>
                        <span className="text-[10px] text-slate-400">
                          ({svc.countryCode || "GLOBAL"} · {svc.validityDays}d)
                        </span>
                      </label>
                      {sel && (
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1 text-[10px] text-slate-300">
                            <span>Qty</span>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={sel.quantity}
                              onChange={(e) =>
                                setSelectedServices((prev) => ({
                                  ...prev,
                                  [svc.code]: {
                                    ...prev[svc.code],
                                    quantity: Number(e.target.value || 1),
                                  },
                                }))
                              }
                              className="w-14 rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-white"
                            />
                          </label>
                          <label className="flex items-center gap-1 text-[10px] text-slate-300">
                            <span>Override Days</span>
                            <input
                              type="number"
                              min={1}
                              max={730}
                              placeholder={String(svc.validityDays)}
                              value={sel.validityDaysOverride}
                              onChange={(e) =>
                                setSelectedServices((prev) => ({
                                  ...prev,
                                  [svc.code]: {
                                    ...prev[svc.code],
                                    validityDaysOverride: e.target.value,
                                  },
                                }))
                              }
                              className="w-16 rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-white"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {STUDENT_GOALS.slice(0, 6).map((goal) => {
                  const active = pkgTargetGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() =>
                        setPkgTargetGoals((prev) =>
                          prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
                        )
                      }
                      className={`rounded-lg border px-2 py-1 text-[10px] ${
                        active
                          ? "border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#FFE5A0]"
                          : "border-white/10 bg-[#071426] text-slate-400"
                      }`}
                    >
                      {STUDENT_GOAL_LABELS[goal].title}
                    </button>
                  );
                })}
                <label className="ml-2 inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={pkgAllowInstallments}
                    onChange={(e) => setPkgAllowInstallments(e.target.checked)}
                  />
                  <span>Installment Eligible</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#071426] hover:brightness-110 disabled:opacity-50"
              >
                {busy ? "Building..." : "Create Draft Predefined Package"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {packages.map((pkg) => (
            <div
              key={pkg.code}
              className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-mono text-[#D4AF37]">{pkg.code}</strong>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        pkg.status === "published"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {pkg.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">{pkg.name}</p>
                </div>
                <span className="text-[11px] text-slate-400">
                  {pkg.countryCode || "GLOBAL"} · {pkg.tier}
                </span>
              </div>
              <p className="text-[11px] text-[#38BDF8]">
                {pkg.prices
                  .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                  .join(" / ")}{" "}
                · {pkg.validityDays}d · {pkg.mockCredits} mocks
              </p>
              <div className="flex flex-wrap gap-1">
                {(pkg.includedServices?.length
                  ? pkg.includedServices.map((i) => `${i.serviceCode}×${i.quantity}`)
                  : pkg.includedServiceCodes
                ).map((item) => (
                  <span
                    key={item}
                    className="rounded border border-white/10 bg-[#071426] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 border-t border-white/10 pt-2">
                {pkg.status !== "published" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePackageStatus(pkg.code, "published")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Publish Bundle</span>
                  </button>
                )}
                {pkg.status === "published" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePackageStatus(pkg.code, "archived")}
                    className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-slate-400 hover:text-rose-300"
                  >
                    Archive
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // mode === "custom_packages" (Student Custom Packages + Entitlement Fulfillment CRM)
  const filteredEntitlements = entitlements.filter((e) =>
    entitlementStatusFilter === "ALL" ? true : e.status === entitlementStatusFilter
  );

  return (
    <div className="space-y-6 text-xs">
      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs ${
            feedback.kind === "ok"
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-400/30 bg-rose-500/10 text-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Student Custom Packages CRM */}
      <div className="glass-obsidian rounded-3xl p-6 space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Layers className="h-5 w-5 text-[#D4AF37]" />
            <span>Student Custom Packages ({customPackages.length})</span>
          </h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Inspect student-built package drafts and purchases, verify server-computed pricing breakdowns, and assign delivery staff without altering paid terms.
          </p>
        </div>

        {customPackages.length === 0 ? (
          <p className="text-slate-400">No student custom packages saved or purchased yet.</p>
        ) : (
          <div className="space-y-3">
            {customPackages.map((cp) => (
              <div
                key={cp.packageCode}
                className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="font-mono text-[#FFE5A0]">{cp.packageCode}</strong>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                        {cp.studentId}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          cp.status === "purchased"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-sky-500/20 text-sky-300"
                        }`}
                      >
                        {cp.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-white">{cp.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#38BDF8]">
                      {cp.currency} {(cp.totalMinorUnits / 100).toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Bundle Discount {cp.bundleDiscountPercent}% · Order{" "}
                      {cp.orderNumber || "Draft"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {cp.items.map((item) => (
                    <span
                      key={item.serviceCode}
                      className="rounded-lg border border-white/10 bg-[#071426] px-2.5 py-1 text-[11px] text-slate-200"
                    >
                      {item.serviceName} ×{item.quantity} ({item.validityDays}d)
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2 border-t border-white/10 pt-2.5 md:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Assigned staff / mentor ID..."
                    value={empEdits[cp.packageCode] ?? cp.assignedEmployeeId ?? ""}
                    onChange={(e) =>
                      setEmpEdits({ ...empEdits, [cp.packageCode]: e.target.value })
                    }
                    className="rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Admin fulfillment notes..."
                    value={noteEdits[cp.packageCode] ?? cp.adminNotes ?? ""}
                    onChange={(e) =>
                      setNoteEdits({ ...noteEdits, [cp.packageCode]: e.target.value })
                    }
                    className="rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSaveCustomPkgAdmin(cp)}
                    className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#FFE5A0] hover:bg-[#D4AF37]/20"
                  >
                    Save Fulfillment Assignment
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Entitlement Fulfillment & Validity Governance */}
      <div className="glass-obsidian rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <span>Service Entitlement Fulfillment &amp; Validity ({filteredEntitlements.length})</span>
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Activate pending admin-triggered services, authorise study extensions with audit reasons, and update delivery workflow stages.
            </p>
          </div>
          <select
            value={entitlementStatusFilter}
            onChange={(e) => setEntitlementStatusFilter(e.target.value)}
            aria-label="Filter entitlements"
            className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-xs text-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending_activation">Pending Activation</option>
            <option value="expired">Expired</option>
            <option value="revoked">Revoked</option>
          </select>
        </div>

        {filteredEntitlements.length === 0 ? (
          <p className="text-slate-400">No entitlements match the selected filter.</p>
        ) : (
          <div className="space-y-2.5">
            {filteredEntitlements.map((ent) => (
              <div
                key={ent._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#050E1D] p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-white">
                      {ent.serviceName || ent.sourceItemCode}
                    </strong>
                    {ent.studentId && (
                      <span className="font-mono text-[#FFE5A0]">{ent.studentId}</span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        ent.status === "active"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : ent.status === "pending_activation"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-700/60 text-slate-300"
                      }`}
                    >
                      {ent.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Valid Until: {new Date(ent.validUntil).toLocaleDateString()} · Credits:{" "}
                    {ent.remainingCredits}/{ent.totalCredits} · Delivery:{" "}
                    <span className="text-[#38BDF8]">{ent.deliveryStatus}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ent.status === "pending_activation" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleActivateEntitlement(ent._id)}
                      className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                    >
                      Activate Service
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setExtendTargetId(ent._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/10"
                  >
                    <Clock className="h-3 w-3" />
                    <span>Extend</span>
                  </button>
                  <select
                    aria-label={`Delivery workflow for ${ent.serviceName || ent.sourceItemCode}`}
                    value={ent.deliveryStatus}
                    onChange={(e) => void handleUpdateDelivery(ent._id, e.target.value)}
                    className="rounded-lg border border-white/15 bg-[#071426] px-2.5 py-1.5 text-[11px] text-white"
                  >
                    {DELIVERY_STATUSES.map((ds) => (
                      <option key={ds} value={ds}>
                        {ds}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {extendTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleExtendEntitlement}
            className="w-full max-w-md rounded-2xl border border-[#D4AF37]/30 bg-[#071426] p-5 space-y-4"
          >
            <h3 className="text-sm font-semibold text-[#FFE5A0]">
              Authorise Service Validity Extension
            </h3>
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Additional Days</span>
              <input
                type="number"
                required
                min={1}
                max={365}
                value={extendDays}
                onChange={(e) => setExtendDays(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Audit Reason</span>
              <input
                type="text"
                required
                value={extendReason}
                onChange={(e) => setExtendReason(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExtendTargetId(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#071426]"
              >
                Confirm Extension
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
