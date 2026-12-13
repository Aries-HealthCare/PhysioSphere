"use client";

import React from "react";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useTheme, type ThemePreference } from "@/context/ThemeContext";

export function PortalCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`ps-card rounded-2xl p-5 ${className}`}>{children}</div>;
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-bold tracking-tight" style={{ color: "var(--ps-text-primary)" }}>
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-xs" style={{ color: "var(--ps-text-secondary)" }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function TabsBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: T; label: string; badge?: string | number }[];
  active: T;
  onChange: (key: T) => void;
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 rounded-xl border p-1"
      style={{ backgroundColor: "var(--ps-surface-muted)", borderColor: "var(--ps-border)" }}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
            style={
              isActive
                ? {
                    backgroundColor: "var(--ps-surface)",
                    color: "var(--ps-text-primary)",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                  }
                : {
                    color: "var(--ps-text-secondary)",
                  }
            }
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--ps-accent-soft)",
                  color: "var(--ps-accent)",
                }}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search records...",
  children,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="ps-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
      <div className="relative min-w-[220px] flex-1 max-w-md">
        <Search
          className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5"
          style={{ color: "var(--ps-text-muted)" }}
        />
        <input
          type="search"
          name="portal-filter-search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="ps-input w-full rounded-xl py-2 pr-3 pl-9 text-xs"
        />
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 text-xs">{children}</div>}
    </div>
  );
}

export function DateRangeSelector({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <div className="relative inline-flex items-center">
      <Calendar
        className="pointer-events-none absolute left-3 h-3.5 w-3.5"
        style={{ color: "var(--ps-text-secondary)" }}
      />
      <select
        name="date-range-select"
        aria-label="Select date range"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ps-input rounded-xl py-2 pr-3 pl-8 text-xs font-semibold"
      >
        {options.map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-3 text-xs" style={{ color: "var(--ps-text-secondary)" }}>
      <span>
        Page <strong style={{ color: "var(--ps-text-primary)" }}>{page}</strong> of {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center"
      style={{ borderColor: "var(--ps-border)" }}
    >
      <div
        className="flex h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: "var(--ps-surface-muted)", color: "var(--ps-text-secondary)" }}
      >
        <Inbox className="h-5 w-5" />
      </div>
      <p className="mt-3 text-sm font-semibold" style={{ color: "var(--ps-text-primary)" }}>
        {title}
      </p>
      <p className="mt-1 max-w-md text-xs" style={{ color: "var(--ps-text-secondary)" }}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs"
      style={{
        backgroundColor: "var(--ps-badge-rose-bg)",
        borderColor: "var(--ps-badge-rose-border)",
        color: "var(--ps-badge-rose-text)",
      }}
    >
      <div className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="ps-btn-secondary rounded-lg px-3 py-1 font-semibold"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2.5 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-10 rounded-xl"
          style={{ backgroundColor: "var(--ps-surface-muted)" }}
        />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="ps-card rounded-2xl p-5 animate-pulse space-y-3">
      <div className="h-4 w-1/3 rounded" style={{ backgroundColor: "var(--ps-surface-muted)" }} />
      <div className="h-8 w-1/2 rounded" style={{ backgroundColor: "var(--ps-surface-muted)" }} />
      <div className="h-3 w-2/3 rounded" style={{ backgroundColor: "var(--ps-surface-muted)" }} />
    </div>
  );
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />
      <div
        className="ps-card relative z-10 w-full max-w-lg rounded-2xl p-6 shadow-2xl"
        style={{ backgroundColor: "var(--ps-surface)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold" style={{ color: "var(--ps-text-primary)" }}>
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 hover:opacity-80"
            style={{ color: "var(--ps-text-secondary)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function ThemeSwitcherPill({ compact = false }: { compact?: boolean }) {
  const { themePreference, setThemePreference } = useTheme();
  const options: { key: ThemePreference; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "light", label: "Light", Icon: Sun },
    { key: "dark", label: "Dark", Icon: Moon },
    { key: "system", label: "Auto", Icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center rounded-xl border p-0.5"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.06)",
        borderColor: "rgba(255, 255, 255, 0.14)",
      }}
    >
      {options.map(({ key, label, Icon }) => {
        const active = themePreference === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setThemePreference(key)}
            aria-pressed={active}
            title={`Switch to ${label} theme`}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
              active
                ? "bg-[#C7A75E] text-[#101B2B]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Icon className="h-3 w-3" />
            {!compact && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
