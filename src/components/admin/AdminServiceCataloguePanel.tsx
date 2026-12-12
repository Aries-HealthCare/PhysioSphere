"use client";

import React, { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Edit3,
  History,
  Plus,
  Tag,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import {
  type MasterServiceRecord,
  type PortalFeatureKey,
  STUDENT_GOALS,
  STUDENT_GOAL_LABELS,
  type StudentGoal,
} from "@/types/personalisation";

const PORTAL_FEATURE_OPTIONS: { key: PortalFeatureKey; label: string }[] = [
  { key: "journey_pathway", label: "My Journey Pathway" },
  { key: "country_discovery", label: "Country Discovery" },
  { key: "country_consultation", label: "Country Consultation" },
  { key: "document_vault", label: "Document Vault" },
  { key: "hcpc_sop_workspace", label: "HCPC SOP Mapping" },
  { key: "coru_workspace", label: "CORU Recognition" },
  { key: "exam_centre", label: "Exam Centre (Mocks)" },
  { key: "topic_practice", label: "Topic Practice" },
  { key: "coaching_programme", label: "Coaching Programme" },
  { key: "study_planner", label: "Study Planner" },
  { key: "performance_analytics", label: "Performance Analytics" },
  { key: "mentor_guidance", label: "Mentor Guidance" },
  { key: "appointments", label: "Appointments" },
];

const VALIDITY_MODEL_OPTIONS = [
  "fixed_period",
  "attempt_based",
  "consultation_credits",
  "session_based",
  "deliverable_based",
] as const;

const START_TRIGGER_OPTIONS = [
  "confirmed_payment",
  "admin_activation",
  "first_use",
  "scheduled_start",
] as const;

const DELIVERY_WORKFLOW_OPTIONS = [
  "documentation",
  "credential_evaluation",
  "sop_mapping",
  "coru_recognition",
  "mock_exam",
  "topic_practice",
  "coaching",
  "consultation",
  "mentorship",
  "general",
] as const;

interface Props {
  services: MasterServiceRecord[];
  pricingMatrixMode?: boolean;
  onRefresh: () => Promise<void>;
}

interface ServiceFormState {
  code: string;
  name: string;
  category: string;
  countryCode: string;
  authorityCode: string;
  examCategory: string;
  description: string;
  deliverablesText: string;
  exclusionsText: string;
  inrAmountMajor: string;
  inrTaxRateBps: string;
  usdAmountMajor: string;
  usdTaxRateBps: string;
  validityDays: string;
  validityModel: string;
  validityStartTrigger: string;
  serviceDeliveryDurationDays: string;
  usageLimit: string;
  minQuantity: string;
  maxQuantity: string;
  deliveryWorkflowType: string;
  assignedDepartment: string;
  eligibleForIndividualPurchase: boolean;
  eligibleForCustomPackage: boolean;
  eligibleForPredefinedPackage: boolean;
  allowRenewal: boolean;
  allowExtension: boolean;
  applicableGoals: StudentGoal[];
  portalFeatures: PortalFeatureKey[];
  prerequisitesText: string;
  incompatibleServiceCodesText: string;
  requiredDocumentsText: string;
  versionNote: string;
}

function emptyServiceForm(): ServiceFormState {
  return {
    code: "",
    name: "",
    category: "mock_exam",
    countryCode: "",
    authorityCode: "",
    examCategory: "",
    description: "",
    deliverablesText: "Timed CBT mock test\nDetailed explanation report",
    exclusionsText: "Regulator authority fees",
    inrAmountMajor: "1999",
    inrTaxRateBps: "1800",
    usdAmountMajor: "29",
    usdTaxRateBps: "0",
    validityDays: "90",
    validityModel: "attempt_based",
    validityStartTrigger: "confirmed_payment",
    serviceDeliveryDurationDays: "30",
    usageLimit: "1",
    minQuantity: "1",
    maxQuantity: "5",
    deliveryWorkflowType: "mock_exam",
    assignedDepartment: "Assessment",
    eligibleForIndividualPurchase: true,
    eligibleForCustomPackage: true,
    eligibleForPredefinedPackage: true,
    allowRenewal: true,
    allowExtension: true,
    applicableGoals: ["mock_exams_only", "complete_licensing"],
    portalFeatures: ["exam_centre", "performance_analytics"],
    prerequisitesText: "",
    incompatibleServiceCodesText: "",
    requiredDocumentsText: "",
    versionNote: "",
  };
}

function formFromService(svc: MasterServiceRecord): ServiceFormState {
  const inr = svc.prices.find((p) => p.currency === "INR");
  const usd = svc.prices.find((p) => p.currency === "USD");
  return {
    code: svc.code,
    name: svc.name,
    category: svc.category,
    countryCode: svc.countryCode ?? "",
    authorityCode: svc.authorityCode ?? "",
    examCategory: svc.examCategory ?? "",
    description: svc.description ?? "",
    deliverablesText: (svc.deliverables ?? []).join("\n"),
    exclusionsText: (svc.exclusions ?? []).join("\n"),
    inrAmountMajor: inr ? String(Math.round(inr.amountMinorUnits / 100)) : "0",
    inrTaxRateBps: inr ? String(inr.taxRateBps ?? 1800) : "1800",
    usdAmountMajor: usd ? String(Math.round(usd.amountMinorUnits / 100)) : "0",
    usdTaxRateBps: usd ? String(usd.taxRateBps ?? 0) : "0",
    validityDays: String(svc.validityDays ?? 90),
    validityModel: svc.validityModel ?? "fixed_period",
    validityStartTrigger: svc.validityStartTrigger ?? "confirmed_payment",
    serviceDeliveryDurationDays: String(svc.serviceDeliveryDurationDays ?? 30),
    usageLimit: String(svc.usageLimit ?? 1),
    minQuantity: String(svc.minQuantity ?? 1),
    maxQuantity: String(svc.maxQuantity ?? 5),
    deliveryWorkflowType: svc.deliveryWorkflowType ?? "general",
    assignedDepartment: svc.assignedDepartment ?? "Licensing",
    eligibleForIndividualPurchase: svc.eligibleForIndividualPurchase !== false,
    eligibleForCustomPackage: svc.eligibleForCustomPackage !== false,
    eligibleForPredefinedPackage: svc.eligibleForPredefinedPackage !== false,
    allowRenewal: svc.allowRenewal !== false,
    allowExtension: svc.allowExtension !== false,
    applicableGoals: (svc.applicableGoals ?? []) as StudentGoal[],
    portalFeatures: (svc.portalFeatures ?? []) as PortalFeatureKey[],
    prerequisitesText: (svc.prerequisites ?? []).join(", "),
    incompatibleServiceCodesText: (svc.incompatibleServiceCodes ?? []).join(", "),
    requiredDocumentsText: (svc.requiredDocuments ?? []).join(", "),
    versionNote: "",
  };
}

export function AdminServiceCataloguePanel({
  services,
  pricingMatrixMode = false,
  onRefresh,
}: Props) {
  const [countryFilter, setCountryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [showEditor, setShowEditor] = useState<boolean>(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceFormState>(emptyServiceForm);
  const [historyModal, setHistoryModal] = useState<MasterServiceRecord | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const countries = Array.from(
    new Set(services.map((s) => s.countryCode || "GLOBAL"))
  ).sort();

  const filtered = services.filter((s) => {
    if (countryFilter !== "ALL" && (s.countryCode || "GLOBAL") !== countryFilter) {
      return false;
    }
    if (statusFilter !== "ALL" && s.status !== statusFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openCreate = () => {
    setEditingCode(null);
    setForm(emptyServiceForm());
    setShowEditor(true);
    setFeedback(null);
  };

  const openEdit = (svc: MasterServiceRecord) => {
    setEditingCode(svc.code);
    setForm(formFromService(svc));
    setShowEditor(true);
    setFeedback(null);
  };

  const toggleGoal = (goal: StudentGoal) => {
    setForm((prev) => ({
      ...prev,
      applicableGoals: prev.applicableGoals.includes(goal)
        ? prev.applicableGoals.filter((g) => g !== goal)
        : [...prev.applicableGoals, goal],
    }));
  };

  const toggleFeature = (feature: PortalFeatureKey) => {
    setForm((prev) => ({
      ...prev,
      portalFeatures: prev.portalFeatures.includes(feature)
        ? prev.portalFeatures.filter((f) => f !== feature)
        : [...prev.portalFeatures, feature],
    }));
  };

  const splitCommaList = (val: string) =>
    val
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

  const splitLineList = (val: string) =>
    val
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const prices: { currency: "INR" | "USD"; amountMinorUnits: number; taxRateBps: number }[] = [];
      const inrMajor = Number(form.inrAmountMajor);
      const usdMajor = Number(form.usdAmountMajor);
      if (!Number.isNaN(inrMajor) && inrMajor >= 0) {
        prices.push({
          currency: "INR",
          amountMinorUnits: Math.round(inrMajor * 100),
          taxRateBps: Number(form.inrTaxRateBps || 1800),
        });
      }
      if (!Number.isNaN(usdMajor) && usdMajor >= 0) {
        prices.push({
          currency: "USD",
          amountMinorUnits: Math.round(usdMajor * 100),
          taxRateBps: Number(form.usdTaxRateBps || 0),
        });
      }

      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        countryCode: form.countryCode.trim() ? form.countryCode.trim().toUpperCase() : null,
        authorityCode: form.authorityCode.trim() ? form.authorityCode.trim().toUpperCase() : null,
        examCategory: form.examCategory.trim() ? form.examCategory.trim().toUpperCase() : null,
        applicableGoals: form.applicableGoals,
        description: form.description.trim(),
        deliverables: splitLineList(form.deliverablesText),
        exclusions: splitLineList(form.exclusionsText),
        validityDays: Number(form.validityDays || 90),
        validityModel: form.validityModel,
        validityStartTrigger: form.validityStartTrigger,
        serviceDeliveryDurationDays: Number(form.serviceDeliveryDurationDays || 30),
        usageLimit: Number(form.usageLimit || 1),
        minQuantity: Number(form.minQuantity || 1),
        maxQuantity: Number(form.maxQuantity || 5),
        allowRenewal: form.allowRenewal,
        allowExtension: form.allowExtension,
        eligibleForIndividualPurchase: form.eligibleForIndividualPurchase,
        eligibleForCustomPackage: form.eligibleForCustomPackage,
        eligibleForPredefinedPackage: form.eligibleForPredefinedPackage,
        prerequisites: splitCommaList(form.prerequisitesText).map((c) => c.toUpperCase()),
        incompatibleServiceCodes: splitCommaList(form.incompatibleServiceCodesText).map((c) =>
          c.toUpperCase()
        ),
        requiredDocuments: splitCommaList(form.requiredDocumentsText),
        portalFeatures: form.portalFeatures,
        deliveryWorkflowType: form.deliveryWorkflowType,
        assignedDepartment: form.assignedDepartment.trim() || "Licensing",
        prices,
      };

      if (editingCode) {
        await apiClient.patch<{ service: MasterServiceRecord }>(
          `/services/${editingCode}`,
          {
            ...payload,
            versionNote:
              form.versionNote.trim() || "Updated pricing, validity, or feature configuration",
          }
        );
        setFeedback({
          kind: "ok",
          text: `Service '${editingCode}' updated (new price/validity version recorded; prior purchases preserved).`,
        });
      } else {
        await apiClient.post<{ service: MasterServiceRecord }>("/services", {
          code: form.code.trim().toUpperCase(),
          ...payload,
        });
        setFeedback({
          kind: "ok",
          text: `Service '${form.code.trim().toUpperCase()}' created as draft. Publish it when ready for students.`,
        });
      }
      setShowEditor(false);
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Unable to save service.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (
    code: string,
    status: "draft" | "published" | "inactive" | "archived"
  ) => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.patch(`/services/${code}/status`, { status });
      setFeedback({ kind: "ok", text: `Service '${code}' moved to status: ${status}.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to update service status.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            {pricingMatrixMode ? (
              <Tag className="h-5 w-5 text-[#D4AF37]" />
            ) : (
              <Briefcase className="h-5 w-5 text-[#38BDF8]" />
            )}
            <span>
              {pricingMatrixMode
                ? "Regional INR / USD Pricing & Tax Matrix"
                : "Master Service Catalogue & Feature Engine"}{" "}
              ({filtered.length})
            </span>
          </h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Configure service pricing, validity rules, individual/custom/bundle eligibility, prerequisites, and portal features without code changes.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B68E23] px-4 py-2 text-xs font-semibold text-[#071426] hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>Create Service</span>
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

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search code, name, category..."
          aria-label="Search services"
          className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-xs text-white placeholder:text-slate-500"
        />
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="Filter by country"
          className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-xs text-white"
        >
          <option value="ALL">All Countries ({services.length})</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-xs text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Create / Edit Form Drawer */}
      {showEditor && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#D4AF37]/30 bg-[#050E1D] p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-semibold text-[#FFE5A0]">
              {editingCode ? `Edit Service: ${editingCode}` : "Create Master Service"}
            </h3>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Service Code *</span>
              <input
                type="text"
                required
                disabled={Boolean(editingCode)}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. DHA-MOCK-PACK"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white disabled:opacity-60"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-[11px] text-slate-400">Service Name *</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. DHA Standalone Mock Exam Credit Pack"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Category *</span>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Country Code (optional)</span>
              <input
                type="text"
                value={form.countryCode}
                onChange={(e) => setForm({ ...form, countryCode: e.target.value })}
                placeholder="GB, US, CA, AU, IE, AE"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Authority / Exam (optional)</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={form.authorityCode}
                  onChange={(e) => setForm({ ...form, authorityCode: e.target.value })}
                  placeholder="Authority"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                />
                <input
                  type="text"
                  value={form.examCategory}
                  onChange={(e) => setForm({ ...form, examCategory: e.target.value })}
                  placeholder="Exam (DHA)"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                />
              </div>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-slate-400">Student-Facing Description *</span>
            <textarea
              required
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            />
          </label>

          {/* Pricing & Validity */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">INR Price (₹)</span>
              <input
                type="number"
                min={0}
                value={form.inrAmountMajor}
                onChange={(e) => setForm({ ...form, inrAmountMajor: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">INR Tax BPS</span>
              <input
                type="number"
                min={0}
                max={5000}
                value={form.inrTaxRateBps}
                onChange={(e) => setForm({ ...form, inrTaxRateBps: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">USD Price ($)</span>
              <input
                type="number"
                min={0}
                value={form.usdAmountMajor}
                onChange={(e) => setForm({ ...form, usdAmountMajor: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Validity Days</span>
              <input
                type="number"
                min={1}
                max={730}
                value={form.validityDays}
                onChange={(e) => setForm({ ...form, validityDays: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Delivery SLA Days</span>
              <input
                type="number"
                min={1}
                max={365}
                value={form.serviceDeliveryDurationDays}
                onChange={(e) =>
                  setForm({ ...form, serviceDeliveryDurationDays: e.target.value })
                }
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Usage / Credits</span>
              <input
                type="number"
                min={0}
                max={500}
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Validity Model</span>
              <select
                value={form.validityModel}
                onChange={(e) => setForm({ ...form, validityModel: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              >
                {VALIDITY_MODEL_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Validity Start Trigger</span>
              <select
                value={form.validityStartTrigger}
                onChange={(e) => setForm({ ...form, validityStartTrigger: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              >
                {START_TRIGGER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Delivery Workflow</span>
              <select
                value={form.deliveryWorkflowType}
                onChange={(e) => setForm({ ...form, deliveryWorkflowType: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              >
                {DELIVERY_WORKFLOW_OPTIONS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Min / Max Qty</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.minQuantity}
                  onChange={(e) => setForm({ ...form, minQuantity: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.maxQuantity}
                  onChange={(e) => setForm({ ...form, maxQuantity: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                />
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Deliverables (one per line)</span>
              <textarea
                rows={2}
                value={form.deliverablesText}
                onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">Exclusions (one per line)</span>
              <textarea
                rows={2}
                value={form.exclusionsText}
                onChange={(e) => setForm({ ...form, exclusionsText: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">
                Prerequisites (comma-separated service codes)
              </span>
              <input
                type="text"
                value={form.prerequisitesText}
                onChange={(e) => setForm({ ...form, prerequisitesText: e.target.value })}
                placeholder="e.g. UK-HCPC-APP-BASE"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-400">
                Incompatible Services (comma-separated codes)
              </span>
              <input
                type="text"
                value={form.incompatibleServiceCodesText}
                onChange={(e) =>
                  setForm({ ...form, incompatibleServiceCodesText: e.target.value })
                }
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
          </div>

          {/* Eligibility toggles */}
          <div className="flex flex-wrap gap-4 text-[11px] text-slate-200">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.eligibleForIndividualPurchase}
                onChange={(e) =>
                  setForm({ ...form, eligibleForIndividualPurchase: e.target.checked })
                }
              />
              <span>Standalone Purchase Eligible</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.eligibleForCustomPackage}
                onChange={(e) =>
                  setForm({ ...form, eligibleForCustomPackage: e.target.checked })
                }
              />
              <span>Custom Package Builder Eligible</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.eligibleForPredefinedPackage}
                onChange={(e) =>
                  setForm({ ...form, eligibleForPredefinedPackage: e.target.checked })
                }
              />
              <span>Predefined Bundle Eligible</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.allowRenewal}
                onChange={(e) => setForm({ ...form, allowRenewal: e.target.checked })}
              />
              <span>Allow Student Renewal</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.allowExtension}
                onChange={(e) => setForm({ ...form, allowExtension: e.target.checked })}
              />
              <span>Allow Admin Extension</span>
            </label>
          </div>

          {/* Portal Feature Mapping */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Portal Features Activated Upon Entitlement
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PORTAL_FEATURE_OPTIONS.map((f) => {
                const active = form.portalFeatures.includes(f.key);
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => toggleFeature(f.key)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                      active
                        ? "border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#7DD3FC]"
                        : "border-white/10 bg-[#071426] text-slate-400"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Applicable Goals */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Applicable Student Goals
            </p>
            <div className="flex flex-wrap gap-1.5">
              {STUDENT_GOALS.map((g) => {
                const active = form.applicableGoals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGoal(g)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                      active
                        ? "border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#FFE5A0]"
                        : "border-white/10 bg-[#071426] text-slate-400"
                    }`}
                  >
                    {STUDENT_GOAL_LABELS[g].title}
                  </button>
                );
              })}
            </div>
          </div>

          {editingCode && (
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-400">Version Change Note</span>
              <input
                type="text"
                value={form.versionNote}
                onChange={(e) => setForm({ ...form, versionNote: e.target.value })}
                placeholder="Reason for updating pricing, validity, or scope..."
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
            </label>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#071426] hover:brightness-110 disabled:opacity-50"
            >
              {busy ? "Saving..." : editingCode ? "Save Version Update" : "Create Draft Service"}
            </button>
          </div>
        </form>
      )}

      {/* Services Catalogue Cards */}
      {filtered.length === 0 ? (
        <p className="text-slate-400">
          No services match your current filters. Click &ldquo;Create Service&rdquo; to add a master service.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((s) => (
            <div
              key={s.code}
              className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-mono text-[#D4AF37]">{s.code}</strong>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                      v{s.version ?? 1}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        s.status === "published"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : s.status === "draft"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-700/60 text-slate-300"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">{s.name}</p>
                </div>
                <span className="text-[11px] text-slate-400">
                  {s.countryCode || "GLOBAL"}
                  {s.authorityCode ? ` · ${s.authorityCode}` : ""}
                </span>
              </div>

              <div className="flex flex-wrap gap-3 text-[11px] text-[#38BDF8]">
                {s.prices.map((p) => (
                  <span key={p.currency}>
                    {p.currency} {(p.amountMinorUnits / 100).toLocaleString()} (Tax{" "}
                    {((p.taxRateBps ?? 0) / 100).toFixed(0)}%)
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
                <span>Validity: {s.validityDays ?? 90}d ({s.validityModel})</span>
                <span>· Start: {s.validityStartTrigger}</span>
                <span>· Qty: {s.minQuantity ?? 1}-{s.maxQuantity ?? 5}</span>
              </div>

              <div className="flex flex-wrap gap-1">
                {s.eligibleForIndividualPurchase && (
                  <span className="rounded bg-[#102B50] px-1.5 py-0.5 text-[10px] text-[#38BDF8]">
                    Individual
                  </span>
                )}
                {s.eligibleForCustomPackage && (
                  <span className="rounded bg-[#102B50] px-1.5 py-0.5 text-[10px] text-[#FFE5A0]">
                    Custom Pkg
                  </span>
                )}
                {s.eligibleForPredefinedPackage && (
                  <span className="rounded bg-[#102B50] px-1.5 py-0.5 text-[10px] text-emerald-300">
                    Bundle
                  </span>
                )}
                {(s.portalFeatures ?? []).map((f) => (
                  <span
                    key={f}
                    className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-300"
                  >
                    {f}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                {s.status !== "published" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleStatusChange(s.code, "published")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Publish</span>
                  </button>
                )}
                {s.status === "published" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleStatusChange(s.code, "inactive")}
                    className="rounded-lg border border-amber-400/30 px-2.5 py-1 text-[11px] text-amber-200 hover:bg-amber-500/10"
                  >
                    Deactivate
                  </button>
                )}
                {s.status !== "archived" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleStatusChange(s.code, "archived")}
                    className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-slate-400 hover:text-rose-300"
                  >
                    Archive
                  </button>
                )}
                {(s.versionHistory?.length ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistoryModal(s)}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
                  >
                    <History className="h-3 w-3" />
                    <span>History ({s.versionHistory?.length})</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {historyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#D4AF37]/30 bg-[#071426] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#FFE5A0]">
                Price &amp; Validity History: {historyModal.code}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryModal(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {historyModal.versionHistory?.map((h) => (
                <div
                  key={`${h.version}-${h.updatedAt}`}
                  className="rounded-xl border border-white/10 bg-[#050E1D] p-3 text-[11px]"
                >
                  <div className="flex justify-between text-slate-300">
                    <strong>Version {h.version}</strong>
                    <span>{new Date(h.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <p className="mt-1 text-slate-400">{h.summary}</p>
                  <p className="mt-1 text-[#38BDF8]">
                    Validity: {h.validityDays}d ·{" "}
                    {h.prices
                      .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                      .join(" / ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
