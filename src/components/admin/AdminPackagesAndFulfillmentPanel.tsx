"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Layers,
  Package,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import {
  SUPPORTED_CURRENCIES,
  STUDENT_GOALS,
  STUDENT_GOAL_LABELS,
  type AdminPredefinedPackageRecord,
  type CustomPackageRecord,
  type MasterServiceRecord,
  type PackageAnalyticsSummary,
  type ServiceCountryPriceOverride,
  type StudentEntitlementRecord,
  type StudentGoal,
  type SupportedCurrency,
} from "@/types/personalisation";

export type AdminPackageRow = AdminPredefinedPackageRecord;

const PACKAGE_TIERS = ["Diagnostic", "Essential", "Advanced", "Professional", "Elite"] as const;
const EXAM_CATEGORIES = ["MULTI", "NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;
const PACKAGE_CATEGORIES = [
  "Licensing & Exam Prep",
  "Complete Licensing Pathway",
  "Exam Preparation Bundle",
  "Documentation & Credentialing",
  "Coaching & Mentorship Suite",
] as const;
const DESTINATION_CODES = ["UK", "IE", "US", "CA", "AU", "AE", "NZ"] as const;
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
  const [analytics, setAnalytics] = useState<PackageAnalyticsSummary | null>(null);

  // 7-Step Predefined Package Builder state
  const [showBuilder, setShowBuilder] = useState(false);
  const [builderStep, setBuilderStep] = useState<number>(1);
  const [editingPkgCode, setEditingPkgCode] = useState<string | null>(null);
  const [pkgCode, setPkgCode] = useState("");
  const [pkgName, setPkgName] = useState("");
  const [pkgDescription, setPkgDescription] = useState("");
  const [pkgCategory, setPkgCategory] = useState<string>(PACKAGE_CATEGORIES[0]);
  const [pkgTier, setPkgTier] = useState<(typeof PACKAGE_TIERS)[number]>("Essential");
  const [pkgExam, setPkgExam] = useState<(typeof EXAM_CATEGORIES)[number]>("MULTI");
  const [pkgCountry, setPkgCountry] = useState("CA");
  const [pkgApplicableCountries, setPkgApplicableCountries] = useState<string[]>(["CA"]);
  const [pkgAuthority, setPkgAuthority] = useState("CAPR");
  const [pkgHighlight, setPkgHighlight] = useState("");
  const [pkgRecommended, setPkgRecommended] = useState(false);
  const [pkgValidityDays, setPkgValidityDays] = useState("180");
  const [pkgOverallApplies, setPkgOverallApplies] = useState(false);
  const [pkgActivationGraceDays, setPkgActivationGraceDays] = useState("7");
  const [pkgMockCredits, setPkgMockCredits] = useState("0");
  const [pkgPricingModel, setPkgPricingModel] = useState<
    "fixed_price" | "percentage_discount" | "fixed_discount"
  >("fixed_price");
  const [pkgDiscountPct, setPkgDiscountPct] = useState("10");
  const [pkgFixedDiscInrMajor, setPkgFixedDiscInrMajor] = useState("5000");
  const [pkgInrMajor, setPkgInrMajor] = useState("24999");
  const [pkgUsdMajor, setPkgUsdMajor] = useState("349");
  const [pkgOverrides, setPkgOverrides] = useState<ServiceCountryPriceOverride[]>([]);
  const [pkgPriority, setPkgPriority] = useState("10");
  const [pkgAllowInstallments, setPkgAllowInstallments] = useState(false);
  const [pkgUpgradeEligible, setPkgUpgradeEligible] = useState(true);
  const [pkgRenewalEligible, setPkgRenewalEligible] = useState(true);
  const [pkgTargetGoals, setPkgTargetGoals] = useState<StudentGoal[]>(["complete_licensing"]);
  const [pkgServiceFilter, setPkgServiceFilter] = useState("");
  const [selectedServices, setSelectedServices] = useState<
    Record<string, { quantity: number; validityDaysOverride: string }>
  >({});

  // Custom package quote & CRM state
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteStudentId, setQuoteStudentId] = useState("");
  const [quoteName, setQuoteName] = useState("Bespoke International Licensing Package");
  const [quoteCountry, setQuoteCountry] = useState("CA");
  const [quoteExpiresDays, setQuoteExpiresDays] = useState("14");
  const [quoteSelected, setQuoteSelected] = useState<Record<string, number>>({});
  const [noteEdits, setNoteEdits] = useState<Record<string, string>>({});
  const [empEdits, setEmpEdits] = useState<Record<string, string>>({});
  const [entitlementStatusFilter, setEntitlementStatusFilter] = useState<string>("ALL");
  const [extendTargetId, setExtendTargetId] = useState<string | null>(null);
  const [extendDays, setExtendDays] = useState("30");
  const [extendReason, setExtendReason] = useState("Approved student study extension");

  useEffect(() => {
    if (mode === "predefined_packages") {
      void apiClient
        .get<{ analytics: PackageAnalyticsSummary }>("/packages/admin/analytics")
        .then((res) => setAnalytics(res.analytics))
        .catch(() => null);
    }
  }, [mode, packages.length]);

  const bundleEligibleServices = useMemo(
    () =>
      services.filter((s) => {
        if (s.eligibleForPredefinedPackage === false || s.status === "archived") return false;
        if (!pkgServiceFilter.trim()) return true;
        const q = pkgServiceFilter.trim().toLowerCase();
        return (
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          (s.countryCode || "").toLowerCase().includes(q)
        );
      }),
    [services, pkgServiceFilter]
  );

  const selectedValueSummary = useMemo(() => {
    let inrMinor = 0;
    let usdMinor = 0;
    let totalMockExams = 0;
    let totalConsultSessions = 0;
    for (const [code, cfg] of Object.entries(selectedServices)) {
      const svc = services.find((s) => s.code === code);
      if (!svc) continue;
      const inr = svc.prices.find((p) => p.currency === "INR")?.amountMinorUnits || 0;
      const usd = svc.prices.find((p) => p.currency === "USD")?.amountMinorUnits || 0;
      inrMinor += inr * cfg.quantity;
      usdMinor += usd * cfg.quantity;
      totalMockExams += (svc.mockTestConfig?.mappedExamCodes?.length || 0) * cfg.quantity;
      totalConsultSessions += (svc.consultationConfig?.sessionsCount || 0) * cfg.quantity;
    }

    const effectiveSellingInr =
      pkgPricingModel === "percentage_discount"
        ? Math.max(0, inrMinor - Math.round((inrMinor * Number(pkgDiscountPct || 0)) / 100))
        : pkgPricingModel === "fixed_discount"
          ? Math.max(0, inrMinor - Math.round(Number(pkgFixedDiscInrMajor || 0) * 100))
          : Math.round(Number(pkgInrMajor || 0) * 100);

    const effectiveSellingUsd =
      pkgPricingModel === "percentage_discount"
        ? Math.max(0, usdMinor - Math.round((usdMinor * Number(pkgDiscountPct || 0)) / 100))
        : Math.round(Number(pkgUsdMajor || 0) * 100);

    const inrSavings = Math.max(0, inrMinor - effectiveSellingInr);
    const computedPct = inrMinor > 0 ? Math.round((inrSavings / inrMinor) * 1000) / 10 : 0;

    return {
      inrMinor,
      usdMinor,
      effectiveSellingInr,
      effectiveSellingUsd,
      inrSavings,
      computedPct,
      totalMockExams,
      totalConsultSessions,
    };
  }, [selectedServices, services, pkgPricingModel, pkgDiscountPct, pkgFixedDiscInrMajor, pkgInrMajor, pkgUsdMajor]);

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

  const handleServerCalculateValue = async () => {
    const includedServices = Object.entries(selectedServices).map(([serviceCode, cfg]) => ({
      serviceCode,
      quantity: cfg.quantity,
      validityDaysOverride: cfg.validityDaysOverride ? Number(cfg.validityDaysOverride) : null,
    }));
    if (includedServices.length === 0) return;
    setBusy(true);
    try {
      const res = await apiClient.post<{
        markets: { currency: string; sellingPriceMinorUnits: number; discountPercent: number }[];
      }>("/packages/calculate-value", {
        includedServices,
        pricingModel: pkgPricingModel,
        sellingPriceByCurrency: {
          INR: Math.round(Number(pkgInrMajor || 0) * 100),
          USD: Math.round(Number(pkgUsdMajor || 0) * 100),
        },
        discountPercent: Number(pkgDiscountPct || 0),
        discountAmountByCurrency: {
          INR: Math.round(Number(pkgFixedDiscInrMajor || 0) * 100),
        },
      });
      const inrM = res.markets.find((m) => m.currency === "INR");
      const usdM = res.markets.find((m) => m.currency === "USD");
      if (inrM) setPkgInrMajor(String(Math.round(inrM.sellingPriceMinorUnits / 100)));
      if (usdM) setPkgUsdMajor(String(Math.round(usdM.sellingPriceMinorUnits / 100)));
      setFeedback({ kind: "ok", text: "Server verified individual service sums and package prices." });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Value calculation failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  const resetBuilder = () => {
    setEditingPkgCode(null);
    setBuilderStep(1);
    setPkgCode("");
    setPkgName("");
    setPkgDescription("");
    setSelectedServices({});
    setPkgOverrides([]);
  };

  const loadPackageIntoBuilder = (pkg: AdminPackageRow) => {
    setEditingPkgCode(pkg.code);
    setBuilderStep(1);
    setPkgCode(pkg.code);
    setPkgName(pkg.name);
    setPkgDescription(pkg.description || "");
    setPkgCategory(pkg.packageCategory || PACKAGE_CATEGORIES[0]);
    setPkgTier((pkg.tier as (typeof PACKAGE_TIERS)[number]) || "Essential");
    setPkgExam((pkg.examCategory as (typeof EXAM_CATEGORIES)[number]) || "MULTI");
    setPkgCountry(pkg.countryCode || "");
    setPkgApplicableCountries(pkg.applicableCountries || (pkg.countryCode ? [pkg.countryCode] : []));
    setPkgAuthority(pkg.authorityCode || "");
    setPkgHighlight(pkg.highlightBadge || "");
    setPkgRecommended(Boolean(pkg.isRecommended));
    setPkgValidityDays(String(pkg.validityDays));
    setPkgOverallApplies(Boolean(pkg.overallValidityAppliesToServices));
    setPkgActivationGraceDays(String(pkg.activationGraceDays ?? 0));
    setPkgMockCredits(String(pkg.mockCredits ?? 0));
    setPkgPricingModel(pkg.pricingModel || "fixed_price");
    setPkgDiscountPct(String(pkg.discountPercent ?? 0));
    setPkgFixedDiscInrMajor(String(Math.round((pkg.discountAmountMinorUnits ?? 0) / 100)));
    const inr = pkg.prices.find((p) => p.currency === "INR");
    const usd = pkg.prices.find((p) => p.currency === "USD");
    setPkgInrMajor(inr ? String(Math.round(inr.amountMinorUnits / 100)) : "0");
    setPkgUsdMajor(usd ? String(Math.round(usd.amountMinorUnits / 100)) : "0");
    setPkgOverrides(pkg.countryOverrides || []);
    setPkgPriority(String(pkg.displayPriority || 10));
    setPkgAllowInstallments(Boolean(pkg.allowInstallments));
    setPkgUpgradeEligible(pkg.upgradeEligible !== false);
    setPkgRenewalEligible(pkg.renewalEligible !== false);
    setPkgTargetGoals(pkg.targetGoals || ["complete_licensing"]);
    const map: Record<string, { quantity: number; validityDaysOverride: string }> = {};
    for (const s of pkg.includedServices || []) {
      map[s.serviceCode] = {
        quantity: s.quantity,
        validityDaysOverride: s.validityDaysOverride ? String(s.validityDaysOverride) : "",
      };
    }
    setSelectedServices(map);
    setShowBuilder(true);
  };

  const handleCreateOrUpdatePredefinedPackage = async (e: React.SubmitEvent<HTMLFormElement>) => {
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
      const finalInrMinor =
        pkgPricingModel === "fixed_price"
          ? Math.round(Number(pkgInrMajor || 0) * 100)
          : selectedValueSummary.effectiveSellingInr;
      const finalUsdMinor =
        pkgPricingModel === "fixed_price"
          ? Math.round(Number(pkgUsdMajor || 0) * 100)
          : selectedValueSummary.effectiveSellingUsd;

      const payload = {
        name: pkgName.trim(),
        description: pkgDescription.trim(),
        packageCategory: pkgCategory,
        tier: pkgTier,
        examCategory: pkgExam,
        countryCode: pkgCountry.trim() ? pkgCountry.trim().toUpperCase() : null,
        applicableCountries: pkgApplicableCountries,
        authorityCode: pkgAuthority.trim() ? pkgAuthority.trim().toUpperCase() : null,
        highlightBadge: pkgHighlight.trim() || null,
        isRecommended: pkgRecommended,
        targetGoals: pkgTargetGoals,
        mockCredits: Number(pkgMockCredits || 0),
        validityDays: Number(pkgValidityDays || 180),
        overallValidityAppliesToServices: pkgOverallApplies,
        activationGraceDays: Number(pkgActivationGraceDays || 0),
        pricingModel: pkgPricingModel,
        discountAmountMinorUnits: Math.round(Number(pkgFixedDiscInrMajor || 0) * 100),
        discountPercent:
          pkgPricingModel === "percentage_discount"
            ? Number(pkgDiscountPct || 0)
            : selectedValueSummary.computedPct,
        allowInstallments: pkgAllowInstallments,
        upgradeEligible: pkgUpgradeEligible,
        renewalEligible: pkgRenewalEligible,
        displayPriority: Number(pkgPriority || 100),
        includedServices,
        countryOverrides: pkgOverrides.filter((o) => o.countryCode.trim().length >= 2),
        prices: [
          { currency: "INR", amountMinorUnits: finalInrMinor, taxRateBps: 1800 },
          { currency: "USD", amountMinorUnits: finalUsdMinor, taxRateBps: 0 },
        ],
      };

      if (editingPkgCode) {
        await apiClient.patch(`/packages/${encodeURIComponent(editingPkgCode)}`, payload);
        setFeedback({ kind: "ok", text: `Predefined package '${editingPkgCode}' updated cleanly.` });
      } else {
        const autoCode =
          pkgCode.trim().toUpperCase() ||
          `${pkgCountry || "GLB"}-${pkgTier.toUpperCase()}-${Date.now().toString(36).toUpperCase().slice(-4)}`;
        await apiClient.post("/packages", { ...payload, code: autoCode });
        setFeedback({
          kind: "ok",
          text: `Predefined package '${autoCode}' created in draft status.`,
        });
      }
      setShowBuilder(false);
      resetBuilder();
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to save predefined package.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicatePackage = async (code: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.post(`/packages/${encodeURIComponent(code)}/duplicate`, {});
      setFeedback({ kind: "ok", text: `Duplicated package '${code}' into a new editable draft.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to duplicate package.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSendAdminQuote = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const items = Object.entries(quoteSelected)
      .filter(([, q]) => q > 0)
      .map(([serviceCode, quantity]) => ({ serviceCode, quantity }));
    if (!quoteStudentId.trim() || items.length === 0) {
      setFeedback({ kind: "err", text: "Provide a Student User ID and select at least one service." });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ customPackage: CustomPackageRecord }>(
        "/custom-packages/admin/quote",
        {
          studentUserId: quoteStudentId.trim(),
          name: quoteName.trim(),
          countryCode: quoteCountry.trim().toUpperCase() || null,
          items,
          expiresInDays: Number(quoteExpiresDays || 14),
        }
      );
      setFeedback({
        kind: "ok",
        text: `Personalised quotation '${res.customPackage.packageCode}' sent to student for checkout approval.`,
      });
      setShowQuoteModal(false);
      setQuoteStudentId("");
      setQuoteSelected({});
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to send quote.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePackageStatus = async (
    code: string,
    status: "draft" | "published" | "inactive" | "archived"
  ) => {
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

  const handleExtendEntitlement = async (e: React.SubmitEvent<HTMLFormElement>) => {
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
            onClick={() => {
              if (showBuilder) resetBuilder();
              setShowBuilder((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-[#D4AF37] to-[#B68E23] px-4 py-2 text-xs font-semibold text-[#071426] hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>{showBuilder ? "Close Builder" : "New Predefined Package"}</span>
          </button>
        </div>

        {/* Live Package & Custom Bundle Analytics */}
        {analytics && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#050E1D] p-4 sm:grid-cols-3">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-[#7DD3FC]">
                <BarChart3 className="h-3.5 w-3.5" />
                Paid Package Orders
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-white">
                {analytics.revenueByModelAndCurrency.reduce((s, r) => s + r.orders, 0)} orders
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase text-[#D4AF37]">Custom Quotes &amp; Drafts</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#FFE5A0]">
                {analytics.customPackageFunnel.map((f) => `${f.count} ${f.status}`).join(" · ") || "None"}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase text-emerald-300">Top Bundle</p>
              <p className="mt-1 truncate text-xs font-semibold text-white">
                {analytics.topPredefinedPackages[0]
                  ? `${analytics.topPredefinedPackages[0].name} (${analytics.topPredefinedPackages[0].purchases})`
                  : "No paid package checkouts yet"}
              </p>
            </div>
          </div>
        )}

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
            onSubmit={handleCreateOrUpdatePredefinedPackage}
            className="rounded-2xl border border-[#D4AF37]/30 bg-[#050E1D] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#FFE5A0]">
                Assemble Multi-Service Predefined Package {editingPkgCode ? `(Editing ${editingPkgCode})` : ""}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  [1, "1. Info"],
                  [2, "2. Services"],
                  [3, "3. Value"],
                  [4, "4. Pricing Model"],
                  [5, "5. Countries"],
                  [6, "6. Validity"],
                  [7, "7. Review"],
                ].map(([num, label]) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setBuilderStep(Number(num))}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                      builderStep === Number(num)
                        ? "bg-[#D4AF37] text-[#071426]"
                        : "border border-white/15 bg-[#071426] text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 1: Core Info */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Package Code *</span>
                <input
                  type="text"
                  required={!editingPkgCode}
                  disabled={Boolean(editingPkgCode)}
                  value={pkgCode}
                  onChange={(e) => setPkgCode(e.target.value)}
                  placeholder="e.g. CA-CPTE-ESSENTIAL"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white disabled:opacity-60"
                />
              </label>
              <label className="space-y-1 md:col-span-2">
                <span className="text-[11px] text-slate-400">Package Name *</span>
                <input
                  type="text"
                  required
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  placeholder="e.g. Canada CAPR Complete Licensing & Mock Suite"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Package Category</span>
                <select
                  value={pkgCategory}
                  onChange={(e) => setPkgCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                >
                  {PACKAGE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Tier</span>
                <select
                  value={pkgTier}
                  onChange={(e) => setPkgTier(e.target.value as (typeof PACKAGE_TIERS)[number])}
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
                <span className="text-[11px] text-slate-400">Exam / Country / Authority</span>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={pkgExam}
                    onChange={(e) => setPkgExam(e.target.value as (typeof EXAM_CATEGORIES)[number])}
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-2 py-2 text-white"
                  >
                    {EXAM_CATEGORIES.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={pkgCountry}
                    onChange={(e) => setPkgCountry(e.target.value)}
                    placeholder="CA"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                  />
                  <input
                    type="text"
                    value={pkgAuthority}
                    onChange={(e) => setPkgAuthority(e.target.value)}
                    placeholder="CAPR"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                  />
                </div>
              </label>
            </div>

            {builderStep === 1 && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <label className="space-y-1 md:col-span-2">
                  <span className="text-[11px] text-slate-400">Package Summary / Description</span>
                  <input
                    type="text"
                    value={pkgDescription}
                    onChange={(e) => setPkgDescription(e.target.value)}
                    placeholder="Student-facing highlights and deliverables..."
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                  />
                </label>
                <div className="flex items-end gap-4 pb-2">
                  <input
                    type="text"
                    value={pkgHighlight}
                    onChange={(e) => setPkgHighlight(e.target.value)}
                    placeholder="Highlight badge (e.g. Most Popular)"
                    className="flex-1 rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                  />
                  <label className="inline-flex items-center gap-1.5 text-white">
                    <input
                      type="checkbox"
                      checked={pkgRecommended}
                      onChange={(e) => setPkgRecommended(e.target.checked)}
                    />
                    <span>Recommended</span>
                  </label>
                </div>
              </div>
            )}

            {/* Live Combined Individual Value & Savings Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#38BDF8]/30 bg-[#071426] px-4 py-3">
              <div className="flex flex-wrap items-center gap-4">
                <span>
                  <strong className="text-slate-400">Combined Service Value:</strong>{" "}
                  <span className="font-mono text-white">
                    ₹{(selectedValueSummary.inrMinor / 100).toLocaleString("en-IN")} / $
                    {(selectedValueSummary.usdMinor / 100).toLocaleString("en-US")}
                  </span>
                </span>
                <span>
                  <strong className="text-slate-400">Package Price:</strong>{" "}
                  <span className="font-mono font-bold text-[#FFE5A0]">
                    ₹{(selectedValueSummary.effectiveSellingInr / 100).toLocaleString("en-IN")}
                  </span>
                </span>
                <span className="font-mono text-emerald-300">
                  Student Saves ₹{(selectedValueSummary.inrSavings / 100).toLocaleString("en-IN")} (
                  {selectedValueSummary.computedPct}%)
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleServerCalculateValue()}
                className="rounded-lg border border-[#38BDF8]/40 px-3 py-1 text-[11px] font-semibold text-[#7DD3FC]"
              >
                Verify Value via Engine
              </button>
            </div>

            {/* Pricing Models & Validity Controls */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Pricing Model</span>
                <select
                  value={pkgPricingModel}
                  onChange={(e) =>
                    setPkgPricingModel(
                      e.target.value as "fixed_price" | "percentage_discount" | "fixed_discount"
                    )
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                >
                  <option value="fixed_price">Fixed Selling Price</option>
                  <option value="percentage_discount">Percentage Discount (%)</option>
                  <option value="fixed_discount">Fixed Discount (₹)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">INR Selling (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={
                    pkgPricingModel === "fixed_price"
                      ? pkgInrMajor
                      : Math.round(selectedValueSummary.effectiveSellingInr / 100)
                  }
                  disabled={pkgPricingModel !== "fixed_price"}
                  onChange={(e) => setPkgInrMajor(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white disabled:opacity-60"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">USD Selling ($)</span>
                <input
                  type="number"
                  min={0}
                  value={
                    pkgPricingModel === "fixed_price"
                      ? pkgUsdMajor
                      : Math.round(selectedValueSummary.effectiveSellingUsd / 100)
                  }
                  disabled={pkgPricingModel !== "fixed_price"}
                  onChange={(e) => setPkgUsdMajor(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white disabled:opacity-60"
                />
              </label>
              {pkgPricingModel === "fixed_discount" ? (
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400">Discount Off (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={pkgFixedDiscInrMajor}
                    onChange={(e) => setPkgFixedDiscInrMajor(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
                  />
                </label>
              ) : (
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
              )}
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Bundle Validity (Days)</span>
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
            </div>

            {builderStep === 5 && (
              <div className="space-y-2 rounded-xl border border-white/10 bg-[#071426] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#FFE5A0]">
                    Multi-Currency Country Overrides
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPkgOverrides((prev) => [
                        ...prev,
                        {
                          countryCode: "GB",
                          currency: "GBP",
                          amountMinorUnits: 29900,
                          taxRateBps: 0,
                          taxInclusive: true,
                          isActive: true,
                        },
                      ])
                    }
                    className="rounded-lg border border-white/15 px-2.5 py-1 text-[10px] text-white"
                  >
                    + Add Country Override
                  </button>
                </div>
                {pkgOverrides.map((ov, idx) => (
                  <div key={idx} className="grid grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={ov.countryCode}
                      onChange={(e) =>
                        setPkgOverrides((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, countryCode: e.target.value.toUpperCase() } : x))
                        )
                      }
                      placeholder="GB"
                      className="rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-white"
                    />
                    <select
                      value={ov.currency}
                      onChange={(e) =>
                        setPkgOverrides((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, currency: e.target.value as SupportedCurrency } : x
                          )
                        )
                      }
                      className="rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-white"
                    >
                      {SUPPORTED_CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={Math.round(ov.amountMinorUnits / 100)}
                      onChange={(e) =>
                        setPkgOverrides((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, amountMinorUnits: Math.max(0, Number(e.target.value || 0) * 100) }
                              : x
                          )
                        )
                      }
                      className="rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setPkgOverrides((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg border border-rose-400/30 px-2 py-1 text-[10px] text-rose-300"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {builderStep === 6 && (
              <div className="flex flex-wrap gap-4 rounded-xl border border-white/10 bg-[#071426] p-3 text-[11px] text-slate-200">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgOverallApplies}
                    onChange={(e) => setPkgOverallApplies(e.target.checked)}
                  />
                  <span>Apply Overall Package Validity Cap to All Included Services</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <span>Activation Grace Days:</span>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={pkgActivationGraceDays}
                    onChange={(e) => setPkgActivationGraceDays(e.target.value)}
                    className="w-16 rounded-lg border border-white/15 bg-[#050E1D] px-2 py-1 text-white"
                  />
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgUpgradeEligible}
                    onChange={(e) => setPkgUpgradeEligible(e.target.checked)}
                  />
                  <span>Upgrade Eligible</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgRenewalEligible}
                    onChange={(e) => setPkgRenewalEligible(e.target.checked)}
                  />
                  <span>Renewal Eligible</span>
                </label>
              </div>
            )}

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Select Compatible Master Services ({Object.keys(selectedServices).length} selected)
                </p>
                <input
                  type="text"
                  value={pkgServiceFilter}
                  onChange={(e) => setPkgServiceFilter(e.target.value)}
                  placeholder="Filter services by name, code, country..."
                  className="w-56 rounded-lg border border-white/15 bg-[#071426] px-2.5 py-1 text-[11px] text-white"
                />
              </div>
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
                {busy
                  ? "Saving..."
                  : editingPkgCode
                    ? "Save Updated Package"
                    : "Create Draft Predefined Package"}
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
                  <div className="flex flex-wrap items-center gap-2">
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
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                      v{pkg.version || 1}
                    </span>
                    {pkg.isRecommended && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#D4AF37]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#FFE5A0]">
                        <Sparkles className="h-2.5 w-2.5" /> Recommended
                      </span>
                    )}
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
                {pkg.discountPercent > 0 ? ` · ${pkg.discountPercent}% savings` : ""}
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
              <div className="flex flex-wrap gap-2 border-t border-white/10 pt-2">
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
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => loadPackageIntoBuilder(pkg)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDuplicatePackage(pkg.code)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                >
                  <Copy className="h-3 w-3" />
                  <span>Duplicate</span>
                </button>
                {pkg.status === "published" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handlePackageStatus(pkg.code, "inactive")}
                      className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-white/5"
                    >
                      Deactivate
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handlePackageStatus(pkg.code, "archived")}
                      className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-slate-400 hover:text-rose-300"
                    >
                      Archive
                    </button>
                  </>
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

      {/* Student Custom Packages CRM & Admin Quote Sender */}
      <div className="glass-obsidian rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Layers className="h-5 w-5 text-[#D4AF37]" />
              <span>Student Custom Packages ({customPackages.length})</span>
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Inspect student-built package drafts and purchases, verify server-computed pricing breakdowns, and send personalised quotes for student approval.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowQuoteModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-[#D4AF37] to-[#B68E23] px-4 py-2 text-xs font-semibold text-[#071426]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Send Personalised Quote</span>
          </button>
        </div>

        {showQuoteModal && (
          <form
            onSubmit={handleSendAdminQuote}
            className="rounded-2xl border border-[#D4AF37]/40 bg-[#050E1D] p-4 space-y-3"
          >
            <h3 className="text-sm font-semibold text-[#FFE5A0]">
              Prepare Personalised Quotation for Student Review
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <input
                type="text"
                required
                value={quoteStudentId}
                onChange={(e) => setQuoteStudentId(e.target.value)}
                placeholder="Student User ID (ObjectId)"
                className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
              />
              <input
                type="text"
                required
                value={quoteName}
                onChange={(e) => setQuoteName(e.target.value)}
                placeholder="Quotation Title"
                className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white md:col-span-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={quoteCountry}
                  onChange={(e) => setQuoteCountry(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#071426] px-2 py-2 text-white"
                >
                  {DESTINATION_CODES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={quoteExpiresDays}
                  onChange={(e) => setQuoteExpiresDays(e.target.value)}
                  title="Quote Valid Days"
                  className="rounded-xl border border-white/15 bg-[#071426] px-2.5 py-2 text-white"
                />
              </div>
            </div>
            <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-[#071426] p-2.5">
              {services
                .filter((s) => s.status === "published" && s.eligibleForCustomPackage !== false)
                .map((svc) => {
                  const qty = quoteSelected[svc.code] || 0;
                  return (
                    <label
                      key={svc.code}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-white/5"
                    >
                      <span className="flex items-center gap-2 text-white">
                        <input
                          type="checkbox"
                          checked={qty > 0}
                          onChange={() =>
                            setQuoteSelected((prev) => {
                              const next = { ...prev };
                              if (next[svc.code]) delete next[svc.code];
                              else next[svc.code] = 1;
                              return next;
                            })
                          }
                        />
                        <span className="font-mono text-[#D4AF37]">{svc.code}</span>
                        <span>{svc.name}</span>
                      </span>
                      {qty > 0 && (
                        <input
                          type="number"
                          min={1}
                          max={svc.maxQuantity || 10}
                          value={qty}
                          onChange={(e) =>
                            setQuoteSelected((prev) => ({
                              ...prev,
                              [svc.code]: Math.max(1, Number(e.target.value || 1)),
                            }))
                          }
                          className="w-14 rounded border border-white/15 bg-[#050E1D] px-2 py-0.5 text-white"
                        />
                      )}
                    </label>
                  );
                })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
                className="rounded-xl border border-white/15 px-4 py-1.5 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#D4AF37] px-4 py-1.5 font-semibold text-[#071426]"
              >
                {busy ? "Sending..." : "Send Quotation"}
              </button>
            </div>
          </form>
        )}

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
