"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, FileText, RefreshCcw } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  FilterBar,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface InvoiceRecord {
  _id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  currency: "INR" | "USD";
  subtotalMinorUnits: number;
  discountMinorUnits: number;
  taxMinorUnits: number;
  totalMinorUnits: number;
  issuedAt: string;
  lineItems?: { description: string; quantity: number; unitAmountMinorUnits: number }[];
}

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [search, setSearch] = useState("");
  const [currency, setCurrency] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ invoices: InvoiceRecord[] }>("/invoices/admin/all");
      setInvoices(res.invoices || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load invoices.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (currency && inv.currency !== currency) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.studentId.toLowerCase().includes(q) ||
        inv.studentName.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, currency]);

  const handleExportCsv = () => {
    const headers = ["Invoice Number", "Student ID", "Student Name", "Currency", "Total", "Issued At"];
    const rows = filtered.map((i) => [
      i.invoiceNumber,
      i.studentId,
      `"${(i.studentName || "").replace(/"/g, '""')}"`,
      i.currency,
      (i.totalMinorUnits / 100).toFixed(2),
      new Date(i.issuedAt).toISOString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `physiosphere-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminPortalShell
      title="Invoices"
      subtitle="Tax & Educational Service Invoices, Currency Breakdown & Export Ledger"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Invoices ({filtered.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Authoritative billing invoices generated upon confirmed payment capture.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => void loadInvoices()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <FilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by invoice number, student ID, or name..."
        >
          <select
            name="invoice-currency-filter"
            aria-label="Filter by currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="ps-input rounded-xl px-3 py-2 text-xs font-medium"
          >
            <option value="">All Currencies</option>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </select>
        </FilterBar>

        {error && <ErrorState message={error} onRetry={() => void loadInvoices()} />}

        <PortalCard>
          {loading ? (
            <TableSkeleton rows={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No invoices found"
              description="Confirmed orders automatically generate invoices here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                  >
                    <th className="py-2.5 pr-4">Invoice #</th>
                    <th className="py-2.5 pr-4">Student</th>
                    <th className="py-2.5 pr-4">Items</th>
                    <th className="py-2.5 pr-4">Total</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Issued Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv) => (
                    <tr
                      key={inv._id}
                      className="border-b last:border-b-0"
                      style={{ borderColor: "var(--ps-border)" }}
                    >
                      <td className="py-3 pr-4 font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" />
                          <span>{inv.invoiceNumber}</span>
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-semibold">{inv.studentName}</div>
                        <div className="font-mono text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                          {inv.studentId}
                        </div>
                      </td>
                      <td className="py-3 pr-4" style={{ color: "var(--ps-text-secondary)" }}>
                        {inv.lineItems?.[0]?.description || "PhysioSphere Educational Service"}
                      </td>
                      <td className="py-3 pr-4 font-semibold tabular-nums">
                        {inv.currency} {(inv.totalMinorUnits / 100).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status="paid" customLabel="Issued" />
                      </td>
                      <td className="py-3" style={{ color: "var(--ps-text-secondary)" }}>
                        {new Date(inv.issuedAt).toLocaleDateString()}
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
