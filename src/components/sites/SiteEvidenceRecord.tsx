/* eslint-disable @next/next/no-img-element -- Evidence photos and local SVG exports are local assets. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { FileImg } from "@/components/FilePhoto";
import { ApiError } from "@/lib/api";
import { short_ref, state_label, time_label, when_label, type ApiRecordDetail } from "@/lib/work_types";
import { query_string, useAction, useResource } from "@/store/useResource";
import { siteRoutes, type SiteRole } from "./siteRoutes";
import baseStyles from "./SiteOverview.module.css";
import styles from "./SiteEvidenceRecord.module.css";
import DemoSkeleton from "@/components/DemoSkeleton";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "camera"
  | "chevron-down"
  | "chevron-left"
  | "clipboard"
  | "contract"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "pin"
  | "settings"
  | "sites"
  | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  camera: <path d="M4 7h3l1.3-2h7.4L17 7h3v11H4V7Zm4 5.5A4 4 0 1 0 16 12.5a4 4 0 0 0-8 0Z" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  pin: <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0-0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={baseStyles.icon}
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

type Blocker = { issue_id: string; state: string; title: string };
type Eligible = {
  contract_id: string;
  reference?: string;
  name?: string;
  requirements: { requirement_id: string; reference?: string; wording?: string }[];
};

const rejectReasons = ["Photo unclear", "Area missed", "Wrong activity", "Not to standard"];

export function SiteEvidenceRecord({ role = "admin" }: { role?: SiteRole }) {
  const params = useParams<{ evidenceId: string }>();
  const evidence_id = params?.evidenceId ?? null;
  const act = useAction();
  const detail = useResource<{ record: ApiRecordDetail } | ApiRecordDetail>(
    `evidence:detail:${evidence_id}`,
    evidence_id ? `/api/evidence/${evidence_id}` : null,
  );
  const record = detail.data ? ("record" in detail.data ? detail.data.record : detail.data) : null;
  const routes = siteRoutes(role, record?.site_id);
  const neighbours = useResource<{ previous: string | null; next: string | null }>(
    `evidence:queue:${evidence_id}`,
    evidence_id ? `/api/dashboard/queue/${evidence_id}` : null,
  );
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [blockers, setBlockers] = useState<Blocker[]>([]);
  const [needs_gps_reason, setNeedsGpsReason] = useState(false);
  const [gps_reason, setGpsReason] = useState("");
  const [mapping_open, setMappingOpen] = useState(false);
  const [mapping_reason, setMappingReason] = useState("");

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const revision = record?.current_revision_detail ?? null;
  const eligible = useResource<{ eligible_contracts: Eligible[] }>(
    `evidence:eligible:${evidence_id}`,
    mapping_open && record
      ? `/api/contracts/eligible${query_string({ site_id: record.site_id, activity_id: record.activity_id, work_at: revision?.submitted_at })}`
      : null,
  );

  /** Sends the decision. The server decides whether it is allowed; its reasons are shown here rather than guessed. */
  const decide = async (decision: "approve" | "reject") => {
    if (!record || !revision) return;
    setBusy(true);
    setProblem(null);
    setBlockers([]);
    try {
      await act({
        method: "POST",
        path: `/api/evidence/${record.record_id}/review`,
        invalidate: ["evidence", "dashboard"],
        body: {
          revision_number: record.current_revision,
          decision,
          reason: comment.trim() || null,
          ...(needs_gps_reason ? { acknowledge_gps_exception: true, gps_exception_reason: gps_reason.trim() } : {}),
        },
      });
      if (neighbours.data?.next) router.push(`${role === "admin" ? "/admin" : "/supervisor"}/evidence/${neighbours.data.next}`);
      else router.push(role === "admin" ? "/admin/evidence" : "/supervisor/evidence");
    } catch (error) {
      if (error instanceof ApiError && error.code === "GPS_EXCEPTION_REQUIRED") setNeedsGpsReason(true);
      if (error instanceof ApiError && error.code === "UNRESOLVED_LINKED_ISSUES")
        setBlockers((error.details as { blockers?: Blocker[] } | undefined)?.blockers ?? []);
      setProblem(error instanceof ApiError ? error.message : "That didn't go through. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  /** Links the record to a contract requirement (R2: only within the contract the operative chose, if they chose one). */
  const remap = async (contract_id: string, requirement_id: string) => {
    if (!record) return;
    setBusy(true);
    setProblem(null);
    try {
      await act({
        method: "POST",
        path: `/api/evidence/${record.record_id}/remap`,
        body: { contract_id, requirement_id, reason: mapping_reason.trim() },
        invalidate: ["evidence", "dashboard", "contracts"],
      });
      setMappingOpen(false);
      setMappingReason("");
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "That didn't go through. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!record || !revision) {
    return (
      <main className={`${baseStyles.page} ${styles.recordPage}`}>
        <AdminSidebar className={styles.recordSidebar} role={role} />
        <section className={`${baseStyles.main} ${styles.recordMain}`}>
          <div className={`${baseStyles.content} ${styles.content}`}>
            {detail.loading ? (
              <DemoSkeleton variant="recordDetail" />
            ) : (
              <>
                <p role="alert">{detail.error ?? "Record not found."}</p>
                <Link href={routes.siteEvidence}>Back to evidence</Link>
              </>
            )}
          </div>
        </section>
      </main>
    );
  }

  const files = revision.files;
  const passed = revision.checklist.filter((item) => item.result === "pass").length;
  const failed = revision.checklist.filter((item) => item.result === "fail");
  const ref = short_ref("EV", record.record_id);
  const title = record.activity_name ?? "Inspection";
  const site_name = record.site?.name ?? "";
  const who = record.submitter?.name ?? "Operative";
  const initials = who
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const reviewable = record.state === "pending";
  const mapped_text = record.contract ? `Counts towards ${record.contract.reference}` : "Not mapped to a contract yet";

  return (
    <main className={`${baseStyles.page} ${styles.recordPage}`}>
      <AdminSidebar className={styles.recordSidebar} role={role} />

      <section className={`${baseStyles.main} ${styles.recordMain}`}>
        <header className={`${baseStyles.topbar} ${styles.recordTopbar}`}>
          <p className={baseStyles.breadcrumb}>
            {routes.sitesLabel} / {site_name} / {ref}
          </p>
          <GlobalSearch className={baseStyles.globalSearch} icon="/assets/site-detail/search.svg" />
          <NotificationBell />
        </header>

        <div className={`${baseStyles.content} ${styles.content}`}>
          <header className={styles.mobileReviewTop}>
            <Link className={styles.mobileBack} href={routes.siteEvidence} aria-label="Back to evidence">
              <Icon name="chevron-left" size={20} />
            </Link>
            <span>{record.state}</span>
            <div className={styles.mobileMoreWrap}>
              <button
                className={styles.mobileMore}
                type="button"
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                •••
              </button>
              {menuOpen ? (
                <div className={styles.mobileMoreMenu} role="menu">
                  <Link href={`/${role}/audit-history`} role="menuitem" onClick={() => setMenuOpen(false)}>
                    View audit trail
                  </Link>
                </div>
              ) : null}
            </div>
          </header>
          {menuOpen ? (
            <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          ) : null}

          <div className={styles.reviewBreadcrumb}>
            <Link href={routes.sites}>{routes.sitesLabel}</Link>
            <span>/</span>
            <Link href={routes.site}>{site_name}</Link>
            <span>/</span>
            <span>{ref}</span>
          </div>
          <header className={styles.reviewHeader}>
            <div className={styles.reviewTitle}>
              <Link className={styles.backButton} href={routes.siteEvidence} aria-label="Back to evidence">
                <Icon name="chevron-left" size={20} />
              </Link>
              <div>
                <h1>{title}</h1>
                <p>
                  {ref} · {site_name} · {who} · {when_label(revision.submitted_at)}
                </p>
              </div>
            </div>
            <div className={styles.reviewPager}>
              <button
                type="button"
                aria-label="Previous evidence"
                disabled={!neighbours.data?.previous}
                onClick={() =>
                  neighbours.data?.previous &&
                  router.push(`${role === "admin" ? "/admin" : "/supervisor"}/evidence/${neighbours.data.previous}`)
                }
              >
                ‹
              </button>
              <span>{state_label[record.state]}</span>
              <button
                type="button"
                aria-label="Next evidence"
                disabled={!neighbours.data?.next}
                onClick={() =>
                  neighbours.data?.next && router.push(`${role === "admin" ? "/admin" : "/supervisor"}/evidence/${neighbours.data.next}`)
                }
              >
                ›
              </button>
            </div>
          </header>

          <div className={styles.reviewLayout}>
            <section className={styles.mediaColumn}>
              <div className={styles.heroPhoto}>
                <FileImg src={files[activeImage]?.url ?? null} alt={`Photo ${activeImage + 1} of ${fmt_count(files.length)}`} />
                <button
                  className={`${styles.heroNav} ${styles.heroPrevious}`}
                  type="button"
                  aria-label="Previous image"
                  disabled={activeImage === 0}
                  onClick={() => setActiveImage((current) => Math.max(0, current - 1))}
                >
                  <img src="/assets/site-detail/evidence-chevron-right.svg" alt="" />
                </button>
                <button
                  className={`${styles.heroNav} ${styles.heroNext}`}
                  type="button"
                  aria-label="Next image"
                  disabled={activeImage >= files.length - 1}
                  onClick={() => setActiveImage((current) => Math.min(files.length - 1, current + 1))}
                >
                  <img src="/assets/site-detail/evidence-chevron-right.svg" alt="" />
                </button>
              </div>
              <div className={styles.mobileRecordSummary}>
                <h1>{title}</h1>
                <p>
                  {site_name} · {who} · {time_label(revision.submitted_at)}
                </p>
              </div>
              <div className={styles.thumbnailRow}>
                {files.map((file, index) => (
                  <button
                    className={`${styles.thumbnail} ${index === activeImage ? styles.thumbnailActive : ""}`}
                    type="button"
                    key={file.file_id}
                    onClick={() => setActiveImage(index)}
                  >
                    <FileImg src={file.url} alt={`Photo ${index + 1}`} />
                  </button>
                ))}
              </div>
              <section className={styles.checklistCard}>
                <div className={styles.checklistHeader}>
                  <h2>Checklist</h2>
                  <strong>
                    <span>{fmt_count(passed)} passed</span> · <em>{fmt_count(failed.length)} failed</em>
                  </strong>
                </div>
                <ul>
                  {revision.checklist.map((check) => (
                    <li key={check.item_id}>
                      <span
                        className={check.result === "fail" ? styles.checkFailed : styles.checkPassed}
                        role="img"
                        aria-label={check.result === "fail" ? "Failed" : "Passed"}
                      >
                        {check.result === "fail" ? (
                          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="m4.25 4.25 7.5 7.5m0-7.5-7.5 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        ) : (
                          <img src="/assets/signup/check-circle.svg" alt="" />
                        )}
                      </span>
                      <span>{check.label ?? check.item_id}</span>
                    </li>
                  ))}
                </ul>
                {record.issues.length ? (
                  <p className={styles.checklistNote}>
                    <span className={styles.checklistNoteSpacer} aria-hidden="true" />
                    <span>
                      {record.issues
                        .map((issue) => `${short_ref("IS", issue.issue_id)} ${issue.title} (${issue.state.replace("_", " ")})`)
                        .join(" · ")}
                    </span>
                  </p>
                ) : null}
                {revision.notes ? (
                  <p className={styles.checklistNote}>
                    <span className={styles.checklistNoteSpacer} aria-hidden="true" />
                    <span>
                      “{revision.notes}” — {who}
                    </span>
                  </p>
                ) : null}
              </section>
            </section>

            <aside className={styles.reviewAside}>
              <section className={styles.detailCard}>
                <div className={styles.metaPills}>
                  <span>
                    <img src="/assets/site-detail/clock.svg" alt="" />
                    {when_label(revision.submitted_at)}
                  </span>
                  <span>
                    <img src="/assets/site-detail/pin.svg" alt="" />
                    {record.gps.unverified ? "Location not confirmed" : "Location confirmed"}
                  </span>
                  <span className={styles.mobileMetaOnly}>{fmt_count(files.length)} photos</span>
                </div>
                <span className={styles.personPill}>
                  <span>{initials}</span>
                  {who}
                </span>
                <div className={styles.mappingPill}>
                  <img src="/assets/site-detail/evidence-tag-dot.svg" alt="" />
                  {mapped_text}
                </div>
                {record.state !== "draft" ? (
                  <button className={styles.changeMapping} type="button" onClick={() => setMappingOpen((open) => !open)}>
                    {record.mapped ? "Change mapping" : "Map to a requirement"}
                  </button>
                ) : null}
                {mapping_open ? (
                  <div>
                    <textarea
                      aria-label="Why are you changing the mapping?"
                      value={mapping_reason}
                      onChange={(event) => setMappingReason(event.target.value)}
                      placeholder="Reason (required)"
                      rows={2}
                    />
                    {eligible.loading ? (
                      <p>Looking for matching requirements…</p>
                    ) : (eligible.data?.eligible_contracts ?? []).length === 0 ? (
                      <p>No active requirement matches this work.</p>
                    ) : (
                      (eligible.data?.eligible_contracts ?? []).map((contract) => (
                        <div key={contract.contract_id}>
                          <strong>{contract.reference ?? contract.name}</strong>
                          {contract.requirements.map((requirement) => (
                            <button
                              type="button"
                              key={requirement.requirement_id}
                              disabled={busy || !mapping_reason.trim()}
                              onClick={() => run_in_background(remap(contract.contract_id, requirement.requirement_id))}
                            >
                              {requirement.reference} {requirement.wording}
                            </button>
                          ))}
                        </div>
                      ))
                    )}
                  </div>
                ) : null}
              </section>

              <section className={styles.decisionCard}>
                <h2>{reviewable ? "Your decision" : `This record is ${state_label[record.state].toLowerCase()}`}</h2>
                {reviewable ? (
                  <>
                    <p className={styles.rejectPrompt}>If rejecting, why?</p>
                    <div className={styles.reasonChips}>
                      {rejectReasons.map((reason) => (
                        <button type="button" key={reason} onClick={() => setComment(reason)}>
                          {reason}
                        </button>
                      ))}
                    </div>
                    <label className={styles.commentLabel} htmlFor="evidence-comment">
                      Comment for {who.split(" ")[0]}
                    </label>
                    <textarea
                      className={styles.desktopComment}
                      id="evidence-comment"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Optional when approving"
                    />
                    <textarea
                      className={styles.mobileComment}
                      id="evidence-comment-mobile"
                      aria-label={`Comment for ${who}`}
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder={`Type a note for ${who.split(" ")[0]}...`}
                    />
                    {needs_gps_reason ? (
                      <>
                        <label className={styles.commentLabel} htmlFor="gps-reason">
                          Location was not confirmed. Why are you approving anyway?
                        </label>
                        <textarea id="gps-reason" value={gps_reason} onChange={(event) => setGpsReason(event.target.value)} rows={2} />
                      </>
                    ) : null}
                    {blockers.length ? (
                      <ul role="alert">
                        {blockers.map((blocker) => (
                          <li key={blocker.issue_id}>
                            <Link href={`/${role}/issues/${blocker.issue_id}`}>{blocker.title}</Link> is still{" "}
                            {blocker.state.replace("_", " ")}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {problem ? <p role="alert">{problem}</p> : null}
                    <div className={styles.decisionActions}>
                      <button
                        className={styles.rejectButton}
                        type="button"
                        disabled={busy || !comment.trim()}
                        onClick={() => run_in_background(decide("reject"))}
                      >
                        <span>↻</span>Reject
                      </button>
                      <button
                        className={styles.approveButton}
                        type="button"
                        disabled={busy || (needs_gps_reason && !gps_reason.trim())}
                        onClick={() => run_in_background(decide("approve"))}
                      >
                        <span>✓</span>Approve
                      </button>
                    </div>
                    <p className={styles.decisionNote}>
                      Approving adds this record to the client report. You can&apos;t review your own work.
                    </p>
                  </>
                ) : (
                  <>
                    {record.decision_reason ? <p>“{record.decision_reason}”</p> : null}
                    {problem ? <p role="alert">{problem}</p> : null}
                  </>
                )}
              </section>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
