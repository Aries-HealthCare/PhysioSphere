"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calculator, Download, IndianRupee, TrendingUp } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiClient, getAccessToken, getApiBaseUrl } from "@/lib/apiClient";

export interface RevenueCommandCentreData {
  isProjection: boolean;
  month: string;
  usdToInrReferenceRate: number;
  monthlyTargetInrMinorUnits: number;
  actualGrossCollectionsInrMinorUnits: number;
  actualGrossCollectionsUsdMinorUnits: number;
  combinedInrEquivalentGrossMinorUnits: number;
  refundsInrMinorUnits: number;
  netCollectionsInrMinorUnits: number;
  taxCollectedInrMinorUnits: number;
  gatewayChargesInrMinorUnits: number;
  targetAchievementPercent: number;
  revenueRemainingMinorUnits: number;
  dailyAverageMinorUnits: number;
  requiredRemainingDailyMinorUnits: number;
  paidStudentCount: number;
  ordersCount: number;
  averageOrderValueMinorUnits: number;
  registrationToPurchaseConversionPercent: number;
  revenueByCountry: { countryCode: string; inrMinorUnits: number }[];
  revenueByExam: { examCategory: string; inrMinorUnits: number }[];
  revenueByPackage: { itemCode: string; inrMinorUnits: number }[];
}

export interface ScenarioResult {
  isProjection: boolean;
  disclaimer: string;
  targetInr: number;
  totalProjectedGrossInr: number;
  varianceFromTargetInr: number;
  projectedAchievementPercent: number;
  projectedDailyVelocityInr: number;
  lineProjections: {
    label: string;
    unitPriceInr: number;
    monthlyVolume: number;
    projectedGrossInr: number;
  }[];
}

function formatInrFromMinor(minorUnits: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(minorUnits / 100));
}

