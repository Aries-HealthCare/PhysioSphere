"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentDashboardView } from "@/components/student/StudentDashboardView";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";

export default function StudentDashboardPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="My Dashboard"
        subtitle="Personalised international physiotherapy licensing & examination command workspace"
      >
        <StudentDashboardView />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
