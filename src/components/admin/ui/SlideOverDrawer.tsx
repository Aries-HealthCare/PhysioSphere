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
        className="fixed inset-0 bg-[#071426]/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <aside
        className={`relative z-10 flex h-full w-full ${widthClass} flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#071426] px-6 py-4 text-white">
          <div className="min-w-0">
            <h2 className="truncate font-serif text-lg font-bold text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-xs text-[#FFE5A0]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg border border-white/15 p-1.5 text-slate-200 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {footer && (
          <footer className="border-t border-slate-200 bg-slate-50 px-6 py-4">{footer}</footer>
        )}
      </aside>
    </div>
  );
}
