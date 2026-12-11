"use client";

import React from "react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PerformanceReadinessView } from "@/components/student/PerformanceReadinessView";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";

export default function StudentPerformancePage() {
  return (
    <PageShell
      currentPath="/student/performance/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "My Performance", path: "/student/performance/" },
      ]}
    >
      <section className="stage-sapphire-dark min-h-[70vh]">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <PerformanceReadinessView />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
