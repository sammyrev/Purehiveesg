/* eslint-disable @next/next/no-img-element -- Figma-style interface icons and demo evidence use local assets. */
"use client";

import { EmptyBasket } from "@/components/EmptyBasket";
import { summary_text } from "@/lib/event_summary";
import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { FileImg } from "@/components/FilePhoto";
import { ApiError, new_idempotency_key } from "@/lib/api";
import { short_ref, when_label } from "@/lib/work_types";
import { useAction, useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import { issueRoutes, type IssueRole } from "./issueRoutes";
import styles from "./IssueDetail.module.css";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import DemoSkeleton from "@/components/DemoSkeleton";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "camera"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "clipboard"
  | "close"
  | "contract"
  | "edit"
  | "file"
  | "grid"
  | "image"
  | "logout"
  | "message"
  | "more"
  | "refresh"
  | "settings"
  | "sites"
  | "team"
  | "users";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  camera: <path d="M4 7h3l1.3-2h7.4L17 7h3v11H4V7Zm4 5.5A4 4 0 1 0 16 12.5a4 4 0 0 0-8 0Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  edit: <path d="m4 16 9.5-9.5a2.1 2.1 0 0 1 3 3L7 19H4v-3Zm8-7 3 3" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  image: <path d="M4 5h16v14H4V5Zm3 3h.01M5 16l4-4 3 3 2-2 5 5" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" />
    </>
  ),
  refresh: <path d="M20 11a8 8 0 0 0-14-4L4 9m0 0V5m0 4h4M4 13a8 8 0 0 0 14 4l2-2m0 0v4m0-4h-4" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  users: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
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

type Photo = { file_id: string; url: string | null };
type Attempt = {
  attempt_number: number;
  notes: string | null;
  decision: string | null;
  decision_reason: string | null;
  created_at: string;
  before_files: Photo[];
  after_files: Photo[];
};
type IssueFull = {
  issue_id: string;
  title: string;
  description: string | null;
  instructions: string | null;
  category: string;
  priority: string;
  state: string;
  site_name: string | null;
  assignee_user_id: string | null;
  assignee_name: string | null;
  reporter_name: string | null;
  reported_at: string;
  due_at: string;
  overdue: boolean;
  record_id: string | null;
  files: Photo[];
  attempts: Attempt[];
  next_actions: string[];
  timeline: { event_type: string; summary: unknown; actor_role: string | null; at: string }[];
};
type Member = { user_id: string; full_name: string; role: string };

type EvidenceItem = { file_id: string; src: string | null; alt: string; title: string; context: string };

const state_text: Record<string, string> = {
  open: "Open",
  assigned: "Assigned",
  in_progress: "In progress",
  awaiting_verification: "Awaiting verification",
  reopened: "Reopened",
  resolved: "Resolved",
};
const steps_order = ["open", "assigned", "in_progress", "awaiting_verification", "resolved"];
const initials_of = (name: string | null): string =>
  (name ?? "")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function Badge({ children, tone }: { children: ReactNode; tone: "warning" | "danger" | "neutral" | "contract" }) {
  return (
    <span className={`${styles.badge} ${styles[`badge${tone[0].toUpperCase()}${tone.slice(1)}`]}`}>
      <i />
      {children}
    </span>
  );
}

/** The five-step track, highlighting where the issue is now. */
function StatusTrack({ state }: { state: string }) {
  const current = Math.max(0, steps_order.indexOf(state === "reopened" ? "assigned" : state));
  const steps = steps_order.map((key, index) => ({
    label: state_text[key],
    state: index < current ? "done" : index === current ? "current" : "future",
  }));

  return (
    <section className={styles.statusTrack} aria-label="Issue status history">
      {steps.map((step, index) => (
        <Fragment key={step.label}>
          <div className={styles.trackItem}>
            <div className={`${styles.trackMarker} ${styles[`track${step.state[0].toUpperCase()}${step.state.slice(1)}`]}`}>
              {step.state === "done" ? <Icon name="check" size={14} /> : index + 1}
            </div>
            <div className={`${styles.trackCopy} ${step.state === "future" ? styles.trackFuture : ""}`}>
              <strong>{step.label}</strong>
            </div>
          </div>
          {index < steps.length - 1 ? (
            <span className={`${styles.trackLine} ${index >= current ? styles.trackLineFuture : ""}`} aria-hidden="true" />
          ) : null}
        </Fragment>
      ))}
    </section>
  );
}

