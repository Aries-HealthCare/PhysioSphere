"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Globe2,
  Loader2,
  Minus,
  PackagePlus,
  Plus,
  Save,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import type {
  CustomPackageCalculation,
  CustomPackageRecord,
  MasterServiceRecord,
  SupportedCurrency,
} from "@/types/personalisation";

const COUNTRIES = [
  { code: "", label: "All / Global Services" },
  { code: "UK", label: "United Kingdom (HCPC)" },
  { code: "US", label: "United States (NPTE)" },
  { code: "CA", label: "Canada (CPTE Written)" },
  { code: "AU", label: "Australia (APC Written)" },
  { code: "IE", label: "Ireland (CORU)" },
  { code: "AE", label: "United Arab Emirates (DHA/DOH/MOHAP)" },
];

const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  INR: "₹",
  USD: "$",
  GBP: "£",
  CAD: "CA$",
  AUD: "A$",
  EUR: "€",
  AED: "AED ",
};

function formatMoney(currency: SupportedCurrency, minor: number) {
  const sym = CURRENCY_SYMBOLS[currency] || `${currency} `;
  return `${sym}${(minor / 100).toLocaleString(currency === "INR" ? "en-IN" : "en-US")}`;
}

function getCategoryBucket(category: string): string {
  const low = category.toLowerCase();
  if (low.includes("consult") || low.includes("counsel") || low.includes("country")) {
    return "Consultation & Counselling";
  }
  if (low.includes("mock") || low.includes("question") || low.includes("topic")) {
    return "Mock Tests & Question Banks";
  }
  if (low.includes("doc") || low.includes("credential") || low.includes("licensing") || low.includes("sop")) {
    return "Documentation, Credentialing & Licensing";
  }
  if (low.includes("coach") || low.includes("mentor") || low.includes("study")) {
    return "Coaching, Mentorship & Study Materials";
  }
  return "Additional & Combined Services";
}

