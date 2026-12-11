"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Award, Briefcase, CreditCard, RefreshCcw, Tag } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient } from "@/lib/apiClient";

interface ServiceRow {
  code: string;
  name: string;
  countryCode: string;
  status: string;
  prices: { currency: string; amountMinorUnits: number }[];
}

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
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [refunds, setRefunds] = useState<RefundRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [sRes, oRes, iRes, rRes, cRes] = await Promise.allSettled([
      apiClient.get<{ services: ServiceRow[] }>("/services/admin/all"),
      apiClient.get<{ orders: OrderRow[] }>("/orders/admin/all"),
      apiClient.get<{ invoices: InvoiceRow[] }>("/invoices/admin/all"),
      apiClient.get<{ refunds: RefundRow[] }>("/refunds/admin/all"),
      apiClient.get<{ coupons: CouponRow[] }>("/coupons"),
    ]);
    if (sRes.status === "fulfilled") setServices(sRes.value.services);
    if (oRes.status === "fulfilled") setOrders(oRes.value.orders);
    if (iRes.status === "fulfilled") setInvoices(iRes.value.invoices);
    if (rRes.status === "fulfilled") setRefunds(rRes.value.refunds);
    if (cRes.status === "fulfilled") setCoupons(cRes.value.coupons);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["services", `Services (${services.length})`],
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

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}

      {(tab === "services" || tab === "pricing") && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            {tab === "pricing" ? (
              <Tag className="h-5 w-5 text-[#D4AF37]" />
            ) : (
              <Briefcase className="h-5 w-5 text-[#38BDF8]" />
            )}
            <span>{tab === "pricing" ? "Regional INR / USD Service Pricing" : "Licensing Services Catalogue"} ({services.length})</span>
          </h2>
          {services.length === 0 ? (
            <p className="text-slate-400">
              No services imported yet. Run the workbook importer (`Physiosphere assistance at various levels.xlsx`) or create services via API.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {services.map((s) => (
                <div
                  key={s.code}
                  className="rounded-xl border border-white/10 bg-[#050E1D] p-3.5 space-y-1"
                >
                  <div className="flex justify-between">
                    <strong className="font-mono text-[#D4AF37]">{s.code}</strong>
                    <span className="text-slate-400">{s.countryCode} · {s.status}</span>
                  </div>
                  <p className="font-medium text-white">{s.name}</p>
                  <p className="text-[#38BDF8]">
                    {s.prices
                      .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                      .join(" / ")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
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
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-5 w-5 text-[#D4AF37]" />
            <span>Coupons &amp; Promotions ({coupons.length})</span>
          </h2>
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
          <button
            type="button"
            onClick={() => setMsg("Use POST /api/v1/coupons to add new promotional codes.")}
            className="text-[11px] text-slate-400 hover:text-white"
          >
            Coupon governance API ready
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminCommercePage() {
  return (
    <AdminPortalShell
      title="Commerce, Payments & Invoices"
      subtitle="Services, Regional INR/USD Pricing, Razorpay Orders, Refunds & Coupons"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading commerce...</div>}>
        <CommerceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