/** The thin mobile progress bar for the same five steps. */
function MobileProgress({ state }: { state: string }) {
  const current = Math.max(0, steps_order.indexOf(state === "reopened" ? "assigned" : state));
  return (
    <div className={styles.mobileProgress} aria-label="Issue progress">
      <div className={styles.mobileProgressTrack}>
        {steps_order.map((key, index) => (
          <i
            key={key}
            className={
              index < current ? styles.mobileProgressDone : index === current ? styles.mobileProgressCurrent : styles.mobileProgressFuture
            }
          />
        ))}
      </div>
      <small>
        Step {current + 1} of 5 · {state_text[state]}
      </small>
    </div>
  );
}

/** One photo; clicking opens it in the lightbox. */
function EvidenceImage({
  src,
  alt,
  label,
  size = "original",
  onClick,
}: {
  src: string | null;
  alt: string;
  label?: string;
  size?: "original" | "resolution";
  onClick: () => void;
}) {
  return (
    <div className={`${styles.evidenceImageWrap} ${size === "resolution" ? styles.resolutionImageWrap : ""}`}>
      <button className={styles.evidenceImageButton} type="button" aria-label={`View ${alt} in full size`} onClick={onClick}>
        <FileImg className={`${styles.evidenceImage} ${size === "resolution" ? styles.resolutionImage : ""}`} src={src} alt={alt} />
      </button>
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export function IssueDetail({ role = "admin" }: { role?: IssueRole }) {
  const routes = issueRoutes(role);
  const params = useParams<{ issueId?: string }>();
  const issueId = params?.issueId ?? "";
  const act = useAction();
  const detail = useResource<{ issue: IssueFull }>(`issues:detail:${issueId}`, issueId ? `/api/issues/${issueId}` : null);
  const issue = detail.data?.issue ?? null;
  const loading = detail.loading && !detail.data;
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("Not fully fixed");
  const [rejectComment, setRejectComment] = useState("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const team = useResource<{ members: Member[] }>("team:members", assignModalOpen ? "/api/team" : null);
  const assignees = (team.data?.members ?? []).filter((member) => member.role !== "admin");
  const [chosen_assignee, setSelectedAssignee] = useState<string | null>(null);
  const selectedAssignee = chosen_assignee ?? assignees[0]?.user_id ?? "";
  const [assignDueDate, setAssignDueDate] = useState("");
  const [assignDueTime, setAssignDueTime] = useState("17:00");
  const [assignInstructions, setAssignInstructions] = useState("");
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const timeline_paging = usePagination(issue?.timeline ?? [], issue?.issue_id ?? "");
  const last_attempt = issue?.attempts[issue.attempts.length - 1] ?? null;
  const issueEvidence = useMemo<EvidenceItem[]>(
    () =>
      issue
        ? [
            ...issue.files.map((file, index) => ({
              file_id: file.file_id,
              src: file.url,
              alt: `Original report photo ${index + 1}`,
              title: issue.title,
              context: "Original report",
            })),
            ...(last_attempt?.before_files ?? []).map((file, index) => ({
              file_id: file.file_id,
              src: file.url,
              alt: `Before photo ${index + 1}`,
              title: issue.title,
              context: "Resolution submitted · Before",
            })),
            ...(last_attempt?.after_files ?? []).map((file, index) => ({
              file_id: file.file_id,
              src: file.url,
              alt: `After photo ${index + 1}`,
              title: issue.title,
              context: "Resolution submitted · After",
            })),
          ]
        : [],
    [issue, last_attempt],
  );
  const selectedEvidenceIndex = selectedEvidence ? issueEvidence.findIndex((item) => item.file_id === selectedEvidence.file_id) : -1;
  const moveEvidence = useCallback(
    (direction: -1 | 1) => {
      const nextIndex = selectedEvidenceIndex + direction;
      if (nextIndex >= 0 && nextIndex < issueEvidence.length) setSelectedEvidence(issueEvidence[nextIndex]);
    },
    [selectedEvidenceIndex, issueEvidence],
  );

  /** Sends a reviewer action on this issue and shows the server's answer. */
  const run = async (path: string, body: unknown): Promise<boolean> => {
    setBusy(true);
    setProblem(null);
    try {
      await act({
        method: "POST",
        path: `/api/issues/${issueId}/${path}`,
        body,
        idempotency_key: new_idempotency_key(),
        invalidate: ["issues", "dashboard", "evidence"],
      });
      return true;
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "That didn't go through. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const approve = async () => {
    await run("decision", { decision: "accept", reason: comment.trim() || null });
  };
  const reject = async () => {
    if (await run("decision", { decision: "reject", reason: `${rejectReason}: ${rejectComment.trim()}` })) setRejectModalOpen(false);
  };
  const assign = async () => {
    const due_at = assignDueDate ? new Date(`${assignDueDate}T${assignDueTime || "17:00"}`).toISOString() : null;
    if (await run("assign", { assignee_user_id: selectedAssignee, instructions: assignInstructions.trim() || null, due_at }))
      setAssignModalOpen(false);
  };

  useEffect(() => {
    if (!selectedEvidence) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedEvidence(null);
      if (event.key === "ArrowLeft") moveEvidence(-1);
      if (event.key === "ArrowRight") moveEvidence(1);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [moveEvidence, selectedEvidence]);

  useEffect(() => {
    if (!assignModalOpen && !menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (assignModalOpen) setAssignModalOpen(false);
      if (menuOpen) setMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [assignModalOpen, menuOpen]);

  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Issues / {short_ref("IS", issueId)}</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {!issue ? (
            loading ? (
              <DemoSkeleton variant="issueDetail" />
            ) : (
              <p role="alert">{detail.error ?? "Issue not found."}</p>
            )
          ) : (
            <>
              <header className={styles.mobileIssueTop}>
                <Link className={styles.mobileBack} href={routes.issues} aria-label="Back to issues">
                  <Icon name="chevron-left" size={20} />
                </Link>
                <h1>{short_ref("IS", issueId)}</h1>
                <div className={styles.mobileMoreWrap}>
                  <button
                    className={styles.mobileMore}
                    type="button"
                    aria-label="More issue actions"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                  >
                    <Icon name="more" size={20} />
                  </button>
                  {menuOpen ? (
                    <div className={styles.mobileMoreMenu} role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          setAssignModalOpen(true);
                        }}
                      >
                        Reassign
                      </button>
                    </div>
                  ) : null}
                </div>
              </header>
              {menuOpen ? (
                <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
              ) : null}

              <div className={styles.breadcrumbRow}>
                <Link href={routes.issues}>Issues</Link>
                <Icon name="chevron-right" size={14} />
                <span>{short_ref("IS", issueId)}</span>
              </div>
              <div className={styles.issueHeader}>
                <div className={styles.issueHeading}>
                  <Link className={styles.backButton} href={routes.issues} aria-label="Back to issues">
                    <Icon name="chevron-left" size={20} />
                  </Link>
                  <div className={styles.issueHeaderCopy}>
                    <h1 className={styles.issueTitle}>{issue.title}</h1>
                    <div className={styles.issueBadgeRow}>
                      <Badge tone="warning">{state_text[issue.state]}</Badge>
                      <Badge tone="danger">{issue.priority}</Badge>
                    </div>
                    <p className={styles.issueSubtitleDesktop}>
                      {short_ref("IS", issueId)} · {issue.site_name}
                    </p>
                    <p className={styles.issueSubtitleMobile}>
                      {short_ref("IS", issueId)} · {issue.site_name}
                    </p>
                  </div>
                </div>
                <div className={styles.issueActions}>
                  {issue.next_actions.some((action) => action === "assign" || action === "reassign") ? (
                    <button className={styles.secondaryButton} type="button" onClick={() => setAssignModalOpen(true)}>
                      <Icon name="edit" size={18} />
                      {issue.next_actions.includes("assign") ? "Assign" : "Reassign"}
                    </button>
                  ) : null}
                  <button className={styles.moreButton} type="button" aria-label="More issue actions">
                    <img src="/assets/team/more.svg" alt="" />
                  </button>
                </div>
              </div>
              <StatusTrack state={issue.state} />
              <MobileProgress state={issue.state} />
              <div className={styles.columns}>
                <section className={`${styles.card} ${styles.detailsCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>Details</h2>
                    </div>
                  </div>
                  <dl className={styles.detailsList}>
                    <div>
                      <dt>Site</dt>
                      <dd>{issue.site_name}</dd>
                    </div>
                    <div>
                      <dt>Category</dt>
                      <dd>{issue.category}</dd>
                    </div>
                    <div>
                      <dt>Priority</dt>
                      <dd>
                        <Badge tone="danger">{issue.priority}</Badge>
                      </dd>
                    </div>
                    <div>
                      <dt>Assigned to</dt>
                      <dd>
                        <span className={styles.person}>
                          <span className={styles.avatar}>{initials_of(issue.assignee_name)}</span>
                          {issue.assignee_name ?? "Unassigned"}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt>Due</dt>
                      <dd>
                        {issue.overdue ? "Overdue · " : ""}
                        {when_label(issue.due_at)}
                      </dd>
                    </div>
                    {issue.record_id ? (
                      <div>
                        <dt>Linked to</dt>
                        <dd>
                          <Link href={`/${role}/evidence/${issue.record_id}`}>
                            <Badge tone="contract">{short_ref("EV", issue.record_id)}</Badge>
                          </Link>
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </section>
                <div className={styles.leftColumn}>
                  <section className={styles.card}>
                    <div className={styles.cardHeader}>
                      <div>
                        <h2>Original report</h2>
                        <p>
                          Reported by {issue.reporter_name ?? "an operative"} · {when_label(issue.reported_at)}
                          {issue.record_id ? ` · from inspection ${short_ref("EV", issue.record_id)}` : ""}
                        </p>
                      </div>
                      <Badge tone="neutral">{issue.category}</Badge>
                    </div>
                    <div className={`${styles.photoRow} ${styles.originalPhotoRow}`}>
                      {issue.files.map((file, index) => (
                        <EvidenceImage
                          key={file.file_id}
                          src={file.url}
                          alt={`Original report photo ${index + 1}`}
                          onClick={() => setSelectedEvidence(issueEvidence[index])}
                        />
                      ))}
                    </div>
                    {issue.description ? <p className={styles.quote}>“{issue.description}”</p> : null}
                  </section>
                  {last_attempt ? (
                    <section className={styles.card}>
                      <div className={styles.cardHeader}>
                        <div>
                          <h2>
                            {issue.attempts.length > 1
                              ? `Resolution submitted (attempt ${last_attempt.attempt_number})`
                              : "Resolution submitted"}
                          </h2>
                          <p>
                            {issue.assignee_name} · {when_label(last_attempt.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className={`${styles.photoRow} ${styles.resolutionPhotoRow}`}>
                        {last_attempt.before_files.map((file, index) => (
                          <EvidenceImage
                            size="resolution"
                            key={file.file_id}
                            src={file.url}
                            alt={`Before photo ${index + 1}`}
                            label="BEFORE"
                            onClick={() => setSelectedEvidence(issueEvidence.find((item) => item.file_id === file.file_id) ?? null)}
                          />
                        ))}
                        {last_attempt.after_files.map((file, index) => (
                          <EvidenceImage
                            size="resolution"
                            key={file.file_id}
                            src={file.url}
                            alt={`After photo ${index + 1}`}
                            label="AFTER"
                            onClick={() => setSelectedEvidence(issueEvidence.find((item) => item.file_id === file.file_id) ?? null)}
                          />
                        ))}
                      </div>
                      {last_attempt.notes ? <p className={styles.quote}>“{last_attempt.notes}”</p> : null}
                    </section>
                  ) : null}
                  {issue.next_actions.includes("accept") ? (
                    <section className={`${styles.card} ${styles.reviewCard}`}>
                      <div className={styles.cardHeader}>
                        <div>
                          <h2>Your review</h2>
                          <p>Approving closes the issue.</p>
                        </div>
                      </div>
                      <label className={styles.commentField}>
                        <span>
                          Comment <small>(optional when approving)</small>
                        </span>
                        <textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Type a note…" />
                      </label>
                      <div className={styles.reviewActions}>
                        <button className={styles.rejectButton} type="button" disabled={busy} onClick={() => setRejectModalOpen(true)}>
                          <Icon name="close" size={18} />
                          Reject &amp; reopen
                        </button>
                        <button className={styles.approveButton} type="button" disabled={busy} onClick={() => run_in_background(approve())}>
                          <Icon name="check" size={18} />
                          Approve &amp; close issue
                        </button>
                      </div>
                      {problem ? (
                        <p className={styles.reviewFeedback} role="alert">
                          {problem}
                        </p>
                      ) : null}
                    </section>
                  ) : null}
                </div>
                <section className={`${styles.card} ${styles.activityCard}`}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2>Activity</h2>
                      <p>Full audit trail</p>
                    </div>
                  </div>
                  <div className={styles.activityList}>
                    {issue.timeline.length === 0 ? <EmptyBasket compact title="No activity yet" /> : null}
                    {timeline_paging.rows.map((event, index) => (
                      <div className={styles.activityItem} key={`${event.at}-${index}`}>
                        <span className={`${styles.activityIcon} ${styles.activityRefresh}`}>
                          <Icon name="refresh" size={14} />
                        </span>
                        <span>
                          <strong>{summary_text(event.summary) ?? event.event_type.replace(/[._]/g, " ")}</strong>
                          <small>{when_label(event.at)}</small>
                        </span>
                      </div>
                    ))}
                    {issue.timeline.length > 0 ? <Pagination state={timeline_paging} noun="events" /> : null}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
        {issue?.next_actions.includes("accept") ? (
          <div className={styles.mobileActionBar}>
            <button className={styles.mobileReject} type="button" disabled={busy} onClick={() => setRejectModalOpen(true)}>
              Reject &amp; reopen
            </button>
            <button className={styles.mobileApprove} type="button" disabled={busy} onClick={() => run_in_background(approve())}>
              <Icon name="check" size={18} />
              Approve &amp; close
            </button>
          </div>
        ) : null}
      </section>
      {selectedEvidence ? (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-labelledby="evidence-preview-title">
          <button
            className={styles.lightboxScrim}
            type="button"
            aria-label="Close image preview"
            onClick={() => setSelectedEvidence(null)}
          />
          <div className={styles.lightboxPanel}>
            <header className={styles.lightboxHeader}>
              <div>
                <h2 id="evidence-preview-title">{selectedEvidence.title}</h2>
                <p>
                  {selectedEvidence.context} · {selectedEvidenceIndex + 1} of {fmt_count(issueEvidence.length)}
                </p>
              </div>
              <button
                className={styles.lightboxClose}
                type="button"
                aria-label="Close image preview"
                onClick={() => setSelectedEvidence(null)}
              >
                ×
              </button>
            </header>
            <div className={styles.lightboxImageWrap}>
              <button
                className={`${styles.lightboxNav} ${styles.lightboxPrevious}`}
                type="button"
                aria-label="Previous image"
                onClick={() => moveEvidence(-1)}
                disabled={selectedEvidenceIndex === 0}
              >
                <img src="/assets/site-detail/evidence-chevron-right.svg" alt="" />
              </button>
              <FileImg src={selectedEvidence.src} alt={selectedEvidence.alt} />
              <button
                className={`${styles.lightboxNav} ${styles.lightboxNext}`}
                type="button"
                aria-label="Next image"
                onClick={() => moveEvidence(1)}
                disabled={selectedEvidenceIndex === issueEvidence.length - 1}
              >
                <img src="/assets/site-detail/evidence-chevron-right.svg" alt="" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {assignModalOpen ? (
        <div className={styles.assignModalLayer}>
          <button
            className={styles.assignModalScrim}
            type="button"
            aria-label="Close assignment dialog"
            onClick={() => setAssignModalOpen(false)}
          />
          <div className={styles.assignModal} role="dialog" aria-modal="true" aria-labelledby="assign-action-title">
            <header className={styles.assignModalHeader}>
              <div>
                <h2 id="assign-action-title">Assign corrective action</h2>
                <p>Choose who will fix this and by when. They&apos;ll get a notification on their phone.</p>
              </div>
              <button
                className={styles.assignModalClose}
                type="button"
                aria-label="Close assignment dialog"
                onClick={() => setAssignModalOpen(false)}
              >
                <Icon name="close" size={18} />
              </button>
            </header>
            <div className={styles.assignModalBody}>
              <div className={styles.assignIssueSummary}>
                <span className={styles.assignIssueIcon}>
                  <Icon name="image" size={24} />
                </span>
                <span className={styles.assignIssueCopy}>
                  <strong>
                    {short_ref("IS", issueId)} · {issue?.title}
                  </strong>
                  <small>
                    {issue?.site_name} · reported {issue ? when_label(issue.reported_at) : ""}
                  </small>
                </span>
                <span className={styles.assignMediumBadge}>
                  <i />
                  {issue?.priority}
                </span>
              </div>
              <div className={styles.assignFieldGroup}>
                <strong>Assign to</strong>
                <div className={styles.assignAssigneeList}>
                  {assignees.map((assignee) => (
                    <button
                      className={`${styles.assignAssignee} ${selectedAssignee === assignee.user_id ? styles.assignAssigneeSelected : ""}`}
                      type="button"
                      key={assignee.user_id}
                      onClick={() => setSelectedAssignee(assignee.user_id)}
                    >
                      <span className={styles.assignAvatar}>{initials_of(assignee.full_name)}</span>
                      <span className={styles.assignAssigneeCopy}>
                        <strong>{assignee.full_name}</strong>
                        <small>{assignee.role === "operator" ? "Operative" : "Supervisor"}</small>
                      </span>
                      <span className={styles.assignRadio}>{selectedAssignee === assignee.user_id ? <span /> : null}</span>
                    </button>
                  ))}
                  {assignees.length === 0 ? <p>{team.loading ? "Loading…" : "No one to assign yet."}</p> : null}
                </div>
              </div>
              <div className={styles.assignDueRow}>
                <label>
                  <span>Due date</span>
                  <input type="date" value={assignDueDate} onChange={(event) => setAssignDueDate(event.target.value)} />
                </label>
                <label>
                  <span>Due time</span>
                  <input type="time" value={assignDueTime} onChange={(event) => setAssignDueTime(event.target.value)} />
                </label>
              </div>
              <label className={styles.assignInstructions}>
                <span>Instructions</span>
                <textarea value={assignInstructions} onChange={(event) => setAssignInstructions(event.target.value)} />
              </label>
              {problem ? <p role="alert">{problem}</p> : null}
            </div>
            <footer className={styles.assignModalFooter}>
              <button className={styles.assignCancel} type="button" onClick={() => setAssignModalOpen(false)}>
                Cancel
              </button>
              <button
                className={styles.assignConfirm}
                type="button"
                disabled={busy || !selectedAssignee}
                onClick={() => run_in_background(assign())}
              >
                <Icon name="check" size={18} />
                {busy ? "Saving…" : "Assign"}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {rejectModalOpen ? (
        <div className={styles.rejectModalLayer}>
          <button
            className={styles.rejectModalScrim}
            type="button"
            aria-label="Close reject resolution dialog"
            onClick={() => setRejectModalOpen(false)}
          />
          <div className={styles.rejectModal} role="dialog" aria-modal="true" aria-labelledby="reject-resolution-title">
            <header className={styles.rejectModalHeader}>
              <div>
                <h2 id="reject-resolution-title">Reject resolution &amp; reopen</h2>
                <p>The issue goes back to the operative with your reason. The rejection is kept in the audit history.</p>
              </div>
              <button
                className={styles.rejectModalClose}
                type="button"
                aria-label="Close reject resolution dialog"
                onClick={() => setRejectModalOpen(false)}
              >
                <Icon name="close" size={18} />
              </button>
            </header>
            <div className={styles.rejectModalBody}>
              <div className={styles.rejectReasonGroup}>
                <strong>Why are you rejecting?</strong>
                <div className={styles.rejectReasonChips}>
                  {["Photo unclear", "Not fully fixed", "Wrong area", "Needs contractor"].map((reason) => (
                    <button
                      className={`${styles.rejectChip} ${rejectReason === reason ? styles.rejectChipSelected : ""}`}
                      key={reason}
                      type="button"
                      aria-pressed={rejectReason === reason}
                      onClick={() => setRejectReason(reason)}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>
              <label className={styles.rejectComment}>
                <span>Comment for the operative (required)</span>
                <textarea value={rejectComment} onChange={(event) => setRejectComment(event.target.value)} />
              </label>
              <div className={styles.rejectAlert}>
                <Icon name="alert" size={20} />
                <div>
                  <strong>Status will change to Reopened</strong>
                  <p>The operative is notified immediately.</p>
                </div>
              </div>
              {problem ? <p role="alert">{problem}</p> : null}
            </div>
            <footer className={styles.rejectModalFooter}>
              <button className={styles.rejectCancel} type="button" onClick={() => setRejectModalOpen(false)}>
                Cancel
              </button>
              <button
                className={styles.rejectConfirm}
                type="button"
                disabled={busy || !rejectComment.trim()}
                onClick={() => run_in_background(reject())}
              >
                <Icon name="close" size={18} />
                Reject &amp; reopen
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </main>
  );
}
