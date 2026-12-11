"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { Crm360View } from "@/components/admin/Crm360View";

function CrmWithSearch() {
  const params = useSearchParams();
  const initialSearch = params.get("search") || "";
  return <Crm360View initialSearch={initialSearch} />;
}

export default function AdminCrmPage() {
  return (
    <AdminPortalShell
      title="Student 360° CRM"
      subtitle="Candidate Dossiers, Guidance Notes, Confidential Internal Notes & Timeline"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading Student CRM...</div>}>
        <CrmWithSearch />
      </Suspense>
    </AdminPortalShell>
  );
}
