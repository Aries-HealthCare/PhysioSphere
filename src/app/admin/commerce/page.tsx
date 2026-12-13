"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  CheckCircle2,
  CreditCard,
  Percent,
  Plus,
  RefreshCcw,
  Save,
  Sparkles,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { AdminServiceCataloguePanel } from "@/components/admin/AdminServiceCataloguePanel";
import {
  AdminPackagesAndFulfillmentPanel,
  type AdminPackageRow,
} from "@/components/admin/AdminPackagesAndFulfillmentPanel";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import type {
  CustomPackageRecord,
  MasterServiceRecord,
  StudentEntitlementRecord,
} from "@/types/personalisation";

interface OrderRow {
  orderNumber: string;
  studentId: string;
  currency: string;
  totalMinorUnits: number;
  status: string;
  createdAt: string;
}

interface InvoiceRow {
  invoiceNumber: string;
  studentId: string;
  currency: string;
  totalMinorUnits: number;
  issuedAt: string;
}

interface RefundRow {
  refundNumber: string;
  type: string;
  currency: string;
  amountMinorUnits: number;
  reason: string;
  processedAt: string;
}

interface CouponRow {
  code: string;
  discountType: string;
  discountValue: number;
  isActive: boolean;
  usedCount: number;
}

interface DiscountRuleRow {
  id: string;
  name: string;
  isActive: boolean;
  priority: number;
  minSubtotalMinorUnits: number;
  minDistinctServices: number;
  discountType: "percentage" | "fixed_minor_units";
  discountValue: number;
  maxDiscountCapMinorUnits: number | null;
  applicableCurrencies: ("INR" | "USD")[];
  applicableCountries: string[];
  includedServiceCodes: string[];
  excludedServiceCodes: string[];
  allowCouponStacking: boolean;
  validFrom: string | null;
  validUntil: string | null;
}

interface PromotionRow {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  originalPriceMinorUnits: number;
  promoPriceMinorUnits: number;
  currency: "INR" | "USD";
  eligibility: "all" | "newly_registered" | "undecided_destination";
  targetHref: string;
  usageLimitPerStudent: number;
  validFrom: string | null;
  validUntil: string | null;
  isPublished: boolean;
}

function CommerceContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "services");
  const [services, setServices] = useState<MasterServiceRecord[]>([]);
  const [packages, setPackages] = useState<AdminPackageRow[]>([]);
  const [customPackages, setCustomPackages] = useState<CustomPackageRecord[]>([]);
  const [entitlements, setEntitlements] = useState<StudentEntitlementRecord[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [refunds, setRefunds] = useState<RefundRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [discountRules, setDiscountRules] = useState<DiscountRuleRow[]>([]);
  const [promotions, setPromotions] = useState<PromotionRow[]>([]);

  const [couponCode, setCouponCode] = useState("");
  const [couponPct, setCouponPct] = useState("10");
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [sRes, pRes, cpRes, eRes, oRes, iRes, rRes, cRes, dRes, promoRes] =
      await Promise.allSettled([
        apiClient.get<{ services: MasterServiceRecord[] }>("/services/admin/all"),
        apiClient.get<{ packages: AdminPackageRow[] }>("/packages/admin/all"),
        apiClient.get<{ customPackages: CustomPackageRecord[] }>("/custom-packages/admin/all"),
        apiClient.get<{ entitlements: StudentEntitlementRecord[] }>("/entitlements/admin/all"),
        apiClient.get<{ orders: OrderRow[] }>("/orders/admin/all"),
        apiClient.get<{ invoices: InvoiceRow[] }>("/invoices/admin/all"),
        apiClient.get<{ refunds: RefundRow[] }>("/refunds/admin/all"),
        apiClient.get<{ coupons: CouponRow[] }>("/coupons"),
        apiClient.get<{ rules: DiscountRuleRow[] }>("/coupons/admin/discount-rules"),
        apiClient.get<{ promotions: PromotionRow[] }>("/coupons/admin/promotions"),
      ]);
    if (sRes.status === "fulfilled") setServices(sRes.value.services || []);
    if (pRes.status === "fulfilled") setPackages(pRes.value.packages || []);
    if (cpRes.status === "fulfilled") setCustomPackages(cpRes.value.customPackages || []);
    if (eRes.status === "fulfilled") setEntitlements(eRes.value.entitlements || []);
    if (oRes.status === "fulfilled") setOrders(oRes.value.orders || []);
    if (iRes.status === "fulfilled") setInvoices(iRes.value.invoices || []);
    if (rRes.status === "fulfilled") setRefunds(rRes.value.refunds || []);
    if (cRes.status === "fulfilled") setCoupons(cRes.value.coupons || []);
    if (dRes.status === "fulfilled") setDiscountRules(dRes.value.rules || []);
    if (promoRes.status === "fulfilled") setPromotions(promoRes.value.promotions || []);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const validUntil = new Date(Date.now() + 90 * 86400_000).toISOString();
      await apiClient.post("/coupons", {
        code: couponCode.trim().toUpperCase(),
        discountType: "percentage",
        discountValue: Number(couponPct || 10),
        currency: "ALL",
        maxRedemptions: 500,
        validUntil,
      });
      setCouponCode("");
      setFeedback({ tone: "success", text: "Promotional coupon created." });
      await loadData();
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to create coupon.",
      });
    }
  };

  const handleSaveDiscountRules = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ rules: DiscountRuleRow[] }>(
        "/coupons/admin/discount-rules",
        { rules: discountRules }
      );
      setDiscountRules(res.rules);
      setFeedback({
        tone: "success",
        text: "Automatic discount threshold rules saved to backend engine.",
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to save discount rules.",
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleAddDiscountRule = () => {
    setDiscountRules((prev) => [
      ...prev,
      {
        id: `custom_rule_${Date.now().toString(36)}`,
        name: "New Custom Threshold Rule",
        isActive: true,
        priority: prev.length + 1,
        minSubtotalMinorUnits: 2_000_000,
        minDistinctServices: 1,
        discountType: "percentage",
        discountValue: 10,
        maxDiscountCapMinorUnits: null,
        applicableCurrencies: ["INR"],
        applicableCountries: [],
        includedServiceCodes: [],
        excludedServiceCodes: [],
        allowCouponStacking: true,
        validFrom: null,
        validUntil: null,
      },
    ]);
  };

  const handleSavePromotions = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ promotions: PromotionRow[] }>(
        "/coupons/admin/promotions",
        { promotions }
      );
      setPromotions(res.promotions);
      setFeedback({
        tone: "success",
        text: "Promotional banners & introductory offers updated cleanly.",
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to save promotions.",
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleAddPromotion = () => {
    setPromotions((prev) => [
      ...prev,
      {
        id: `promo_${Date.now().toString(36)}`,
        code: `OFFER-${prev.length + 1}`,
        title: "New Student Offer Banner",
        subtitle: "Editable promotional offer displayed inside the Student Portal.",
        originalPriceMinorUnits: 199900,
        promoPriceMinorUnits: 129900,
        currency: "INR",
        eligibility: "all",
        targetHref: "/student/packages/",
        usageLimitPerStudent: 1,
        validFrom: null,
        validUntil: null,
        isPublished: true,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["services", `Master Services (${services.length})`],
          ["predefined_packages", `Predefined Packages (${packages.length})`],
          ["custom_packages", `Custom Packages & Fulfillment (${customPackages.length})`],
          ["discounts", `Auto Discount Rules (${discountRules.length})`],
          ["promotions", `Promotions & Intro Offers (${promotions.length})`],
          ["coupons", `Coupons (${coupons.length})`],
          ["pricing", "Regional Pricing Matrix"],
          ["payments", `Orders (${orders.length}) & Invoices (${invoices.length})`],
          ["refunds", `Refunds (${refunds.length})`],
        ].map(([k, label]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className="rounded-xl border px-3.5 py-2 font-semibold transition-colors"
              style={{
                borderColor: active ? "var(--ps-primary)" : "var(--ps-border)",
                background: active ? "var(--ps-primary)" : "var(--ps-surface)",
                color: active ? "#FFFFFF" : "var(--ps-text)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium"
          style={{
            borderColor:
              feedback.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
            background:
              feedback.tone === "success" ? "var(--ps-emerald-soft)" : "var(--ps-rose-soft)",
            color: feedback.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
          }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {(tab === "services" || tab === "pricing") && (
        <AdminServiceCataloguePanel
          services={services}
          pricingMatrixMode={tab === "pricing"}
          onRefresh={loadData}
        />
      )}

      {(tab === "predefined_packages" || tab === "custom_packages") && (
        <AdminPackagesAndFulfillmentPanel
          mode={tab}
          services={services}
          packages={packages}
          customPackages={customPackages}
          entitlements={entitlements}
          onRefresh={loadData}
        />
      )}

      {tab === "discounts" && (
        <form onSubmit={handleSaveDiscountRules} className="ps-card rounded-2xl p-6 text-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="flex items-center gap-2 text-base font-semibold"
                style={{ color: "var(--ps-text)" }}
              >
                <Percent className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
                <span>Configurable Automatic Threshold &amp; Bundle Discounts</span>
              </h2>
              <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                Evaluated server-side during custom package pricing and checkout. Maximum automatic percentage discount is capped at 80% to protect paid mock integrity.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAddDiscountRule}
                className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Rule</span>
              </button>
              <button
                type="submit"
                disabled={savingConfig}
                className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingConfig ? "Saving..." : "Save Discount Rules"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {discountRules.map((rule, idx) => (
              <div key={rule.id} className="ps-card-muted rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold" style={{ color: "var(--ps-blue)" }}>
                    Rule #{idx + 1} · {rule.id}
                  </span>
                  <label className="flex items-center gap-2 font-semibold" style={{ color: "var(--ps-text)" }}>
                    <input
                      type="checkbox"
                      checked={rule.isActive}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, isActive: e.target.checked } : r
                          )
                        )
                      }
                    />
                    <span>Active</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Rule Display Name
                    </label>
                    <input
                      type="text"
                      value={rule.name}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Min Subtotal (Major Currency)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={Math.round(rule.minSubtotalMinorUnits / 100)}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) =>
                            i === idx
                              ? {
                                  ...r,
                                  minSubtotalMinorUnits: Math.max(0, Number(e.target.value || 0) * 100),
                                }
                              : r
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Min Distinct Services
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={rule.minDistinctServices}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) =>
                            i === idx
                              ? { ...r, minDistinctServices: Number(e.target.value || 1) }
                              : r
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Discount Type
                    </label>
                    <select
                      value={rule.discountType}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) =>
                            i === idx
                              ? {
                                  ...r,
                                  discountType: e.target.value as "percentage" | "fixed_minor_units",
                                }
                              : r
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed_minor_units">Fixed Amount (Minor Units)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Discount Value ({rule.discountType === "percentage" ? "%" : "Minor"})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={rule.discountType === "percentage" ? 80 : 1000000}
                      value={rule.discountValue}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) =>
                            i === idx
                              ? { ...r, discountValue: Number(e.target.value || 1) }
                              : r
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Priority Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={rule.priority}
                      onChange={(e) =>
                        setDiscountRules((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, priority: Number(e.target.value || 1) } : r
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 font-medium" style={{ color: "var(--ps-text)" }}>
                      <input
                        type="checkbox"
                        checked={rule.allowCouponStacking}
                        onChange={(e) =>
                          setDiscountRules((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, allowCouponStacking: e.target.checked } : r
                            )
                          )
                        }
                      />
                      <span>Allow Coupon Stacking</span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      {tab === "promotions" && (
        <form onSubmit={handleSavePromotions} className="ps-card rounded-2xl p-6 text-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="flex items-center gap-2 text-base font-semibold"
                style={{ color: "var(--ps-text)" }}
              >
                <Sparkles className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
                <span>Promotional Cards &amp; Introductory Consultation Offers</span>
              </h2>
              <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                Manage promotional banners synced directly into Student Portal packages &amp; consultation discovery views.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAddPromotion}
                className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Promotion</span>
              </button>
              <button
                type="submit"
                disabled={savingConfig}
                className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{savingConfig ? "Saving..." : "Save Promotions"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {promotions.map((promo, idx) => (
              <div key={promo.id} className="ps-card-muted rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold" style={{ color: "var(--ps-blue)" }}>
                    {promo.code} · {promo.currency}
                  </span>
                  <label className="flex items-center gap-2 font-semibold" style={{ color: "var(--ps-text)" }}>
                    <input
                      type="checkbox"
                      checked={promo.isPublished}
                      onChange={(e) =>
                        setPromotions((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, isPublished: e.target.checked } : p
                          )
                        )
                      }
                    />
                    <span>Published in Student Portal</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Promotion Title
                    </label>
                    <input
                      type="text"
                      value={promo.title}
                      onChange={(e) =>
                        setPromotions((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Original Price (Major)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={Math.round(promo.originalPriceMinorUnits / 100)}
                      onChange={(e) =>
                        setPromotions((prev) =>
                          prev.map((p, i) =>
                            i === idx
                              ? {
                                  ...p,
                                  originalPriceMinorUnits: Math.max(
                                    100,
                                    Number(e.target.value || 1) * 100
                                  ),
                                }
                              : p
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Offer Price (Major)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={Math.round(promo.promoPriceMinorUnits / 100)}
                      onChange={(e) =>
                        setPromotions((prev) =>
                          prev.map((p, i) =>
                            i === idx
                              ? {
                                  ...p,
                                  promoPriceMinorUnits: Math.max(
                                    100,
                                    Number(e.target.value || 1) * 100
                                  ),
                                }
                              : p
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Subtitle / Student Offer Details
                    </label>
                    <input
                      type="text"
                      value={promo.subtitle}
                      onChange={(e) =>
                        setPromotions((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, subtitle: e.target.value } : p))
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                      Eligibility Audience
                    </label>
                    <select
                      value={promo.eligibility}
                      onChange={(e) =>
                        setPromotions((prev) =>
                          prev.map((p, i) =>
                            i === idx
                              ? {
                                  ...p,
                                  eligibility: e.target.value as PromotionRow["eligibility"],
                                }
                              : p
                          )
                        )
                      }
                      className="ps-input w-full rounded-xl px-3 py-2"
                    >
                      <option value="newly_registered">Newly Registered Students</option>
                      <option value="undecided_destination">Undecided Destination</option>
                      <option value="all">All Registered Students</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      {tab === "payments" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 text-xs">
          <div className="ps-card rounded-2xl p-6 space-y-3">
            <h2
              className="flex items-center gap-2 text-base font-semibold"
              style={{ color: "var(--ps-text)" }}
            >
              <CreditCard className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
              <span>Orders ({orders.length})</span>
            </h2>
            {orders.length === 0 ? (
              <p style={{ color: "var(--ps-text-muted)" }}>No orders placed yet.</p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.orderNumber}
                  className="ps-card-muted flex justify-between rounded-xl p-3"
                >
                  <div>
                    <strong className="font-mono" style={{ color: "var(--ps-accent)" }}>
                      {o.orderNumber}
                    </strong>
                    <span className="ml-2" style={{ color: "var(--ps-text-muted)" }}>
                      {o.studentId}
                    </span>
                  </div>
                  <span style={{ color: "var(--ps-text)" }}>
                    {o.currency} {(o.totalMinorUnits / 100).toLocaleString()} · {o.status}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="ps-card rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold" style={{ color: "var(--ps-text)" }}>
              Tax Invoices ({invoices.length})
            </h2>
            {invoices.length === 0 ? (
              <p style={{ color: "var(--ps-text-muted)" }}>No invoices generated yet.</p>
            ) : (
              invoices.map((inv) => (
                <div
                  key={inv.invoiceNumber}
                  className="ps-card-muted flex justify-between rounded-xl p-3"
                >
                  <span className="font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                    {inv.invoiceNumber}
                  </span>
                  <span style={{ color: "var(--ps-text)" }}>
                    {inv.currency} {(inv.totalMinorUnits / 100).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "refunds" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-3">
          <h2
            className="flex items-center gap-2 text-base font-semibold"
            style={{ color: "var(--ps-text)" }}
          >
            <RefreshCcw className="h-5 w-5" style={{ color: "var(--ps-blue)" }} />
            <span>Refunds &amp; Reconciliation ({refunds.length})</span>
          </h2>
          {refunds.length === 0 ? (
            <p style={{ color: "var(--ps-text-muted)" }}>No refunds recorded.</p>
          ) : (
            refunds.map((r) => (
              <div
                key={r.refundNumber}
                className="ps-card-muted flex justify-between rounded-xl p-3"
              >
                <span style={{ color: "var(--ps-text)" }}>
                  <strong className="font-mono" style={{ color: "var(--ps-accent)" }}>
                    {r.refundNumber}
                  </strong>{" "}
                  ({r.type}) — {r.reason}
                </span>
                <span className="font-semibold" style={{ color: "var(--ps-rose)" }}>
                  {r.currency} {(r.amountMinorUnits / 100).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "coupons" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-4">
          <h2
            className="flex items-center gap-2 text-base font-semibold"
            style={{ color: "var(--ps-text)" }}
          >
            <Award className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
            <span>Promotional Coupon Codes ({coupons.length})</span>
          </h2>
          <form onSubmit={handleCreateCoupon} className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="COUPON2026"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="number"
              required
              min={1}
              max={80}
              value={couponPct}
              onChange={(e) => setCouponPct(e.target.value)}
              placeholder="% Off"
              className="ps-input w-24 rounded-xl px-3 py-2"
            />
            <button type="submit" className="ps-btn-accent rounded-xl px-4 py-2 font-semibold">
              Create Coupon
            </button>
          </form>
          {coupons.length === 0 ? (
            <p style={{ color: "var(--ps-text-muted)" }}>No promotional coupons configured yet.</p>
          ) : (
            coupons.map((c) => (
              <div
                key={c.code}
                className="ps-card-muted flex justify-between rounded-xl p-3"
              >
                <strong className="font-mono" style={{ color: "var(--ps-accent)" }}>
                  {c.code}
                </strong>
                <span style={{ color: "var(--ps-text)" }}>
                  {c.discountType}: {c.discountValue} · used {c.usedCount}x ·{" "}
                  {c.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminCommercePage() {
  return (
    <AdminPortalShell
      title="Packages, Services & Pricing Engine"
      subtitle="Master Service Catalogue, Predefined & Custom Packages, Automatic Discount Rules & Promotions"
    >
      <Suspense
        fallback={
          <div className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
            Loading commerce...
          </div>
        }
      >
        <CommerceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
