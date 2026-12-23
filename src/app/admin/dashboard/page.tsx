/* eslint-disable @next/next/no-img-element -- The brand mark is a local SVG export shared with the auth flow. */
"use client";

import { EmptyBasket } from "@/components/EmptyBasket";
import { summary_text } from "@/lib/event_summary";
import { NotificationBell } from "@/components/NotificationBell";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { FileImg } from "@/components/FilePhoto";
import { time_label, when_label, type ApiIssue, type ApiRecord } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { fmt_count } from "@/lib/format";

type IconName =
  | "activity"
  | "alert"
  | "arrow-right"
  | "bell"
  | "building"
  | "calendar"
  | "camera"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "clipboard"
  | "contract"
  | "file"
  | "grid"
  | "image"
  | "link"
  | "logout"
  | "message"
  | "more"
  | "search"
  | "send"
  | "settings"
  | "sites"
  | "team"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "arrow-right": <path d="M4 12h15m-5-5 5 5-5 5" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  building: <path d="M5 20V6.5L12 3l7 3.5V20M8 9h1m3 0h1m3 0h1M8 13h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  calendar: <path d="M5 5h14v15H5V5Zm3-2v4m8-4v4M5 9h14" />,
  camera: <path d="M4 7h3l1.3-2h7.4L17 7h3v11H4V7Zm4 5.5A4 4 0 1 0 16 12.5a4 4 0 0 0-8 0Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M8 9h.01" />,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  send: <path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

type Dashboard = {
  scope: { site_count: number; today: string };
  evidence: { pending: number; unmapped_pending: number; rejected: number; oldest_pending_age_hours: number | null };
  issues: { open_work: number; overdue: number };
  coverage: {
    totals: { required: number; verified: number; missing: number };
    by_contract: {
      contract_id: string;
      reference: string;
      required: number;
      verified: number;
      missing: number;
      coverage_percent: number | null;
      affected_requirements: number;
    }[];
  };
  sites: { site_id: string; name: string; open_issues: number; overdue_issues: number; pending_evidence: number; attention: string }[];
  activity: { event_id: string; event_type: string; summary: unknown; at: string }[];
  due_reports: { contract_id: string; reference: string; next_report_due: string }[];
};

const attention_tone: Record<string, string> = { ok: "success", watch: "warning", needs_attention: "danger" };
const attention_text: Record<string, string> = { ok: "On track", watch: "Watch", needs_attention: "Needs attention" };
const issue_tone: Record<string, string> = {
  open: "open",
  assigned: "assigned",
  in_progress: "progress",
  awaiting_verification: "waiting",
  reopened: "open",
};

/** The five headline numbers, from the server's counts. */
const build_stats = (d: Dashboard | null) => [
  {
    label: "Active sites",
    mobileLabel: "Active sites",
    value: fmt_count(d?.scope.site_count ?? 0),
    copy: "In your workspace",
    mobileCopy: "Active",
    iconSrc: "/assets/dashboard/active-sites.svg",
    tone: "brand",
  },
  {
    label: "Awaiting verification",
    mobileLabel: "To verify",
    value: fmt_count(d?.evidence.pending ?? 0),
    copy:
      d?.evidence.oldest_pending_age_hours != null ? `Oldest: ${fmt_count(d.evidence.oldest_pending_age_hours)} hrs` : "Nothing waiting",
    mobileCopy: d?.evidence.oldest_pending_age_hours != null ? `Oldest ${fmt_count(d.evidence.oldest_pending_age_hours)}h` : "Clear",
    iconSrc: "/assets/dashboard/awaiting-verification.svg",
    tone: "warning",
  },
  {
    label: "Outstanding issues",
    mobileLabel: "Issues",
    value: fmt_count(d?.issues.open_work ?? 0),
    copy: `${fmt_count(d?.issues.overdue ?? 0)} overdue`,
    mobileCopy: `${fmt_count(d?.issues.overdue ?? 0)} overdue`,
    iconSrc: "/assets/dashboard/outstanding-issues.svg",
    tone: "danger",
  },
  {
    label: "Evidence verified",
    mobileLabel: "Verified",
    value: fmt_count(d?.coverage.totals.verified ?? 0),
    copy: "This month so far",
    mobileCopy: "This month",
    iconSrc: "/assets/dashboard/evidence-submitted.svg",
    tone: "brand",
  },
  {
    label: "Missing contract evidence",
    mobileLabel: "Missing",
    value: fmt_count(d?.coverage.totals.missing ?? 0),
    copy: `Across ${d?.coverage.by_contract.filter((c) => c.missing > 0).length ?? 0} contracts`,
    mobileCopy: `${d?.coverage.by_contract.filter((c) => c.missing > 0).length ?? 0} contracts`,
    iconSrc: "/assets/dashboard/missing-contract.svg",
    tone: "danger",
  },
];

