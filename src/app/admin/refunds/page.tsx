"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCcw } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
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

interface OrderRecord {
  _id: string;
  orderNumber: string;
  studentId: string;
  currency: string;
  totalMinorUnits: number;
  status: string;
  gatewayOrderId?: string;
  createdAt: string;
}

export default function AdminRefundsPage() {
  const [tab, setTab] = useState<"refunds" | "reconciliation">("refunds");
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [rRes, oRes] = await Promise.allSettled([
      apiClient.get<{ refunds: RefundRecord[] }>("/refunds/admin/all"),
      apiClient.get<{ orders: OrderRecord[] }>("/orders/admin/all"),
    ]);
    if (rRes.status === "fulfilled") setRefunds(rRes.value.refunds || []);
    else if (rRes.reason instanceof ApiClientError) setError(rRes.reason.message);
    if (oRes.status === "fulfilled") setOrders(oRes.value.orders || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <AdminPortalShell
      title="Refunds & Reconciliation"
      subtitle="Gateway Settlement Checks, Refund Audit Ledger & Order Verification"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Refunds &amp; Financial Reconciliation
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Compare internal orders with gateway confirmations and review processed refunds.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/revenue/" className="ps-btn-secondary rounded-xl px-3 py-2 text-xs font-semibold">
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

        <TabsBar
          active={tab}
          onChange={setTab}
          tabs={[
            { key: "refunds", label: "Refunds Ledger", badge: refunds.length },
            { key: "reconciliation", label: "Order Reconciliation", badge: orders.length },
          ]}
        />

        {error && <ErrorState message={error} onRetry={() => void loadData()} />}

        <PortalCard>
          {loading ? (
            <TableSkeleton rows={5} />
          ) : tab === "refunds" ? (
            refunds.length === 0 ? (
              <EmptyState
                title="No refunds recorded"
                description="Full and partial refunds processed through Razorpay appear here with entitlement reversal details."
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
                      <tr key={r._id} className="border-b last:border-b-0" style={{ borderColor: "var(--ps-border)" }}>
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
            )
          ) : orders.length === 0 ? (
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
                    <th className="py-2.5 pr-4">Gateway Ref</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id} className="border-b last:border-b-0" style={{ borderColor: "var(--ps-border)" }}>
                      <td className="py-3 pr-4 font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                        {o.orderNumber}
                      </td>
                      <td className="py-3 pr-4 font-mono">{o.studentId}</td>
                      <td className="py-3 pr-4 font-mono text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        {o.gatewayOrderId || "—"}
                      </td>
                      <td className="py-3 pr-4 font-semibold tabular-nums">
                        {o.currency} {(o.totalMinorUnits / 100).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PortalCard>
      </div>
    </AdminPortalShell>
  );
}
