"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type KpiTone = "navy" | "blue" | "gold" | "emerald" | "amber" | "rose";

const ACCENT_MAP: Record<KpiTone, string> = {
  navy: "border-t-[#0B1C35]",
  blue: "border-t-[#163D73]",
  gold: "border-t-[#D4AF37]",
  emerald: "border-t-[#059669]",
  amber: "border-t-[#D97706]",
  rose: "border-t-[#DC2626]",
};

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  tone = "navy",
  href,
  onClick,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: KpiTone;
  href?: string;
  onClick?: () => void;
}) {
  const inner = (
    <div
      className={`glass-obsidian rounded-2xl border-t-4 p-4 transition-transform duration-150 ${ACCENT_MAP[tone]} ${
        href || onClick ? "cursor-pointer hover:-translate-y-0.5" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{label}</p>
        <div className="flex items-center gap-1 text-slate-400">
          {icon}
          {(href || onClick) && <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />}
        </div>
      </div>
      <p className="mt-2 font-serif text-2xl font-bold tracking-tight tabular-nums text-white">
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full text-left">
        {inner}
      </button>
    );
  }
  return inner;
}
