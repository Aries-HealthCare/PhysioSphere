"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  requiredAccountType: "student" | "admin";
  children: React.ReactNode;
}

export function ProtectedRoute({
  requiredAccountType,
  children,
}: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace(`/login/?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (user && user.accountType !== requiredAccountType) {
      router.replace(user.accountType === "admin" ? "/admin/" : "/student/");
    }
  }, [isAuthenticated, loading, requiredAccountType, router, user]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-300">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
        <p className="text-sm">Verifying your secure session…</p>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.accountType !== requiredAccountType) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-300">
        <ShieldAlert className="h-8 w-8 text-[#D4AF37]" />
        <p className="text-sm">Redirecting to authorized portal…</p>
      </div>
    );
  }

  return <>{children}</>;
}
