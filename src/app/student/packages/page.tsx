"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  CreditCard,
  Globe2,
  Package,
  PackagePlus,
  Receipt,
  Sparkles,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { COUNTRY_META, StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { useAuth } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import type { MasterServiceRecord } from "@/types/personalisation";

const EXAM_FILTER_OPTIONS = [
  "ALL",
  "MULTI",
  "NPTE",
  "CPTE_WRITTEN",
  "APC_WRITTEN",
  "DHA",
  "DOH",
  "MOHAP",
] as const;

interface PackageRecord {
  code: string;
  name: string;
  tier: string;
  examCategory: string | null;
  countryCode?: string | null;
  applicableCountries?: string[];
  authorityCode?: string | null;
  mockCredits: number;
  validityDays: number;
  prices: { currency: "INR" | "USD"; amountMinorUnits: number; taxRateBps: number }[];
  deliverables: string[];
  exclusions: string[];
  isFreeDiagnostic: boolean;
}

interface InvoiceRecord {
  invoiceNumber: string;
  currency: "INR" | "USD";
  totalMinorUnits: number;
  issuedAt: string;
  lineItems: { description: string }[];
}

interface PromotionBanner {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  originalPriceMinorUnits: number;
  promoPriceMinorUnits: number;
  currency: "INR" | "USD";
  targetHref: string;
}

function PackagesContent() {
  const { studentProfile } = useAuth();
  const [tab, setTab] = useState<"packages" | "services">("packages");
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [services, setServices] = useState<MasterServiceRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [promotions, setPromotions] = useState<PromotionBanner[]>([]);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [currencyManuallySelected, setCurrencyManuallySelected] = useState(false);
  const [examFilter, setExamFilter] = useState<string>("ALL");
  const [couponCode, setCouponCode] = useState("");
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string;
    totalMinorUnits: number;
    gatewayOrderId: string;
    currency: "INR" | "USD";
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const studentCountry =
    studentProfile?.destinationDecision === "decided"
      ? studentProfile?.targetCountryCode || null
      : null;
  const studentAuthority = studentProfile?.targetAuthorityCode || null;

  useEffect(() => {
    if (!studentCountry) {
      setPackages([]);
      setServices([]);
      return;
    }

    const authorityQs = studentAuthority
      ? `&authorityCode=${encodeURIComponent(studentAuthority)}`
      : "";
    const loadCountryCatalogue = async () => {
      const [pkgRes, svcRes, invRes, promoRes] = await Promise.all([
        apiClient
          .get<{ packages: PackageRecord[] }>(
            `/packages?countryCode=${encodeURIComponent(studentCountry)}&strictCountry=true${authorityQs}`
          )
          .catch(() => ({ packages: [] })),
        apiClient
          .get<{ services: MasterServiceRecord[] }>(
            `/services?individualEligible=true&countryCode=${encodeURIComponent(studentCountry)}&strictCountry=true${authorityQs}`
          )
          .catch(() => ({ services: [] })),
        apiClient.get<{ invoices: InvoiceRecord[] }>("/invoices/me").catch(() => ({
          invoices: [],
        })),
        apiClient
          .get<{ promotions: PromotionBanner[] }>("/coupons/promotions", { skipAuth: true })
          .catch(() => ({ promotions: [] })),
      ]);
      setPackages(pkgRes.packages || []);
      setServices(svcRes.services || []);
      setInvoices(invRes.invoices || []);
      setPromotions(promoRes.promotions || []);
    };
    void loadCountryCatalogue();
  }, [studentCountry, studentAuthority]);

  useEffect(() => {
    if (currencyManuallySelected) return;
    const country = (
      studentProfile?.billingCountry ||
      studentProfile?.residentialCountry ||
      "IN"
    )
      .trim()
      .toUpperCase();
    setCurrency(country === "IN" || country === "INDIA" ? "INR" : "USD");
  }, [studentProfile, currencyManuallySelected]);

  const handleCreateOrder = async (itemType: "package" | "service", code: string) => {
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.post<{
        order: {
          orderNumber: string;
          totalMinorUnits: number;
          gatewayOrderId: string;
          currency: "INR" | "USD";
        };
      }>("/orders", {
        items: [{ itemType, code, quantity: 1 }],
        ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
      });
      setCreatedOrder(res.order);
      setFeedback(
        `Order ${res.order.orderNumber} created (Gateway Order: ${res.order.gatewayOrderId}). Entitlement activates strictly after verified payment confirmation.`
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to initiate order.");
    }
  };

  const formatMoney = (minor: number, cur: string) => {
    const symbols: Record<string, string> = {
      INR: "₹",
      USD: "$",
      GBP: "£",
      CAD: "CA$",
      AUD: "A$",
      EUR: "€",
      AED: "AED ",
    };
    const sym = symbols[cur] || `${cur} `;
    return cur === "INR"
      ? `${sym}${(minor / 100).toLocaleString("en-IN")}`
      : `${sym}${(minor / 100).toFixed(2)}`;
  };

  const COUNTRY_ALLOWED_EXAMS: Record<string, string[]> = {
    CA: ["CPTE_WRITTEN", "CPTE"],
    AU: ["APC_WRITTEN", "APC"],
    US: ["NPTE"],
    AE: ["DHA", "DOH", "MOHAP"],
    UK: ["HCPC"],
    IE: ["CORU"],
  };
  const allowedExamCategories = studentCountry ? COUNTRY_ALLOWED_EXAMS[studentCountry] ?? [] : [];

  const visibleExamFilters = EXAM_FILTER_OPTIONS.filter(
    (cat) => cat === "ALL" || allowedExamCategories.includes(cat)
  );

  const matchesStrictCountry = (item: {
    countryCode?: string | null;
    applicableCountries?: string[];
    authorityCode?: string | null;
    examCategory?: string | null;
  }) => {
    if (!studentCountry) return false;
    const countryMatch =
      item.countryCode === studentCountry ||
      Boolean(item.applicableCountries?.includes(studentCountry)) ||
      (!item.countryCode &&
        Boolean(item.examCategory) &&
        allowedExamCategories.includes(item.examCategory!));
    if (!countryMatch) return false;
    if (studentCountry === "AE" && studentAuthority) {
      if (item.authorityCode && item.authorityCode !== studentAuthority) return false;
      if (item.examCategory && item.examCategory !== studentAuthority) return false;
    }
    return true;
  };

  const visiblePackages = packages.filter((p) => {
    if (p.isFreeDiagnostic) return false;
    if (!matchesStrictCountry(p)) return false;
    if (examFilter !== "ALL" && (p.examCategory || "MULTI") !== examFilter) return false;
    return true;
  });

  const visibleServices = services.filter((s) => matchesStrictCountry(s));

  const countryMeta = studentCountry ? COUNTRY_META[studentCountry] : null;
  const countryScopedPromo = promotions.find((pr) =>
    studentCountry ? pr.code.toUpperCase().startsWith(studentCountry) : false
  );

  if (!studentCountry) {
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
          Services and packages on PhysioSphere are isolated strictly by licensing destination. Choose your target country (or book Country Selection Guidance) to unlock packages and services tailored to your pathway.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/student/countries/"
            className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <Globe2 className="h-4 w-4" />
            <span>Choose Target Country</span>
          </Link>
          <Link
            href="/student/consultation/"
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <Calendar className="h-4 w-4" />
            <span>Explore Country Guidance</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="ps-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <p
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase"
            style={{ color: "var(--ps-accent)" }}
          >
            <Package className="h-4 w-4" />
            <span>
              {countryMeta ? `${countryMeta.flag} ${countryMeta.label}` : studentCountry}
              {studentAuthority ? ` (${studentAuthority})` : ""} · Country-Specific Services &amp; Packages
            </span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold" style={{ color: "var(--ps-text)" }}>
            {countryMeta ? `${countryMeta.label} Services & Bundles` : "Services & Predefined Bundles"}
          </h1>
          <p className="mt-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
            Showing exclusively services and packages configured for {countryMeta?.label || studentCountry}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Coupon code (optional)"
            className="ps-input rounded-xl px-3 py-2 text-xs"
          />
          <div className="ps-card-muted inline-flex rounded-xl p-1 text-xs">
            {(["INR", "USD"] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => {
                  setCurrencyManuallySelected(true);
                  setCurrency(cur);
                }}
                className="rounded-lg px-3 py-1 font-semibold transition-colors"
                style={{
                  background: currency === cur ? "var(--ps-primary)" : "transparent",
                  color: currency === cur ? "#FFFFFF" : "var(--ps-text-muted)",
                }}
              >
                {cur}
              </button>
            ))}
          </div>
          <Link
            href="/student/custom-package/"
            className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <PackagePlus className="h-3.5 w-3.5" />
            <span>Build Custom Package</span>
          </Link>
        </div>
      </div>

      {/* Country-Scoped Promotional Banner (only shown if explicitly scoped to studentCountry) */}
      {countryScopedPromo && (
        <div
          className="flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center"
          style={{
            borderColor: "var(--ps-accent)",
            background: "var(--ps-accent-soft)",
          }}
        >
          <div className="space-y-1 text-xs">
            <span
              className="inline-flex items-center gap-1.5 font-bold uppercase"
              style={{ color: "var(--ps-accent)" }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Featured Offer · {countryScopedPromo.code}</span>
            </span>
            <h2 className="font-serif text-lg font-semibold" style={{ color: "var(--ps-text)" }}>
              {countryScopedPromo.title}
            </h2>
            <p style={{ color: "var(--ps-text-muted)" }}>{countryScopedPromo.subtitle}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="text-right">
              <p className="text-xs line-through" style={{ color: "var(--ps-text-muted)" }}>
                {formatMoney(countryScopedPromo.originalPriceMinorUnits, countryScopedPromo.currency)}
              </p>
              <p className="font-mono text-xl font-bold" style={{ color: "var(--ps-emerald)" }}>
                {formatMoney(countryScopedPromo.promoPriceMinorUnits, countryScopedPromo.currency)}
              </p>
            </div>
            <Link
              href={countryScopedPromo.targetHref}
              className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>View Offer</span>
            </Link>
          </div>
        </div>
      )}

      {/* Model Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("packages")}
            className="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
            style={{
              borderColor: tab === "packages" ? "var(--ps-primary)" : "var(--ps-border)",
              background: tab === "packages" ? "var(--ps-primary)" : "var(--ps-surface)",
              color: tab === "packages" ? "#FFFFFF" : "var(--ps-text)",
            }}
          >
            Predefined Packages ({visiblePackages.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("services")}
            className="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
            style={{
              borderColor: tab === "services" ? "var(--ps-primary)" : "var(--ps-border)",
              background: tab === "services" ? "var(--ps-primary)" : "var(--ps-surface)",
              color: tab === "services" ? "#FFFFFF" : "var(--ps-text)",
            }}
          >
            Individual Standalone Services ({visibleServices.length})
          </button>
        </div>

        <Link
          href="/student/payments/"
          className="text-xs font-semibold underline"
          style={{ color: "var(--ps-blue)" }}
        >
          View My Purchases &amp; Orders →
        </Link>
      </div>

      {feedback && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs"
          style={{
            borderColor: "var(--ps-emerald)",
            background: "var(--ps-emerald-soft)",
            color: "var(--ps-emerald)",
          }}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
          {createdOrder && (
            <Link href="/student/payments/" className="font-semibold underline">
              Manage Order {createdOrder.orderNumber} →
            </Link>
          )}
        </div>
      )}
      {error && (
        <div
          className="rounded-xl border p-3.5 text-xs font-medium"
          style={{
            borderColor: "var(--ps-rose)",
            background: "var(--ps-rose-soft)",
            color: "var(--ps-rose)",
          }}
        >
          {error}
        </div>
      )}

      {tab === "packages" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {visibleExamFilters.map((cat) => {
              const active = examFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setExamFilter(cat)}
                  className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: active ? "var(--ps-accent)" : "var(--ps-border)",
                    background: active ? "var(--ps-accent-soft)" : "var(--ps-surface)",
                    color: active ? "var(--ps-accent)" : "var(--ps-text-muted)",
                  }}
                >
                  {cat === "MULTI" ? "Multi-Service Bundles" : cat.replace("_", " ")}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visiblePackages.map((pkg) => {
              const priceObj =
                pkg.prices.find((p) => p.currency === currency) || pkg.prices[0];
              return (
                <div
                  key={pkg.code}
                  className="ps-card flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          background: "var(--ps-blue-soft)",
                          color: "var(--ps-blue)",
                        }}
                      >
                        {pkg.countryCode ? `${pkg.countryCode} · ` : ""}
                        {pkg.examCategory || pkg.tier}
                      </span>
                      <span className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
                        Valid {pkg.validityDays}d
                      </span>
                    </div>
                    <h2
                      className="mt-3 font-serif text-lg font-semibold"
                      style={{ color: "var(--ps-text)" }}
                    >
                      {pkg.name}
                    </h2>
                    <p
                      className="mt-2 font-mono text-2xl font-bold"
                      style={{ color: "var(--ps-accent)" }}
                    >
                      {priceObj
                        ? formatMoney(priceObj.amountMinorUnits, priceObj.currency)
                        : "—"}
                    </p>
                    <ul className="mt-3 space-y-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
                      {pkg.deliverables.map((d) => (
                        <li key={d}>• {d}</li>
                      ))}
                    </ul>
                    {pkg.exclusions[0] && (
                      <p className="mt-3 text-[11px]" style={{ color: "var(--ps-amber)" }}>
                        {pkg.exclusions[0]}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--ps-border)" }}>
                    <button
                      type="button"
                      onClick={() => void handleCreateOrder("package", pkg.code)}
                      className="ps-btn-accent inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Purchase Bundle</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((svc) => {
            const priceObj = svc.prices.find((p) => p.currency === currency) || svc.prices[0];
            return (
              <div
                key={svc.code}
                className="ps-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold"
                      style={{
                        background: "var(--ps-blue-soft)",
                        color: "var(--ps-blue)",
                      }}
                    >
                      <Briefcase className="h-3 w-3" />
                      {svc.countryCode || "Global"} · {svc.category}
                    </span>
                    <span style={{ color: "var(--ps-text-muted)" }}>
                      Valid {svc.validityDays}d
                    </span>
                  </div>
                  <h2
                    className="mt-3 font-serif text-lg font-semibold"
                    style={{ color: "var(--ps-text)" }}
                  >
                    {svc.name}
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
                    {svc.description}
                  </p>
                  <p
                    className="mt-2 font-mono text-2xl font-bold"
                    style={{ color: "var(--ps-accent)" }}
                  >
                    {priceObj ? formatMoney(priceObj.amountMinorUnits, priceObj.currency) : "—"}
                  </p>
                  <ul className="mt-3 space-y-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
                    {svc.deliverables.map((d) => (
                      <li key={d}>• {d}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--ps-border)" }}>
                  <button
                    type="button"
                    onClick={() => void handleCreateOrder("service", svc.code)}
                    className="ps-btn-accent inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Buy This Service Individually</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {invoices.length > 0 && (
        <div className="ps-card space-y-3 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2
              className="flex items-center gap-2 text-base font-semibold"
              style={{ color: "var(--ps-text)" }}
            >
              <Receipt className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
              <span>Recent Invoices &amp; Receipts</span>
            </h2>
            <Link
              href="/student/payments/"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--ps-blue)" }}
            >
              Open Full Billing History →
            </Link>
          </div>
          {invoices.slice(0, 5).map((inv) => (
            <div
              key={inv.invoiceNumber}
              className="ps-card-muted flex items-center justify-between rounded-xl p-3.5 text-xs"
            >
              <div>
                <strong className="font-mono" style={{ color: "var(--ps-blue)" }}>
                  {inv.invoiceNumber}
                </strong>
                <p style={{ color: "var(--ps-text-muted)" }}>
                  {inv.lineItems.map((l) => l.description).join(", ")}
                </p>
              </div>
              <strong className="font-mono" style={{ color: "var(--ps-accent)" }}>
                {formatMoney(inv.totalMinorUnits, inv.currency)}
              </strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StudentPackagesPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Services & Packages"
        subtitle="Individual services, predefined licensing & mock bundles, and custom packs"
      >
        <PackagesContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
