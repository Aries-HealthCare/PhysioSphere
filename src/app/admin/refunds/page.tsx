"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCcw,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import {
  EmptyState,
  ErrorState,
  PortalCard,
  TabsBar,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface RefundRecord {
  _id: string;
  refundNumber: string;
  orderNumber?: string;
  studentId?: string;
  type: string;
  currency: string;
  amountMinorUnits: number;
  reason: string;
  status?: string;
  processedAt: string;
}

interface ReconciliationItem {
  orderId: string;
  orderNumber: string;
  studentId: string;
  currency: "INR" | "USD";
  orderStatus: string;
  orderTotalMinorUnits: number;
  capturedTotalMinorUnits: number;
  refundedTotalMinorUnits: number;
  invoiceNumber: string | null;
  entitlementsCount: number;
  gatewayOrderId: string | null;
  reconciliationStatus: "matched" | "discrepancy" | "pending_gateway" | "closed_unpaid";
  flags: string[];
  createdAt: string;
}

interface ReconciliationReport {
  summary: {
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    cleanMatchedOrders: number;
    discrepantOrders: number;
    grossCollectedInrMinorUnits: number;
    grossCollectedUsdMinorUnits: number;
    totalRefundedInrMinorUnits: number;
    totalRefundedUsdMinorUnits: number;
    netCollectedInrMinorUnits: number;
    netCollectedUsdMinorUnits: number;
    gatewayFeeInrMinorUnits: number;
  };
  gatewayStatus: {
    provider: string;
    razorpayKeyConfigured: boolean;
    webhookSecretConfigured: boolean;
    mode: string;
  };
  items: ReconciliationItem[];
}

