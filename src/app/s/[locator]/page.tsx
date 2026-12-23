"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api_request } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";

/** Where a site QR code lands: finds the site, then opens recording (operatives) or the site page (everyone else). */
export default function SiteQrPage() {
  const params = useParams<{ locator?: string }>();
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);
  const role = useAppSelector((state) => state.auth.user?.role);
  const [problem, setProblem] = useState<string | null>(null);
  const locator = params?.locator ?? "";

  useEffect(() => {
    if (!token || !locator) return;
    let active = true;
    api_request<{ site: { site_id: string } }>(`/api/sites/qr/${encodeURIComponent(locator)}`, { token })
      .then(({ site }) => {
        if (active)
          router.replace(role === "operator" || !role ? `/operative/record?site=${site.site_id}` : `/${role}/sites/${site.site_id}`);
      })
      .catch((error) => {
        if (active)
          setProblem(
            error instanceof ApiError && error.status === 404
              ? "This QR code isn't for a site in your workspace."
              : "We couldn't open this site. Please try again.",
          );
      });
    return () => {
      active = false;
    };
  }, [token, locator, role, router]);

  if (!token)
    return (
      <main style={{ padding: 32, maxWidth: 480, margin: "0 auto" }}>
        <p>Sign in first, then scan the code again.</p>
        <Link href="/login">Sign in</Link>
      </main>
    );
  return (
    <main style={{ padding: 32, maxWidth: 480, margin: "0 auto" }}>
      {problem ? <p role="alert">{problem}</p> : <p role="status">Opening your site…</p>}
    </main>
  );
}
