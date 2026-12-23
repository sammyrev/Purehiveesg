"use client";

import { useResource } from "@/store/useResource";
import type { ApiContractRow, ApiCoverage } from "./siteTypes";

export type ContractCoverage = { contract: ApiContractRow; coverage: ApiCoverage };

const iso = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Month-to-date coverage of every active contract (limited to one site when given), in one request that goes through the shared cache. */
export function useContractCoverage(site_id?: string | null) {
  const today = new Date();
  const query = `from=${iso(new Date(today.getFullYear(), today.getMonth(), 1))}&to=${iso(today)}${site_id ? `&site_id=${site_id}` : ""}`;
  const summary = useResource<{ items: ContractCoverage[] }>(`coverage:summary:${site_id ?? "all"}:${query}`, `/api/dashboard/coverage?${query}`);
  const rows = summary.data?.items ?? [];
  return { contracts: rows.map((row) => row.contract), rows, ready: summary.data !== null };
}

/** Adds up verified and required across contracts, optionally for one site. Returns null when nothing is required. */
export const combined_percent = (rows: ContractCoverage[], site_id?: string): { verified: number; required: number; percent: number | null } => {
  const totals = rows.map((row) => (site_id ? row.coverage.by_site?.[site_id] : row.coverage.totals));
  const verified = totals.reduce((sum, t) => sum + (t?.verified ?? 0), 0);
  const required = totals.reduce((sum, t) => sum + (t?.required ?? 0), 0);
  return { verified, required, percent: required === 0 ? null : Math.round((verified / required) * 1000) / 10 };
};