export default function AdminRefundsPage() {
  const [tab, setTab] = useState<"refunds" | "reconciliation">("reconciliation");
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [recon, setRecon] = useState<ReconciliationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Refund issue form state
  const [refundOrderNumber, setRefundOrderNumber] = useState("");
  const [refundAmountMajor, setRefundAmountMajor] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [rRes, recRes] = await Promise.allSettled([
      apiClient.get<{ refunds: RefundRecord[] }>("/refunds/admin/all"),
      apiClient.get<ReconciliationReport>("/payments/admin/reconciliation"),
    ]);
    if (rRes.status === "fulfilled") setRefunds(rRes.value.refunds || []);
    else if (rRes.reason instanceof ApiClientError) setError(rRes.reason.message);

    if (recRes.status === "fulfilled") {
      setRecon(recRes.value);
      const refundable = recRes.value.items.find(
        (i) => i.orderStatus === "paid" || i.orderStatus === "partially_refunded"
      );
      if (refundable && !refundOrderNumber) {
        setRefundOrderNumber(refundable.orderNumber);
        setRefundAmountMajor(
          String(
            Math.max(
              1,
              Math.round(
                (refundable.orderTotalMinorUnits - refundable.refundedTotalMinorUnits) / 100
              )
            )
          )
        );
      }
    } else if (recRes.reason instanceof ApiClientError) {
      setError(recRes.reason.message);
    }
    setLoading(false);
  }, [refundOrderNumber]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleIssueRefund = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!refundOrderNumber.trim() || !refundAmountMajor || refundReason.trim().length < 3) {
      return;
    }
    setSubmittingRefund(true);
    setFeedback(null);
    setError(null);
    try {
      const amountMinorUnits = Math.round(Number(refundAmountMajor) * 100);
      await apiClient.post("/refunds", {
        orderNumber: refundOrderNumber.trim(),
        amountMinorUnits,
        reason: refundReason.trim(),
      });
      setRefundReason("");
      setFeedback(`Refund issued for order ${refundOrderNumber.trim()} & entitlements reconciled.`);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to issue refund.");
    } finally {
      setSubmittingRefund(false);
    }
  };

  const handleManualReconcile = async (item: ReconciliationItem) => {
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post(`/payments/reconcile/${encodeURIComponent(item.orderNumber)}`, {
        gatewayPaymentId: `pay_reconciled_${Date.now()}`,
        amountMinorUnits: item.orderTotalMinorUnits,
        method: "razorpay_manual_reconcile",
      });
      setFeedback(`Order ${item.orderNumber} manually reconciled & fulfilled.`);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to reconcile order.");
    }
  };

  const paidOrders = (recon?.items ?? []).filter(
    (i) => i.orderStatus === "paid" || i.orderStatus === "partially_refunded"
  );

  return (
    <AdminPortalShell
      title="Refunds & Reconciliation"
      subtitle="Order-Payment-Invoice-Entitlement Cross-Checks, Razorpay Webhook Health & Refund Execution"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Refunds &amp; Financial Reconciliation
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Cross-check every order against gateway captures, invoices, refunds, and student entitlements.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/revenue/"
              className="ps-btn-secondary rounded-xl px-3 py-2 text-xs font-semibold"
            >
              Open Revenue Command →
            </Link>
            <button
              type="button"
              onClick={() => void loadData()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Reconciliation KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard label="Paid Orders" value={recon?.summary.paidOrders ?? 0} tone="navy" />
          <KpiCard
            label="Clean Matched"
            value={recon?.summary.cleanMatchedOrders ?? 0}
            tone="emerald"
          />
          <KpiCard
            label="Discrepancies Flagged"
            value={recon?.summary.discrepantOrders ?? 0}
            tone={recon?.summary.discrepantOrders ? "rose" : "blue"}
          />
          <KpiCard
            label="Refunded INR"
            value={`₹${Math.round((recon?.summary.totalRefundedInrMinorUnits ?? 0) / 100).toLocaleString("en-IN")}`}
            tone="amber"
          />
        </div>

        {/* Gateway & Webhook Status Banner (transparent without exposing secrets) */}
        {recon && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs"
            style={{
              borderColor: recon.gatewayStatus.webhookSecretConfigured
                ? "var(--ps-emerald)"
                : "var(--ps-amber)",
              background: recon.gatewayStatus.webhookSecretConfigured
                ? "var(--ps-emerald-soft)"
                : "var(--ps-amber-soft)",
              color: "var(--ps-text)",
            }}
          >
            <div className="flex items-center gap-2">
              {recon.gatewayStatus.webhookSecretConfigured ? (
                <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--ps-emerald)" }} />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: "var(--ps-amber)" }} />
              )}
              <span>
                <strong>Razorpay Gateway Mode:</strong>{" "}
                {recon.gatewayStatus.razorpayKeyConfigured
                  ? "API Keys Configured"
                  : "Staging / Local Test Signature Mode"}{" "}
                · Webhook Verification:{" "}
                <strong>
                  {recon.gatewayStatus.webhookSecretConfigured
                    ? "Active"
                    : "Webhook Secret Pending in Production Env (DEF-009)"}
                </strong>
              </span>
            </div>
            <span className="font-mono text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
              Pending Gateway Orders: {recon.summary.pendingOrders}
            </span>
          </div>
        )}

        {feedback && (
          <div
            className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium"
            style={{
              borderColor: "var(--ps-emerald)",
              background: "var(--ps-emerald-soft)",
              color: "var(--ps-emerald)",
            }}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && <ErrorState message={error} onRetry={() => void loadData()} />}

        <TabsBar
          active={tab}
          onChange={setTab}
          tabs={[
            {
              key: "reconciliation",
              label: "Order Reconciliation",
              badge: recon?.items.length ?? 0,
            },
            { key: "refunds", label: "Refunds & Issue Refund", badge: refunds.length },
          ]}
        />

        {tab === "reconciliation" && (
          <PortalCard>
            {loading ? (
              <TableSkeleton rows={5} />
            ) : !recon || recon.items.length === 0 ? (
              <EmptyState
                title="No orders to reconcile"
                description="Student checkout orders appear here for Razorpay reconciliation."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase"
                      style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                    >
                      <th className="py-2.5 pr-4">Order #</th>
                      <th className="py-2.5 pr-4">Student ID</th>
                      <th className="py-2.5 pr-4">Invoice &amp; Entitlements</th>
                      <th className="py-2.5 pr-4">Order vs Captured</th>
                      <th className="py-2.5 pr-4">Reconciliation</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recon.items.map((o) => (
                      <tr
                        key={o.orderId}
                        className="border-b last:border-b-0"
                        style={{ borderColor: "var(--ps-border)" }}
                      >
                        <td className="py-3 pr-4">
                          <div className="font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                            {o.orderNumber}
                          </div>
                          <div className="font-mono text-[10px]" style={{ color: "var(--ps-text-muted)" }}>
                            {o.gatewayOrderId || "—"}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-mono">{o.studentId}</td>
                        <td className="py-3 pr-4">
                          <div className="font-mono text-[11px]" style={{ color: "var(--ps-text)" }}>
                            {o.invoiceNumber || "No Invoice"}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                            {o.entitlementsCount} entitlement(s)
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-semibold tabular-nums">
                          <div>
                            {o.currency} {(o.orderTotalMinorUnits / 100).toLocaleString("en-IN")}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                            Captured: {(o.capturedTotalMinorUnits / 100).toLocaleString("en-IN")}
                            {o.refundedTotalMinorUnits > 0
                              ? ` · Refunded: ${(o.refundedTotalMinorUnits / 100).toLocaleString("en-IN")}`
                              : ""}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <StatusBadge
                            status={
                              o.reconciliationStatus === "matched"
                                ? "verified"
                                : o.reconciliationStatus === "discrepancy"
                                ? "rejected"
                                : "pending"
                            }
                            customLabel={
                              o.flags.length > 0
                                ? o.flags.join(", ")
                                : o.reconciliationStatus.replace(/_/g, " ")
                            }
                          />
                        </td>
                        <td className="py-3 text-right">
                          {(o.orderStatus === "created" || o.orderStatus === "payment_pending") && (
                            <button
                              type="button"
                              onClick={() => void handleManualReconcile(o)}
                              className="ps-btn-primary rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                            >
                              Manual Reconcile
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </PortalCard>
        )}

        {tab === "refunds" && (
          <div className="space-y-5">
            {paidOrders.length > 0 && (
              <PortalCard>
                <form onSubmit={handleIssueRefund} className="space-y-4 text-xs">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                    <h2 className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
                      Issue Full or Partial Refund
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                        Paid Order
                      </label>
                      <select
                        value={refundOrderNumber}
                        onChange={(e) => setRefundOrderNumber(e.target.value)}
                        className="ps-input w-full rounded-xl px-3 py-2"
                      >
                        {paidOrders.map((po) => (
                          <option key={po.orderNumber} value={po.orderNumber}>
                            {po.orderNumber} ({po.studentId} · {po.currency}{" "}
                            {(po.orderTotalMinorUnits / 100).toLocaleString("en-IN")})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                        Refund Amount (Major)
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={refundAmountMajor}
                        onChange={(e) => setRefundAmountMajor(e.target.value)}
                        className="ps-input w-full rounded-xl px-3 py-2"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                        Audit Reason
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          minLength={3}
                          placeholder="e.g. Duplicate charge / Student withdrawal approval"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          className="ps-input flex-1 rounded-xl px-3 py-2"
                        />
                        <button
                          type="submit"
                          disabled={submittingRefund}
                          className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
                        >
                          {submittingRefund ? "Processing..." : "Issue Refund"}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </PortalCard>
            )}

            <PortalCard>
              {loading ? (
                <TableSkeleton rows={5} />
              ) : refunds.length === 0 ? (
                <EmptyState
                  title="No refunds recorded"
                  description="Full and partial refunds processed appear here with audit reason and status."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr
                        className="border-b text-[11px] uppercase"
                        style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                      >
                        <th className="py-2.5 pr-4">Refund #</th>
                        <th className="py-2.5 pr-4">Type</th>
                        <th className="py-2.5 pr-4">Reason</th>
                        <th className="py-2.5 pr-4">Amount</th>
                        <th className="py-2.5">Processed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refunds.map((r) => (
                        <tr
                          key={r._id}
                          className="border-b last:border-b-0"
                          style={{ borderColor: "var(--ps-border)" }}
                        >
                          <td className="py-3 pr-4 font-mono font-semibold" style={{ color: "var(--ps-accent)" }}>
                            {r.refundNumber}
                          </td>
                          <td className="py-3 pr-4 capitalize">{r.type}</td>
                          <td className="py-3 pr-4">{r.reason}</td>
                          <td className="py-3 pr-4 font-semibold tabular-nums" style={{ color: "var(--ps-rose)" }}>
                            {r.currency} {(r.amountMinorUnits / 100).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3" style={{ color: "var(--ps-text-secondary)" }}>
                            {new Date(r.processedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </PortalCard>
          </div>
        )}
      </div>
    </AdminPortalShell>
  );
}
