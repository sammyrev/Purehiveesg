/* eslint-disable @next/next/no-img-element -- Dashboard review images are local demo assets. */

"use client";

import { EmptyBasket } from "@/components/EmptyBasket";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import { FileImg } from "@/components/FilePhoto";
import { time_label, when_label, type ApiIssue, type ApiRecord } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { ApiError } from "@/lib/api";
import { run_in_background } from "@/lib/background";
import { useAction, useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { fmt_count } from "@/lib/format";

type IconName = "activity" | "alert" | "building" | "check" | "chevron-right" | "clock";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  building: <path d="M5 20V6.5L12 3l7 3.5V20M8 9h1m3 0h1m3 0h1M8 13h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
};

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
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

type Dashboard = {
  scope: { site_count: number };
  evidence: { pending: number; oldest_pending_age_hours: number | null };
  issues: { open_work: number; overdue: number };
  coverage: { totals: { missing: number } };
  sites: {
    site_id: string;
    name: string;
    open_issues: number;
    overdue_issues: number;
    pending_evidence: number;
    attention: string;
    coverage_percent: number | null;
  }[];
};
type SiteRow = Dashboard["sites"][number];

/** "Morning", "Afternoon" or "Evening" for the greeting. */
const day_part = (): string => {
  const hour = new Date().getHours();
  return hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening";
};

/** Coverage colour: green when on target, amber when slipping, red when well behind. */
const coverage_tone = (percent: number): string => (percent >= 90 ? "success" : percent >= 75 ? "warning" : "danger");

const issue_view: Record<string, { status: string; tone: string; action: string }> = {
  open: { status: "Open", tone: "open", action: "Assign" },
  assigned: { status: "Assigned", tone: "progress", action: "Open" },
  in_progress: { status: "In progress", tone: "progress", action: "Open" },
  awaiting_verification: { status: "Awaiting verification", tone: "waiting", action: "Review" },
  reopened: { status: "Reopened", tone: "open", action: "Assign" },
};

/** "Canary Wharf, Kingsway +2": the first two site names, then how many more. */
const site_summary = (sites: { name: string }[]): string => {
  if (sites.length === 0) return "None yet";
  const names = sites
    .slice(0, 2)
    .map((site) => site.name)
    .join(", ");
  return sites.length > 2 ? `${names} +${fmt_count(sites.length - 2)}` : names;
};

/** The four headline cards. */
const build_stats = (d: Dashboard | null) => [
  {
    label: "My sites",
    mobileLabel: undefined,
    value: fmt_count(d?.scope.site_count ?? 0),
    copy: site_summary(d?.sites ?? []),
    mobileCopy: undefined,
    icon: "/assets/dashboard/sites-building.svg",
    tone: "brand",
    mobileHidden: true,
  },
  {
    label: "Awaiting verification",
    mobileLabel: undefined,
    value: fmt_count(d?.evidence.pending ?? 0),
    copy:
      d?.evidence.oldest_pending_age_hours != null ? `Oldest: ${fmt_count(d.evidence.oldest_pending_age_hours)} hrs` : "Nothing waiting",
    mobileCopy: undefined,
    icon: "/assets/dashboard/awaiting-verification.svg",
    tone: "brand",
    mobileHidden: true,
  },
  {
    label: "Open issues",
    mobileLabel: undefined,
    value: fmt_count(d?.issues.open_work ?? 0),
    copy: `${fmt_count(d?.issues.overdue ?? 0)} overdue`,
    mobileCopy: undefined,
    icon: "/assets/dashboard/outstanding-issues.svg",
    tone: "danger",
    mobileHidden: false,
  },
  {
    label: "Missing evidence",
    mobileLabel: "Missing",
    value: fmt_count(d?.coverage.totals.missing ?? 0),
    copy: "This month",
    mobileCopy: "this month",
    icon: "/assets/dashboard/missing-contract.svg",
    tone: "warning",
    mobileHidden: false,
  },
];

