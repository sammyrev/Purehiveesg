"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { download_file } from "@/lib/api";
import { short_ref, when_label, type ApiIssue } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { query_string, useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import { issueRoutes, type IssueRole } from "./issueRoutes";
import { ReportIssueModal } from "./ReportIssueModal";
import styles from "./IssuesList.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { useDebounced, useKeepPrevious, useServerPagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "chevron-down"
  | "clipboard"
  | "contract"
  | "export"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "more"
  | "plus"
  | "search"
  | "settings"
  | "sites"
  | "team"
  | "unassigned";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  export: <path d="M12 4v10m-4-4 4 4 4-4M5 18v2h14v-2" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  plus: <path d="M12 5v14m-7-7h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  unassigned: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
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

type Issue = {
  id: string;
  title: string;
  location: string;
  priority: "High" | "Medium" | "Low";
  assignee: string;
  shortName?: string;
  due: string;
  mobileDue: string;
  status: "Awaiting verification" | "Assigned" | "In progress" | "Reopened" | "Open" | "Resolved";
  age: string;
};

const state_text: Record<string, Issue["status"]> = {
  open: "Open",
  assigned: "Assigned",
  in_progress: "In progress",
  awaiting_verification: "Awaiting verification",
  reopened: "Reopened",
  resolved: "Resolved",
};
const priority_text: Record<string, Issue["priority"]> = { low: "Low", medium: "Medium", high: "High", critical: "High" };

/** The table row for a server issue. */
const to_issue = (issue: ApiIssue): Issue => {
  const name = issue.assignee_name ?? "Unassigned";
  const hours = Math.max(0, Math.floor((Date.now() - new Date(issue.reported_at).getTime()) / 3_600_000));
  const due = issue.state === "open" && !issue.assignee_user_id ? "—" : `${issue.overdue ? "Overdue · " : ""}${when_label(issue.due_at)}`;
  return {
    id: issue.issue_id,
    title: issue.title,
    location: issue.site_name ?? "",
    priority: priority_text[issue.priority] ?? "Medium",
    assignee: name,
    shortName: name.split(" ")[0],
    due,
    mobileDue: due,
    status: state_text[issue.state] ?? "Open",
    age: hours >= 24 ? `${Math.floor(hours / 24)}d` : `${hours}h`,
  };
};

const priorityOptions = ["All priorities", "High", "Medium", "Low"];

type IssueFilter = "active" | "overdue" | "unassigned" | "assigned" | "closed";

function statusTone(status: Issue["status"]) {
  return status === "Awaiting verification" ? "waiting" : status === "In progress" ? "progress" : status.toLowerCase();
}

function Badge({ children, tone }: { children: ReactNode; tone: string }) {
  const className = tone
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
  return (
    <span className={`${styles.badge} ${styles[`badge${className}`]}`}>
      <i />
      {children}
    </span>
  );
}

const filterFromParam = (value: string | null): IssueFilter => {
  if (value === "overdue" || value === "unassigned" || value === "assigned" || value === "closed") return value;
  return "active";
};

/** The issues list. The filter in the address (?filter=overdue) is read inside Suspense, as Next requires for search params. */
export function IssuesList({ role = "admin" }: { role?: IssueRole }) {
  return (
    <Suspense fallback={null}>
      <IssuesListInner role={role} />
    </Suspense>
  );
}

function IssuesListInner({ role }: { role: IssueRole }) {
  const routes = issueRoutes(role);
  const token = useAppSelector((state) => state.auth.token);
  const params = useSearchParams();
  const router = useRouter();
  const [report_open, set_report_open] = useState(false);
  const [chosen_filter, setActiveFilter] = useState<IssueFilter | null>(null);
  const activeFilter = chosen_filter ?? filterFromParam(params.get("filter"));
  const [siteFilter, setSiteFilter] = useState("All sites");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState<"site" | "priority" | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && menuRef.current?.contains(event.target)) return;
      setOpenMenu(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openMenu]);

  const server_state = activeFilter === "closed" ? "resolved" : activeFilter === "overdue" ? null : "open_work";
  const search = useDebounced(query.trim());
  const sites_res = useResource<{ sites: { site_id: string; name: string }[] }>("sites:all", "/api/sites?page_size=100");
  const site_id = (sites_res.data?.sites ?? []).find((site) => site.name === siteFilter)?.site_id ?? null;
  const reset_key = [activeFilter, siteFilter, priorityFilter, search].join("|");
  const [total_rows, set_total_rows] = useState(0);
  const paging = useServerPagination(total_rows, reset_key);
  const assignee = activeFilter === "assigned" ? "me" : activeFilter === "unassigned" ? "none" : null;
  const path = `/api/issues${query_string({ state: server_state, overdue: activeFilter === "overdue" ? "true" : null, assignee, site_id, priority: priorityFilter === "All priorities" ? null : priorityFilter.toLowerCase(), q: search, page: paging.page, page_size: paging.page_size })}`;
  const list = useResource<{ issues: ApiIssue[]; counts: Record<string, number>; pagination: { total: number } }>(
    `issues:list:${path}`,
    path,
  );
  const shown = useKeepPrevious(list.data);
  const loading = list.loading && !shown;
  const fresh_total = list.data?.pagination?.total;
  if (fresh_total !== undefined && fresh_total !== total_rows) set_total_rows(fresh_total);
  const visibleIssues = useMemo(() => (shown?.issues ?? []).map(to_issue), [shown]);
  const counts = shown?.counts ?? {};
  const statusSummary = [
    { label: "Open", value: counts.open ?? 0, tone: "open" },
    { label: "Assigned", value: counts.assigned ?? 0, tone: "assigned" },
    { label: "In progress", value: counts.in_progress ?? 0, tone: "progress" },
    { label: "Awaiting verification", value: counts.awaiting_verification ?? 0, tone: "waiting" },
    { label: "Reopened", value: counts.reopened ?? 0, tone: "reopened" },
    { label: "Resolved", value: counts.resolved ?? 0, tone: "resolved" },
  ] as const;
  const active_total =
    (counts.open ?? 0) + (counts.assigned ?? 0) + (counts.in_progress ?? 0) + (counts.awaiting_verification ?? 0) + (counts.reopened ?? 0);
  const siteOptions = ["All sites", ...(sites_res.data?.sites ?? []).map((site) => site.name).sort((a, b) => a.localeCompare(b))];

  const renderSelect = (kind: "site" | "priority", value: string, options: string[], onChange: (next: string) => void) => (
    <div className={styles.selectWrap} ref={openMenu === kind ? menuRef : undefined}>
      <button
        className={styles.selectButton}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={openMenu === kind}
        onClick={() => setOpenMenu((current) => (current === kind ? null : kind))}
      >
        {value}
        <Icon name="chevron-down" size={16} />
      </button>
      {openMenu === kind ? (
        <div className={styles.selectMenu} role="listbox">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={option === value}
              onClick={() => {
                onChange(option);
                setOpenMenu(null);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Issues</p>
          <GlobalSearch className={shell.search} />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="issues" />
          ) : (
            <>
              <header className={styles.mobileIssuesHeader}>
                <span className={styles.mobileHeaderSpacer} aria-hidden="true" />
                <h1>Issues</h1>
                <button type="button" aria-label="Report an issue" onClick={() => set_report_open(true)}>
                  <Icon name="plus" size={20} />
                </button>
              </header>

              <div className={styles.pageHeader}>
                <div>
                  <h1>Issues &amp; corrective actions</h1>
                  <p>Track problems from report to verified fix.</p>
                </div>
                <div className={styles.headerActions}>
                  <button
                    className={styles.exportButton}
                    type="button"
                    onClick={() => run_in_background(download_file("/api/exports/issues?format=csv", token, "issues.csv"))}
                  >
                    <Icon name="export" size={18} />
                    Export
                  </button>
                  <button className={styles.reportButton} type="button" onClick={() => set_report_open(true)}>
                    <Icon name="plus" size={18} />
                    Report issue
                  </button>
                </div>
              </div>
              <div className={styles.summaryGrid}>
                {statusSummary.map((item) => (
                  <article className={styles.summaryCard} key={item.label}>
                    <span className={`${styles.statusSummary} ${styles[`summary${item.tone[0].toUpperCase()}${item.tone.slice(1)}`]}`}>
                      <i />
                      {item.label}
                    </span>
                    <strong>{fmt_count(item.value)}</strong>
                  </article>
                ))}
              </div>

              <div className={styles.mobileFilterChips}>
                <button
                  className={`${styles.mobileFilterChip} ${activeFilter === "active" ? styles.mobileFilterChipActive : ""}`}
                  type="button"
                  onClick={() => setActiveFilter("active")}
                >
                  Active · {fmt_count(active_total)}
                </button>
                <button
                  className={`${styles.mobileFilterChip} ${activeFilter === "overdue" ? styles.mobileFilterChipActive : ""}`}
                  type="button"
                  onClick={() => setActiveFilter("overdue")}
                >
                  Overdue · {fmt_count(counts.overdue ?? 0)}
                </button>
                <button
                  className={`${styles.mobileFilterChip} ${activeFilter === "unassigned" ? styles.mobileFilterChipActive : ""}`}
                  type="button"
                  onClick={() => setActiveFilter("unassigned")}
                >
                  Unassigned · {fmt_count(counts.unassigned ?? 0)}
                </button>
                <button
                  className={`${styles.mobileFilterChip} ${activeFilter === "closed" ? styles.mobileFilterChipActive : ""}`}
                  type="button"
                  onClick={() => setActiveFilter("closed")}
                >
                  Closed · {fmt_count(counts.resolved ?? 0)}
                </button>
              </div>

              <div className={styles.filtersRow}>
                <div className={styles.filterChips}>
                  <button
                    className={`${styles.filterChip} ${activeFilter === "active" ? styles.filterChipActive : ""}`}
                    type="button"
                    onClick={() => setActiveFilter("active")}
                  >
                    Active · {fmt_count(active_total)}
                  </button>
                  <button
                    className={`${styles.filterChip} ${activeFilter === "overdue" ? styles.filterChipActive : ""}`}
                    type="button"
                    onClick={() => setActiveFilter("overdue")}
                  >
                    Overdue · {fmt_count(counts.overdue ?? 0)}
                  </button>
                  <button
                    className={`${styles.filterChip} ${activeFilter === "closed" ? styles.filterChipActive : ""}`}
                    type="button"
                    onClick={() => setActiveFilter("closed")}
                  >
                    Closed · {fmt_count(counts.resolved ?? 0)}
                  </button>
                </div>
                <span className={styles.filterSpacer} />
                {renderSelect("site", siteFilter, siteOptions, setSiteFilter)}
                {renderSelect("priority", priorityFilter, priorityOptions, setPriorityFilter)}
                <label className={styles.tableSearch}>
                  <Icon name="search" size={16} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search issues"
                    aria-label="Search issues"
                  />
                </label>
              </div>

              <section className={styles.issueTable}>
                {visibleIssues.length > 0 ? (
                  <div className={`${styles.issueTableRow} ${styles.issueTableHeader}`}>
                    <span className={styles.idCell}>ID</span>
                    <span className={styles.issueCell}>Issue</span>
                    <span className={styles.priorityCell}>Priority</span>
                    <span className={styles.assigneeCell}>Assigned to</span>
                    <span className={styles.dueCell}>Due</span>
                    <span className={styles.statusCell}>Status</span>
                    <span className={styles.ageCell}>Age</span>
                  </div>
                ) : null}
                {visibleIssues.map((issue) => (
                  <Link prefetch={false} className={styles.issueTableRow} href={routes.issue(issue.id)} key={issue.id}>
                    <span className={styles.idCell}>{short_ref("IS", issue.id)}</span>
                    <span className={styles.issueCell}>
                      <span className={styles.issueCopy}>
                        <strong>{issue.title}</strong>
                        <small>{issue.location}</small>
                      </span>
                    </span>
                    <span className={styles.priorityCell}>
                      <Badge tone={`priority-${issue.priority.toLowerCase()}`}>{issue.priority}</Badge>
                    </span>
                    <span className={styles.assigneeCell}>
                      {issue.assignee === "Unassigned" ? (
                        <span className={styles.unassigned}>{issue.assignee}</span>
                      ) : (
                        <span className={styles.assignee}>{issue.assignee}</span>
                      )}
                    </span>
                    <span className={styles.dueCell}>
                      {issue.due.startsWith("Overdue") ? (
                        <>
                          <span className={styles.overdue}>Overdue</span>
                          <small>{issue.due.replace("Overdue · ", "")}</small>
                        </>
                      ) : (
                        issue.due
                      )}
                    </span>
                    <span className={styles.statusCell}>
                      <Badge tone={`status-${statusTone(issue.status)}`}>{issue.status}</Badge>
                    </span>
                    <span className={styles.ageCell}>{issue.age}</span>
                  </Link>
                ))}
                {visibleIssues.length === 0 ? (
                  <EmptyBasket
                    title={
                      paging.total === 0 &&
                      !search &&
                      siteFilter === "All sites" &&
                      priorityFilter === "All priorities" &&
                      activeFilter === "active"
                        ? "No issues yet"
                        : "No issues match"
                    }
                    copy={
                      paging.total === 0 &&
                      !search &&
                      siteFilter === "All sites" &&
                      priorityFilter === "All priorities" &&
                      activeFilter === "active"
                        ? "Issues raised on site will appear here."
                        : "Try different filters."
                    }
                  />
                ) : null}
              </section>

              <div className={styles.mobileIssueList}>
                {visibleIssues.map((issue) => (
                  <Link prefetch={false} className={styles.mobileIssueCard} href={routes.issue(issue.id)} key={`mobile-${issue.id}`}>
                    <div className={styles.mobileIssueMeta}>
                      <span className={styles.mobileIssueId}>{short_ref("IS", issue.id)}</span>
                      <Badge tone={`priority-${issue.priority.toLowerCase()}`}>{issue.priority}</Badge>
                      <Badge tone={`status-${statusTone(issue.status)}`}>{issue.status}</Badge>
                    </div>
                    <div className={styles.mobileIssueCopy}>
                      <strong>{issue.title}</strong>
                      <small>{issue.location}</small>
                    </div>
                    <div className={styles.mobileIssueFooter}>
                      {issue.assignee === "Unassigned" ? (
                        <span className={styles.mobileUnassigned}>
                          <Icon name="unassigned" size={16} />
                          Unassigned
                        </span>
                      ) : (
                        <span className={styles.mobileAssignee}>{issue.shortName ?? issue.assignee}</span>
                      )}
                      <span className={`${styles.mobileDue} ${issue.mobileDue.startsWith("Overdue") ? styles.overdue : ""}`}>
                        {issue.mobileDue}
                      </span>
                    </div>
                  </Link>
                ))}
                {visibleIssues.length === 0 ? (
                  <EmptyBasket
                    title={
                      paging.total === 0 &&
                      !search &&
                      siteFilter === "All sites" &&
                      priorityFilter === "All priorities" &&
                      activeFilter === "active"
                        ? "No issues yet"
                        : "No issues match"
                    }
                    copy={
                      paging.total === 0 &&
                      !search &&
                      siteFilter === "All sites" &&
                      priorityFilter === "All priorities" &&
                      activeFilter === "active"
                        ? "Issues raised on site will appear here."
                        : "Try different filters."
                    }
                  />
                ) : null}
              </div>
              <Pagination state={paging} noun="issues" />
            </>
          )}
        </div>
      </section>
      <MobileFooter role={role} />
      {report_open ? (
        <ReportIssueModal on_close={() => set_report_open(false)} on_created={(issue_id) => router.push(routes.issue(issue_id))} />
      ) : null}
    </main>
  );
}
