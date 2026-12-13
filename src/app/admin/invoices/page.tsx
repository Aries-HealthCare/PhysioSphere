"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Eye, FileText, Printer, RefreshCcw, X } from "lucide-react";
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
  disclaimer?: string;
  lineItems?: {
    description: string;
    quantity: number;
    unitAmountMinorUnits: number;
    taxRateBps?: number;
  }[];
}

interface BrandedInvoiceDocument {
  invoice: InvoiceRecord;
  order: {
    orderNumber: string;
    status: string;
    gatewayOrderId: string | null;
    couponCode: string | null;
    paidAt: string | null;
  } | null;
  payment: {
    gatewayPaymentId: string;
    method: string;
    status: string;
    capturedAt: string | null;
  } | null;
  refunds: {
    refundNumber: string;
    type: string;
    amountMinorUnits: number;
    currency: string;
    reason: string;
    processedAt: string;
  }[];
  creditNoteMinorUnits: number;
  netPaidMinorUnits: number;
  company: {
    legalName: string;
    supportEmail: string;
    website: string;
    taxRegistrationNote: string;
  };
}

function formatMoney(currency: string, minor: number) {
  const sym = currency === "INR" ? "₹" : "$";
  return `${sym}${(minor / 100).toLocaleString(currency === "INR" ? "en-IN" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [search, setSearch] = useState("");
  const [currency, setCurrency] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<BrandedInvoiceDocument | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);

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

  const openInvoicePreview = async (invoiceNumber: string) => {
    setLoadingDoc(true);
    try {
      const doc = await apiClient.get<BrandedInvoiceDocument>(
        `/invoices/${encodeURIComponent(invoiceNumber)}/document`
      );
      setSelectedDoc(doc);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to load invoice document.");
    } finally {
      setLoadingDoc(false);
    }
  };

  const downloadHtmlInvoice = (doc: BrandedInvoiceDocument) => {
    const inv = doc.invoice;
    const rows = (inv.lineItems ?? [])
      .map(
        (li) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">${li.description}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">${li.quantity}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">${formatMoney(inv.currency, li.unitAmountMinorUnits * li.quantity)}</td></tr>`
      )
      .join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${inv.invoiceNumber}</title></head><body style="font-family:Inter,Arial,sans-serif;padding:32px;color:#182638;max-width:760px;margin:0 auto">
      <div style="border-bottom:2px solid #142D4C;padding-bottom:16px;margin-bottom:20px;display:flex;justify-content:space-between">
        <div><h1 style="margin:0;color:#142D4C">${doc.company.legalName}</h1><p style="margin:4px 0;font-size:12px;color:#66758A">${doc.company.website} · ${doc.company.supportEmail}</p><p style="margin:2px 0;font-size:11px;color:#66758A">${doc.company.taxRegistrationNote}</p></div>
        <div style="text-align:right"><strong style="font-size:16px">${inv.invoiceNumber}</strong><p style="margin:4px 0;font-size:12px">Issued: ${new Date(inv.issuedAt).toLocaleDateString()}</p></div>
      </div>
      <p style="font-size:13px"><strong>Billed To:</strong> ${inv.studentName} (${inv.studentId})</p>
      <p style="font-size:12px;color:#66758A">Order: ${doc.order?.orderNumber ?? "—"} · Payment Ref: ${doc.payment?.gatewayPaymentId ?? "—"}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px"><thead><tr style="background:#EEF2F7"><th style="padding:8px;text-align:left">Service / Item</th><th style="padding:8px;text-align:right">Qty</th><th style="padding:8px;text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <div style="margin-top:16px;text-align:right;font-size:13px">
        <p>Subtotal: ${formatMoney(inv.currency, inv.subtotalMinorUnits)}</p>
        <p>Discount: -${formatMoney(inv.currency, inv.discountMinorUnits)}</p>
        <p>Taxes: ${formatMoney(inv.currency, inv.taxMinorUnits)}</p>
        <p style="font-size:16px;font-weight:bold;color:#142D4C">Total Settled: ${formatMoney(inv.currency, inv.totalMinorUnits)}</p>
        ${doc.creditNoteMinorUnits > 0 ? `<p style="color:#DC2626">Refund Credit Applied: -${formatMoney(inv.currency, doc.creditNoteMinorUnits)} | Net Retained: ${formatMoney(inv.currency, doc.netPaidMinorUnits)}</p>` : ""}
      </div>
      <p style="margin-top:24px;font-size:11px;color:#66758A">${inv.disclaimer || ""}</p>
    </body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.invoiceNumber}-PhysioSphere-Invoice.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const headers = [
      "Invoice Number",
      "Student ID",
      "Student Name",
      "Currency",
      "Total",
      "Issued At",
    ];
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
      subtitle="Branded Educational Service Invoices, Currency Breakdown & Export Ledger"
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
                    <th className="py-2.5 pr-4">Issued Date</th>
                    <th className="py-2.5 text-right">Actions</th>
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
                        <div className="font-semibold" style={{ color: "var(--ps-text)" }}>
                          {inv.studentName}
                        </div>
                        <div className="font-mono text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                          {inv.studentId}
                        </div>
                      </td>
                      <td className="py-3 pr-4" style={{ color: "var(--ps-text-secondary)" }}>
                        {inv.lineItems?.[0]?.description || "PhysioSphere Educational Service"}
                      </td>
                      <td className="py-3 pr-4 font-semibold tabular-nums" style={{ color: "var(--ps-text)" }}>
                        {formatMoney(inv.currency, inv.totalMinorUnits)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status="paid" customLabel="Issued" />
                      </td>
                      <td className="py-3 pr-4" style={{ color: "var(--ps-text-secondary)" }}>
                        {new Date(inv.issuedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          disabled={loadingDoc}
                          onClick={() => void openInvoicePreview(inv.invoiceNumber)}
                          className="ps-btn-primary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Invoice</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PortalCard>

        {/* Branded Invoice Preview Modal */}
        {selectedDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="ps-card w-full max-w-2xl rounded-2xl p-6 text-xs shadow-2xl space-y-4">
              <div
                className="flex items-start justify-between border-b pb-4"
                style={{ borderColor: "var(--ps-border)" }}
              >
                <div>
                  <p
                    className="text-[10px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: "var(--ps-accent)" }}
                  >
                    {selectedDoc.company.legalName} · Official Invoice
                  </p>
                  <h2
                    className="mt-1 font-mono text-lg font-bold"
                    style={{ color: "var(--ps-text)" }}
                  >
                    {selectedDoc.invoice.invoiceNumber}
                  </h2>
                  <p style={{ color: "var(--ps-text-muted)" }}>
                    {selectedDoc.company.taxRegistrationNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDoc(null)}
                  aria-label="Close invoice preview"
                  className="ps-btn-secondary rounded-lg p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="ps-card-muted grid grid-cols-1 gap-3 rounded-xl p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] uppercase" style={{ color: "var(--ps-text-muted)" }}>
                    Billed To Student
                  </p>
                  <p className="mt-0.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                    {selectedDoc.invoice.studentName}
                  </p>
                  <p className="font-mono" style={{ color: "var(--ps-blue)" }}>
                    {selectedDoc.invoice.studentId}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase" style={{ color: "var(--ps-text-muted)" }}>
                    Payment &amp; Order Reference
                  </p>
                  <p className="mt-0.5 font-mono" style={{ color: "var(--ps-text)" }}>
                    Order: {selectedDoc.order?.orderNumber || "—"}
                  </p>
                  <p className="font-mono" style={{ color: "var(--ps-text-muted)" }}>
                    Razorpay ID: {selectedDoc.payment?.gatewayPaymentId || "—"}
                  </p>
                </div>
              </div>

              <div className="ps-card-muted space-y-2 rounded-xl p-4">
                {(selectedDoc.invoice.lineItems ?? []).map((li, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between gap-2 border-b pb-1.5 last:border-none last:pb-0"
                    style={{ borderColor: "var(--ps-border)" }}
                  >
                    <span style={{ color: "var(--ps-text)" }}>
                      {li.description} × {li.quantity}
                    </span>
                    <span className="font-mono font-semibold" style={{ color: "var(--ps-text)" }}>
                      {formatMoney(selectedDoc.invoice.currency, li.unitAmountMinorUnits * li.quantity)}
                    </span>
                  </div>
                ))}

                <div
                  className="space-y-1 border-t pt-2.5 text-right"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-muted)" }}
                >
                  <p>
                    Subtotal: {formatMoney(selectedDoc.invoice.currency, selectedDoc.invoice.subtotalMinorUnits)}
                  </p>
                  <p>
                    Discount: -{formatMoney(selectedDoc.invoice.currency, selectedDoc.invoice.discountMinorUnits)}
                  </p>
                  <p>
                    Taxes: {formatMoney(selectedDoc.invoice.currency, selectedDoc.invoice.taxMinorUnits)}
                  </p>
                  <p className="text-sm font-bold" style={{ color: "var(--ps-accent)" }}>
                    Total Settled: {formatMoney(selectedDoc.invoice.currency, selectedDoc.invoice.totalMinorUnits)}
                  </p>
                  {selectedDoc.creditNoteMinorUnits > 0 && (
                    <p className="font-semibold" style={{ color: "var(--ps-rose)" }}>
                      Credit Note / Refunded: -{formatMoney(selectedDoc.invoice.currency, selectedDoc.creditNoteMinorUnits)} · Net Retained: {formatMoney(selectedDoc.invoice.currency, selectedDoc.netPaidMinorUnits)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 print:hidden">
                <p className="max-w-sm text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                  {selectedDoc.invoice.disclaimer}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => downloadHtmlInvoice(selectedDoc)}
                    className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download HTML Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminPortalShell>
  );
}
