"use client";

import React from "react";
import { PageShell } from "@/components/PageShell";
import { RevenueCommandCentreView } from "@/components/admin/RevenueCommandCentreView";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function AdminRevenuePage() {
  return (
    <PageShell
      currentPath="/admin/revenue/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Admin Portal", path: "/admin/" },
        { name: "Revenue Command Centre", path: "/admin/revenue/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-10 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="admin">
          <RevenueCommandCentreView />
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
