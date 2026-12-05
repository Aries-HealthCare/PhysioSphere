"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Filter, MessageCircle } from "lucide-react";
import { CountryFlag } from "@/components/Flags";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildPathwayWhatsAppUrl } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";

type RouteFilter = "all" | "Exam Coaching" | "Registration Assistance" | "End-to-End Guidance";

export function CountryComparisonTool() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "dha",
    "hcpc",
    "cpte",
    "apc",
  ]);
  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");

  const toggleId = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev; // keep at least 2 for meaningful comparison
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const selectAll = () => setSelectedIds(ALL_PATHWAY_DETAILS.map((p) => p.id));

  const visible = ALL_PATHWAY_DETAILS.filter((p) => {
    const matchesRoute = routeFilter === "all" || p.routeType === routeFilter;
    return matchesRoute && selectedIds.includes(p.id);
  });

  const displayList =
    visible.length > 0
      ? visible
      : ALL_PATHWAY_DETAILS.filter(
          (p) => routeFilter === "all" || p.routeType === routeFilter
        );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E2B765]/35 bg-[#07152B]/90 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
            <Filter className="h-4 w-4" aria-hidden="true" />
            <span>Select Pathways to Compare ({displayList.length} Shown)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { k: "all", label: "All Types" },
                { k: "Exam Coaching", label: "Exam Routes" },
                { k: "Registration Assistance", label: "Registration Scrutiny" },
                { k: "End-to-End Guidance", label: "Germany Anerkennung" },
              ] as const
            ).map((f) => (
              <button
                key={f.k}
                type="button"
                onClick={() => setRouteFilter(f.k)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                  routeFilter === f.k
                    ? "border-[#E2B765] bg-[#E2B765]/20 text-[#FFE5A0]"
                    : "border-white/15 bg-white/5 text-slate-300 hover:border-white/30"
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              onClick={selectAll}
              className="cursor-pointer rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
            >
              Show All 9
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {ALL_PATHWAY_DETAILS.map((p) => {
            const active = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleId(p.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "border-[#E2B765] bg-[#0B2246] text-white shadow-sm"
                    : "border-white/10 bg-[#040E1E] text-slate-400 hover:text-white"
                }`}
              >
                <CountryFlag code={p.flag} size={16} />
                <span>{p.code}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Comparison Table */}
      <div className="overflow-x-auto rounded-3xl border border-white/15 bg-[#061226] shadow-2xl">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/15 bg-[#081A36]">
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Pathway &amp; Country
              </th>
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Credential Recognition
              </th>
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Exam / Assessment
              </th>
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Language
              </th>
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Experience
              </th>
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Official Fees &amp; Timeline
              </th>
              <th scope="col" className="px-4 py-4 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-slate-200">
            {displayList.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.03]">
                <td className="px-4 py-4 align-top">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag code={p.flag} size={20} />
                    <div>
                      <Link
                        href={p.slug}
                        className="font-serif text-base font-bold text-white hover:text-[#FFE5A0]"
                      >
                        {p.code}
                      </Link>
                      <p className="text-xs text-slate-400">{p.country}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 align-top text-xs leading-relaxed">
                  {p.comparisonRow.qualificationRecognition}
                </td>
                <td className="px-4 py-4 align-top text-xs font-medium leading-relaxed text-sky-200">
                  {p.comparisonRow.examRequirement}
                </td>
                <td className="px-4 py-4 align-top text-xs leading-relaxed">
                  {p.comparisonRow.language}
                </td>
                <td className="px-4 py-4 align-top text-xs leading-relaxed">
                  {p.comparisonRow.experience}
                </td>
                <td className="px-4 py-4 align-top text-xs leading-relaxed">
                  <p className="font-medium text-white">{p.comparisonRow.estimatedTimeline}</p>
                  <p className="mt-1 text-slate-400">{p.comparisonRow.verifiedFeeNote}</p>
                </td>
                <td className="px-4 py-4 align-top">
                  <div className="flex flex-col gap-2">
                    <Link
                      href={p.slug}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFE5A0] hover:underline"
                    >
                      <span>Full Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <a
                      href={buildPathwayWhatsAppUrl(`${p.code} (${p.country})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("whatsapp_click", {
                          pathway: p.code,
                          label: "comparison_table",
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ask Mentor</span>
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
