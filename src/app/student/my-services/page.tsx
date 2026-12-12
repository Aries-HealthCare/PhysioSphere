"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { MyServicesView } from "@/components/student/MyServicesView";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";

export default function StudentMyServicesPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="My Services & Deliverables"
        subtitle="Track purchased licensing assistance, examination credits, delivery deadlines, and renewals"
      >
        <MyServicesView />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
