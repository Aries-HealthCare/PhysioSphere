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
  discountMinorUnits?: number;
  taxMinorUnits?: number;
  totalMinorUnits: number;
  issuedAt: string;
  disclaimer?: string;
  lineItems: { description: string; quantity?: number; unitAmountMinorUnits?: number; amountMinorUnits?: number }[];
}

interface BrandedDocResponse {
  invoice: InvoiceRecord;
  order: { orderNumber: string; gatewayOrderId: string | null } | null;
  payment: { gatewayPaymentId: string; method: string } | null;
  creditNoteMinorUnits: number;
  netPaidMinorUnits: number;
  company: {
    legalName: string;
    supportEmail: string;
    website: string;
    taxRegistrationNote: string;
  };
}

interface EntitlementRecord {
  _id: string;
  sourceItemCode: string;
  serviceName?: string | null;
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
  const [selectedDoc, setSelectedDoc] = useState<BrandedDocResponse | null>(null);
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
    setEntitlements(eRes.entitlements || []);
    setOrders(oRes.orders || []);
    setInvoices(iRes.invoices || []);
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

  const handleOpenInvoice = async (inv: InvoiceRecord) => {
    setSelectedInvoice(inv);
    setSelectedDoc(null);
    try {
      const doc = await apiClient.get<BrandedDocResponse>(
        `/invoices/${encodeURIComponent(inv.invoiceNumber)}/document`
      );
      setSelectedDoc(doc);
    } catch {
      // Fallback to inline invoice summary already displayed
    }
  };

