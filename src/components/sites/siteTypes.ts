/** What the sites API returns, as the site screens use it. */
export type ApiSiteRow = {
  site_id: string;
  name: string;
  address: string;
  site_type: string | null;
  status: "active" | "archived";
  location_status: string;
  timezone: string;
  client: { client_id: string; name: string } | null;
  supervisors: { user_id: string; full_name: string }[];
  operative_count: number;
};

export type ApiSiteDetail = ApiSiteRow & {
  access_notes: string | null;
  qr_locator: string;
  location: { version: number; radius_m: number; timezone: string; latitude?: number; longitude?: number } | null;
  team: { user_id: string; role: "supervisor" | "operator"; full_name: string }[];
  next_actions: string[];
};

export type ApiRequirementVersion = {
  version: number;
  wording: string;
  category: string | null;
  cadence: string;
  scope: string;
  occurrences_per_period: number;
  weekdays: number[] | null;
  proof_types: string[];
  min_photos: number;
  applicable_site_ids: string[] | null;
  target_percent: number;
  sla_hours: number | null;
  effective_from: string;
  effective_to: string | null;
};

export type ApiRequirementRow = { requirement_id: string; reference: string; current: ApiRequirementVersion | null };

export type ApiContractRow = { contract_id: string; reference: string; name: string; status: string; target_percent: number; client: { name: string } | null };

export type ApiTotals = { required: number; verified: number; pending: number; missing: number; coverage_percent: number | null; state: string };

export type ApiCoverage = { totals: ApiTotals & { meets_target: boolean | null }; by_requirement: Record<string, ApiTotals>; by_site?: Record<string, ApiTotals> };

/** "2 open" style label for coverage numbers. */
export const percent_label = (value: number | null | undefined): string => (value === null || value === undefined ? "—" : `${value}%`);

/** Which colour band a coverage percentage sits in. */
export const coverage_tone = (value: number | null | undefined): "success" | "warning" | "danger" | "none" =>
  value === null || value === undefined ? "none" : value >= 90 ? "success" : value < 75 ? "danger" : "warning";
