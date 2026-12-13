"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-2xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  widthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <aside
        className={`relative z-10 flex h-full w-full ${widthClass} flex-col border-l shadow-2xl`}
        style={{
          backgroundColor: "var(--ps-surface, #FFFFFF)",
          borderColor: "var(--ps-border, #E2E8F0)",
          color: "var(--ps-text-primary, #182638)",
        }}
      >
        <header
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{
            backgroundColor: "var(--ps-header-bg, #FFFFFF)",
            borderColor: "var(--ps-border, #E2E8F0)",
          }}
        >
          <div className="min-w-0">
            <h2
              className="truncate text-lg font-bold"
              style={{ color: "var(--ps-text-primary, #182638)" }}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                className="mt-0.5 truncate text-xs"
                style={{ color: "var(--ps-text-secondary, #66758A)" }}
              >
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg border p-1.5 transition-colors"
            style={{
              borderColor: "var(--ps-border, #E2E8F0)",
              color: "var(--ps-text-secondary, #66758A)",
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {footer && (
          <footer
            className="border-t px-6 py-4"
            style={{
              backgroundColor: "var(--ps-surface-muted, #EEF2F7)",
              borderColor: "var(--ps-border, #E2E8F0)",
            }}
          >
            {footer}
          </footer>
        )}
      </aside>
    </div>
  );
}
