"use client";

import React from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { TopicPracticeView } from "@/components/student/TopicPracticeView";

export default function StudentTopicsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Topic-wise Preparation"
        subtitle="Targeted physiotherapy clinical domain practice & question bookmarks"
      >
        <TopicPracticeView />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
