"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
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

function formatMoney(currency: "INR" | "USD", minor: number) {
  const sym = currency === "INR" ? "₹" : "$";
  return `${sym}${(minor / 100).toLocaleString(currency === "INR" ? "en-IN" : "en-US")}`;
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
  const [countryCode, setCountryCode] = useState<string>(
    studentProfile?.targetCountryCode || ""
  );
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [packageName, setPackageName] = useState("My Custom Licensing & Prep Bundle");
  const [editingCode, setEditingCode] = useState<string | null>(null);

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
    setLoadingServices(true);
    try {
      const qs = countryCode
        ? `?customPackageEligible=true&countryCode=${encodeURIComponent(countryCode)}`
        : "?customPackageEligible=true";
      const [sRes, dRes] = await Promise.all([
        apiClient.get<{ services: MasterServiceRecord[] }>(`/services${qs}`, {
          skipAuth: true,
        }),
        apiClient
          .get<{ customPackages: CustomPackageRecord[] }>("/custom-packages/me")
          .catch(() => ({ customPackages: [] })),
      ]);
      setServices(sRes.services);
      setDrafts(dRes.customPackages);
    } catch {
      setServices([]);
    } finally {
      setLoadingServices(false);
    }
  }, [countryCode]);

  useEffect(() => {
    if (!initialServices) {
      void loadCatalogueAndDrafts();
    }
  }, [initialServices, loadCatalogueAndDrafts]);

  const recalculate = useCallback(
    async (qtyMap: Record<string, number>, cur: "INR" | "USD") => {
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

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Build Your Own Package
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              Custom Licensing &amp; Exam Bundle Builder
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Select only the individual services, mock credits, coaching, or mentorship sessions you want. Multi-service bundle discounts and pricing are calculated securely by the server.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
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

            <div className="inline-flex rounded-xl border border-white/15 bg-[#071426] p-1 text-xs">
              {(["INR", "USD"] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => {
                    setCurrency(cur);
                    void recalculate(selectedQty, cur);
                  }}
                  className={`rounded-lg px-3 py-1 font-semibold ${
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
            services.map((svc) => {
              const qty = selectedQty[svc.code] || 0;
              const isSelected = qty > 0;
              const priceObj = svc.prices.find((p) => p.currency === currency) || svc.prices[0];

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
                        <span className="font-mono text-slate-400">{svc.code}</span>
                        <span className="text-slate-400">
                          Valid {svc.validityDays}d · Delivery {svc.serviceDeliveryDurationDays}d
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-serif text-lg font-semibold text-white">
                        {svc.name}
                      </h2>
                      <p className="mt-1 text-slate-300">{svc.description}</p>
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
                            ? "border border-rose-400/40 bg-rose-950/30 text-rose-200"
                            : "btn-cerulean"
                        }`}
                      >
                        {isSelected ? "Remove" : "+ Add to Bundle"}
                      </button>

                      {isSelected && (svc.maxQuantity || 1) > 1 && (
                        <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#071426] px-2 py-1">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${svc.code}`}
                            onClick={() => adjustQuantity(svc, -1)}
                            disabled={qty <= (svc.minQuantity || 1)}
                            className="p-0.5 text-slate-300 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono text-xs font-bold text-white">{qty}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${svc.code}`}
                            onClick={() => adjustQuantity(svc, 1)}
                            disabled={qty >= (svc.maxQuantity || 10)}
                            className="p-0.5 text-slate-300 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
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
              <label className="mb-1 block text-[11px] font-semibold text-slate-300 uppercase">
                Custom Package Title
              </label>
              <input
                type="text"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
              />
            </div>

            {!calculation || calculation.items.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-[#071426]/65 p-4 text-slate-400">
                Select 1 or more services from the left to view live server-calculated pricing, validity periods, and multi-service bundle savings (5% off 2 services · 10% off 3+ services).
              </p>
            ) : (
              <>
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
                    <div className="flex justify-between text-emerald-300">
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
