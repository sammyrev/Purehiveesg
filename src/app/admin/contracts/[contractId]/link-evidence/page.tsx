"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import EvidenceMapping, { evidenceMappingTarget } from "@/components/EvidenceMapping";

/** Opened from the Link button on a contract's Missing evidence tab: ?requirement=2.1&day=3 picks the gap. */
function LinkEvidence() {
  const params = useParams<{ contractId?: string }>();
  const search = useSearchParams();
  const initial = evidenceMappingTarget(search.get("requirement") ?? "", Number(search.get("day"))) ?? undefined;
  const contract_id = params?.contractId ?? "MF-2025-014";

  return <EvidenceMapping role="admin" mode="link" initial={initial} backHref={`/admin/contracts/${contract_id}?tab=missing-evidence`} />;
}

export default function LinkEvidencePage() {
  return <Suspense fallback={null}><LinkEvidence /></Suspense>;
}
