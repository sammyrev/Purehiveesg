"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** WHAT: the old mock requirement screen; the real one is the requirement page under each site. */
export default function RequirementRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin/contracts");
  }, [router]);
  return <p role="status" style={{ padding: 24 }}>Opening contracts…</p>;
}