export function CustomPackageBuilderView({
  initialServices,
  initialCalculation,
  initialDrafts,
}: {
  initialServices?: MasterServiceRecord[];
  initialCalculation?: CustomPackageCalculation | null;
  initialDrafts?: CustomPackageRecord[];
}) {
  const { studentProfile } = useAuth();
  const isCountryPending =
    !initialServices &&
    (!studentProfile ||
      studentProfile.destinationDecision === "not_decided" ||
      !studentProfile.targetCountryCode);
  const [countryCode, setCountryCode] = useState<string>(
    studentProfile?.destinationDecision === "decided" ? studentProfile?.targetCountryCode || "" : ""
  );
  const studentAuthority = studentProfile?.targetAuthorityCode || null;

  useEffect(() => {
    if (initialServices) return;
    if (studentProfile?.destinationDecision === "decided" && studentProfile.targetCountryCode) {
      setCountryCode(studentProfile.targetCountryCode);
    } else {
      setCountryCode("");
    }
  }, [initialServices, studentProfile?.destinationDecision, studentProfile?.targetCountryCode]);
  const [currency, setCurrency] = useState<SupportedCurrency>("INR");
  const [packageName, setPackageName] = useState("My Custom Licensing & Prep Bundle");
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [activeOwnedCodes, setActiveOwnedCodes] = useState<string[]>([]);

  const [services, setServices] = useState<MasterServiceRecord[]>(initialServices ?? []);
  const [selectedQty, setSelectedQty] = useState<Record<string, number>>(() => {
    if (initialCalculation) {
      const map: Record<string, number> = {};
      for (const item of initialCalculation.items) map[item.serviceCode] = item.quantity;
      return map;
    }
    return {};
  });
  const [calculation, setCalculation] = useState<CustomPackageCalculation | null>(
    initialCalculation ?? null
  );
  const [drafts, setDrafts] = useState<CustomPackageRecord[]>(initialDrafts ?? []);

  const [ackDependencies, setAckDependencies] = useState(false);
  const [loadingServices, setLoadingServices] = useState(!initialServices);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCatalogueAndDrafts = useCallback(async () => {
    if (!initialServices && (!countryCode || isCountryPending)) {
      setServices([]);
      setLoadingServices(false);
      return;
    }
    setLoadingServices(true);
    try {
      const authorityQs = studentAuthority
        ? `&authorityCode=${encodeURIComponent(studentAuthority)}`
        : "";
      const qs = countryCode
        ? `?customPackageEligible=true&countryCode=${encodeURIComponent(countryCode)}&strictCountry=true${authorityQs}`
        : "?customPackageEligible=true";
      const [sRes, dRes, entRes] = await Promise.all([
        apiClient.get<{ services: MasterServiceRecord[] }>(`/services${qs}`),
        apiClient
          .get<{ customPackages: CustomPackageRecord[] }>("/custom-packages/me")
          .catch(() => ({ customPackages: [] })),
        apiClient
          .get<{ entitlements: { serviceCode?: string | null; status: string }[] }>("/entitlements/me")
          .catch(() => ({ entitlements: [] })),
      ]);
      setServices(sRes.services);
      setDrafts(dRes.customPackages);
      setActiveOwnedCodes(
        Array.from(
          new Set(
            (entRes.entitlements || [])
              .filter((e) => e.status === "active" && e.serviceCode)
              .map((e) => String(e.serviceCode).toUpperCase())
          )
        )
      );
    } catch {
      setServices([]);
    } finally {
      setLoadingServices(false);
    }
  }, [countryCode, initialServices, isCountryPending, studentAuthority]);

  useEffect(() => {
    if (!initialServices) {
      void loadCatalogueAndDrafts();
    }
  }, [initialServices, loadCatalogueAndDrafts]);

  const recalculate = useCallback(
    async (qtyMap: Record<string, number>, cur: SupportedCurrency) => {
      const items = Object.entries(qtyMap)
        .filter(([, q]) => q > 0)
        .map(([serviceCode, quantity]) => ({ serviceCode, quantity }));
      if (items.length === 0) {
        setCalculation(null);
        return;
      }
      setCalculating(true);
      setError(null);
      try {
        const res = await apiClient.post<{ calculation: CustomPackageCalculation }>(
          "/custom-packages/calculate",
          {
            countryCode: countryCode || null,
            authorityCode:
              countryCode === studentProfile?.targetCountryCode
                ? studentProfile?.targetAuthorityCode || null
                : null,
            currency: cur,
            items,
          }
        );
        setCalculation(res.calculation);
      } catch (err) {
        setError(err instanceof ApiClientError ? err.message : "Could not calculate package.");
      } finally {
        setCalculating(false);
      }
    },
    [countryCode, studentProfile]
  );

  const toggleService = (svc: MasterServiceRecord) => {
    const next = { ...selectedQty };
    if (next[svc.code]) {
      delete next[svc.code];
    } else {
      next[svc.code] = svc.minQuantity || 1;
    }
    setSelectedQty(next);
    setAckDependencies(false);
    void recalculate(next, currency);
  };

  const adjustQuantity = (svc: MasterServiceRecord, delta: number) => {
    const curQ = selectedQty[svc.code] || 1;
    const minQ = svc.minQuantity || 1;
    const maxQ = svc.maxQuantity || 10;
    const nextQ = Math.max(minQ, Math.min(maxQ, curQ + delta));
    const next = { ...selectedQty, [svc.code]: nextQ };
    setSelectedQty(next);
    void recalculate(next, currency);
  };

  const handleAddPrerequisite = (prereqCode: string) => {
    const next = { ...selectedQty, [prereqCode]: 1 };
    setSelectedQty(next);
    setAckDependencies(false);
    void recalculate(next, currency);
  };

  const saveDraft = async (): Promise<string | null> => {
    const items = Object.entries(selectedQty)
      .filter(([, q]) => q > 0)
      .map(([serviceCode, quantity]) => ({ serviceCode, quantity }));
    if (items.length === 0) {
      setError("Select at least one service first.");
      return null;
    }
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        name: packageName.trim() || "My Custom Licensing & Prep Bundle",
        countryCode: countryCode || null,
        authorityCode:
          countryCode === studentProfile?.targetCountryCode
            ? studentProfile?.targetAuthorityCode || null
            : null,
        currency,
        items,
      };
      const res = editingCode
        ? await apiClient.patch<{ customPackage: CustomPackageRecord }>(
            `/custom-packages/${encodeURIComponent(editingCode)}`,
            payload
          )
        : await apiClient.post<{ customPackage: CustomPackageRecord }>(
            "/custom-packages",
            payload
          );
      setEditingCode(res.customPackage.packageCode);
      setFeedback(`Saved custom package draft ${res.customPackage.packageCode}.`);
      await loadCatalogueAndDrafts();
      return res.customPackage.packageCode;
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save draft.");
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = async () => {
    if (
      calculation &&
      calculation.dependencyPrompts.length > 0 &&
      !ackDependencies
    ) {
      setError(
        "Please either add the recommended prerequisite service or tick the dependency confirmation checkbox."
      );
      return;
    }

    const code = (await saveDraft()) || editingCode;
    if (!code) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.post<{
        order: { orderNumber: string };
      }>(`/custom-packages/${encodeURIComponent(code)}/checkout`, {
        acknowledgeDependencies: ackDependencies,
      });
      setCreatedOrderNumber(res.order.orderNumber);
      setFeedback(
        `Order ${res.order.orderNumber} created for your custom package. Complete payment under My Purchases to activate all included entitlements.`
      );
      setEditingCode(null);
      await loadCatalogueAndDrafts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not initiate checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  const loadDraftIntoBuilder = (draft: CustomPackageRecord) => {
    setEditingCode(draft.packageCode);
    setPackageName(draft.name);
    setCountryCode(draft.countryCode || "");
    setCurrency(draft.currency);
    const map: Record<string, number> = {};
    for (const i of draft.items) map[i.serviceCode] = i.quantity;
    setSelectedQty(map);
    void recalculate(map, draft.currency);
  };

  const groupedServices = useMemo(() => {
    const groups: Record<string, MasterServiceRecord[]> = {};
    for (const svc of services) {
      const bucket = getCategoryBucket(svc.category);
      if (!groups[bucket]) groups[bucket] = [];
      groups[bucket].push(svc);
    }
    return Object.entries(groups);
  }, [services]);

  const ownedServiceSet = useMemo(() => {
    return new Set([
      ...activeOwnedCodes,
      ...(calculation?.alreadyOwnedServiceCodes || []).map((c) => c.toUpperCase()),
    ]);
  }, [activeOwnedCodes, calculation]);

  const quotedPackages = useMemo(
    () => drafts.filter((d) => d.status === "quoted"),
    [drafts]
  );

  const handleCheckoutExistingQuote = async (pkgCode: string) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.post<{ order: { orderNumber: string } }>(
        `/custom-packages/${encodeURIComponent(pkgCode)}/checkout`,
        { acknowledgeDependencies: true }
      );
      setCreatedOrderNumber(res.order.orderNumber);
      setFeedback(
        `Order ${res.order.orderNumber} created for quote ${pkgCode}. Complete payment under My Purchases to activate services.`
      );
      await loadCatalogueAndDrafts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not initiate quote checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isCountryPending) {
    return (
      <div className="ps-card mx-auto max-w-2xl rounded-2xl p-8 text-center space-y-4">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: "var(--ps-accent-soft)", color: "var(--ps-accent)" }}
        >
          <Globe2 className="h-7 w-7" />
        </div>
        <h1 className="font-serif text-2xl font-semibold" style={{ color: "var(--ps-text)" }}>
          Select Your Target Country First
        </h1>
        <p className="text-xs leading-relaxed" style={{ color: "var(--ps-text-muted)" }}>
          Custom packages are scoped strictly to your selected destination country and licensing authority. Choose your destination first to build your bundle.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/student/countries/"
            className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <Globe2 className="h-4 w-4" />
            <span>Choose Target Country</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Personalised Career Builder
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              Build Your Own Career Package
            </h1>
            <p className="mt-1 text-xs font-medium text-[#FFE5A0]">
              Your Career. Your Choices. Your Personalised Savings.
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Select only the services, mock tests, coaching, or mentorship sessions aligned to your destination. Server-verified pricing and automatic spending-tier savings apply cleanly at checkout.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!initialServices && countryCode ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#071426] px-3 py-2 text-xs text-white">
                <Globe2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>
                  {COUNTRIES.find((c) => c.code === countryCode)?.label || countryCode}
                </span>
                <Link
                  href="/student/countries/"
                  className="font-semibold text-[#38BDF8] hover:underline"
                >
                  Change
                </Link>
              </div>
            ) : (
              <select
                id="custom-pkg-country-filter"
                name="countryFilter"
                value={countryCode}
                onChange={(e) => {
                  setCountryCode(e.target.value);
                  setSelectedQty({});
                  setCalculation(null);
                }}
                aria-label="Filter services by destination"
                className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-[#071426] p-1 text-xs">
              {(["INR", "USD", "GBP", "AED"] as SupportedCurrency[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => {
                    setCurrency(cur);
                    void recalculate(selectedQty, cur);
                  }}
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    currency === cur ? "bg-[#D4AF37] text-[#071426]" : "text-slate-300"
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Admin Personalised Quotes Waiting for Student Authorisation */}
      {quotedPackages.length > 0 && (
        <div className="glass-obsidian space-y-3 rounded-3xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 p-5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-base font-semibold text-[#FFE5A0]">
              <Award className="h-4 w-4" />
              <span>Personalised Quotations Prepared for You ({quotedPackages.length})</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {quotedPackages.map((q) => (
              <div
                key={q.packageCode}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#071426]/90 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#D4AF37]">
                      {q.packageCode}
                    </span>
                    {q.quoteExpiresAt && (
                      <span className="text-[10px] text-amber-300">
                        Valid until {new Date(q.quoteExpiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-semibold text-white">{q.name}</p>
                  <p className="mt-1 text-[11px] text-slate-300">
                    {q.items.map((i) => `${i.serviceName} ×${i.quantity}`).join(" · ")}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#FFE5A0]">
                      {formatMoney(q.currency, q.totalMinorUnits)}
                    </p>
                    {q.bundleDiscountPercent > 0 && (
                      <p className="text-[10px] text-emerald-300">
                        Includes {q.bundleDiscountPercent}% savings
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleCheckoutExistingQuote(q.packageCode)}
                    className="btn-gold rounded-xl px-3.5 py-2 text-[11px] font-semibold"
                  >
                    Review &amp; Checkout Quote
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/30 p-4 text-xs text-emerald-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </span>
          {createdOrderNumber && (
            <Link href="/student/payments/" className="font-semibold text-[#FFE5A0] underline">
              Pay Order {createdOrderNumber} →
            </Link>
          )}
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Eligible Services List */}
        <div className="space-y-4 lg:col-span-7">
          {loadingServices ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
            </div>
          ) : services.length === 0 ? (
            <div className="glass-obsidian rounded-3xl p-8 text-center text-xs text-slate-400">
              No custom-package eligible services found for this filter.
            </div>
          ) : (
            <div className="space-y-5">
              {groupedServices.map(([groupName, groupList]) => {
                const isCollapsed = Boolean(collapsedGroups[groupName]);
                return (
                  <div key={groupName} className="space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }))
                      }
                      className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#071426]/80 px-4 py-2.5 text-left"
                    >
                      <span className="font-serif text-sm font-semibold text-[#FFE5A0]">
                        {groupName} ({groupList.length})
                      </span>
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </button>

                    {!isCollapsed &&
                      groupList.map((svc) => {
                        const qty = selectedQty[svc.code] || 0;
                        const isSelected = qty > 0;
                        const isOwned = ownedServiceSet.has(svc.code.toUpperCase());
                        const priceObj =
                          svc.prices.find((p) => p.currency === currency) || svc.prices[0];
                        const mappedMocks = svc.mockTestConfig?.mappedExamCodes?.length || 0;
                        const attemptsPerMock = svc.mockTestConfig?.attemptsPerExam || 1;
                        const totalConsultSessions = svc.consultationConfig?.sessionsCount || 0;

                        return (
                          <div
                            key={svc.code}
                            className={`glass-obsidian rounded-3xl border p-5 text-xs transition-all ${
                              isSelected
                                ? "border-[#D4AF37]/70 bg-[#D4AF37]/10"
                                : "border-white/10 hover:border-white/25"
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 text-[10px]">
                                  <span className="rounded-full bg-[#163D73] px-2 py-0.5 font-semibold text-[#7DD3FC]">
                                    {svc.category}
                                  </span>
                                  {svc.examCategory && (
                                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-semibold text-slate-200">
                                      {svc.examCategory}
                                    </span>
                                  )}
                                  {isOwned && (
                                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-300">
                                      Already Active
                                    </span>
                                  )}
                                  <span className="font-mono text-slate-400">{svc.code}</span>
                                  <span className="text-slate-400">
                                    Valid {svc.validityDays}d · Delivery {svc.serviceDeliveryDurationDays}d
                                  </span>
                                </div>
                                <h2 className="mt-1.5 font-serif text-lg font-semibold text-white">
                                  {svc.name}
                                </h2>
                                <p className="mt-1 text-slate-300">{svc.description}</p>
                                {(mappedMocks > 0 || totalConsultSessions > 0 || svc.usageLimit > 1) && (
                                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[#7DD3FC]">
                                    {mappedMocks > 0 && (
                                      <span>
                                        {mappedMocks} mock tests × {attemptsPerMock} attempt(s)
                                      </span>
                                    )}
                                    {totalConsultSessions > 0 && (
                                      <span>{totalConsultSessions} live session(s)</span>
                                    )}
                                    {mappedMocks === 0 && totalConsultSessions === 0 && svc.usageLimit > 1 && (
                                      <span>{svc.usageLimit} credits included</span>
                                    )}
                                  </div>
                                )}
                                {svc.deliverables && svc.deliverables.length > 0 && (
                                  <ul className="mt-2 space-y-0.5 text-[11px] text-slate-400">
                                    {svc.deliverables.slice(0, 3).map((d) => (
                                      <li key={d}>• {d}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              <div className="flex flex-col items-end gap-2">
                                <span className="font-mono text-lg font-bold text-[#FFE5A0]">
                                  {priceObj
                                    ? formatMoney(priceObj.currency, priceObj.amountMinorUnits)
                                    : "—"}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => toggleService(svc)}
                                  className={`rounded-xl px-4 py-1.5 text-[11px] font-semibold ${
                                    isSelected
                                      ? "border border-rose-500/60 bg-rose-600 text-white hover:bg-rose-700"
                                      : "btn-cerulean"
                                  }`}
                                >
                                  {isSelected ? "Remove" : "+ Add to Bundle"}
                                </button>

                                {isSelected && (svc.maxQuantity || 1) > 1 && (
                                  <div className="flex items-center gap-2 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] px-2.5 py-1 text-[var(--ps-text-primary)]">
                                    <button
                                      type="button"
                                      aria-label={`Decrease quantity for ${svc.code}`}
                                      onClick={() => adjustQuantity(svc, -1)}
                                      disabled={qty <= (svc.minQuantity || 1)}
                                      className="p-0.5 text-[var(--ps-text-secondary)] disabled:opacity-40"
                                    >
                                      <Minus className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="font-mono text-xs font-bold text-[var(--ps-text-primary)]">{qty}</span>
                                    <button
                                      type="button"
                                      aria-label={`Increase quantity for ${svc.code}`}
                                      onClick={() => adjustQuantity(svc, 1)}
                                      disabled={qty >= (svc.maxQuantity || 10)}
                                      className="p-0.5 text-[var(--ps-text-secondary)] disabled:opacity-40"
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Server Pricing Summary & Comparison */}
        <div className="space-y-5 lg:col-span-5">
          <div className="glass-obsidian sticky top-20 space-y-4 rounded-3xl border border-[#D4AF37]/35 p-6 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-white">
                <PackagePlus className="h-5 w-5 text-[#D4AF37]" />
                <span>Your Custom Bundle Summary</span>
              </h2>
              {calculating && <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8]" />}
            </div>

            <div>
              <label
                htmlFor="custom-pkg-title"
                className="mb-1 block text-[11px] font-semibold text-slate-300 uppercase"
              >
                Custom Package Title
              </label>
              <input
                id="custom-pkg-title"
                name="customPackageTitle"
                type="text"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
              />
            </div>

            {!calculation || calculation.items.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-[#071426]/65 p-4 text-slate-400">
                Select 1 or more services from the left to view live server-calculated pricing, independent service validity periods, and active spending-tier discounts.
              </p>
            ) : (
              <>
                {/* Animated Server-Driven Dynamic Discount Progress Indicator */}
                {calculation.nextMilestone && (
                  <div
                    className={`rounded-2xl border p-4 space-y-2 transition-all ${
                      calculation.nextMilestone.unlocked
                        ? "border-emerald-400/50 bg-emerald-950/35"
                        : "border-[#D4AF37]/40 bg-[#071426]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span
                        className={
                          calculation.nextMilestone.unlocked
                            ? "text-emerald-300"
                            : "text-[#FFE5A0]"
                        }
                      >
                        {calculation.nextMilestone.unlocked
                          ? "Savings Unlocked"
                          : `Next Milestone: ${calculation.nextMilestone.ruleName}`}
                      </span>
                      <span className="font-mono text-slate-300">
                        {calculation.nextMilestone.progressPercent}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          calculation.nextMilestone.unlocked
                            ? "bg-gradient-to-r from-emerald-400 to-teal-300"
                            : "bg-gradient-to-r from-[#D4AF37] to-[#38BDF8]"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(4, calculation.nextMilestone.progressPercent))}%`,
                        }}
                      />
                    </div>
                    <p
                      className={`text-[11px] font-medium ${
                        calculation.nextMilestone.unlocked
                          ? "text-emerald-200"
                          : "text-slate-200"
                      }`}
                    >
                      {calculation.nextMilestone.message}
                    </p>
                  </div>
                )}

                {calculation.promotionCompatibilityNote && (
                  <p className="rounded-xl border border-sky-400/30 bg-sky-950/30 px-3 py-2 text-[11px] text-sky-200">
                    {calculation.promotionCompatibilityNote}
                  </p>
                )}

                <div className="space-y-2 rounded-2xl border border-white/10 bg-[#071426]/65 p-4">
                  {calculation.items.map((item) => (
                    <div
                      key={item.serviceCode}
                      className="flex items-start justify-between gap-2 border-b border-white/5 pb-2 last:border-none last:pb-0"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {item.serviceName} × {item.quantity}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Valid {item.validityDays}d · {item.validityModel.replace(/_/g, " ")}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-white">
                        {formatMoney(
                          calculation.currency,
                          item.unitAmountMinorUnits * item.quantity
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Clear Dependency Prompts (Never auto-inserts paid services) */}
                {calculation.dependencyPrompts.length > 0 && (
                  <div className="space-y-2.5 rounded-2xl border border-amber-400/50 bg-amber-950/30 p-4 text-[11px] text-amber-100">
                    <p className="flex items-center gap-1.5 font-bold text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      Prerequisite Recommendation (Optional Confirmation)
                    </p>
                    {calculation.dependencyPrompts.map((dp) => (
                      <div key={dp.missingPrerequisiteCode} className="space-y-1.5">
                        <p>{dp.message}</p>
                        <button
                          type="button"
                          onClick={() => handleAddPrerequisite(dp.missingPrerequisiteCode)}
                          className="rounded-lg border border-[#D4AF37]/60 bg-[#D4AF37]/20 px-3 py-1 font-semibold text-[#FFE5A0] hover:bg-[#D4AF37]/30"
                        >
                          + Add Recommended {dp.missingPrerequisiteName}
                        </button>
                      </div>
                    ))}
                    <label className="mt-2 flex items-start gap-2 pt-1 text-slate-200">
                      <input
                        type="checkbox"
                        checked={ackDependencies}
                        onChange={(e) => setAckDependencies(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        I already hold or do not require these recommended prerequisites and wish to proceed with my current selection.
                      </span>
                    </label>
                  </div>
                )}

                <div className="space-y-1.5 rounded-2xl border border-white/10 bg-[#071426] p-4">
                  <div className="flex justify-between text-slate-300">
                    <span>Subtotal</span>
                    <span className="font-mono">
                      {formatMoney(calculation.currency, calculation.subtotalMinorUnits)}
                    </span>
                  </div>
                  {calculation.bundleDiscountMinorUnits > 0 && (
                    <div className="flex justify-between font-medium text-emerald-300">
                      <span>
                        Server Bundle Discount ({calculation.bundleDiscountPercent}%)
                        {calculation.appliedDiscountRule?.name
                          ? ` — ${calculation.appliedDiscountRule.name}`
                          : ""}
                      </span>
                      <span className="font-mono whitespace-nowrap shrink-0">
                        -{formatMoney(calculation.currency, calculation.bundleDiscountMinorUnits)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-300">
                    <span>Applicable Taxes</span>
                    <span className="font-mono">
                      {formatMoney(calculation.currency, calculation.taxMinorUnits)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-[#FFE5A0]">
                    <span>Total Payable</span>
                    <span className="font-mono">
                      {formatMoney(calculation.currency, calculation.totalMinorUnits)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void saveDraft()}
                    className="btn-cerulean inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-semibold disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{editingCode ? "Update Draft" : "Save Draft"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleCheckout()}
                    className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-semibold disabled:opacity-50"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>Proceed to Checkout</span>
                  </button>
                </div>
              </>
            )}

            {/* Side-by-side comparison with Predefined Admin Packages */}
            {calculation?.predefinedComparison && calculation.predefinedComparison.length > 0 && (
              <div className="border-t border-white/10 pt-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#38BDF8] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Compare With Predefined Bundles
                </p>
                <div className="mt-2 space-y-2">
                  {calculation.predefinedComparison.slice(0, 3).map((comp) => {
                    const cp =
                      comp.prices.find((p) => p.currency === currency) || comp.prices[0];
                    return (
                      <div
                        key={comp.code}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B1C35] p-3 text-[11px]"
                      >
                        <div>
                          <p className="font-semibold text-white">{comp.name}</p>
                          <p className="text-slate-400">
                            {comp.validityDays}d validity · {comp.deliverables[0] || "Curated pack"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-[#FFE5A0]">
                            {cp ? formatMoney(cp.currency, cp.amountMinorUnits) : "—"}
                          </p>
                          <Link
                            href="/student/packages/"
                            className="text-[10px] text-[#38BDF8] underline"
                          >
                            View Pack →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Saved Custom Drafts & Purchased Bundles */}
          {drafts.length > 0 && (
            <div className="glass-obsidian space-y-2.5 rounded-3xl border border-white/10 p-5 text-xs">
              <h3 className="font-serif text-base font-semibold text-white">
                Saved Custom Drafts &amp; Bundles ({drafts.length})
              </h3>
              {drafts.map((d) => (
                <div
                  key={d.packageCode}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#071426] p-3"
                >
                  <div>
                    <p className="font-semibold text-white">{d.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {d.packageCode} · {d.status.replace(/_/g, " ")} ·{" "}
                      {formatMoney(d.currency, d.totalMinorUnits)}
                    </p>
                  </div>
                  {d.status === "draft" && (
                    <button
                      type="button"
                      onClick={() => loadDraftIntoBuilder(d)}
                      className="rounded-lg border border-[#38BDF8]/40 px-3 py-1 text-[11px] font-semibold text-[#7DD3FC] hover:bg-white/5"
                    >
                      Edit Draft
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
