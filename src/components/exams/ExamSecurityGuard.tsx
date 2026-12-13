"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EyeOff, Maximize2, ShieldCheck } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

export type ExamSecurityEventType =
  | "tab_switch"
  | "window_blur"
  | "fullscreen_exit"
  | "copy_attempt"
  | "cut_attempt"
  | "paste_attempt"
  | "context_menu"
  | "print_attempt"
  | "screenshot_shortcut";

interface ExamSecurityGuardProps {
  attemptId: string;
  attemptCode: string;
  studentId: string;
  sessionToken: string;
  children: React.ReactNode;
}

export function ExamSecurityGuard({
  attemptId,
  attemptCode,
  studentId,
  sessionToken,
  children,
}: ExamSecurityGuardProps) {
  const [eventCount, setEventCount] = useState(0);
  const [flagged, setFlagged] = useState(false);
  const [focusShieldActive, setFocusShieldActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lastGuardNotice, setLastGuardNotice] = useState<string | null>(null);
  const [timestampLabel, setTimestampLabel] = useState(() =>
    new Date().toISOString().slice(0, 19).replace("T", " ")
  );

  const reportEvent = useCallback(
    async (eventType: ExamSecurityEventType, detail: string) => {
      setEventCount((c) => c + 1);
      setLastGuardNotice(`Protected Action (${eventType.replace(/_/g, " ")})`);
      try {
        const res = await apiClient.post<{
          warningCount: number;
          flaggedForReview: boolean;
        }>(`/exam-attempts/${encodeURIComponent(attemptId)}/security-event`, {
          sessionToken,
          eventType,
          detail,
        });
        setEventCount(res.warningCount);
        setFlagged(res.flaggedForReview);
      } catch {
        // Telemetry failure must never interrupt active candidate exam progress
      }
    },
    [attemptId, sessionToken]
  );

  useEffect(() => {
    const clock = setInterval(() => {
      setTimestampLabel(new Date().toISOString().slice(0, 19).replace("T", " "));
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        setFocusShieldActive(true);
        void reportEvent("tab_switch", "Browser tab became hidden during active exam");
      }
    };

    const onWindowBlur = () => {
      setFocusShieldActive(true);
      void reportEvent("window_blur", "Browser window lost focus");
    };

    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active && document.fullscreenEnabled) {
        void reportEvent("fullscreen_exit", "Exited fullscreen examination mode");
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && (key === "p" || key === "s" || key === "u")) {
        e.preventDefault();
        void reportEvent("print_attempt", `Blocked shortcut Mod+${key.toUpperCase()}`);
      } else if (e.key === "PrintScreen" || (mod && e.shiftKey && ["s", "3", "4", "5"].includes(key))) {
        e.preventDefault();
        void reportEvent("screenshot_shortcut", "Blocked capture shortcut");
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [reportEvent]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore unsupported fullscreen requests
    }
  };

  const sessionShort = sessionToken.slice(0, 8).toUpperCase();
  const watermarkText = `PhysioSphere Protected Practice · ${studentId || "CANDIDATE"} · ${attemptCode} · ${sessionShort} · ${timestampLabel} UTC`;

  return (
    <div
      className="relative min-h-screen select-none"
      onContextMenu={(e) => {
        e.preventDefault();
        void reportEvent("context_menu", "Right-click disabled during active mock exam");
      }}
      onCopy={(e) => {
        e.preventDefault();
        void reportEvent("copy_attempt", "Copy disabled during active mock exam");
      }}
      onCut={(e) => {
        e.preventDefault();
        void reportEvent("cut_attempt", "Cut disabled during active mock exam");
      }}
      onDragStart={(e) => {
        e.preventDefault();
      }}
      onPaste={(e) => {
        const target = e.target as HTMLElement | null;
        if (!target?.closest('[data-exam-notes="true"]')) {
          e.preventDefault();
          void reportEvent("paste_attempt", "Paste restricted outside scratchpad notes");
        }
      }}
    >
      <style>{`
        @media print {
          .ps-exam-protected-body { display: none !important; }
          .ps-exam-print-block { display: flex !important; }
        }
      `}</style>

      {/* Print blocker fallback */}
      <div className="ps-exam-print-block hidden min-h-screen items-center justify-center p-8 text-center">
        <p className="text-sm font-semibold text-slate-900">
          PhysioSphere Practice Simulation content is copyrighted and protected from printing or export.
        </p>
      </div>

      {/* Discreet Protected Examination Status Strip */}
      <div className="ps-exam-protected-body relative">
        <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 bg-[#0F233D] px-4 py-1.5 text-[11px] text-slate-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C7AA68]" />
            <span className="font-semibold">PhysioSphere Practice Simulation (Protected IP)</span>
            <span className="text-slate-400 hidden sm:inline">
              · {attemptCode} · Session {sessionShort}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {lastGuardNotice && (
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">
                {lastGuardNotice}
              </span>
            )}
            <span className="text-slate-300">
              Integrity Events Logged: <strong>{eventCount}</strong>
              {flagged ? " (Under Review)" : ""}
            </span>
            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-0.5 text-[10px] font-semibold hover:bg-white/10"
            >
              <Maximize2 className="h-3 w-3" />
              <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
            </button>
          </div>
        </div>

        {/* Non-obstructive dynamic translucent watermark overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none opacity-[0.065]"
        >
          <div className="grid h-full w-full grid-cols-2 gap-12 -rotate-12 scale-125 p-8">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-center text-center font-mono text-xs font-bold tracking-wider text-slate-700 dark:text-slate-200"
              >
                {watermarkText}
              </div>
            ))}
          </div>
        </div>

        {/* Privacy curtain when browser tab/window loses focus */}
        {focusShieldActive && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-6 text-center text-white">
            <div className="max-w-md rounded-2xl border border-white/15 bg-[#101B2B] p-6 space-y-3 shadow-2xl">
              <EyeOff className="mx-auto h-9 w-9 text-[#C7AA68]" />
              <h2 className="text-base font-bold">Examination Shield Activated</h2>
              <p className="text-xs text-slate-300">
                Browser focus moved away from your active PhysioSphere Practice Simulation. Your
                answers remain safely autosaved, and this focus shift has been logged neutrally.
              </p>
              <button
                type="button"
                onClick={() => setFocusShieldActive(false)}
                className="w-full rounded-xl bg-[#C7AA68] px-4 py-2 text-xs font-semibold text-[#0F233D]"
              >
                Resume Protected Examination
              </button>
            </div>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
