"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import EvidenceMapping from "@/components/EvidenceMapping";

/** Opened from the Link button on a contract's Missing evidence tab: ?gap=<occurrence_key> picks the gap. */
function LinkEvidence() {
  const params = useParams<{ contractId?: string }>();
  const search = useSearchParams();
  const contract_id = params?.contractId ?? "";

  return <EvidenceMapping role="admin" mode="link" contractId={contract_id} gapKey={search.get("gap") ?? undefined} backHref={`/admin/contracts/${contract_id}?tab=missing-evidence`} />;
}

export default function LinkEvidencePage() {
  return <Suspense fallback={null}><LinkEvidence /></Suspense>;
}
