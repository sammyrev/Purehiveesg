"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { EmptyBasket } from "@/components/EmptyBasket";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { MobileFooter } from "@/components/MobileFooter";
import { time_label, type ApiIssue } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { useResource } from "@/store/useResource";
import styles from "./page.module.css";
import { fmt_count } from "@/lib/format";

type IconName = "alert" | "camera" | "check" | "check-circle" | "chevron-right" | "pin";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 12l2 2 4-4" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  pin: <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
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

type Check = {
  title: string;
  mobileTitle: string;
  detail: string;
  mobileDetail: string;
  done: boolean;
  due?: string;
};

type Home = {
  today: string;
  sites: { site_id: string; name: string; timezone: string }[];
  due_checks: { occurrence_key: string; requirement: { reference: string; wording: string } | null; due_date: string }[];
  assigned_fixes: ApiIssue[];
  recent_submissions: { record_id: string; state: string; submitted_at: string | null; work_date: string; activity_id: string | null }[];
  rejected_awaiting_redo: { record_id: string }[];
  week: { records: number; verified: number; to_redo: number };
};

/** Today's checks: what is still due, then what has already been sent today. */
const build_checks = (home: Home | null): Check[] => {
  if (!home) return [];
  const waiting = home.due_checks.map((due) => ({
    title: due.requirement?.wording || "Check due",
    mobileTitle: due.requirement?.wording || "Check due",
    detail: due.requirement?.reference ?? "From your contract",
    mobileDetail: due.requirement?.reference ?? "From your contract",
    done: false,
    due: "Due today",
  }));
  const sent = home.recent_submissions
    .filter((record) => record.work_date === home.today)
    .map((record) => ({
      title: "Inspection sent",
      mobileTitle: "Inspection sent",
      detail: `Submitted ${time_label(record.submitted_at)}`,
      mobileDetail: `Submitted ${time_label(record.submitted_at)}`,
      done: true,
    }));
  return [...waiting, ...sent];
};

function SyncStatus({ className = "" }: { className?: string }) {
  return (
    <span className={`${styles.sync} ${className}`}>
      <Icon name="check-circle" size={14} />
      Up to date
    </span>
  );
}

