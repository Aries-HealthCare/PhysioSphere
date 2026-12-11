"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PathwayBuilderFlow } from "@/components/admin/PathwayBuilderFlow";

export default function AdminPathwaysPage() {
  return (
    <PageShell
      currentPath="/admin/pathways/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Admin Portal", path: "/admin/" },
        { name: "Pathway Builder", path: "/admin/pathways/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-12 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="admin">
          <div className="mx-auto max-w-6xl space-y-6">
            <Link
              href="/admin/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Admin Portal</span>
            </Link>
            <PathwayBuilderFlow />
          </div>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
