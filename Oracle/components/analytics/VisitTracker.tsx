"use client";

// =============================================================================
// Oracle — Visit Tracker Component
// =============================================================================
// Komponen tanpa output visual: menembak beacon analytics sekali per sesi per
// pathname (logika di lib/analytics/visit-tracker). Dipasang di layout root;
// untuk Aether, salin komponen ini beserta util-nya dan render dengan
// site="AETHER".

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackVisit, type TrackableSite } from "@/lib/analytics/visit-tracker";

export function VisitTracker({ site }: { site: TrackableSite }) {
  const pathname = usePathname();

  useEffect(() => {
    trackVisit(site, pathname ?? "/");
  }, [site, pathname]);

  return null;
}
