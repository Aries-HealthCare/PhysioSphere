"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Award, CreditCard, RefreshCcw } from "lucide-react";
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
  const [couponCode, setCouponCode] = useState("");
  const [couponPct, setCouponPct] = useState("10");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [sRes, pRes, cpRes, eRes, oRes, iRes, rRes, cRes] = await Promise.allSettled([
      apiClient.get<{ services: MasterServiceRecord[] }>("/services/admin/all"),
      apiClient.get<{ packages: AdminPackageRow[] }>("/packages/admin/all"),
      apiClient.get<{ customPackages: CustomPackageRecord[] }>("/custom-packages/admin/all"),
      apiClient.get<{ entitlements: StudentEntitlementRecord[] }>("/entitlements/admin/all"),
      apiClient.get<{ orders: OrderRow[] }>("/orders/admin/all"),
      apiClient.get<{ invoices: InvoiceRow[] }>("/invoices/admin/all"),
      apiClient.get<{ refunds: RefundRow[] }>("/refunds/admin/all"),
      apiClient.get<{ coupons: CouponRow[] }>("/coupons"),
    ]);
    if (sRes.status === "fulfilled") setServices(sRes.value.services);
    if (pRes.status === "fulfilled") setPackages(pRes.value.packages);
    if (cpRes.status === "fulfilled") setCustomPackages(cpRes.value.customPackages);
    if (eRes.status === "fulfilled") setEntitlements(eRes.value.entitlements);
    if (oRes.status === "fulfilled") setOrders(oRes.value.orders);
    if (iRes.status === "fulfilled") setInvoices(iRes.value.invoices);
    if (rRes.status === "fulfilled") setRefunds(rRes.value.refunds);
    if (cRes.status === "fulfilled") setCoupons(cRes.value.coupons);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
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
      setCouponMsg("Promotional coupon created.");
      await loadData();
    } catch (err) {
      setCouponMsg(
        err instanceof ApiClientError ? err.message : "Failed to create coupon."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["services", `Master Services (${services.length})`],
          ["predefined_packages", `Predefined Packages (${packages.length})`],
          [
            "custom_packages",
            `Custom Packages & Fulfillment (${customPackages.length})`,
          ],
          ["pricing", "Regional Pricing Matrix"],
          ["payments", `Orders (${orders.length}) & Invoices (${invoices.length})`],
          ["refunds", `Refunds (${refunds.length})`],
          ["coupons", `Coupons (${coupons.length})`],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === k
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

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

      {tab === "payments" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 text-xs">
          <div className="glass-obsidian rounded-3xl p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <CreditCard className="h-5 w-5 text-[#D4AF37]" />
              <span>Orders ({orders.length})</span>
            </h2>
            {orders.length === 0 ? (
              <p className="text-slate-400">No orders placed yet.</p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.orderNumber}
                  className="flex justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3"
                >
                  <div>
                    <strong className="font-mono text-[#FFE5A0]">{o.orderNumber}</strong>
                    <span className="ml-2 text-slate-400">{o.studentId}</span>
                  </div>
                  <span className="text-white">
                    {o.currency} {(o.totalMinorUnits / 100).toLocaleString()} · {o.status}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="glass-obsidian rounded-3xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">Tax Invoices ({invoices.length})</h2>
            {invoices.length === 0 ? (
              <p className="text-slate-400">No invoices generated yet.</p>
            ) : (
              invoices.map((inv) => (
                <div
                  key={inv.invoiceNumber}
                  className="flex justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3"
                >
                  <span className="font-mono text-[#38BDF8]">{inv.invoiceNumber}</span>
                  <span className="text-white">
                    {inv.currency} {(inv.totalMinorUnits / 100).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "refunds" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <RefreshCcw className="h-5 w-5 text-[#38BDF8]" />
            <span>Refunds &amp; Reconciliation ({refunds.length})</span>
          </h2>
          {refunds.length === 0 ? (
            <p className="text-slate-400">No refunds recorded.</p>
          ) : (
            refunds.map((r) => (
              <div
                key={r.refundNumber}
                className="flex justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3"
              >
                <span>
                  <strong className="font-mono text-[#FFE5A0]">{r.refundNumber}</strong> ({r.type}) —{" "}
                  {r.reason}
                </span>
                <span className="text-rose-300">
                  {r.currency} {(r.amountMinorUnits / 100).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "coupons" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-5 w-5 text-[#D4AF37]" />
            <span>Coupons &amp; Promotions ({coupons.length})</span>
          </h2>
          <form onSubmit={handleCreateCoupon} className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="COUPON2026"
              className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
            />
            <input
              type="number"
              required
              min={1}
              max={80}
              value={couponPct}
              onChange={(e) => setCouponPct(e.target.value)}
              placeholder="% Off"
              className="w-24 rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#D4AF37] px-4 py-2 font-semibold text-[#071426]"
            >
              Create Coupon
            </button>
          </form>
          {couponMsg && <p className="text-emerald-300">{couponMsg}</p>}
          {coupons.length === 0 ? (
            <p className="text-slate-400">No promotional coupons configured yet.</p>
          ) : (
            coupons.map((c) => (
              <div
                key={c.code}
                className="flex justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3"
              >
                <strong className="font-mono text-[#D4AF37]">{c.code}</strong>
                <span className="text-slate-200">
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
      title="Commerce, Master Catalogue & Packages"
      subtitle="Master Service Catalogue, Predefined Package Builder, Student Custom Packages, Entitlements & Invoices"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading commerce...</div>}>
        <CommerceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
