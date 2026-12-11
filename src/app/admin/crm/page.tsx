"use client";

import React from "react";
import { PageShell } from "@/components/PageShell";
import { Crm360View } from "@/components/admin/Crm360View";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function AdminCrmPage() {
  return (
    <PageShell
      currentPath="/admin/crm/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Admin Portal", path: "/admin/" },
        { name: "Student CRM 360°", path: "/admin/crm/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-10 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="admin">
          <Crm360View />
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
