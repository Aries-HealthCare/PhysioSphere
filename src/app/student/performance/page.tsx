"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PerformanceReadinessView } from "@/components/student/PerformanceReadinessView";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";

export default function StudentPerformancePage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="My Performance & Readiness"
        subtitle="Authentic vs training analytics, weak-topic radar, and internal readiness evaluation"
      >
        <PerformanceReadinessView />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