/** The four-step pipeline strip. */
const build_pipeline = (
  d: Dashboard | null,
): Array<{ label: string; mobileLabel: string; value: string; copy: string; mobileCopy: string; action: string; href?: string }> => [
  {
    label: "CAPTURE",
    mobileLabel: "Capture",
    value: fmt_count((d?.coverage.totals.verified ?? 0) + (d?.evidence.pending ?? 0)),
    copy: "records this month",
    mobileCopy: "records",
    action: "View evidence",
    href: "/admin/evidence",
  },
  {
    label: "VERIFY",
    mobileLabel: "Verify",
    value: fmt_count(d?.evidence.pending ?? 0),
    copy: "awaiting review",
    mobileCopy: "awaiting review",
    action: "Review now",
    href: "/admin/evidence",
  },
  {
    label: "MAP",
    mobileLabel: "Map",
    value: fmt_count(d?.evidence.unmapped_pending ?? 0),
    copy: "records not mapped yet",
    mobileCopy: "not mapped",
    action: "Map records",
    href: "/admin/evidence",
  },
  {
    label: "REPORT",
    mobileLabel: "Report",
    value: fmt_count(d?.due_reports.length ?? 0),
    copy: "client reports due soon",
    mobileCopy: "due soon",
    action: "Build report",
    href: "/admin/reports/new",
  },
];

