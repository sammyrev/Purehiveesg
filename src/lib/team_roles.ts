import type { InviteRole } from "./api_types";

export const role_labels: Record<InviteRole, string> = { admin: "Admin", supervisor: "Supervisor", operator: "Operative" };

export const role_options: Array<{ label: string; value: InviteRole }> = [
  { label: "Admin", value: "admin" },
  { label: "Supervisor", value: "supervisor" },
  { label: "Operative", value: "operator" },
];

export const role_from_label = (label: string): InviteRole => {
  return role_options.find((option) => option.label === label)?.value ?? "operator";
};

/** "12 min ago", "Yesterday", "3 days ago". Used for last active and invite age. */
export const relative_time = (iso: string | null | undefined, now = Date.now()): string => {
  if (!iso) return "—";
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (minutes < 2) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
};

export const initials_for = (name_or_email: string): string => {
  const parts = name_or_email.split("@")[0].split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
};

/** The sign-up screen each role's invite email links to. */
export const invite_path_for_role = (role: InviteRole): string => {
  return role === "supervisor" ? "/supervisor/invite" : role === "operator" ? "/operative/invite" : "/accept-invite";
};
