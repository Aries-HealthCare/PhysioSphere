"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  apiClient,
  getAccessToken,
  refreshSessionSingleFlight,
  setAccessToken,
  setOnSessionExpired,
} from "@/lib/apiClient";

export interface AuthUser {
  id: string;
  email: string;
  accountType: "student" | "admin";
  roleKeys: string[];
  emailVerified: boolean;
  status: string;
  mfaEnabled: boolean;
  mfaRequired: boolean;
  lastLoginAt: string | null;
}

export interface StudentAcademicProfile {
  qualification?: string | null;
  university?: string | null;
  college?: string | null;
  graduationYear?: number | null;
  internshipStatus?: string | null;
  experienceYears?: string | null;
  registrationNumber?: string | null;
  englishTest?: string | null;
  englishScore?: string | null;
}

export interface StudentProfile {
  id: string;
  studentId: string;
  fullName: string;
  age: number;
  gender: string;
  residentialAddress: string;
  addressLine1?: string | null;
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  pinCode?: string | null;
  residentialCountry: string;
  billingCountry?: string | null;
  phoneCountryCode: string;
  phoneNumber: string;
  avatarDataUrl: string | null;
  destinationDecision: "decided" | "not_decided";
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  targetExamCode: string | null;
  targetState?: string | null;
  targetExamDate?: string | null;
  shortlistedCountries?: string[];
  bookmarkedQuestionCodes?: string[];
  primaryGoal?: string | null;
  secondaryGoals?: string[];
  profileVerificationStatus?: string;
  academicVerificationStatus?: string;
  registrationVerificationStatus?: string;
  academicProfile?: StudentAcademicProfile | null;
  marketingConsent?: boolean;
  qrVerificationCode: string;
  firstLoginCompleted: boolean;
  memberSince: string;
}

export interface AdminProfile {
  id: string;
  fullName: string;
  department: string;
  designation: string;
  assignedCountryCodes: string[];
}

export interface AuthSessionPayload {
  accessToken?: string;
  user: AuthUser;
  studentProfile: StudentProfile | null;
  adminProfile: AdminProfile | null;
  permissions: string[];
  redirectTo?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  studentProfile: StudentProfile | null;
  adminProfile: AdminProfile | null;
  permissions: string[];
  loading: boolean;
  isAuthenticated: boolean;
  setSessionFromAuth: (payload: AuthSessionPayload) => void;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_BOOTSTRAP_HINT_KEY = "ps_has_session_hint";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStudentProfile(null);
    setAdminProfile(null);
    setPermissions([]);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(AUTH_BOOTSTRAP_HINT_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const setSessionFromAuth = useCallback((payload: AuthSessionPayload) => {
    if (payload.accessToken) {
      setAccessToken(payload.accessToken);
    }
    setUser(payload.user);
    setStudentProfile(payload.studentProfile);
    setAdminProfile(payload.adminProfile);
    setPermissions(payload.permissions || []);
    setLoading(false);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(AUTH_BOOTSTRAP_HINT_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      if (!getAccessToken()) {
        const refreshed = await refreshSessionSingleFlight<AuthSessionPayload>();
        if (!refreshed) {
          clearAuth();
          return;
        }
        setSessionFromAuth(refreshed);
        return;
      }
      const me = await apiClient.get<AuthSessionPayload>("/auth/me");
      setSessionFromAuth(me);
    } catch {
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [clearAuth, setSessionFromAuth]);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout", undefined, { retryOnUnauthorized: false });
    } catch {
      // Clear local state regardless of network failure
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const logoutAll = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout-all");
    } catch {
      // Clear local state regardless
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  useEffect(() => {
    setOnSessionExpired(() => {
      clearAuth();
    });
    return () => setOnSessionExpired(null);
  }, [clearAuth]);

  useEffect(() => {
    if (typeof window === "undefined") {
      setLoading(false);
      return;
    }

    const pathname = window.location.pathname;
    const isPortalRoute =
      pathname.startsWith("/student") || pathname.startsWith("/admin");
    let hasHint = false;
    try {
      hasHint = window.sessionStorage.getItem(AUTH_BOOTSTRAP_HINT_KEY) === "1";
    } catch {
      hasHint = false;
    }

    if (isPortalRoute || hasHint) {
      void refreshProfile();
    } else {
      setLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined" || !user) {
      return;
    }
    let lastSyncAt = Date.now();
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const pathname = window.location.pathname;
      if (!pathname.startsWith("/student") && !pathname.startsWith("/admin")) return;
      if (Date.now() - lastSyncAt < 20_000) return;
      lastSyncAt = Date.now();
      void refreshProfile();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [user, refreshProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        adminProfile,
        permissions,
        loading,
        isAuthenticated: Boolean(user),
        setSessionFromAuth,
        refreshProfile,
        logout,
        logoutAll,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext);
}
