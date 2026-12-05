import { GULF_PATHWAY_DETAILS } from "@/data/pathwayDetailsGulf";
import { GLOBAL_PATHWAY_DETAILS } from "@/data/pathwayDetailsGlobal";
import type { PathwayDetail } from "@/data/pathwayDetailsTypes";

export type { PathwayDetail, OfficialAuthorityLink, PathwayFaq } from "@/data/pathwayDetailsTypes";

export const PATHWAY_DETAILS_MAP: Record<string, PathwayDetail> = {
  ...GULF_PATHWAY_DETAILS,
  ...GLOBAL_PATHWAY_DETAILS,
};

export const ALL_PATHWAY_DETAILS: PathwayDetail[] = [
  PATHWAY_DETAILS_MAP.dha,
  PATHWAY_DETAILS_MAP.doh,
  PATHWAY_DETAILS_MAP.moh,
  PATHWAY_DETAILS_MAP.npte,
  PATHWAY_DETAILS_MAP.cpte,
  PATHWAY_DETAILS_MAP.apc,
  PATHWAY_DETAILS_MAP.hcpc,
  PATHWAY_DETAILS_MAP.coru,
  PATHWAY_DETAILS_MAP.germany,
];

export function getPathwayDetailById(id: string): PathwayDetail {
  return PATHWAY_DETAILS_MAP[id] ?? PATHWAY_DETAILS_MAP.dha;
}
