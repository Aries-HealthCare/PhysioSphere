"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Package,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import type { StudentEntitlementRecord } from "@/types/personalisation";

export interface EntitlementsPayload {
  entitlements: StudentEntitlementRecord[];
  active: StudentEntitlementRecord[];
  pendingActivation: StudentEntitlementRecord[];
  expired: StudentEntitlementRecord[];
}

function formatMoney(currency: string | null, minor: number) {
  if (!currency || minor === undefined) return "—";
  const sym = currency === "INR" ? "₹" : "$";
  return `${sym}${(minor / 100).toLocaleString(currency === "INR" ? "en-IN" : "en-US")}`;
}

export function MyServicesView({
  initialData,
}: {
  initialData?: EntitlementsPayload;
}) {
  const [data, setData] = useState<EntitlementsPayload | null>(initialData ?? null);
  const [tab, setTab] = useState<"active" | "pending" | "expired">("active");
  const [loading, setLoading] = useState(!initialData);
  const [renewingId, setRenewingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<EntitlementsPayload>("/entitlements/me");
      setData(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not load your services.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      void loadServices();
    }
  }, [initialData, loadServices]);

  const handleRenew = async (ent: StudentEntitlementRecord) => {
    setRenewingId(ent._id);
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.post<{ order: { orderNumber: string; totalMinorUnits: number } }>(
        `/entitlements/me/${ent._id}/renew`,
        { currency: ent.purchaseCurrency || "INR" }
      );
      setFeedback(
        `Renewal order ${res.order.orderNumber} created at current catalogue pricing. Complete payment under My Purchases.`
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to renew this service.");
    } finally {
      setRenewingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[35vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
      </div>
    );
  }

  const active = data?.active || [];
  const pending = data?.pendingActivation || [];
  const expired = data?.expired || [];

  const listToRender =
    tab === "active" ? active : tab === "pending" ? pending : expired;

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Independent Service Entitlements &amp; Fulfilment
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              My Services &amp; Delivery Progress
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Every purchased service activates its dedicated Student Portal tools independently, with its own access validity, delivery deadline, and preserved purchase snapshot.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/student/custom-package/"
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Package className="h-3.5 w-3.5" />
              <span>Build Custom Package</span>
            </Link>
            <Link
              href="/student/packages/"
              className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === "active"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Active Services ({active.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("pending")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === "pending"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Pending Activation ({pending.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("expired")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === "expired"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Expired &amp; Historical ({expired.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/30 p-4 text-xs text-emerald-200">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </span>
          <Link href="/student/payments/" className="font-semibold text-[#FFE5A0] underline">
            Complete Payment →
          </Link>
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {listToRender.length === 0 ? (
        <div className="glass-obsidian rounded-3xl border border-white/10 p-8 text-center text-xs text-slate-400">
          <Layers className="mx-auto h-10 w-10 text-[#38BDF8]" />
          <p className="mt-3 text-sm font-semibold text-white">
            No services in this category yet.
          </p>
          <p className="mt-1">
            Purchase standalone documentation, coaching, or mock exam credits anytime under Services &amp; Packages.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {listToRender.map((ent) => (
            <div
              key={ent._id}
              className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-6 text-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-[#38BDF8]">
                      {ent.serviceCode || ent.sourceItemCode}
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                      v{ent.serviceVersion || 1}
                    </span>
                    {ent.sourcePackageCode && (
                      <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-0.5 text-[10px] text-[#FFE5A0]">
                        From {ent.sourcePackageCode}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      ent.status === "active"
                        ? "bg-emerald-950/60 text-emerald-300"
                        : ent.status === "pending_activation"
                        ? "bg-amber-950/60 text-amber-300"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {ent.status.replace(/_/g, " ")}
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-lg font-semibold text-white">
                  {ent.serviceName || ent.sourceItemCode}
                </h2>

                <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#071426]/65 p-3.5">
                  <div>
                    <p className="flex items-center gap-1 text-[10px] text-slate-400 uppercase">
                      <Calendar className="h-3 w-3 text-[#38BDF8]" /> Access Valid Until
                    </p>
                    <p className="mt-0.5 font-semibold text-white">
                      {new Date(ent.validUntil).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[10px] text-slate-400 uppercase">
                      <Clock className="h-3 w-3 text-[#D4AF37]" /> Service Delivery Deadline
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-200">
                      {ent.deliveryDeadlineAt
                        ? new Date(ent.deliveryDeadlineAt).toLocaleDateString()
                        : "Ongoing / Self-Paced"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Quantity &amp; Credits</p>
                    <p className="mt-0.5 font-semibold text-emerald-300">
                      Qty {ent.purchasedQuantity || 1} · {ent.remainingCredits}/{ent.totalCredits} left
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Purchase Snapshot</p>
                    <p className="mt-0.5 font-mono font-semibold text-[#FFE5A0]">
                      {ent.purchasePriceMinorUnits > 0
                        ? formatMoney(ent.purchaseCurrency, ent.purchasePriceMinorUnits)
                        : "Complimentary / Included"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Delivery Workflow:{" "}
                    <strong className="text-white capitalize">
                      {(ent.deliveryStatus || "in_progress").replace(/_/g, " ")}
                    </strong>
                  </span>
                </div>

                {ent.portalFeatures && ent.portalFeatures.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ent.portalFeatures.map((fk) => (
                      <span
                        key={fk}
                        className="rounded-full border border-[#38BDF8]/30 bg-[#102B50]/60 px-2.5 py-0.5 text-[10px] text-[#7DD3FC]"
                      >
                        {fk.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="text-[11px] text-slate-400 capitalize">
                  Trigger: {(ent.validityStartTrigger || "confirmed_payment").replace(/_/g, " ")}
                </span>
                {(ent.status === "expired" || ent.status === "exhausted" || ent.status === "active") && (
                  <button
                    type="button"
                    disabled={renewingId === ent._id}
                    onClick={() => void handleRenew(ent)}
                    className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{renewingId === ent._id ? "Creating..." : "Renew Service"}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