export default function SupervisorDashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const dash = useResource<Dashboard>("dashboard:me", "/api/dashboard");
  const waiting = useResource<{ records: ApiRecord[] }>("evidence:waiting:20", "/api/evidence?state=pending&page_size=20");
  const act = useAction();
  const [approving, setApproving] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const open_issues = useResource<{ issues: ApiIssue[] }>("issues:open:5", "/api/issues?state=open_work&page_size=5");
  const d = dash.data;
  const first_name = user?.full_name.split(" ")[0] ?? "";
  const initials = (user?.full_name ?? "")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const stats = build_stats(d);
  const verifyItems = (waiting.data?.records ?? []).slice(0, 3).map((r) => ({
    id: r.record_id,
    revision: r.current_revision,
    title: r.activity_name ?? "Inspection",
    site_line: `${r.site_name ?? ""} · ${r.mapped ? `linked to ${r.contract_reference ?? "a contract"}` : "not mapped"}`,
    meta: `${r.submitter_name ?? ""} · ${time_label(r.submitted_at)} · ${fmt_count(r.photo_count ?? 0)} photo${r.photo_count === 1 ? "" : "s"}`,
    photo_url: r.first_file_url,
    href: `/supervisor/evidence/${r.record_id}`,
  }));
  /** Approves from the dashboard with the revision on screen; rejecting needs a reason, so that opens the record. */
  const approve = async (item: { id: string; title: string; revision: number }) => {
    setProblem(null);
    setApproving(item.id);
    try {
      await act({
        method: "POST",
        path: `/api/evidence/${item.id}/review`,
        body: { revision_number: item.revision, decision: "approve", reason: null },
        invalidate: ["evidence", "dashboard"],
      });
    } catch (error) {
      setProblem(`${item.title}: ${error instanceof ApiError ? error.message : "could not be approved."}`);
    } finally {
      setApproving(null);
    }
  };
  const sites: SiteRow[] = d?.sites ?? [];
  const issueItems = (open_issues.data?.issues ?? []).map((issue) => ({
    id: issue.issue_id,
    title: issue.title,
    meta: `${issue.site_name ?? ""} · ${issue.assignee_name ? `Due ${when_label(issue.due_at)}` : "Unassigned"}`,
    ...(issue_view[issue.state] ?? issue_view.open),
  }));
  const waiting_counts = new Map<string, number>();
  for (const r of waiting.data?.records ?? []) waiting_counts.set(r.submitter_user_id, (waiting_counts.get(r.submitter_user_id) ?? 0) + 1);
  const team = [
    ...new Map((waiting.data?.records ?? []).filter((r) => r.submitter_name).map((r) => [r.submitter_user_id, r])).values(),
  ].map((r) => ({
    id: r.record_id,
    initials: (r.submitter_name ?? "")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    name: r.submitter_name ?? "",
    role: `${r.site_name ?? ""} · ${fmt_count(waiting_counts.get(r.submitter_user_id) ?? 1)} record${waiting_counts.get(r.submitter_user_id) === 1 ? "" : "s"}`,
  }));
  // Nothing has happened for this supervisor yet (no sites, no records to verify, no issues): show the friendly empty state instead of empty cards.
  const nothing_yet =
    d !== null &&
    d.scope.site_count === 0 &&
    sites.length === 0 &&
    verifyItems.length === 0 &&
    issueItems.length === 0 &&
    team.length === 0;

  return (
    <main className={styles.page}>
      <AdminSidebar role="supervisor" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="Dashboard" className={styles.supervisorTopbar} />
        <header className={styles.mobileHeader}>
          <div>
            <span>{fmt_count(d?.scope.site_count ?? 0)} sites</span>
            <h1>
              {day_part()}, {first_name}
            </h1>
          </div>
          <span className={styles.mobileAvatar}>{initials}</span>
        </header>
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div>
              <h1>
                {day_part()}, {first_name}
              </h1>
              <p>You supervise {fmt_count(d?.scope.site_count ?? 0)} sites. Here&apos;s what needs you today.</p>
            </div>
            <Link className={styles.headerAction} href="/supervisor/evidence">
              <Icon name="check" size={14} />
              Verify evidence ({fmt_count(d?.evidence.pending ?? 0)})
            </Link>
          </header>

          <div className={styles.mobileVerifyCta}>
            <span>TO VERIFY</span>
            <strong>{fmt_count(d?.evidence.pending ?? 0)} records</strong>
            <small>
              {d?.evidence.oldest_pending_age_hours != null ? `Oldest ${fmt_count(d.evidence.oldest_pending_age_hours)}h` : "All clear"}
            </small>
            <Link href="/supervisor/evidence">
              <Icon name="check" size={14} />
              Start verifying
            </Link>
          </div>

          <div className={styles.stats}>
            {stats.map((stat) => (
              <article className={`${styles.statCard} ${stat.mobileHidden ? styles.mobileHidden : ""}`} key={stat.label}>
                <span className={`${styles.statIcon} ${styles[`tone${stat.tone}`]}`}>
                  <img src={stat.icon} alt="" />
                </span>
                <span className={styles.statLabel}>
                  <span className={stat.mobileLabel ? styles.desktopOnly : ""}>{stat.label}</span>
                  {stat.mobileLabel ? <span className={styles.mobileOnly}>{stat.mobileLabel}</span> : null}
                </span>
                <strong>{stat.value}</strong>
                <small>
                  <span className={stat.mobileCopy ? styles.desktopOnly : ""}>{stat.copy}</span>
                  {stat.mobileCopy ? <span className={styles.mobileOnly}>{stat.mobileCopy}</span> : null}
                </small>
              </article>
            ))}
          </div>

          {nothing_yet ? (
            <section className={styles.emptyDashboard} aria-label="Nothing to show yet">
              <div className={styles.emptyIntro}>
                <img className={styles.emptyImage} src="/assets/dashboard/empty-dashboard.svg" alt="" width={280} height={190} />
                <div className={styles.emptyCopy}>
                  <h2>Nothing to see here yet</h2>
                  <p>
                    This area is empty because your account isn&apos;t active on any site yet. Once you&apos;re assigned to sites and your
                    team starts recording work, you&apos;ll see the important stuff appear here.
                  </p>
                  <ul className={styles.emptyTiles}>
                    <li>
                      <span className={styles.emptyTileIcon}>
                        <Icon name="building" size={18} />
                      </span>
                      <strong>My sites</strong>
                      <small>The sites you supervise and how each is doing</small>
                    </li>
                    <li>
                      <span className={styles.emptyTileIcon}>
                        <Icon name="check" size={18} />
                      </span>
                      <strong>Verify next</strong>
                      <small>Records waiting for your review</small>
                    </li>
                    <li>
                      <span className={styles.emptyTileIcon}>
                        <Icon name="alert" size={18} />
                      </span>
                      <strong>Issues needing you</strong>
                      <small>What is open or overdue</small>
                    </li>
                    <li>
                      <span className={styles.emptyTileIcon}>
                        <Icon name="activity" size={18} />
                      </span>
                      <strong>Waiting on you</strong>
                      <small>The people whose work needs sign-off</small>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          ) : (
            <div className={styles.dashboardGrid}>
              <div className={styles.leftColumn}>
                <section className={`${styles.card} ${styles.verifyCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>Verify next</h2>
                      <p>Newest first · {fmt_count(d?.evidence.pending ?? 0)} waiting</p>
                    </div>
                    {verifyItems.length > 0 ? (
                      <Link href="/supervisor/evidence">
                        Open queue <Icon name="chevron-right" size={14} />
                      </Link>
                    ) : null}
                  </div>
                  <div className={styles.verifyList}>
                    {verifyItems.length === 0 ? (
                      <EmptyBasket compact title="Nothing to verify" copy="No records are waiting for you." />
                    ) : null}
                    {verifyItems.map((item) => (
                      <div className={styles.verifyRow} key={item.id}>
                        <Link prefetch={false} className={styles.verifyMain} href={item.href}>
                          <FileImg className={styles.reviewThumb} src={item.photo_url} alt="" />
                          <span className={styles.rowCopy}>
                            <strong>{item.title}</strong>
                            <small>{item.site_line}</small>
                            <small>{item.meta}</small>
                          </span>
                        </Link>
                        <span className={styles.verifyActions}>
                          <Link className={styles.reject} prefetch={false} href={item.href}>
                            Reject
                          </Link>
                          <button
                            className={styles.approve}
                            type="button"
                            disabled={approving !== null}
                            aria-busy={approving === item.id}
                            onClick={() => run_in_background(approve(item))}
                          >
                            <Icon name="check" size={14} />
                            {approving === item.id ? "Approving…" : "Approve"}
                          </button>
                        </span>
                      </div>
                    ))}
                    {problem ? (
                      <p className={styles.verifyProblem} role="alert">
                        {problem}
                      </p>
                    ) : null}
                  </div>
                </section>

                <section className={`${styles.card} ${styles.sitesCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>My sites</h2>
                      <p>Evidence coverage this month</p>
                    </div>
                    {sites.length > 0 ? (
                      <Link href="/supervisor/sites">
                        <span className={styles.desktopOnly}>All sites</span>
                        <span className={styles.mobileOnly}>All</span> <Icon name="chevron-right" size={14} />
                      </Link>
                    ) : null}
                  </div>
                  <div className={styles.siteList}>
                    {sites.length === 0 ? (
                      <EmptyBasket compact title="No sites assigned" copy="Sites assigned to you will appear here." />
                    ) : null}
                    {sites.map((site) => (
                      <Link prefetch={false} className={styles.siteRow} href={`/supervisor/sites/${site.site_id}`} key={site.site_id}>
                        <span className={styles.siteIcon}>
                          <img src="/assets/dashboard/sites-building.svg" alt="" />
                        </span>
                        <span className={styles.siteCopy}>
                          <strong>{site.name}</strong>
                          <small>
                            {site.open_issues} open issue{site.open_issues === 1 ? "" : "s"}
                          </small>
                          <small className={styles.mobileSiteCoverage}>
                            {site.coverage_percent === null ? "No evidence data yet" : `${site.coverage_percent}% evidence coverage`}
                          </small>
                        </span>
                        <span className={styles.siteProgress}>
                          {site.coverage_percent === null ? (
                            <b>No data yet</b>
                          ) : (
                            <>
                              <b>{site.coverage_percent}%</b>
                              <i
                                className={styles[`progress${coverage_tone(site.coverage_percent)}`]}
                                style={{ width: `${site.coverage_percent}%` }}
                              />
                            </>
                          )}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              </div>

              <div className={styles.rightColumn}>
                <section className={`${styles.card} ${styles.issuesCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>Issues needing you</h2>
                      <p>
                        {fmt_count(d?.issues.open_work ?? 0)} open · {fmt_count(d?.issues.overdue ?? 0)} overdue
                      </p>
                    </div>
                    {issueItems.length > 0 ? (
                      <Link href="/supervisor/issues">
                        <span className={styles.desktopOnly}>All issues</span>
                        <span className={styles.mobileOnly}>All</span> <Icon name="chevron-right" size={14} />
                      </Link>
                    ) : null}
                  </div>
                  <div className={styles.issueList}>
                    {issueItems.map((issue) => (
                      <Link prefetch={false} className={styles.issueRow} href={`/supervisor/issues/${issue.id}`} key={issue.id}>
                        <span className={`${styles.issueIcon} ${styles[`issueIcon${issue.tone}`]}`}>
                          <Icon name={issue.tone === "waiting" ? "clock" : "alert"} size={20} />
                        </span>
                        <span className={styles.issueCopy}>
                          <strong>{issue.title}</strong>
                          <small>
                            <span className={styles.desktopOnly}>{issue.meta}</span>
                            <span className={styles.mobileOnly}>{issue.meta}</span>
                          </small>
                        </span>
                        <span className={`${styles.statusBadge} ${styles[`status${issue.tone}`]}`}>
                          <i />
                          {issue.status}
                        </span>
                        <span className={styles.issueAction}>{issue.action}</span>
                      </Link>
                    ))}
                  </div>
                </section>

                <section className={`${styles.card} ${styles.teamCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>Waiting on you</h2>
                    </div>
                    <span className={styles.cardMeta}>{fmt_count(team.length)} people</span>
                  </div>
                  <div className={styles.teamList}>
                    {team.map((member) => (
                      <div className={styles.teamRow} key={member.id}>
                        <i>{member.initials}</i>
                        <span>
                          <strong>{member.name}</strong>
                          <small>{member.role}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </section>
      <MobileFooter role="supervisor" />
    </main>
  );
}
