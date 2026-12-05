"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckSquare, Copy, Check, Printer, Square, ArrowRight } from "lucide-react";
import { CountryFlag } from "@/components/Flags";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { trackEvent } from "@/lib/analytics";

export function DocumentationChecklistTool() {
  const [selectedId, setSelectedId] = useState<string>("dha");
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const pathway =
    ALL_PATHWAY_DETAILS.find((p) => p.id === selectedId) ?? ALL_PATHWAY_DETAILS[0];

  const toggleItem = (idx: number) => {
    const key = `${pathway.id}-${idx}`;
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = pathway.documentationChecklist.filter(
    (_, idx) => checkedMap[`${pathway.id}-${idx}`]
  ).length;
  const pct = Math.round(
    (completedCount / pathway.documentationChecklist.length) * 100
  );

  const handleCopy = async () => {
    const text = [
      `PhysioSphere Documentation Checklist — ${pathway.code} (${pathway.country})`,
      ...pathway.documentationChecklist.map(
        (doc, idx) =>
          `${checkedMap[`${pathway.id}-${idx}`] ? "[x]" : "[ ]"} ${doc}`
      ),
      "",
      `Official guide: https://www.physiosphere.in${pathway.slug}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      trackEvent("resource_download", {
        pathway: pathway.code,
        label: "checklist_copy",
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  const handlePrint = () => {
    trackEvent("resource_download", {
      pathway: pathway.code,
      label: "checklist_print",
    });
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="rounded-3xl border border-[#E2B765]/35 bg-[#07152B]/90 p-6 shadow-2xl sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
            Interactive Document Tracker
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-white">
            Country-Specific Documentation Checklist
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#E2B765]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Checklist</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2B765]/50 bg-[#E2B765]/15 px-3.5 py-2 text-xs font-semibold text-[#FFE5A0] hover:bg-[#E2B765]/25"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Pathway selector pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        {ALL_PATHWAY_DETAILS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
              selectedId === p.id
                ? "border-[#E2B765] bg-[#0B2246] text-[#FFE5A0]"
                : "border-white/10 bg-[#040E1E] text-slate-300 hover:border-white/30"
            }`}
          >
            <CountryFlag code={p.flag} size={16} />
            <span>{p.code}</span>
          </button>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mt-6">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>
            {pathway.code} ({pathway.country}) — {completedCount} of{" "}
            {pathway.documentationChecklist.length} documents ready
          </span>
          <span className="font-semibold text-[#FFE5A0]">{pct}% Ready</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#E2B765] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Checklist items */}
      <ul className="mt-5 space-y-2.5">
        {pathway.documentationChecklist.map((doc, idx) => {
          const isChecked = !!checkedMap[`${pathway.id}-${idx}`];
          return (
            <li key={doc}>
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-left text-sm transition-all ${
                  isChecked
                    ? "border-emerald-400/40 bg-emerald-950/30 text-emerald-100"
                    : "border-white/10 bg-[#040E1E]/85 text-slate-200 hover:border-white/25"
                }`}
              >
                {isChecked ? (
                  <CheckSquare
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                ) : (
                  <Square
                    className="mt-0.5 h-5 w-5 shrink-0 text-slate-500"
                    aria-hidden="true"
                  />
                )}
                <span className={isChecked ? "line-through opacity-80" : ""}>
                  {doc}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400">
        <span>Always verify live certification rules on the official governing portal.</span>
        <Link
          href={pathway.slug}
          className="inline-flex items-center gap-1 font-semibold text-[#FFE5A0] hover:underline"
        >
          <span>View Full {pathway.code} Guide</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
