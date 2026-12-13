"use client";

import React, { useState } from "react";

export function ComboRevenueChart({
  data,
  barLabel = "Revenue",
  lineLabel = "Orders",
  barFormatter = (v: number) => `₹${v.toLocaleString("en-IN")}`,
  lineFormatter = (v: number) => `${v} order(s)`,
  emptyText = "No captured payment transactions recorded in the selected window.",
}: {
  data: { label: string; barValue: number; lineValue: number }[];
  barLabel?: string;
  lineLabel?: string;
  barFormatter?: (value: number) => string;
  lineFormatter?: (value: number) => string;
  emptyText?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div
        className="flex h-52 items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
        style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
      >
        {emptyText}
      </div>
    );
  }

  const width = 540;
  const height = 210;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxBar = Math.max(1, ...data.map((d) => d.barValue));
  const maxLine = Math.max(1, ...data.map((d) => d.lineValue));

  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const slotW = plotW / data.length;
  const barW = Math.min(34, Math.max(14, slotW * 0.46));

  const points = data.map((d, i) => {
    const cx = padL + slotW * i + slotW / 2;
    const barH = (d.barValue / maxBar) * plotH;
    const barY = padT + plotH - barH;
    const lineY = padT + plotH - (d.lineValue / maxLine) * plotH * 0.88;
    return { ...d, cx, barH, barY, lineY };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.cx.toFixed(1)},${p.lineY.toFixed(1)}`)
    .join(" ");

  const formatAxis = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${Math.round(val / 1000)}K`;
    return `₹${Math.round(val)}`;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-4 text-[11px]">
        <span className="inline-flex items-center gap-1.5" style={{ color: "var(--ps-text-secondary)" }}>
          <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
          <span>{barLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5" style={{ color: "var(--ps-text-secondary)" }}>
          <span className="h-2.5 w-2.5 rounded-full bg-[#B89A58]" />
          <span>{lineLabel}</span>
        </span>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible">
          <defs>
            <linearGradient id="psComboBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {ticks.map((t) => {
            const y = padT + plotH * (1 - t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="var(--ps-border)"
                  strokeDasharray={t === 0 ? undefined : "3 3"}
                />
                <text
                  x={padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--ps-text-muted)"
                >
                  {formatAxis(maxBar * t)}
                </text>
              </g>
            );
          })}

          {points.map((p, idx) => (
            <g
              key={p.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={p.cx - barW / 2}
                y={p.barY}
                width={barW}
                height={Math.max(3, p.barH)}
                rx="6"
                fill="url(#psComboBarGrad)"
                opacity={hoveredIdx === null || hoveredIdx === idx ? 1 : 0.6}
              />
              <text
                x={p.cx}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="var(--ps-text-secondary)"
              >
                {p.label}
              </text>
            </g>
          ))}

          <path
            d={linePath}
            fill="none"
            stroke="#C7A75E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((p, idx) => (
            <circle
              key={`pt-${p.label}`}
              cx={p.cx}
              cy={p.lineY}
              r={hoveredIdx === idx ? 5 : 3.5}
              fill="var(--ps-surface)"
              stroke="#C7A75E"
              strokeWidth="2.2"
              className="pointer-events-none"
            />
          ))}
        </svg>

        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            className="mt-1 flex items-center justify-between rounded-xl border px-3 py-1.5 text-[11px]"
            style={{
              backgroundColor: "var(--ps-surface-muted)",
              borderColor: "var(--ps-border)",
              color: "var(--ps-text-primary)",
            }}
          >
            <span className="font-semibold">{points[hoveredIdx].label}</span>
            <div className="flex items-center gap-3 tabular-nums">
              <span>{barFormatter(points[hoveredIdx].barValue)}</span>
              <span style={{ color: "var(--ps-accent)" }}>
                {lineFormatter(points[hoveredIdx].lineValue)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const DONUT_PALETTE = [
  "#2563EB",
  "#C7A75E",
  "#0EA5E9",
  "#10B981",
  "#8B5CF6",
  "#94A3B8",
];

export function DonutDistributionChart({
  items,
  centerValue,
  centerLabel,
  valueFormatter = (v: number) => String(v),
  emptyText = "No records available.",
}: {
  items: { label: string; value: number; secondaryText?: string }[];
  centerValue: string | number;
  centerLabel: string;
  valueFormatter?: (v: number) => string;
  emptyText?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div
        className="flex h-44 items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
        style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
      >
        {emptyText}
      </div>
    );
  }

  const total = Math.max(
    1,
    items.reduce((acc, i) => acc + i.value, 0)
  );
  const size = 152;
  const strokeW = 20;
  const radius = (size - strokeW) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative flex shrink-0 items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--ps-surface-muted)"
            strokeWidth={strokeW}
          />
          {items.map((item, idx) => {
            const pct = item.value / total;
            const dash = pct * circumference;
            const offset = -cumulativeOffset;
            cumulativeOffset += dash;
            return (
              <circle
                key={item.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={DONUT_PALETTE[idx % DONUT_PALETTE.length]}
                strokeWidth={strokeW}
                strokeDasharray={`${Math.max(0, dash - 2)} ${circumference}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className="text-lg font-bold tracking-tight tabular-nums"
            style={{ color: "var(--ps-text-primary)" }}
          >
            {centerValue}
          </span>
          <span className="text-[10px] font-medium" style={{ color: "var(--ps-text-secondary)" }}>
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2 text-xs">
        {items.map((item, idx) => {
          const pct = Math.round((item.value / total) * 100);
          return (
            <div key={item.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: DONUT_PALETTE[idx % DONUT_PALETTE.length] }}
                />
                <span className="truncate font-medium" style={{ color: "var(--ps-text-primary)" }}>
                  {item.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                  {item.secondaryText ?? valueFormatter(item.value)}
                </span>
                <span className="w-9 text-right font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const COUNTRY_PINS: Record<string, { x: number; y: number; name: string }> = {
  US: { x: 86, y: 74, name: "United States" },
  CA: { x: 78, y: 48, name: "Canada" },
  UK: { x: 174, y: 48, name: "United Kingdom" },
  IE: { x: 164, y: 52, name: "Ireland" },
  AE: { x: 226, y: 92, name: "UAE (Dubai/Abu Dhabi)" },
  AU: { x: 306, y: 142, name: "Australia" },
  DE: { x: 186, y: 54, name: "Germany" },
};

export function GlobalCountryDistribution({
  items,
  emptyText = "No country records in selected filter.",
}: {
  items: { countryCode: string; count: number }[];
  emptyText?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div
        className="flex h-44 items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
        style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
      >
        {emptyText}
      </div>
    );
  }

  const total = Math.max(
    1,
    items.reduce((acc, c) => acc + c.count, 0)
  );
  const activeCodes = new Set(items.filter((i) => i.count > 0).map((i) => i.countryCode));

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-5 items-center">
      {/* Stylized World Continent Silhouette */}
      <div className="sm:col-span-3">
        <svg viewBox="0 0 360 185" className="w-full h-auto" aria-label="Global student destination map">
          {/* North America */}
          <path
            d="M35,34 L108,24 L126,46 L104,74 L76,94 L54,82 L38,54 Z"
            fill="var(--ps-surface-muted)"
            stroke="var(--ps-border)"
            strokeWidth="1"
          />
          {/* South America */}
          <path
            d="M84,102 L114,106 L124,138 L104,170 L88,154 L80,124 Z"
            fill="var(--ps-surface-muted)"
            stroke="var(--ps-border)"
            strokeWidth="1"
          />
          {/* Europe */}
          <path
            d="M156,36 L208,32 L214,62 L176,68 L156,56 Z"
            fill="var(--ps-surface-muted)"
            stroke="var(--ps-border)"
            strokeWidth="1"
          />
          {/* Africa */}
          <path
            d="M162,74 L208,74 L218,108 L194,148 L174,140 L158,102 Z"
            fill="var(--ps-surface-muted)"
            stroke="var(--ps-border)"
            strokeWidth="1"
          />
          {/* Asia / Middle East */}
          <path
            d="M214,34 L314,38 L322,82 L276,104 L236,96 L216,74 Z"
            fill="var(--ps-surface-muted)"
            stroke="var(--ps-border)"
            strokeWidth="1"
          />
          {/* Australia */}
          <path
            d="M282,124 L326,122 L334,154 L302,162 L280,146 Z"
            fill="var(--ps-surface-muted)"
            stroke="var(--ps-border)"
            strokeWidth="1"
          />

          {Object.entries(COUNTRY_PINS).map(([code, pin]) => {
            const isActive = activeCodes.has(code);
            return (
              <g key={code}>
                {isActive && (
                  <circle cx={pin.x} cy={pin.y} r="9" fill="#3B82F6" opacity="0.22" />
                )}
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={isActive ? 4 : 2.5}
                  fill={isActive ? "#C7A75E" : "var(--ps-text-muted)"}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sm:col-span-2 space-y-2.5 text-xs">
        {items.slice(0, 5).map((item, idx) => {
          const pct = Math.round((item.count / total) * 100);
          const meta = COUNTRY_PINS[item.countryCode];
          return (
            <div key={item.countryCode} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium" style={{ color: "var(--ps-text-primary)" }}>
                  {meta?.name || (item.countryCode === "UNDECIDED" ? "Undecided" : item.countryCode)}
                </span>
                <span className="shrink-0 font-semibold tabular-nums" style={{ color: "var(--ps-text-secondary)" }}>
                  {pct}%
                </span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--ps-surface-muted)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(item.count > 0 ? 6 : 0, pct)}%`,
                    backgroundColor: DONUT_PALETTE[idx % DONUT_PALETTE.length],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PathwayProgressBars({
  steps,
}: {
  steps: { label: string; count: number; total: number }[];
}) {
  const colors = ["#2563EB", "#0EA5E9", "#6366F1", "#10B981", "#C7A75E"];

  return (
    <div className="space-y-3.5 text-xs">
      {steps.map((step, idx) => {
        const denom = Math.max(1, step.total);
        const pct = Math.min(100, Math.round((step.count / denom) * 100));
        return (
          <div key={step.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium" style={{ color: "var(--ps-text-primary)" }}>
                {step.label}
              </span>
              <span className="tabular-nums font-semibold" style={{ color: "var(--ps-text-secondary)" }}>
                {step.count.toLocaleString("en-IN")} ({pct}%)
              </span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--ps-surface-muted)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(step.count > 0 ? 4 : 0, pct)}%`,
                  backgroundColor: colors[idx % colors.length],
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AreaTrendChart({
  data,
  color = "#2563EB",
  fillColor = "rgba(37, 99, 235, 0.16)",
  valueFormatter = (v: number) => String(v),
  emptyText = "No real records in selected date window yet.",
}: {
  data: { label: string; value: number }[];
  color?: string;
  fillColor?: string;
  valueFormatter?: (value: number) => string;
  emptyText?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div
        className="flex h-44 items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
        style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
      >
        {emptyText}
      </div>
    );
  }

  const width = 520;
  const height = 160;
  const padX = 18;
  const padY = 18;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.value / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x},${height - padY} L${points[0].x},${height - padY} Z`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full overflow-visible">
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="var(--ps-border)"
        />
        <path d={areaPath} fill={fillColor} />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        {points.map((pt, idx) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === idx ? 5.5 : 3.5}
              fill={color}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          </g>
        ))}
      </svg>

      {hoveredIdx !== null && points[hoveredIdx] && (
        <div
          className="mt-1 flex items-center justify-between rounded-lg border px-3 py-1.5 text-[11px]"
          style={{
            backgroundColor: "var(--ps-surface-muted)",
            borderColor: "var(--ps-border)",
            color: "var(--ps-text-primary)",
          }}
        >
          <span>{points[hoveredIdx].label}</span>
          <strong style={{ color: "var(--ps-accent)" }}>{valueFormatter(points[hoveredIdx].value)}</strong>
        </div>
      )}

      <div
        className="mt-2 flex items-center justify-between text-[10px]"
        style={{ color: "var(--ps-text-muted)" }}
      >
        <span>{data[0]?.label}</span>
        {data.length > 2 && <span>{data[Math.floor(data.length / 2)]?.label}</span>}
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function HorizontalFunnelChart({
  steps,
}: {
  steps: { stage: string; count: number }[];
}) {
  const max = Math.max(1, ...steps.map((s) => s.count));
  const palette = ["#142D4C", "#2563EB", "#B89A58", "#059669"];

  return (
    <div className="space-y-3">
      {steps.map((s, idx) => {
        const pct = Math.round((s.count / max) * 100);
        return (
          <div key={s.stage} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium" style={{ color: "var(--ps-text-secondary)" }}>
                {s.stage}
              </span>
              <span className="font-semibold tabular-nums" style={{ color: "var(--ps-text-primary)" }}>
                {s.count}
              </span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--ps-surface-muted)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(s.count > 0 ? 4 : 0, pct)}%`,
                  backgroundColor: palette[idx % palette.length],
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BarDistributionChart({
  items,
  barColor = "#2563EB",
  emptyText = "No records available.",
}: {
  items: { label: string; value: number; displayValue?: string }[];
  barColor?: string;
  emptyText?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div
        className="flex h-36 items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
        style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
      >
        {emptyText}
      </div>
    );
  }

  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-2.5 text-xs">
      {items.map((item) => {
        const widthPct = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium" style={{ color: "var(--ps-text-secondary)" }}>
                {item.label}
              </span>
              <span className="shrink-0 font-semibold tabular-nums" style={{ color: "var(--ps-text-primary)" }}>
                {item.displayValue ?? item.value}
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--ps-surface-muted)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(item.value > 0 ? 4 : 0, widthPct)}%`,
                  backgroundColor: barColor,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
