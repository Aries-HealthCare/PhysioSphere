"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePreference: (pref: ThemePreference) => void;
  cycleTheme: () => void;
}

const STORAGE_KEY = "physiosphere_portal_theme";

const ThemeContext = createContext<ThemeContextValue>({
  themePreference: "light",
  resolvedTheme: "light",
  setThemePreference: () => {},
  cycleTheme: () => {},
});

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function normalizeStoredTheme(raw: string | null): ThemePreference | null {
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  // Migrate legacy Module 01-03 values cleanly
  if (raw === "platinum") return "light";
  if (raw === "obsidian") return "dark";
  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>("light");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    setSystemTheme(resolveSystemTheme());
    try {
      const stored = normalizeStoredTheme(
        window.localStorage.getItem(STORAGE_KEY) ||
          window.localStorage.getItem("physiosphere_admin_theme")
      );
      if (stored) {
        setThemePreferenceState(stored);
      }
    } catch {
      // Ignore storage access errors in SSR/tests
    }

    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = (e: MediaQueryListEvent) => {
        setSystemTheme(e.matches ? "dark" : "light");
      };
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  const resolvedTheme: ResolvedTheme =
    themePreference === "system" ? systemTheme : themePreference;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-portal-theme", resolvedTheme);
    }
  }, [resolvedTheme]);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    setThemePreferenceState(pref);
    try {
      window.localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setThemePreferenceState((prev) => {
      const next: ThemePreference =
        prev === "light" ? "dark" : prev === "dark" ? "system" : "light";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{ themePreference, resolvedTheme, setThemePreference, cycleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
