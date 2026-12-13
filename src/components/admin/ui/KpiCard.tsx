"use client";

import React, { useId } from "react";
import Link from "next/link";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";

type KpiTone = "navy" | "blue" | "gold" | "emerald" | "amber" | "rose" | "indigo";

const TONE_STYLES: Record<
  KpiTone,
  { iconBg: string; iconColor: string; stroke: string; fill: string }
> = {
  navy: {
    iconBg: "var(--ps-blue-soft)",
    iconColor: "var(--ps-primary)",
    stroke: "#2563EB",
    fill: "rgba(37, 99, 235, 0.14)",
  },
  blue: {
    iconBg: "var(--ps-blue-soft)",
    iconColor: "var(--ps-blue)",
    stroke: "#2563EB",
    fill: "rgba(37, 99, 235, 0.15)",
  },
  gold: {
    iconBg: "var(--ps-accent-soft)",
    iconColor: "var(--ps-accent)",
    stroke: "#B89A58",
    fill: "rgba(184, 154, 88, 0.18)",
  },
  emerald: {
    iconBg: "var(--ps-emerald-soft)",
    iconColor: "var(--ps-emerald)",
    stroke: "#059669",
    fill: "rgba(5, 150, 105, 0.16)",
  },
  amber: {
    iconBg: "var(--ps-amber-soft)",
    iconColor: "var(--ps-amber)",
    stroke: "#D97706",
    fill: "rgba(217, 119, 6, 0.16)",
  },
  rose: {
    iconBg: "var(--ps-rose-soft)",
    iconColor: "var(--ps-rose)",
    stroke: "#DC2626",
    fill: "rgba(220, 38, 38, 0.14)",
  },
  indigo: {
    iconBg: "var(--ps-indigo-soft)",
    iconColor: "var(--ps-indigo)",
    stroke: "#6366F1",
    fill: "rgba(99, 102, 241, 0.16)",
  },
};

function MiniSparkline({
  points,
  stroke,
  fill,
}: {
  points: number[];
  stroke: string;
  fill: string;
}) {
  const gradId = useId();
  if (!points || points.length < 2) return null;

  const w = 78;
  const h = 30;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;

  const coords = points.map((v, idx) => {
    const x = (idx / (points.length - 1)) * w;
    const y = h - 4 - ((v - min) / span) * (h - 8);
    return { x, y };
  });

  const line = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} stopOpacity="1" />
          <stop offset="100%" stopColor={fill} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  tone = "blue",
  delta,
  deltaDirection = "neutral",
  sparkline,
  href,
  onClick,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: KpiTone;
  delta?: string;
  deltaDirection?: "up" | "down" | "neutral";
  sparkline?: number[];
  href?: string;
  onClick?: () => void;
}) {
  const style = TONE_STYLES[tone];

  const inner = (
    <div
      className={`ps-card group rounded-2xl p-4 sm:p-5 transition-all duration-150 ${
        href || onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: style.iconBg, color: style.iconColor }}
            >
              {icon}
            </div>
          )}
          <p
            className="truncate text-xs font-semibold tracking-wide"
            style={{ color: "var(--ps-text-secondary)" }}
          >
            {label}
          </p>
        </div>
        {(href || onClick) && (
          <ArrowUpRight
            className="h-4 w-4 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            style={{ color: "var(--ps-text-secondary)" }}
          />
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p
            className="text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums leading-none"
            style={{ color: "var(--ps-text-primary)" }}
          >
            {value}
          </p>
          {delta && (
            <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold">
              {deltaDirection === "up" && (
                <TrendingUp className="h-3.5 w-3.5" style={{ color: "var(--ps-emerald)" }} />
              )}
              {deltaDirection === "down" && (
                <TrendingDown className="h-3.5 w-3.5" style={{ color: "var(--ps-rose)" }} />
              )}
              <span
                style={{
                  color:
                    deltaDirection === "up"
                      ? "var(--ps-emerald)"
                      : deltaDirection === "down"
                      ? "var(--ps-rose)"
                      : "var(--ps-text-secondary)",
                }}
              >
                {delta}
              </span>
            </div>
          )}
          {subtitle && (
            <p
              className="mt-1.5 truncate text-[11px]"
              style={{ color: "var(--ps-text-secondary)" }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {sparkline && sparkline.length > 1 && (
          <MiniSparkline points={sparkline} stroke={style.stroke} fill={style.fill} />
        )}
      </div>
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