function CardHeader({
  title,
  mobileTitle,
  copy,
  link,
  mobileLink,
  href,
}: {
  title: string;
  mobileTitle?: string;
  copy?: string;
  link?: string;
  mobileLink?: string;
  href?: string;
}) {
  const titleContent = mobileTitle ? (
    <>
      <span className={styles.desktopCardTitle}>{title}</span>
      <span className={styles.mobileCardTitle}>{mobileTitle}</span>
    </>
  ) : (
    title
  );
  const linkContent = (
    <>
      {mobileLink ? (
        <>
          <span className={styles.desktopCardLink}>{link}</span>
          <span className={styles.mobileCardLink}>{mobileLink}</span>
        </>
      ) : (
        link
      )}
      <Icon name="chevron-right" size={14} />
    </>
  );
  return (
    <div className={styles.cardHeader}>
      <div>
        <h2>{titleContent}</h2>
        {copy ? <p>{copy}</p> : null}
      </div>
      {link ? (
        href ? (
          <Link className={styles.cardLink} href={href}>
            {linkContent}
          </Link>
        ) : (
          <button className={styles.cardLink} type="button">
            {linkContent}
          </button>
        )
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  const [periodOpen, setPeriodOpen] = useState(false);
  const [period, setPeriod] = useState("This week · 1–7 Dec");
  const periodRef = useRef<HTMLDivElement | null>(null);
  const user = useAppSelector((state) => state.auth.user);
  const dash = useResource<Dashboard>("dashboard:me", "/api/dashboard");
  const waiting = useResource<{ records: ApiRecord[] }>("evidence:waiting:3", "/api/evidence?state=pending&page_size=3");
  const open_issues = useResource<{ issues: ApiIssue[] }>("issues:open:5", "/api/issues?state=open_work&page_size=5");
  const d = dash.data;
  const loading = dash.loading && !d;
  const stats = build_stats(d);
  const pipelineSteps = build_pipeline(d);
  const first_name = user?.full_name.split(" ")[0] ?? "";
  const gapRows = (d?.coverage.by_contract ?? [])
    .filter((c) => c.missing > 0)
    .slice(0, 5)
    .map((c) => ({
      id: c.contract_id,
      title: c.reference,
      meta: `${c.affected_requirements} requirement${c.affected_requirements === 1 ? "" : "s"} short`,
      count: `${fmt_count(c.verified)} of ${fmt_count(c.required)} evidenced`,
      progress: c.coverage_percent ?? 0,
      tone: (c.coverage_percent ?? 0) < 50 ? "danger" : "warning",
    }));
  const reviewItems = (waiting.data?.records ?? []).map((r) => ({
    id: r.record_id,
    title: r.activity_name ?? "Inspection",
    meta: r.site_name ?? "",
    byline: `${r.submitter_name ?? ""} · ${time_label(r.submitted_at)}`,
    photo_url: r.first_file_url,
  }));
  const sites = (d?.sites ?? [])
    .slice(0, 5)
    .map((site) => ({
      id: site.site_id,
      name: site.name,
      issues: `${fmt_count(site.open_issues)} open`,
      last: `${fmt_count(site.pending_evidence)} pending`,
      label: attention_text[site.attention],
      tone: attention_tone[site.attention],
      href: `/admin/sites/${site.site_id}`,
    }));
  const issues = (open_issues.data?.issues ?? [])
    .slice(0, 5)
    .map((issue) => ({
      id: issue.issue_id,
      title: issue.title,
      meta: `Due ${when_label(issue.due_at)}`,
      status: issue.state.replace(/_/g, " "),
      tone: issue_tone[issue.state] ?? "open",
    }));
  const activity = (d?.activity ?? [])
    .slice(0, 5)
    .map((event) => ({
      id: event.event_id,
      icon: "check" as const,
      tone: "brand",
      text: summary_text(event.summary) ?? event.event_type.replace(/[._]/g, " "),
      time: when_label(event.at),
    }));
  const nothing_yet =
    gapRows.length === 0 && reviewItems.length === 0 && sites.length === 0 && issues.length === 0 && activity.length === 0;

  useEffect(() => {
    if (!periodOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && periodRef.current?.contains(event.target)) return;
      setPeriodOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [periodOpen]);

  return (
    <main className={styles.page}>
      <AdminSidebar />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="Dashboard" />
        <header className={styles.mobileDashboardHeader}>
          <div>
            <span>{period}</span>
            <h1>Hello, {first_name}</h1>
          </div>
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="dashboard" />
          ) : (
            <>
              <div className={styles.pageHeader}>
                <div>
                  <h1>Hello, {first_name}</h1>
                  <p>Here&apos;s what needs your attention across {fmt_count(d?.scope.site_count ?? 0)} sites.</p>
                </div>
                <div className={styles.headerActions}>
                  <div className={styles.periodWrap} ref={periodRef}>
                    <button
                      className={styles.periodButton}
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={periodOpen}
                      onClick={() => setPeriodOpen((current) => !current)}
                    >
                      <Icon name="calendar" size={16} />
                      {period}
                      <Icon name="chevron-down" size={16} />
                    </button>
                    {periodOpen ? (
                      <div className={styles.periodMenu} role="listbox">
                        {["This week · 1–7 Dec", "Last week · 24–30 Nov", "This month · December"].map((option) => (
                          <button
                            key={option}
                            type="button"
                            role="option"
                            aria-selected={period === option}
                            onClick={() => {
                              setPeriod(option);
                              setPeriodOpen(false);
                            }}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <Link className={styles.primaryButton} href="/admin/reports/new">
                    <Icon name="file" size={18} />
                    Generate report
                  </Link>
                </div>
              </div>
              <div className={styles.stats}>
                {stats.map((stat) => (
                  <article className={styles.statCard} key={stat.label}>
                    <div className={`${styles.statIcon} ${styles[`tone${stat.tone}`]}`}>
                      <img className={styles.statIconImage} src={stat.iconSrc} alt="" />
                    </div>
                    <span className={styles.statLabel}>
                      <span className={styles.desktopStatLabel}>{stat.label}</span>
                      <span className={styles.mobileStatLabel}>{stat.mobileLabel}</span>
                    </span>
                    <strong>{stat.value}</strong>
                    <small>
                      <span className={styles.desktopStatCopy}>{stat.copy}</span>
                      <span className={styles.mobileStatCopy}>{stat.mobileCopy}</span>
                    </small>
                  </article>
                ))}
              </div>
              <section className={styles.pipeline}>
                {pipelineSteps.map((step, index) => (
                  <Fragment key={step.label}>
                    {index > 0 ? (
                      <span className={styles.pipelineChevron} aria-hidden="true">
                        <img src="/assets/dashboard/pipeline-chevron-right.svg" alt="" />
                      </span>
                    ) : null}
                    <div className={styles.pipelineStep}>
                      <div className={styles.pipelineTitle}>
                        <span>{index + 1}</span>
                        <small>
                          <span className={styles.desktopPipelineLabel}>{step.label}</span>
                          <span className={styles.mobilePipelineLabel}>{step.mobileLabel}</span>
                        </small>
                      </div>
                      <div className={styles.pipelineMetric}>
                        <strong>{step.value}</strong>
                        <p>
                          <span className={styles.desktopPipelineCopy}>{step.copy}</span>
                          <span className={styles.mobilePipelineCopy}>{step.mobileCopy}</span>
                        </p>
                      </div>
                      {step.href ? (
                        <Link className={styles.pipelineAction} href={step.href}>
                          {step.action}
                          <img className={styles.pipelineArrow} src="/assets/dashboard/pipeline-arrow-right.svg" alt="" />
                        </Link>
                      ) : (
                        <button className={styles.pipelineAction} type="button">
                          {step.action}
                          <img className={styles.pipelineArrow} src="/assets/dashboard/pipeline-arrow-right.svg" alt="" />
                        </button>
                      )}
                    </div>
                  </Fragment>
                ))}
              </section>
              {nothing_yet ? (
                <section className={styles.emptyDashboard} aria-label="Nothing to show yet">
                  <div className={styles.emptyIntro}>
                    <img className={styles.emptyImage} src="/assets/dashboard/empty-dashboard.svg" alt="" width={280} height={190} />
                    <div className={styles.emptyCopy}>
                      <h2>Nothing to see here yet</h2>
                      <p>
                        This area is empty because no work has been recorded on site. As soon as your team starts recording work,
                        you&apos;ll see the important stuff appear here.
                      </p>
                      <ul className={styles.emptyTiles}>
                        <li>
                          <span className={styles.emptyTileIcon}>
                            <Icon name="alert" size={18} />
                          </span>
                          <strong>Missing evidence</strong>
                          <small>Requirements that still need proof</small>
                        </li>
                        <li>
                          <span className={styles.emptyTileIcon}>
                            <Icon name="check" size={18} />
                          </span>
                          <strong>Awaiting verification</strong>
                          <small>Records ready for your review</small>
                        </li>
                        <li>
                          <span className={styles.emptyTileIcon}>
                            <Icon name="building" size={18} />
                          </span>
                          <strong>Issues and sites</strong>
                          <small>What&apos;s open and how each site is doing</small>
                        </li>
                        <li>
                          <span className={styles.emptyTileIcon}>
                            <Icon name="activity" size={18} />
                          </span>
                          <strong>Recent activity</strong>
                          <small>A log of everything that happens</small>
                        </li>
                      </ul>
                    </div>
                  </div>
                </section>
              ) : (
                <div className={styles.columns}>
                  <div className={styles.leftColumn}>
                    <section className={styles.card}>
                      <CardHeader
                        title="Missing contract evidence"
                        mobileTitle="Missing contract evidence"
                        copy="Requirements without enough verified evidence this period"
                        link={gapRows.length > 0 ? `View all ${fmt_count(d?.coverage.totals.missing ?? 0)}` : undefined}
                        mobileLink="View all"
                        href="/admin/contracts"
                      />
                      <div className={styles.gapList}>
                        {gapRows.length === 0 ? (
                          <div className={styles.gapRow}>
                            <span className={styles.gapCopy}>
                              <strong>No gaps found</strong>
                              <small>Every required check this month has evidence.</small>
                            </span>
                          </div>
                        ) : null}
                        {gapRows.map((row) => (
                          <div className={styles.gapRow} key={row.id}>
                            <span className={`${styles.gapIcon} ${styles[`tone${row.tone}`]}`}>
                              <Icon name="alert" size={18} />
                            </span>
                            <span className={styles.gapCopy}>
                              <strong>{row.title}</strong>
                              <small>{row.meta}</small>
                            </span>
                            <span className={styles.gapProgress}>
                              <small>{row.count}</small>
                              <span>
                                <i className={styles[`progress${row.tone}`]} style={{ width: `${row.progress}%` }} />
                              </span>
                            </span>
                            <Link className={styles.outlineButton} href={`/admin/contracts/${row.id}`}>
                              <span className={styles.desktopAction}>Resolve</span>
                              <span className={styles.mobileAction}>Fix</span>
                            </Link>
                          </div>
                        ))}
                      </div>
                    </section>
                    <section className={styles.card}>
                      <CardHeader
                        title="Awaiting verification"
                        copy={`${fmt_count(d?.evidence.pending ?? 0)} records submitted by operatives`}
                        link={reviewItems.length > 0 ? "Review queue" : undefined}
                        href="/admin/evidence"
                      />
                      {reviewItems.length === 0 ? (
                        <EmptyBasket compact title="Nothing waiting" copy="No records are waiting for verification." />
                      ) : null}
                      <div className={styles.reviewGrid}>
                        {reviewItems.map((item) => (
                          <Link prefetch={false} className={styles.reviewItem} href={`/admin/evidence/${item.id}`} key={item.id}>
                            <div className={styles.photoPlaceholder}>
                              <FileImg className={styles.reviewImage} src={item.photo_url} alt={`${item.title} evidence`} />
                            </div>
                            <strong>{item.title}</strong>
                            <small>{item.meta}</small>
                            <span>{item.byline}</span>
                          </Link>
                        ))}
                      </div>
                    </section>
                    <section className={`${styles.card} ${styles.tableCard}`}>
                      <CardHeader
                        title="Sites at a glance"
                        copy="Status comes from overdue issues and evidence waiting too long"
                        link={sites.length > 0 ? "All sites" : undefined}
                        href="/admin/sites"
                      />
                      {sites.length > 0 ? (
                        <div className={styles.table}>
                          <div className={styles.tableHeader}>
                            <span>Site</span>
                            <span>Status</span>
                            <span>Open issues</span>
                            <span>Evidence waiting</span>
                          </div>
                          {sites.length === 0 ? (
                            <EmptyBasket compact title="No sites to show" copy="Sites that need attention will appear here." />
                          ) : null}
                          {sites.map((site) => (
                            <Link prefetch={false} className={styles.tableRow} href={site.href} key={site.id}>
                              <span className={styles.siteCell}>
                                <strong>{site.name}</strong>
                                <small>{site.label}</small>
                              </span>
                              <span className={styles.coverageCell}>
                                <strong>{site.label}</strong>
                                <span className={styles.progressTrack}>
                                  <i
                                    className={styles[`progress${site.tone}`]}
                                    style={{ width: site.tone === "success" ? "100%" : site.tone === "warning" ? "60%" : "30%" }}
                                  />
                                </span>
                              </span>
                              <span>{site.issues}</span>
                              <span>{site.last}</span>
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </section>
                  </div>
                  <div className={styles.rightColumn}>
                    <section className={`${styles.card} ${styles.issuesCard}`}>
                      <CardHeader
                        title="Outstanding issues"
                        copy={`${fmt_count(d?.issues.open_work ?? 0)} open · ${fmt_count(d?.issues.overdue ?? 0)} overdue`}
                        link={issues.length > 0 ? "All" : undefined}
                        href="/admin/issues"
                      />
                      <div className={styles.issueList}>
                        {issues.length === 0 ? (
                          <EmptyBasket compact title="No outstanding issues" copy="Nothing is open or overdue." />
                        ) : null}
                        {issues.map((issue) => (
                          <div className={styles.issueRow} key={issue.id}>
                            <span className={styles.issueCopy}>
                              <strong>{issue.title}</strong>
                              <small>{issue.meta}</small>
                            </span>
                            <span className={`${styles.statusBadge} ${styles[`status${issue.tone}`]}`}>
                              <i />
                              {issue.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <section className={styles.card}>
                      <CardHeader
                        title="Recent activity"
                        link={activity.length > 0 ? "Audit log" : undefined}
                        href="/admin/audit-history"
                      />
                      <div className={styles.activityList}>
                        {activity.length === 0 ? <EmptyBasket compact title="No recent activity" /> : null}
                        {activity.map((item) => (
                          <div className={styles.activityRow} key={item.id}>
                            <span className={`${styles.activityIcon} ${styles[`tone${item.tone}`]}`}>
                              <Icon name={item.icon} size={14} />
                            </span>
                            <span>
                              <strong>{item.text}</strong>
                              <small>{item.time}</small>
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
      <MobileFooter />
    </main>
  );
}
