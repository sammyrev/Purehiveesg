"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

/** WHAT: the old mock requirements step; sends people to the real contract page, where requirements are added. */
function Redirect() {
  const router = useRouter();
  const contract = useSearchParams().get("contract");
  useEffect(() => {
    router.replace(contract ? `/admin/contracts/${contract}` : "/admin/contracts");
  }, [router, contract]);
  return <p role="status" style={{ padding: 24 }}>Opening the contract…</p>;
}

export default function ContractRequirementsRedirectPage() {
  return <Suspense fallback={null}><Redirect /></Suspense>;
}
