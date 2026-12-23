/** Shapes the work API returns, shared by the operator, supervisor and admin screens. */

export type RecordState = "draft" | "pending" | "verified" | "rejected" | "abandoned";

export type ApiRecord = {
  record_id: string;
  site_id: string;
  site_name: string | null;
  activity_id: string | null;
  activity_name: string | null;
  submitter_user_id: string;
  state: RecordState;
  current_revision: number;
  submitted_at: string | null;
  work_date: string;
  contract_id: string | null;
  requirement_id: string | null;
  mapped: boolean;
  gps: { state: string; reason: string | null; unverified: boolean };
  blocker_count: number;
  photo_count: number;
  first_file_url: string | null;
  submitter_name: string | null;
  contract_reference: string | null;
  decision_reason: string | null;
  next_actions: string[];
};

export type ApiPagination = { page: number; page_size: number; total: number };

export type ApiRevision = {
  revision_number: number;
  status: string;
  was_rejected: boolean;
  checklist: { item_id: string; label?: string; result: "pass" | "fail" | "na"; note?: string | null }[];
  notes: string | null;
  files: { file_id: string; content_type: string; file_name: string; url: string | null }[];
  submitted_at: string | null;
  gps: { state: string; reason: string | null; exception_reason: string | null };
  reviewer_user_id: string | null;
  decision_reason: string | null;
  decided_at: string | null;
};

export type ApiRecordDetail = ApiRecord & {
  site: { site_id: string; name: string } | null;
  submitter: { user_id: string; name: string } | null;
  current_revision_detail: ApiRevision;
  history: ApiRevision[];
  issues: { issue_id: string; title: string; state: string; priority: string }[];
  contract: { contract_id: string; reference: string; name: string } | null;
};

export type ApiIssue = {
  issue_id: string;
  title: string;
  description: string | null;
  site_id: string;
  state: string;
  priority: string;
  category: string;
  assignee_user_id: string | null;
  reporter_user_id: string;
  record_id: string | null;
  reported_at: string;
  due_at: string;
  overdue: boolean;
  contractor_needed: boolean;
  site_name?: string | null;
  assignee_name?: string | null;
  reporter_name?: string | null;
  link: string;
};

export const state_label: Record<RecordState, string> = { draft: "Draft", pending: "Pending", verified: "Verified", rejected: "Rejected", abandoned: "Abandoned" };

/** "Today", "Yesterday" or a short date for a stored timestamp. */
export const day_label = (iso: string | null): string => {
  if (!iso) return "";
  const date = new Date(iso);
  const today = new Date();
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const yesterday = new Date(today.getTime() - 86_400_000);
  if (same(date, today)) return "Today";
  if (same(date, yesterday)) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(date);
};

export const time_label = (iso: string | null): string => (iso ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) : "");

export const when_label = (iso: string | null): string => (iso ? `${time_label(iso)} · ${day_label(iso)}` : "");

/** A short reference people can quote, made from the id. */
export const short_ref = (prefix: string, id: string): string => `${prefix}-${id.slice(0, 8).toUpperCase()}`;
