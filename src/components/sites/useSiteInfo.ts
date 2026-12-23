"use client";

import { useResource } from "@/store/useResource";
import type { ApiSiteDetail } from "./siteTypes";

/** The site named in the page address, for the header every site page shares. */
export function useSiteInfo(site_id: string | null) {
  const detail = useResource<{ site: ApiSiteDetail }>(`site:${site_id}`, site_id ? `/api/sites/${site_id}` : null);
  const site = detail.data?.site ?? null;
  return { site, name: site?.name ?? "", address: site?.address ?? "", client_name: site?.client?.name ?? "—", active: site?.status !== "archived", loading: detail.loading && !detail.data };
}
