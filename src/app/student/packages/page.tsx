"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Gift, Package, Receipt } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const EXAM_FILTER_OPTIONS = [
  "ALL",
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
  examCategory: string;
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

function PackagesContent() {
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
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

  const loadData = async () => {
    const [pkgRes, invRes] = await Promise.all([
      apiClient.get<{ packages: PackageRecord[] }>("/packages", { skipAuth: true }),
      apiClient.get<{ invoices: InvoiceRecord[] }>("/invoices/me").catch(() => ({
        invoices: [],
      })),
    ]);
    setPackages(pkgRes.packages);
    setInvoices(invRes.invoices);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleClaimDiagnostic = async (packageCode: string) => {
    setFeedback(null);
    setError(null);
    setCreatedOrder(null);
    try {
      const res = await apiClient.post<{ alreadyActive: boolean }>(
        "/entitlements/claim-diagnostic",
        { packageCode }
      );
      setFeedback(
        res.alreadyActive
          ? `Diagnostic '${packageCode}' is already active in your Examination Centre.`
          : `Diagnostic '${packageCode}' activated! Open Examination Centre to begin.`
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not activate diagnostic.");
    }
  };

  const handleCreateOrder = async (packageCode: string) => {
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.post<{
        order: { orderNumber: string; totalMinorUnits: number; gatewayOrderId: string };
      }>("/orders", {
        currency,
        items: [{ itemType: "package", code: packageCode, quantity: 1 }],
        ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
      });
      setCreatedOrder({ ...res.order, currency });
      setFeedback(
        `Order ${res.order.orderNumber} created (Gateway Order: ${res.order.gatewayOrderId}). Entitlement activates strictly after verified payment confirmation.`
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to initiate order.");
    }
  };

  const formatMoney = (minor: number, cur: "INR" | "USD") =>
    cur === "INR"
      ? `₹${(minor / 100).toLocaleString("en-IN")}`
      : `$${(minor / 100).toFixed(2)}`;

  const visiblePackages = packages.filter((p) =>
    examFilter === "ALL" ? true : p.examCategory === examFilter
  );

  return (
    <div className="space-y-6">
      <div className="glass-sapphire-card flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
            <Package className="h-4 w-4" />
            <span>Mock Packages &amp; Free Diagnostics</span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Services &amp; Examination Packages
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Free diagnostics for baseline benchmarking, plus transparent regional mock packs (INR / USD).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Coupon code (optional)"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          />
          <div className="inline-flex rounded-xl border border-white/15 bg-[#071426] p-1 text-xs">
            {(["INR", "USD"] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`rounded-lg px-3 py-1 font-semibold ${
                  currency === cur ? "bg-[#D4AF37] text-[#071426]" : "text-slate-300"
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
          <Link
            href="/student/payments/"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-[#7DD3FC] hover:bg-white/10"
          >
            Orders &amp; Invoices →
          </Link>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {EXAM_FILTER_OPTIONS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setExamFilter(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              examFilter === cat
                ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#FFE5A0]"
                : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            {cat.replace("_", " ")}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-4 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
          {createdOrder && (
            <Link href="/student/payments/" className="font-semibold text-[#FFE5A0] underline">
              Manage Order {createdOrder.orderNumber} →
            </Link>
          )}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-950/40 p-3.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visiblePackages.map((pkg) => {
          const priceObj = pkg.prices.find((p) => p.currency === currency) || pkg.prices[0];
          return (
            <div key={pkg.code} className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#38BDF8]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#7DD3FC]">
                    {pkg.examCategory}
                  </span>
                  <span className="text-xs text-slate-400">{pkg.validityDays} days</span>
                </div>
                <h2 className="mt-3 font-serif text-lg font-semibold text-white">
                  {pkg.name}
                </h2>
                <p className="mt-2 font-mono text-2xl font-bold text-[#FFE5A0]">
                  {pkg.isFreeDiagnostic
                    ? "FREE"
                    : priceObj
                    ? formatMoney(priceObj.amountMinorUnits, priceObj.currency)
                    : "—"}
                </p>
                <ul className="mt-3 space-y-1 text-xs text-slate-300">
                  {pkg.deliverables.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
                {pkg.exclusions[0] && (
                  <p className="mt-3 text-[11px] text-amber-200/80">{pkg.exclusions[0]}</p>
                )}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                {pkg.isFreeDiagnostic ? (
                  <button
                    type="button"
                    onClick={() => void handleClaimDiagnostic(pkg.code)}
                    className="btn-cerulean inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                  >
                    <Gift className="h-4 w-4" />
                    <span>Activate Free Diagnostic</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleCreateOrder(pkg.code)}
                    className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Proceed to Checkout</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {invoices.length > 0 && (
        <div className="glass-obsidian space-y-3 rounded-3xl border border-white/10 p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Receipt className="h-5 w-5 text-[#D4AF37]" />
              <span>Recent Invoices &amp; Receipts</span>
            </h2>
            <Link href="/student/payments/" className="text-xs font-semibold text-[#38BDF8] hover:underline">
              Open Full Billing History →
            </Link>
          </div>
          {invoices.slice(0, 5).map((inv) => (
            <div
              key={inv.invoiceNumber}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#071426] p-3.5 text-xs"
            >
              <div>
                <strong className="font-mono text-[#38BDF8]">{inv.invoiceNumber}</strong>
                <p className="text-slate-400">
                  {inv.lineItems.map((l) => l.description).join(", ")}
                </p>
              </div>
              <strong className="font-mono text-[#FFE5A0]">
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
        subtitle="Verified licensing assistance packs, mock test bundles, and free diagnostic assessments"
      >
        <PackagesContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
