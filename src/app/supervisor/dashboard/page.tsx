/* eslint-disable @next/next/no-img-element -- Dashboard review images are local demo assets. */

"use client";

import { EmptyBasket } from "@/components/EmptyBasket";
import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import { FileImg } from "@/components/FilePhoto";
import { time_label, when_label, type ApiIssue, type ApiRecord } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { fmt_count } from "@/lib/format";

type IconName = "alert" | "check" | "chevron-right" | "clock";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
};

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type Dashboard = {
  scope: { site_count: number };
  evidence: { pending: number; oldest_pending_age_hours: number | null };
  issues: { open_work: number; overdue: number };
  coverage: { totals: { missing: number } };
  sites: { site_id: string; name: string; open_issues: number; overdue_issues: number; pending_evidence: number; attention: string }[];
};
type SiteRow = { site_id: string; name: string; open_issues: number; attention: string };

const attention_tone: Record<string, string> = { ok: "success", watch: "warning", needs_attention: "danger" };
const attention_text: Record<string, string> = { ok: "On track", watch: "Watch", needs_attention: "Needs attention" };
const issue_view: Record<string, { status: string; tone: string; action: string }> = {
  open: { status: "Open", tone: "open", action: "Assign" }, assigned: { status: "Assigned", tone: "progress", action: "Open" }, in_progress: { status: "In progress", tone: "progress", action: "Open" },
  awaiting_verification: { status: "Awaiting verification", tone: "waiting", action: "Review" }, reopened: { status: "Reopened", tone: "open", action: "Assign" },
};

/** The four headline cards. */
const build_stats = (d: Dashboard | null) => [
  { label: "My sites", mobileLabel: undefined, value: fmt_count(d?.scope.site_count ?? 0), copy: (d?.sites ?? []).slice(0, 2).map((site) => site.name).join(", ") || "None yet", mobileCopy: undefined, icon: "/assets/dashboard/sites-building.svg", tone: "brand", mobileHidden: true },
  { label: "Awaiting verification", mobileLabel: undefined, value: fmt_count(d?.evidence.pending ?? 0), copy: d?.evidence.oldest_pending_age_hours != null ? `Oldest ${fmt_count(d.evidence.oldest_pending_age_hours)} hrs` : "Nothing waiting", mobileCopy: undefined, icon: "/assets/dashboard/awaiting-verification.svg", tone: "brand", mobileHidden: true },
  { label: "Open issues", mobileLabel: undefined, value: fmt_count(d?.issues.open_work ?? 0), copy: `${fmt_count(d?.issues.overdue ?? 0)} overdue`, mobileCopy: undefined, icon: "/assets/dashboard/outstanding-issues.svg", tone: "danger", mobileHidden: false },
  { label: "Missing evidence", mobileLabel: "Missing", value: fmt_count(d?.coverage.totals.missing ?? 0), copy: "This month", mobileCopy: "this month", icon: "/assets/dashboard/missing-contract.svg", tone: "warning", mobileHidden: false },
];