export default function OperatorDashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const home_res = useResource<Home>("home:me", "/api/dashboard/home");
  const home = home_res.data;
  const checks = build_checks(home);
  const done = checks.filter((check) => check.done).length;
  const first_name = user?.full_name.split(" ")[0] ?? "";
  const initials = (user?.full_name ?? "")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const site = home?.sites[0];
  const fix = home?.assigned_fixes[0];
  // A brand-new operative has no site yet, so there is nothing to check or record: show a welcome instead of empty cards.
  const is_new = home !== null && home.sites.length === 0;
  const today_text = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const week = [
    { value: fmt_count(home?.week.records ?? 0), label: "records", tone: "" },
    { value: fmt_count(home?.week.verified ?? 0), label: "verified", tone: "" },
    { value: fmt_count(home?.week.to_redo ?? 0), label: "to redo", tone: "redo" },
  ];

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="Home" className={styles.topbar} />
        <header className={styles.mobileHeader}>
          <div>
            <span>{today_text}</span>
            <h1>Hello, {first_name}</h1>
          </div>
          <span className={styles.mobileAvatar}>{initials}</span>
        </header>
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div>
              <h1>Hello, {first_name}</h1>
              <p>{is_new ? today_text : `${today_text} · ${fmt_count(done)} of ${fmt_count(checks.length)} checks done`}</p>
            </div>
            <SyncStatus className={styles.desktopOnly} />
          </header>

          {is_new ? (
            <section className={styles.welcome} aria-label="Welcome to PureHive">
              <div className={styles.welcomeIntro}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a small local illustration */}
                <img className={styles.welcomeImage} src="/assets/dashboard/empty-dashboard.svg" alt="" width={280} height={190} />
                <div className={styles.welcomeCopy}>
                  <span className={styles.welcomeBadge}>Account ready</span>
                  <h2>Welcome to PureHive, {first_name}</h2>
                  <p>
                    You&apos;re all set up. As soon as your supervisor or admin assigns you to a site, today&apos;s checks and the Record
                    work button will appear here.
                  </p>
                  <ol className={styles.welcomeSteps}>
                    <li>
                      <span className={styles.welcomeStepIcon}>
                        <Icon name="pin" size={18} />
                      </span>
                      <strong>1. Get assigned to a site</strong>
                      <small>Your supervisor or admin does this for you</small>
                    </li>
                    <li>
                      <span className={styles.welcomeStepIcon}>
                        <Icon name="camera" size={18} />
                      </span>
                      <strong>2. Record your work</strong>
                      <small>Take photos of each job as you finish it</small>
                    </li>
                    <li>
                      <span className={styles.welcomeStepIcon}>
                        <Icon name="check" size={18} />
                      </span>
                      <strong>3. Get it verified</strong>
                      <small>Your supervisor reviews and signs it off</small>
                    </li>
                  </ol>
                </div>
              </div>
            </section>
          ) : (
            <>
              <section className={styles.siteHero} aria-label="Current site">
                <span className={styles.heroPin}>
                  <Icon name="pin" size={20} />
                </span>
                <div className={styles.heroCopy}>
                  <span>You&apos;re at</span>
                  <strong>{site?.name ?? (home_res.loading ? "Loading…" : "No site assigned yet")}</strong>
                </div>
                <div className={styles.heroActions}>
                  <Link className={styles.reportButton} href="/operative/record?report=1">
                    <Icon name="alert" size={18} />
                    Report an issue
                  </Link>
                  <Link className={styles.recordButton} href="/operative/record">
                    <Icon name="camera" size={18} />
                    Record work
                  </Link>
                </div>
              </section>

              <div className={styles.grid}>
                <section className={`${styles.card} ${styles.checksCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>Today&apos;s checks</h2>
                      <p className={styles.desktopOnly}>From your site&apos;s contract requirements</p>
                    </div>
                    <span className={`${styles.cardMeta} ${styles.mobileOnly}`}>
                      {fmt_count(done)} of {fmt_count(checks.length)} done
                    </span>
                  </div>
                  <ul className={styles.checkList}>
                    {checks.length === 0 ? (
                      <li className={styles.checksEmpty}>
                        {home_res.loading ? (
                          <p>Loading…</p>
                        ) : (
                          <EmptyBasket
                            compact
                            title="Nothing is due right now"
                            copy="Checks from your site's contract will show up here when they're due."
                          />
                        )}
                      </li>
                    ) : null}
                    {checks.map((check, index) => (
                      <li className={`${styles.checkRow} ${check.done ? styles.checkDone : ""}`} key={`${check.title}-${index}`}>
                        <span className={styles.checkMark}>{check.done ? <Icon name="check" size={14} /> : null}</span>
                        <span className={styles.checkCopy}>
                          <strong>
                            <span className={styles.desktopOnly}>{check.title}</span>
                            <span className={styles.mobileOnly}>{check.mobileTitle}</span>
                          </strong>
                          <small>
                            <span className={styles.desktopOnly}>{check.detail}</span>
                            <span className={styles.mobileOnly}>{check.mobileDetail}</span>
                          </small>
                        </span>
                        {check.done ? (
                          <span className={styles.doneLabel}>Done</span>
                        ) : (
                          <>
                            <span className={styles.duePill}>
                              <i />
                              {check.due}
                            </span>
                            <Link className={`${styles.startButton} ${styles.desktopOnly}`} href="/operative/record">
                              Start
                            </Link>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>

                <aside className={styles.sideColumn}>
                  {fix ? (
                    <section className={styles.fixCard} aria-label="Fix assigned to you">
                      <span className={styles.fixIcon}>
                        <Icon name="alert" size={18} />
                      </span>
                      <span className={styles.fixCopy}>
                        <strong>Fix assigned to you</strong>
                        <small>
                          {fix.title} · by {time_label(fix.due_at)}
                        </small>
                      </span>
                      <Link
                        className={`${styles.fixChevron} ${styles.mobileOnly}`}
                        href={`/operative/issues/${fix.issue_id}`}
                        aria-label="Open issue"
                      >
                        <Icon name="chevron-right" size={16} />
                      </Link>
                      <Link className={`${styles.openIssue} ${styles.desktopOnly}`} href={`/operative/issues/${fix.issue_id}`}>
                        Open issue
                      </Link>
                    </section>
                  ) : null}

                  <section className={`${styles.card} ${styles.weekCard} ${styles.desktopOnly}`}>
                    <h2>This week</h2>
                    <div className={styles.weekStats}>
                      {week.map((stat) => (
                        <div key={stat.label}>
                          <strong className={stat.tone ? styles.redo : ""}>{stat.value}</strong>
                          <small>{stat.label}</small>
                        </div>
                      ))}
                    </div>
                  </section>
                </aside>
              </div>
            </>
          )}

          <SyncStatus className={styles.mobileSync} />
        </div>
      </section>
      <MobileFooter role="operator" />
    </main>
  );
}