  return (
    <div className="space-y-6">
      <div className="ps-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className="text-[11px] font-bold tracking-[0.2em] uppercase"
              style={{ color: "var(--ps-accent)" }}
            >
              Billing &amp; Access Ledger
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold" style={{ color: "var(--ps-text)" }}>
              Payments, Orders &amp; Invoices
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
              Track active examination entitlements, pending checkout orders, and official educational service invoices in original settlement currencies.
            </p>
          </div>
          <Link
            href="/student/packages/"
            className="ps-btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Package className="h-3.5 w-3.5" />
            <span>Browse Services &amp; Packs</span>
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: "var(--ps-border)" }}>
          {(
            [
              ["entitlements", `Active Entitlements (${entitlements.length})`],
              ["orders", `Orders (${orders.length})`],
              ["invoices", `Invoices & Receipts (${invoices.length})`],
            ] as const
          ).map(([k, label]) => {
            const active = tab === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
                style={{
                  borderColor: active ? "var(--ps-primary)" : "var(--ps-border)",
                  background: active ? "var(--ps-primary)" : "var(--ps-surface-muted)",
                  color: active ? "#FFFFFF" : "var(--ps-text)",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className="flex items-center gap-2 rounded-2xl border p-4 text-xs font-medium"
          style={{
            borderColor: "var(--ps-emerald)",
            background: "var(--ps-emerald-soft)",
            color: "var(--ps-emerald)",
          }}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div
          className="rounded-2xl border p-4 text-xs font-medium"
          style={{
            borderColor: "var(--ps-rose)",
            background: "var(--ps-rose-soft)",
            color: "var(--ps-rose)",
          }}
        >
          {error}
        </div>
      )}

      {tab === "entitlements" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {entitlements.length === 0 ? (
            <div className="ps-card col-span-full rounded-2xl p-8 text-center text-xs" style={{ color: "var(--ps-text-muted)" }}>
              No active service or examination entitlements yet. Visit Services &amp; Packages to purchase a service or preparation pack.
            </div>
          ) : (
            entitlements.map((ent) => (
              <div key={ent._id} className="ps-card rounded-2xl p-5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold" style={{ color: "var(--ps-blue)" }}>
                    {ent.sourceItemCode}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase"
                    style={{
                      background:
                        ent.status === "active"
                          ? "var(--ps-emerald-soft)"
                          : "var(--ps-surface-muted)",
                      color:
                        ent.status === "active" ? "var(--ps-emerald)" : "var(--ps-text-muted)",
                    }}
                  >
                    {ent.status}
                  </span>
                </div>
                <p className="mt-2 font-serif text-lg font-semibold" style={{ color: "var(--ps-text)" }}>
                  {ent.serviceName ||
                    (ent.examCategory ? `${ent.examCategory} Access` : "Career Service Entitlement")}
                </p>
                <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                  Credits Remaining:{" "}
                  <strong style={{ color: "var(--ps-accent)" }}>{ent.remainingCredits}</strong> /{" "}
                  {ent.totalCredits}
                </p>
                <p className="mt-1 text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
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
            <div className="ps-card rounded-2xl p-8 text-center text-xs" style={{ color: "var(--ps-text-muted)" }}>
              No checkout orders found.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.orderNumber}
                className="ps-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                    <span className="font-mono font-semibold" style={{ color: "var(--ps-text)" }}>
                      {ord.orderNumber}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                      style={{
                        background: "var(--ps-blue-soft)",
                        color: "var(--ps-blue)",
                      }}
                    >
                      {ord.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                    {ord.items.map((i) => `${i.itemName} (x${i.quantity})`).join(", ")}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                    Created {new Date(ord.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold" style={{ color: "var(--ps-accent)" }}>
                    {formatMoney(ord.currency, ord.totalMinorUnits)}
                  </span>
                  {(ord.status === "created" || ord.status === "payment_pending") && (
                    <button
                      type="button"
                      onClick={() => void handleCancelOrder(ord.orderNumber)}
                      className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-semibold"
                      style={{
                        borderColor: "var(--ps-rose)",
                        background: "var(--ps-rose-soft)",
                        color: "var(--ps-rose)",
                      }}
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
            <div className="ps-card rounded-2xl p-8 text-center text-xs" style={{ color: "var(--ps-text-muted)" }}>
              No verified payment invoices issued yet.
            </div>
          ) : (
            invoices.map((inv) => (
              <div
                key={inv.invoiceNumber}
                className="ps-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-xs"
              >
                <div>
                  <p className="flex items-center gap-2 font-mono font-semibold" style={{ color: "var(--ps-text)" }}>
                    <Receipt className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                    <span>{inv.invoiceNumber}</span>
                  </p>
                  <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                    {inv.lineItems.map((l) => l.description).join(" · ")}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                    Issued {new Date(inv.issuedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold" style={{ color: "var(--ps-text)" }}>
                    {formatMoney(inv.currency, inv.totalMinorUnits)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleOpenInvoice(inv)}
                    className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-semibold"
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

      {/* Branded Invoice Receipt Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="ps-card w-full max-w-lg rounded-2xl p-6 text-xs shadow-2xl space-y-4">
            <div
              className="flex items-center justify-between border-b pb-3"
              style={{ borderColor: "var(--ps-border)" }}
            >
              <div>
                <p
                  className="text-[10px] font-bold tracking-widest uppercase"
                  style={{ color: "var(--ps-accent)" }}
                >
                  {selectedDoc?.company.legalName || "PhysioSphere Official Receipt"}
                </p>
                <h2 className="mt-0.5 font-mono text-base font-bold" style={{ color: "var(--ps-text)" }}>
                  {selectedInvoice.invoiceNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedInvoice(null);
                  setSelectedDoc(null);
                }}
                aria-label="Close receipt"
                className="ps-btn-secondary rounded-lg p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              <p style={{ color: "var(--ps-text-muted)" }}>
                Issued: {new Date(selectedInvoice.issuedAt).toLocaleString()}
                {selectedDoc?.payment?.gatewayPaymentId
                  ? ` · Payment Ref: ${selectedDoc.payment.gatewayPaymentId}`
                  : ""}
              </p>
              <div className="ps-card-muted space-y-1.5 rounded-xl p-4">
                {selectedInvoice.lineItems.map((line, i) => {
                  const lineTotal =
                    line.amountMinorUnits ??
                    (line.unitAmountMinorUnits !== undefined
                      ? line.unitAmountMinorUnits * (line.quantity ?? 1)
                      : undefined);
                  return (
                    <div key={i} className="flex justify-between gap-2">
                      <span style={{ color: "var(--ps-text)" }}>{line.description}</span>
                      {lineTotal !== undefined && (
                        <span className="font-mono font-semibold" style={{ color: "var(--ps-text)" }}>
                          {formatMoney(selectedInvoice.currency, lineTotal)}
                        </span>
                      )}
                    </div>
                  );
                })}
                <div
                  className="flex justify-between border-t pt-2 text-sm font-bold"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-accent)" }}
                >
                  <span>Total Settled</span>
                  <span>
                    {formatMoney(selectedInvoice.currency, selectedInvoice.totalMinorUnits)}
                  </span>
                </div>
                {selectedDoc && selectedDoc.creditNoteMinorUnits > 0 && (
                  <p className="text-right font-semibold" style={{ color: "var(--ps-rose)" }}>
                    Refund Applied: -{formatMoney(selectedInvoice.currency, selectedDoc.creditNoteMinorUnits)}
                  </p>
                )}
              </div>
              {selectedDoc?.company.taxRegistrationNote && (
                <p className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                  {selectedDoc.company.taxRegistrationNote}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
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
