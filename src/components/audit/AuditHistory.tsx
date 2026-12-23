"use client";

import { summary_text } from "@/lib/event_summary";
import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { day_label, short_ref, time_label } from "@/lib/work_types";
import { query_string, useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import styles from "./AuditHistory.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { useKeepPrevious, useServerPagination } from "@/lib/use_pagination";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "camera"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "clipboard"
  | "contract"
  | "download"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "search"
  | "settings"
  | "shield"
  | "sites"
  | "team"
  | "users"
  | "link"
  | "refresh";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  camera: <path d="M4 7h3l1.5-2h7L17 7h3v12H4V7Zm8 3.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m14 5-7 7 7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  search: <path d="m20 20-4.2-4.2M10.8 17a6.2 6.2 0 1 0 0-12.4 6.2 6.2 0 0 0 0 12.4Z" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  shield: <path d="m12 3 7 3v5c0 4.7-2.8 8.3-7 10-4.2-1.7-7-5.3-7-10V6l7-3Zm-3 8 2 2 4-4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  users: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  link: <path d="M10 13a5 5 0 0 0 7.1.1l1.4-1.4a5 5 0 0 0-7.1-7.1L10.2 5.8m3.8 6.2a5 5 0 0 0-7.1-.1l-1.4 1.4a5 5 0 0 0 7.1 7.1l1.2-1.2" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.7-4L4 9m0 0V4m0 5h5M4 13a8 8 0 0 0 14.7 4L20 15m0 0v5m0-5h-5" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={shell.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

type AuditIcon = "file" | "check" | "users" | "camera" | "alert" | "link" | "refresh" | "shield";
type AuditTone = "neutral" | "success" | "brand" | "danger" | "accent" | "warning";
type AuditRow = {
  day: string;
  time: string;
  initials: string;
  user: string;
  action: string;
  record: string;
  details: string;
  mobileMeta: string;
  source: string;
  icon: AuditIcon;
  tone: AuditTone;
};

type AuditEvent = {
  event_id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  summary: unknown;
  at: string;
  source: string;
  actor: { user_id: string; name: string | null; role: string | null } | null;
};

const icon_for = (type: string): { icon: AuditIcon; tone: AuditTone } => {
  if (type.startsWith("evidence"))
    return {
      icon: type.includes("reject") ? "refresh" : type.includes("verif") || type.includes("approv") ? "check" : "camera",
      tone: type.includes("reject") ? "warning" : "brand",
    };
  if (type.startsWith("issue"))
    return { icon: type.includes("assign") ? "users" : "alert", tone: type.includes("assign") ? "brand" : "danger" };
  if (type.startsWith("report")) return { icon: "file", tone: "neutral" };
  if (type.startsWith("coverage") || type.includes("map")) return { icon: "link", tone: "accent" };
  return { icon: "shield", tone: "neutral" };
};

const record_href = (event: AuditEvent, role: AuditRole): string =>
  event.entity_type === "issue"
    ? `/${role}/issues/${event.entity_id}`
    : event.entity_type === "report"
      ? `/${role}/reports`
      : event.entity_type === "evidence"
        ? `/${role}/evidence/${event.entity_id}`
        : "#";

/** One audit line in the shape the table draws. */
const to_row = (event: AuditEvent, role: AuditRole): AuditRow & { href: string; id: string } => {
  const name = event.actor?.name ?? "System";
  const action = event.event_type.replace(/[._]/g, " ").replace(/^./, (c) => c.toUpperCase());
  const record = short_ref(event.entity_type.slice(0, 2).toUpperCase(), event.entity_id);
  return {
    id: event.event_id,
    href: record_href(event, role),
    day: day_label(event.at),
    time: time_label(event.at),
    initials: name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    user: name,
    action,
    record,
    details: summary_text(event.summary) ?? "",
    mobileMeta: `${record} · ${time_label(event.at)}`,
    source: event.source === "system" ? "System" : "Web",
    ...icon_for(event.event_type),
  };
};

const period_days: Record<string, number> = { "Last 7 days": 7, "Last 30 days": 30, "This quarter": 90 };

function FilterDropdown({
  label,
  value,
  options,
  open,
  onToggle,
  onSelect,
}: {
  label: string;
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (option: string) => void;
}) {
  return (
    <div className={styles.filterWrap}>
      <button className={styles.filterButton} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={onToggle}>
        <span>{value || label}</span>
        <Icon name="chevron-down" size={16} />
      </button>
      {open ? (
        <div className={styles.filterMenu} role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option}
              className={option === value ? styles.filterOptionSelected : ""}
              type="button"
              role="option"
              aria-selected={option === value}
              onClick={() => onSelect(option)}
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function AuditIconBadge({ icon, tone }: { icon: AuditIcon; tone: AuditTone }) {
  const toneClass = `tone${tone.charAt(0).toUpperCase()}${tone.slice(1)}`;
  return (
    <span className={`${styles.auditIcon} ${styles[toneClass]}`}>
      <Icon name={icon} size={12} />
    </span>
  );
}

export type AuditRole = "admin" | "supervisor";

/** The audit log. Admins see the whole workspace; the server limits supervisors to their own sites. */
export function AuditHistory({ role = "admin" }: { role?: AuditRole }) {
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [userFilter, setUserFilter] = useState("All users");
  const [actionFilter, setActionFilter] = useState("All actions");
  const [opened_at] = useState(() => Date.now());
  const [periodFilter, setPeriodFilter] = useState("Last 7 days");
  const [mobileCategory, setMobileCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const filterRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openFilter) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && filterRootRef.current?.contains(event.target)) return;
      setOpenFilter(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [openFilter]);

  const from = new Date(opened_at - (period_days[periodFilter] ?? 7) * 86_400_000).toISOString().slice(0, 10);
  const team_res = useResource<{ members: { user_id: string; full_name: string }[] }>("team:members", "/api/team");
  const actor_id = (team_res.data?.members ?? []).find((member) => member.full_name === userFilter)?.user_id ?? null;
  const category_prefix = ({ Evidence: "evidence", Issues: "issue", Reports: "report" } as Record<string, string>)[mobileCategory] ?? null;
  const reset_key = [from, actor_id, category_prefix].join("|");
  const [total_rows, set_total_rows] = useState(0);
  const paging = useServerPagination(total_rows, reset_key);
  const path = `/api/audit${query_string({ from, actor_user_id: actor_id, event_type: category_prefix, page: paging.page, page_size: paging.page_size })}`;
  const list = useResource<{ events: AuditEvent[]; pagination: { total: number } }>(`audit:${path}`, path);
  const shown = useKeepPrevious(list.data);
  const loading = list.loading && !shown;
  const fresh_total = list.data?.pagination?.total;
  if (fresh_total !== undefined && fresh_total !== total_rows) set_total_rows(fresh_total);
  const all_rows = useMemo(() => (shown?.events ?? []).map((event) => to_row(event, role)), [shown, role]);
  const users = ["All users", ...(team_res.data?.members ?? []).map((member) => member.full_name).sort((a, b) => a.localeCompare(b))];
  const actions = ["All actions", ...new Set(all_rows.map((row) => row.action))];

  const filteredRows = useMemo(
    () =>
      all_rows.filter((row) => {
        const search = query.trim().toLowerCase();
        const matchesUser = true;
        const matchesAction = actionFilter === "All actions" || row.action === actionFilter;
        const matchesSearch =
          !search ||
          [row.day, row.time, row.user, row.action, row.record, row.details, row.source].some((value) =>
            value.toLowerCase().includes(search),
          );
        const matchesCategory = true;
        return matchesUser && matchesAction && matchesSearch && matchesCategory;
      }),
    [actionFilter, all_rows, query],
  );

  /** Saves the rows on screen as a CSV file for an auditor (no server round trip needed: it is the same data). */
  const export_rows = () => {
    const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
    const lines = [
      ["When", "User", "Action", "Record", "Details", "Source"],
      ...filteredRows.map((row) => [`${row.day} ${row.time}`, row.user, row.action, row.record, row.details, row.source]),
    ].map((line) => line.map(cell).join(","));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    link.download = "audit-history.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setNotice("Audit history saved.");
  };

  const selectFilter = (filter: string, value: string) => {
    if (filter === "user") setUserFilter(value);
    if (filter === "action") setActionFilter(value);
    if (filter === "period") setPeriodFilter(value);
    setOpenFilter(null);
  };

  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Workspace / Audit history</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="auditHistory" />
          ) : (
            <>
              <header className={styles.mobileAuditHeader}>
                <button type="button" aria-label="Back to dashboard" onClick={() => window.history.back()}>
                  <Icon name="chevron-left" size={18} />
                </button>
                <h1>Audit history</h1>
                <button type="button" aria-label="More audit history options">
                  …
                </button>
              </header>
              <div className={styles.pageHeader}>
                <div>
                  <h1>Audit history</h1>
                  <p>Every action in your workspace, in order.</p>
                </div>
                <button className={styles.exportButton} type="button" onClick={export_rows}>
                  <Icon name="download" size={18} />
                  Export for auditor
                </button>
              </div>
              <div className={styles.infoAlert}>
                <Icon name="shield" size={20} />
                <div>
                  <strong>
                    <span className={styles.desktopCopy}>Tamper-evident log</span>
                    <span className={styles.mobileCopy}>Tamper-evident — entries can&apos;t be edited or deleted.</span>
                  </strong>
                  <p>
                    Entries can&apos;t be edited or deleted — not even by admins. Evidence, issues, reports and permission changes are all
                    recorded.
                  </p>
                </div>
              </div>
              <div className={styles.mobileAuditFilters}>
                {["All", "Evidence", "Issues", "Reports", "Users"].map((category) => (
                  <button
                    className={mobileCategory === category ? styles.mobileAuditFilterActive : ""}
                    type="button"
                    key={category}
                    onClick={() => setMobileCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className={styles.toolbar} ref={filterRootRef}>
                <FilterDropdown
                  label="Users"
                  value={userFilter}
                  options={users}
                  open={openFilter === "user"}
                  onToggle={() => setOpenFilter(openFilter === "user" ? null : "user")}
                  onSelect={(value) => selectFilter("user", value)}
                />
                <FilterDropdown
                  label="Actions"
                  value={actionFilter}
                  options={actions}
                  open={openFilter === "action"}
                  onToggle={() => setOpenFilter(openFilter === "action" ? null : "action")}
                  onSelect={(value) => selectFilter("action", value)}
                />
                <FilterDropdown
                  label="Period"
                  value={periodFilter}
                  options={["Last 7 days", "Last 30 days", "This quarter"]}
                  open={openFilter === "period"}
                  onToggle={() => setOpenFilter(openFilter === "period" ? null : "period")}
                  onSelect={(value) => selectFilter("period", value)}
                />
                <label className={styles.auditSearch}>
                  <Icon name="search" size={16} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search record ID or keyword"
                    aria-label="Search record ID or keyword"
                  />
                </label>
              </div>
              <section className={styles.auditTable} aria-label="Audit records">
                {filteredRows.length > 0 ? (
                  <div className={styles.auditHeader} role="row">
                    <span>When</span>
                    <span>User</span>
                    <span>Action</span>
                    <span>Record</span>
                    <span>Details</span>
                    <span>Source</span>
                  </div>
                ) : null}
                {filteredRows.map((row) => (
                  <div className={styles.auditRow} role="row" key={row.id}>
                    <span className={styles.whenCell}>
                      <strong>{row.day}</strong>
                      <small>{row.time}</small>
                    </span>
                    <span className={styles.userCell}>
                      <span className={styles.avatar}>{row.initials}</span>
                      {row.user}
                    </span>
                    <span className={styles.actionCell}>
                      <AuditIconBadge icon={row.icon} tone={row.tone} />
                      <strong>{row.action}</strong>
                    </span>
                    <a className={styles.recordCell} href={row.href}>
                      {row.record}
                    </a>
                    <span className={styles.detailsCell}>{row.details}</span>
                    <span className={styles.sourceCell}>{row.source}</span>
                  </div>
                ))}
                {filteredRows.length === 0 ? (
                  <EmptyBasket
                    title={all_rows.length === 0 ? "No audit records yet" : "No audit records match"}
                    copy={all_rows.length === 0 ? "Actions in your workspace will be logged here." : "Try different filters."}
                  />
                ) : null}
              </section>
              <div className={styles.mobileAuditFeed} aria-label="Recent audit records">
                <span className={styles.mobileAuditGroup}>Today</span>
                {filteredRows.map((row) => (
                  <article className={styles.mobileAuditCard} key={`mobile-${row.id}`}>
                    <span className={styles.avatar}>{row.initials}</span>
                    <span>
                      <strong>
                        {row.user.split(" ")[0]} {row.user.split(" ")[1]?.[0]}. {row.action.toLowerCase()}
                      </strong>
                      <small>{row.mobileMeta}</small>
                    </span>
                  </article>
                ))}
                {filteredRows.length === 0 ? (
                  <EmptyBasket
                    title={all_rows.length === 0 ? "No audit records yet" : "No audit records match"}
                    copy={all_rows.length === 0 ? "Actions in your workspace will be logged here." : "Try different filters."}
                  />
                ) : null}
              </div>
              <Pagination state={paging} noun="audit records" />
              {notice ? (
                <p className={styles.notice} role="status">
                  {notice}
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>
      <MobileFooter role={role} />
    </main>
  );
}