export function RevenueCommandCentreView({
  initialData,
  initialScenario,
}: {
  initialData?: RevenueCommandCentreData | null;
  initialScenario?: ScenarioResult | null;
}) {
  const { user } = useAuth();
  const isSuperAdmin = user?.roleKeys.includes("super_admin") ?? false;

  const [data, setData] = useState<RevenueCommandCentreData | null>(initialData ?? null);
  const [targetInputInr, setTargetInputInr] = useState<string>("1000000");
  const [quarterlyTargetInr, setQuarterlyTargetInr] = useState<string>("3000000");
  const [annualTargetInr, setAnnualTargetInr] = useState<string>("12000000");
  const [targetStatus, setTargetStatus] = useState<string | null>(null);

  const [scenarioLabel, setScenarioLabel] = useState("NPTE 5-Mock Bundle");
  const [scenarioPrice, setScenarioPrice] = useState("3999");
  const [scenarioVol, setScenarioVol] = useState("250");
  const [scenarioResult, setScenarioResult] = useState<ScenarioResult | null>(initialScenario ?? null);

  const loadData = useCallback(async () => {
    try {
      const [res, tRes] = await Promise.allSettled([
        apiClient.get<RevenueCommandCentreData>("/dashboard/revenue-command-centre"),
        apiClient.get<{
          monthlyTargetInr: number;
          quarterlyTargetInr: number;
          annualTargetInr: number;
        }>("/dashboard/admin/revenue/targets"),
      ]);
      if (res.status === "fulfilled") {
        setData(res.value);
        setTargetInputInr(String(Math.round(res.value.monthlyTargetInrMinorUnits / 100)));
      }
      if (tRes.status === "fulfilled") {
        setTargetInputInr(String(tRes.value.monthlyTargetInr));
        setQuarterlyTargetInr(String(tRes.value.quarterlyTargetInr));
        setAnnualTargetInr(String(tRes.value.annualTargetInr));
      }
    } catch {
      // Leave null when unauthorized
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      void loadData();
    }
  }, [initialData, loadData]);

  const handleUpdateTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    setTargetStatus(null);
    await apiClient.put("/dashboard/admin/revenue/targets", {
      monthlyTargetInr: Number(targetInputInr),
      quarterlyTargetInr: Number(quarterlyTargetInr) || Number(targetInputInr) * 3,
      annualTargetInr: Number(annualTargetInr) || Number(targetInputInr) * 12,
    });
    setTargetStatus("Monthly, quarterly, and annual targets saved.");
    await loadData();
  };

  const handleRunScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiClient.post<ScenarioResult>(
      "/dashboard/revenue-command-centre/scenario",
      {
        scenarios: [
          {
            label: scenarioLabel,
            unitPriceInr: Number(scenarioPrice),
            monthlyVolume: Number(scenarioVol),
          },
        ],
      }
    );
    setScenarioResult(res);
  };

  const handleCsvDownload = async () => {
    const token = getAccessToken();
    const resp = await fetch(`${getApiBaseUrl()}/reports/revenue.csv`, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!resp.ok) return;
    const text = await resp.text();
    const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `physiosphere-revenue-${data?.month || "current"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="glass-sapphire-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
            Actual Collected Revenue Ledger · Never Blended With Projections
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            ₹10,00,000 Revenue Command Centre
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void handleCsvDownload()}
          className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Revenue CSV</span>
        </button>
      </div>

      {data && (
        <>
          <div className="glass-obsidian rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#FFE5A0]">
                {data.month} Target Progress: {data.targetAchievementPercent}% achieved
              </span>
              <span className="text-slate-300">
                Target: {formatInrFromMinor(data.monthlyTargetInrMinorUnits)} · Remaining:{" "}
                {formatInrFromMinor(data.revenueRemainingMinorUnits)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#D4AF37]"
                style={{ width: `${Math.min(100, Math.max(1, data.targetAchievementPercent))}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
              {[
                [
                  "Actual Gross (INR Eq.)",
                  formatInrFromMinor(data.combinedInrEquivalentGrossMinorUnits),
                ],
                ["Net Collected Revenue", formatInrFromMinor(data.netCollectionsInrMinorUnits)],
                ["Refunds Issued", formatInrFromMinor(data.refundsInrMinorUnits)],
                ["Average Order Value", formatInrFromMinor(data.averageOrderValueMinorUnits)],
                ["Daily Avg Revenue", formatInrFromMinor(data.dailyAverageMinorUnits)],
                [
                  "Required Daily Pace",
                  formatInrFromMinor(data.requiredRemainingDailyMinorUnits),
                ],
                ["Paid Students", String(data.paidStudentCount)],
                ["Reg-to-Paid Conversion", `${data.registrationToPurchaseConversionPercent}%`],
              ].map(([label, val]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-[#071426] p-3">
                  <p className="text-[11px] text-slate-400">{label}</p>
                  <p className="mt-1 text-base font-semibold text-white">{val}</p>
                </div>
              ))}
            </div>

            {isSuperAdmin && (
              <form
                onSubmit={handleUpdateTarget}
                className="flex flex-wrap items-end gap-3 border-t border-white/10 pt-4 text-xs"
              >
                <label className="space-y-1">
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    <IndianRupee className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>Monthly Target (INR)</span>
                  </span>
                  <input
                    type="number"
                    min={10000}
                    value={targetInputInr}
                    onChange={(e) => setTargetInputInr(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[11px] text-slate-400">Quarterly Target (INR)</span>
                  <input
                    type="number"
                    min={10000}
                    value={quarterlyTargetInr}
                    onChange={(e) => setQuarterlyTargetInr(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[11px] text-slate-400">Annual Target (INR)</span>
                  <input
                    type="number"
                    min={10000}
                    value={annualTargetInr}
                    onChange={(e) => setAnnualTargetInr(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-white"
                  />
                </label>
                <button type="submit" className="btn-cerulean rounded-xl px-4 py-1.5 font-semibold">
                  Update Targets
                </button>
                {targetStatus && <span className="text-emerald-300">{targetStatus}</span>}
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              ["Revenue by Country", data.revenueByCountry.map((r) => [r.countryCode, r.inrMinorUnits] as const)],
              ["Revenue by Exam", data.revenueByExam.map((r) => [r.examCategory, r.inrMinorUnits] as const)],
              ["Revenue by Package", data.revenueByPackage.map((r) => [r.itemCode, r.inrMinorUnits] as const)],
            ].map(([title, rows]) => (
              <div key={String(title)} className="glass-obsidian rounded-3xl p-5 text-xs">
                <div className="flex items-center gap-2 text-[#38BDF8]">
                  <TrendingUp className="h-4 w-4" />
                  <h2 className="font-semibold text-white">{title}</h2>
                </div>
                <div className="mt-3 space-y-2">
                  {(rows as readonly (readonly [string, number])[]).length === 0 ? (
                    <p className="text-slate-400">No verified orders this month yet.</p>
                  ) : (
                    (rows as readonly (readonly [string, number])[]).map(([k, v]) => (
                      <div key={k} className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-slate-300">{k}</span>
                        <span className="font-semibold text-white">{formatInrFromMinor(v)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="glass-obsidian rounded-3xl border border-amber-400/30 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Calculator className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Financial Scenario Calculator (Projection Only — Separate from Collected Revenue)
            </h2>
          </div>
          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 uppercase">
            Hypothetical Simulation
          </span>
        </div>

        <form onSubmit={handleRunScenario} className="grid grid-cols-1 gap-3 sm:grid-cols-4 text-xs">
          <input
            type="text"
            value={scenarioLabel}
            onChange={(e) => setScenarioLabel(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            placeholder="Product / Package Name"
          />
          <input
            type="number"
            min={0}
            value={scenarioPrice}
            onChange={(e) => setScenarioPrice(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            placeholder="Unit Price (INR)"
          />
          <input
            type="number"
            min={0}
            value={scenarioVol}
            onChange={(e) => setScenarioVol(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            placeholder="Monthly Units"
          />
          <button type="submit" className="btn-cerulean rounded-xl px-4 py-2 font-semibold">
            Calculate Scenario
          </button>
        </form>

        {scenarioResult && (
          <div className="rounded-2xl border border-amber-400/30 bg-[#071426] p-4 text-xs space-y-2">
            <p className="font-semibold text-amber-200">{scenarioResult.disclaimer}</p>
            <p className="text-white">
              Projected Gross: <strong>{formatInrFromMinor(scenarioResult.totalProjectedGrossInr * 100)}</strong>{" "}
              ({scenarioResult.projectedAchievementPercent}% of target ·{" "}
              {formatInrFromMinor(scenarioResult.projectedDailyVelocityInr * 100)}/day)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
