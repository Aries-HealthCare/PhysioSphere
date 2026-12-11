"use client";

import React, { useState } from "react";

export function AreaTrendChart({
  data,
  color = "#163D73",
  fillColor = "rgba(56, 189, 248, 0.16)",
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
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-300/40 px-4 text-center text-xs text-slate-400">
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
          stroke="currentColor"
          strokeOpacity="0.14"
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
        <div className="mt-1 flex items-center justify-between rounded-lg border border-slate-200/30 bg-[#071426] px-3 py-1.5 text-[11px] text-white">
          <span>{points[hoveredIdx].label}</span>
          <strong className="text-[#FFE5A0]">{valueFormatter(points[hoveredIdx].value)}</strong>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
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
  const palette = ["#163D73", "#0284C7", "#D4AF37", "#059669"];

  return (
    <div className="space-y-3">
      {steps.map((s, idx) => {
        const pct = Math.round((s.count / max) * 100);
        return (
          <div key={s.stage} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">{s.stage}</span>
              <span className="font-semibold tabular-nums text-white">{s.count}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-500/15">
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
  barColor = "#0284C7",
  emptyText = "No records available.",
}: {
  items: { label: string; value: number; displayValue?: string }[];
  barColor?: string;
  emptyText?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300/40 px-4 text-center text-xs text-slate-400">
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
              <span className="truncate font-medium text-slate-300">{item.label}</span>
              <span className="shrink-0 font-semibold tabular-nums text-white">
                {item.displayValue ?? item.value}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-500/15">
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
