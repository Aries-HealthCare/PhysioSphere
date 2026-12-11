"use client";

import React from "react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { RevenueCommandCentreView } from "@/components/admin/RevenueCommandCentreView";

export default function AdminRevenuePage() {
  return (
    <AdminPortalShell
      title="Revenue Command Centre"
      subtitle="₹10,00,000 Monthly Target Ledger & Financial Scenario Calculator"
    >
      <RevenueCommandCentreView />
    </AdminPortalShell>
  );
}
