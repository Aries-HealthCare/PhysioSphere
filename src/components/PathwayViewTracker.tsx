"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export function PathwayViewTracker({ pathwayCode }: { pathwayCode: string }) {
  useEffect(() => {
    trackEvent("pathway_view", { pathway: pathwayCode });
  }, [pathwayCode]);

  return null;
}
