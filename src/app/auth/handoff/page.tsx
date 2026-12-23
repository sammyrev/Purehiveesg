"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ApiError, api_request } from "@/lib/api";
import { run_in_background } from "@/lib/background";
import { store_token, store_workspace_id } from "@/lib/session";
import { current_subdomain, safe_next_path } from "@/lib/tenant";

/** Lands here from another PureHive address with a one-use code, signs the person in on this workspace's address, then moves on. */
function Handoff() {
  const search = useSearchParams();
  const next = safe_next_path(search.get("next"));
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    const redeem = async () => {
      const code = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("code");
      if (!code) {
        setProblem("That sign-in link is not valid. Please sign in again.");
        return;
      }
      try {
        const data = await api_request<{ token: string; workspace_id: string }>("/api/workspaces/handoff/redeem", {
          method: "POST",
          body: { code, host_slug: current_subdomain() },
          workspace_id: null,
        });
        store_token(data.token);
        store_workspace_id(data.workspace_id);
        window.location.replace(next);
      } catch (error) {
        setProblem(error instanceof ApiError ? error.message : "We couldn't sign you in. Please try again.");
      }
    };
    run_in_background(redeem());
  }, [next]);

  return (
    <main
      style={{
        display: "grid",
        minHeight: "100dvh",
        placeItems: "center",
        padding: 24,
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        color: "#120048",
        textAlign: "center",
      }}
    >
      {problem ? (
        <div>
          <p role="alert">{problem}</p>
          <p>
            <Link href="/login">Go to sign in</Link>
          </p>
        </div>
      ) : (
        <p>Opening your workspace…</p>
      )}
    </main>
  );
}

export default function HandoffPage() {
  return (
    <Suspense fallback={null}>
      <Handoff />
    </Suspense>
  );
}
