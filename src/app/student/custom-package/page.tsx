"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CustomPackageBuilderView } from "@/components/student/CustomPackageBuilderView";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";

export default function StudentCustomPackagePage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Build Custom Package"
        subtitle="Combine eligible standalone services, mocks, or coaching with transparent server-verified pricing"
      >
        <CustomPackageBuilderView />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
