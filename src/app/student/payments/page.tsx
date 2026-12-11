"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Package,
  Printer,
  Receipt,
  X,
  XCircle,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface OrderRecord {
  orderNumber: string;
  currency: "INR" | "USD";
  subtotalMinorUnits: number;
  discountMinorUnits: number;
  taxMinorUnits: number;
  totalMinorUnits: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
  items: { itemCode: string; itemName: string; quantity: number; unitAmountMinorUnits: number }[];
}

interface InvoiceRecord {
  invoiceNumber: string;
  orderNumber?: string;
  currency: "INR" | "USD";
  subtotalMinorUnits?: number;
  taxMinorUnits?: number;
  totalMinorUnits: number;
  issuedAt: string;
  lineItems: { description: string; amountMinorUnits?: number }[];
}

interface EntitlementRecord {
  _id: string;
  sourceItemCode: string;
  entitlementType: string;
  examCategory: string | null;
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  validUntil: string;
  status: string;
}

function formatMoney(currency: "INR" | "USD", minor: number) {
  const sym = currency === "INR" ? "₹" : "$";
  return `${sym}${(minor / 100).toLocaleString(currency === "INR" ? "en-IN" : "en-US")}`;
}

function PaymentsContent() {
  const [tab, setTab] = useState<"entitlements" | "orders" | "invoices">("entitlements");
  const [entitlements, setEntitlements] = useState<EntitlementRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBilling = useCallback(async () => {
    const [eRes, oRes, iRes] = await Promise.all([
      apiClient.get<{ entitlements: EntitlementRecord[] }>("/entitlements/me").catch(() => ({
        entitlements: [],
      })),
      apiClient.get<{ orders: OrderRecord[] }>("/orders/me").catch(() => ({ orders: [] })),
      apiClient.get<{ invoices: InvoiceRecord[] }>("/invoices/me").catch(() => ({ invoices: [] })),
    ]);
    setEntitlements(eRes.entitlements);
    setOrders(oRes.orders);
    setInvoices(iRes.invoices);
  }, []);

  useEffect(() => {
    void loadBilling();
  }, [loadBilling]);

  const handleCancelOrder = async (orderNumber: string) => {
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post(`/orders/${encodeURIComponent(orderNumber)}/cancel`, {});
      setFeedback(`Order ${orderNumber} cancelled.`);
      await loadBilling();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not cancel order.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Billing &amp; Access Ledger
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              Payments, Orders &amp; Invoices
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Track active examination entitlements, pending checkout orders, and official GST/tax invoices. INR and USD transactions remain itemized in their original settlement currencies.
            </p>
          </div>
          <Link
            href="/student/packages/"
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Package className="h-3.5 w-3.5" />
            <span>Browse Services &amp; Packs</span>
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setTab("entitlements")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === "entitlements"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Active Entitlements ({entitlements.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === "orders"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("invoices")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === "invoices"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Invoices &amp; Receipts ({invoices.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/30 p-4 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {tab === "entitlements" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {entitlements.length === 0 ? (
            <div className="glass-obsidian col-span-full rounded-3xl p-8 text-center text-xs text-slate-400">
              No active service or examination entitlements yet. Visit Services &amp; Packages to claim your free diagnostic or purchase a preparation pack.
            </div>
          ) : (
            entitlements.map((ent) => (
              <div
                key={ent._id}
                className="glass-obsidian rounded-3xl border border-white/10 p-5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#38BDF8]">{ent.sourceItemCode}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      ent.status === "active"
                        ? "bg-emerald-950/60 text-emerald-300"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {ent.status}
                  </span>
                </div>
                <p className="mt-2 font-serif text-lg font-semibold text-white">
                  {ent.examCategory ? `${ent.examCategory} Access` : "Career Service Entitlement"}
                </p>
                <p className="mt-1 text-slate-300">
                  Credits Remaining: <strong className="text-[#FFE5A0]">{ent.remainingCredits}</strong>{" "}
                  / {ent.totalCredits}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Valid until {new Date(ent.validUntil).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="glass-obsidian rounded-3xl p-8 text-center text-xs text-slate-400">
              No checkout orders found.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.orderNumber}
                className="glass-obsidian flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 p-5 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#D4AF37]" />
                    <span className="font-mono font-semibold text-white">{ord.orderNumber}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase text-[#7DD3FC]">
                      {ord.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-300">
                    {ord.items.map((i) => `${i.itemName} (x${i.quantity})`).join(", ")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Created {new Date(ord.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold text-[#FFE5A0]">
                    {formatMoney(ord.currency, ord.totalMinorUnits)}
                  </span>
                  {(ord.status === "created" || ord.status === "payment_pending") && (
                    <button
                      type="button"
                      onClick={() => void handleCancelOrder(ord.orderNumber)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-400/35 bg-rose-950/30 px-3 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-950/60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "invoices" && (
        <div className="space-y-3">
          {invoices.length === 0 ? (
            <div className="glass-obsidian rounded-3xl p-8 text-center text-xs text-slate-400">
              No verified payment invoices issued yet.
            </div>
          ) : (
            invoices.map((inv) => (
              <div
                key={inv.invoiceNumber}
                className="glass-obsidian flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 p-5 text-xs"
              >
                <div>
                  <p className="flex items-center gap-2 font-mono font-semibold text-white">
                    <Receipt className="h-4 w-4 text-[#D4AF37]" />
                    <span>{inv.invoiceNumber}</span>
                  </p>
                  <p className="mt-1 text-slate-300">
                    {inv.lineItems.map((l) => l.description).join(" · ")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Issued {new Date(inv.issuedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold text-white">
                    {formatMoney(inv.currency, inv.totalMinorUnits)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedInvoice(inv)}
                    className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-semibold"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    View Receipt
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Invoice Receipt Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-[#D4AF37]/40 bg-[#071426] p-6 text-xs text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  PhysioSphere Official Receipt
                </p>
                <h2 className="mt-0.5 font-mono text-base font-bold">
                  {selectedInvoice.invoiceNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                aria-label="Close receipt"
                className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-slate-300">
                Issued: {new Date(selectedInvoice.issuedAt).toLocaleString()}
              </p>
              <div className="space-y-1.5 rounded-2xl border border-white/10 bg-[#0B1C35] p-4">
                {selectedInvoice.lineItems.map((line, i) => (
                  <div key={i} className="flex justify-between gap-2">
                    <span className="text-slate-200">{line.description}</span>
                    {line.amountMinorUnits !== undefined && (
                      <span className="font-mono">
                        {formatMoney(selectedInvoice.currency, line.amountMinorUnits)}
                      </span>
                    )}
                  </div>
                ))}
                <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-[#FFE5A0]">
                  <span>Total Settled</span>
                  <span>
                    {formatMoney(selectedInvoice.currency, selectedInvoice.totalMinorUnits)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudentPaymentsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Payments & Invoices"
        subtitle="Transaction history, active exam entitlements, and printable official invoices"
      >
        <PaymentsContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