export default function SupervisorDashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const dash = useResource<Dashboard>("dashboard:me", "/api/dashboard");
  const waiting = useResource<{ records: ApiRecord[] }>("evidence:waiting:3", "/api/evidence?state=pending&page_size=3");
  const open_issues = useResource<{ issues: ApiIssue[] }>("issues:open:5", "/api/issues?state=open_work&page_size=5");
  const d = dash.data;
  const first_name = user?.full_name.split(" ")[0] ?? "";
  const initials = (user?.full_name ?? "").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const stats = build_stats(d);
  const verifyItems = (waiting.data?.records ?? []).map((r) => ({ id: r.record_id, title: r.activity_name ?? "Inspection", meta: `${r.site_name ?? ""} · ${r.submitter_name ?? ""} · ${time_label(r.submitted_at)} · ${fmt_count(r.photo_count ?? 0)} photos`, checklist: r.mapped ? r.contract_reference ?? "Mapped" : "Not mapped", photo_url: r.first_file_url, href: `/supervisor/evidence/${r.record_id}` }));
  const sites: SiteRow[] = d?.sites ?? [];
  const issueItems = (open_issues.data?.issues ?? []).map((issue) => ({ id: issue.issue_id, title: issue.title, meta: `Due ${when_label(issue.due_at)}`, ...(issue_view[issue.state] ?? issue_view.open) }));
  const team = [...new Map((waiting.data?.records ?? []).filter((r) => r.submitter_name).map((r) => [r.submitter_user_id, r])).values()].map((r) => ({ id: r.record_id, initials: (r.submitter_name ?? "").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: r.submitter_name ?? "", role: `${r.site_name ?? ""} · waiting for review` }));
  return (
    <main className={styles.page}>
      <AdminSidebar role="supervisor" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="Dashboard" className={styles.supervisorTopbar} />
        <header className={styles.mobileHeader}>
          <div><span>{fmt_count(d?.scope.site_count ?? 0)} sites</span><h1>Hello, {first_name}</h1></div>
          <span className={styles.mobileAvatar}>{initials}</span>
        </header>
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div><h1>Hello, {first_name}</h1><p>You supervise {fmt_count(d?.scope.site_count ?? 0)} sites. Here&apos;s what needs you today.</p></div>
          </header>

          <div className={styles.mobileVerifyCta}>
            <span>TO VERIFY</span><strong>{fmt_count(d?.evidence.pending ?? 0)} records</strong><small>{d?.evidence.oldest_pending_age_hours != null ? `Oldest ${fmt_count(d.evidence.oldest_pending_age_hours)}h` : "All clear"}</small>
            <Link href="/supervisor/evidence"><Icon name="check" size={14} />Start verifying</Link>
          </div>

          <div className={styles.stats}>
            {stats.map((stat) => <article className={`${styles.statCard} ${stat.mobileHidden ? styles.mobileHidden : ""}`} key={stat.label}>
              <span className={`${styles.statIcon} ${styles[`tone${stat.tone}`]}`}><img src={stat.icon} alt="" /></span>
              <span className={styles.statLabel}><span className={stat.mobileLabel ? styles.desktopOnly : ""}>{stat.label}</span>{stat.mobileLabel ? <span className={styles.mobileOnly}>{stat.mobileLabel}</span> : null}</span><strong>{stat.value}</strong><small><span className={stat.mobileCopy ? styles.desktopOnly : ""}>{stat.copy}</span>{stat.mobileCopy ? <span className={styles.mobileOnly}>{stat.mobileCopy}</span> : null}</small>
            </article>)}
          </div>

          <div className={styles.dashboardGrid}>
            <div className={styles.leftColumn}>
              <section className={`${styles.card} ${styles.verifyCard}`}>
                <div className={styles.cardHeader}><div><h2>Verify next</h2><p>Newest first · {fmt_count(d?.evidence.pending ?? 0)} waiting</p></div>{verifyItems.length > 0 ? <Link href="/supervisor/evidence">Open queue <Icon name="chevron-right" size={14} /></Link> : null}</div>
                <div className={styles.verifyList}>{verifyItems.length === 0 ? <EmptyBasket compact title="Nothing to verify" copy="No records are waiting for you." /> : null}{verifyItems.map((item) => <Link prefetch={false} className={styles.verifyRow} href={item.href} key={item.id}>
                  <FileImg className={styles.reviewThumb} src={item.photo_url} alt="" />
                  <span className={styles.rowCopy}><strong>{item.title}</strong><small>{item.meta}</small></span>
                  <span className={styles.checklist}>{item.checklist}</span>
                  <span className={styles.verifyActions}><span className={styles.approve}><Icon name="check" size={14} />Review</span></span>
                </Link>)}</div>
              </section>

              <section className={`${styles.card} ${styles.sitesCard}`}>
                <div className={styles.cardHeader}><div><h2>My sites</h2><p>Where attention is needed</p></div>{sites.length > 0 ? <Link href="/supervisor/sites"><span className={styles.desktopOnly}>All sites</span><span className={styles.mobileOnly}>All</span> <Icon name="chevron-right" size={14} /></Link> : null}</div>
                <div className={styles.siteList}>{sites.length === 0 ? <EmptyBasket compact title="No sites assigned" copy="Sites assigned to you will appear here." /> : null}{sites.map((site) => <Link prefetch={false} className={styles.siteRow} href={`/supervisor/sites/${site.site_id}`} key={site.site_id}>
                  <span className={styles.siteIcon}><img src="/assets/dashboard/sites-building.svg" alt="" /></span><span className={styles.siteCopy}><strong>{site.name}</strong><small>{site.open_issues} open issue{site.open_issues === 1 ? "" : "s"}</small><small className={styles.mobileSiteCoverage}>{attention_text[site.attention]}</small></span><span className={styles.siteProgress}><b>{attention_text[site.attention]}</b><i className={styles[`progress${attention_tone[site.attention]}`]} style={{ width: attention_tone[site.attention] === "success" ? "100%" : attention_tone[site.attention] === "warning" ? "60%" : "30%" }} /></span>
                </Link>)}</div>
              </section>
            </div>

            <div className={styles.rightColumn}>
              <section className={`${styles.card} ${styles.issuesCard}`}>
                <div className={styles.cardHeader}><div><h2>Issues needing you</h2><p>{fmt_count(d?.issues.open_work ?? 0)} open · {fmt_count(d?.issues.overdue ?? 0)} overdue</p></div>{issueItems.length > 0 ? <Link href="/supervisor/issues"><span className={styles.desktopOnly}>All issues</span><span className={styles.mobileOnly}>All</span> <Icon name="chevron-right" size={14} /></Link> : null}</div>
                <div className={styles.issueList}>{issueItems.map((issue) => <Link prefetch={false} className={styles.issueRow} href={`/supervisor/issues/${issue.id}`} key={issue.id}><span className={`${styles.issueIcon} ${styles[`issueIcon${issue.tone}`]}`}><Icon name={issue.tone === "waiting" ? "clock" : "alert"} size={20} /></span><span className={styles.issueCopy}><strong>{issue.title}</strong><small><span className={styles.desktopOnly}>{issue.meta}</span><span className={styles.mobileOnly}>{issue.meta}</span></small></span><span className={`${styles.statusBadge} ${styles[`status${issue.tone}`]}`}><i />{issue.status}</span><span className={styles.issueAction}>{issue.action}</span></Link>)}</div>
              </section>

              <section className={`${styles.card} ${styles.teamCard}`}>
                <div className={styles.cardHeader}><div><h2>Waiting on you</h2></div><span className={styles.cardMeta}>{fmt_count(team.length)} people</span></div>
                <div className={styles.teamList}>{team.map((member) => <div className={styles.teamRow} key={member.id}><i>{member.initials}</i><span><strong>{member.name}</strong><small>{member.role}</small></span></div>)}</div>
              </section>
            </div>
          </div>
        </div>
      </section>
      <MobileFooter role="supervisor" />
    </main>
  );
}
