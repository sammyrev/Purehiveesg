"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { FileThumb } from "@/components/FilePhoto";
import { ApiError, new_idempotency_key, upload_private_file } from "@/lib/api";
import { short_ref, when_label } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { useAction, useResource } from "@/store/useResource";
import styles from "./page.module.css";
import DemoSkeleton from "@/components/DemoSkeleton";
import { run_in_background } from "@/lib/background";

type IconName = "alert" | "arrow-right" | "back" | "check" | "check-circle" | "clock" | "image" | "plus" | "shield" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "arrow-right": <path d="M5 12h14m-6-6 6 6-6 6" />,
  back: <path d="m15 5-7 7 7 7" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 12l2 2 4-4" />,
  clock: <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 7v5l3 2" />,
  image: (
    <path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm4 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 6-5-5-9 9" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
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

type IssueStatus = "assigned" | "in-progress" | "contractor" | "verifying" | "resolved";
const statusLabel: Record<IssueStatus, string> = {
  assigned: "Assigned",
  "in-progress": "In progress",
  contractor: "Needs contractor",
  verifying: "Awaiting verification",
  resolved: "Resolved",
};

type ApiIssueDetail = {
  issue_id: string;
  title: string;
  description: string | null;
  instructions: string | null;
  site_name: string | null;
  state: string;
  priority: string;
  contractor_needed: boolean;
  reported_at: string;
  due_at: string;
  overdue: boolean;
  files: { file_id: string; url: string | null }[];
  next_actions: string[];
  attempts: { attempt_number: number; decision: string | null; decision_reason: string | null }[];
};

/** The label the screen shows for the server's issue state. */
const status_of = (issue: ApiIssueDetail): IssueStatus =>
  issue.state === "awaiting_verification"
    ? "verifying"
    : issue.state === "resolved"
      ? "resolved"
      : issue.contractor_needed
        ? "contractor"
        : issue.state === "in_progress"
          ? "in-progress"
          : "assigned";

type Stage = "details" | "fix";
type Choice = "fixed" | "working" | "contractor";
type Photo = { id: number; src: string; file: File };

const choices: Array<{ id: Choice; title: string; hint: string; icon: IconName; tone: string }> = [
  {
    id: "fixed",
    title: "Fixed — add proof",
    hint: "Upload after photos for your supervisor to verify",
    icon: "check-circle",
    tone: "green",
  },
  { id: "working", title: "Still working on it", hint: "Keeps status as in progress", icon: "clock", tone: "blue" },
  {
    id: "contractor",
    title: "Can’t fix — needs contractor",
    hint: "Your supervisor will be notified to escalate",
    icon: "alert",
    tone: "red",
  },
];

function StatusChip({ status }: { status: IssueStatus }) {
  return <span className={`${styles.chip} ${styles[`chip_${status}`]}`}>{statusLabel[status]}</span>;
}

export default function OperatorIssuePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);
  const act = useAction();
  const detail = useResource<{ issue: ApiIssueDetail }>(`issues:detail:${params?.id}`, params?.id ? `/api/issues/${params.id}` : null);
  const issue = detail.data?.issue ?? null;
  const fileInput = useRef<HTMLInputElement>(null);
  const nextPhotoId = useRef(1);
  const [stage, setStage] = useState<Stage>("details");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [choice, setChoice] = useState<Choice>("fixed");
  const [afterPhotos, setAfterPhotos] = useState<Photo[]>([]);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  if (!issue) {
    if (detail.loading)
      return (
        <main className={styles.page}>
          <AdminSidebar role="operator" />
          <section className={styles.main}>
            <div className={styles.content}>
              <DemoSkeleton variant="recordDetail" />
            </div>
          </section>
        </main>
      );
    return (
      <main className={styles.page}>
        <AdminSidebar role="operator" />
        <section className={styles.main}>
          <DashboardTopbar breadcrumb="My issues" className={styles.topbar} />
          <div className={styles.content}>
            <div className={styles.notFound}>
              <h1>Issue not found</h1>
              <p>{detail.error ?? "We couldn't find that issue assigned to you."}</p>
              <Link className={styles.backLink} href="/operative/dashboard">
                Back to home
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const go = (next: Stage) => {
    setStage(next);
    window.scrollTo({ top: 0 });
  };
  const goBack = () => (stage === "fix" ? go("details") : router.push("/operative/dashboard"));
  const openSheet = () => {
    setChoice("fixed");
    setSheetOpen(true);
  };
  /** Runs a workflow call, then shows the server's answer; a refusal is shown, never swallowed. */
  const run = async (path: string, body?: unknown) => {
    setBusy(true);
    setProblem(null);
    try {
      await act({
        method: "POST",
        path: `/api/issues/${issue.issue_id}/${path}`,
        body,
        idempotency_key: new_idempotency_key(),
        invalidate: ["issues", "home", "dashboard"],
      });
      return true;
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "That didn't go through. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const confirmChoice = async () => {
    if (issue.next_actions.includes("start") && !(await run("start"))) return;
    if (choice === "fixed") {
      setSheetOpen(false);
      go("fix");
      return;
    }
    const done =
      choice === "working" ? await run("still-working", { note: note.trim() || null }) : await run("escalate", { note: note.trim() });
    if (done) setSheetOpen(false);
  };
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({ id: nextPhotoId.current++, src: URL.createObjectURL(file), file }));
    if (added.length) setAfterPhotos((current) => [...current, ...added]);
  };
  const submitFix = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const after_file_urls = await Promise.all(afterPhotos.map((photo) => upload_private_file(photo.file, "issue_proof", token)));
      await act({
        method: "POST",
        path: `/api/issues/${issue.issue_id}/submit-fix`,
        body: { notes: description.trim(), after_file_urls },
        idempotency_key: new_idempotency_key(),
        invalidate: ["issues", "home", "dashboard"],
      });
      setAfterPhotos([]);
      setDescription("");
      go("details");
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "We couldn't send the fix. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const status = status_of(issue);
  const ref = short_ref("IS", issue.issue_id);
  const canWork = issue.next_actions.some((action) => ["start", "still_working", "escalate", "submit_fix"].includes(action));
  const canSubmit = afterPhotos.length > 0 && description.trim().length > 0 && !busy;
  const mainAction = status === "assigned" ? "Start work" : "Update status";
  const verifying = status === "verifying" || status === "resolved";
  const breadcrumb = stage === "fix" ? `My issues / ${ref} / Submit fix` : `My issues / ${ref}`;
  const mobileTitle = stage === "fix" ? `Fix: ${issue.title}` : ref;
  const extraAfter = afterPhotos.slice(1);

  const actionButton =
    verifying || !canWork ? null : (
      <button className={styles.primaryButton} type="button" onClick={openSheet}>
        {status === "assigned" ? <Icon name="arrow-right" size={16} /> : null}
        {mainAction}
      </button>
    );

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb={breadcrumb} className={styles.topbar} />
        <header className={styles.mobileBar}>
          <button className={styles.mobileBack} type="button" onClick={goBack} aria-label="Back">
            <Icon name="back" size={18} />
          </button>
          <h1>{mobileTitle}</h1>
          <span />
        </header>

        <div className={styles.content}>
          {stage === "details" ? (
            <>
              <header className={styles.pageHeader}>
                <div className={styles.headerCopy}>
                  <div className={`${styles.chips} ${styles.mobileOnly}`}>
                    <StatusChip status={status} />
                    <span className={`${styles.chip} ${styles[`chip_${issue.priority}`]}`}>{issue.priority}</span>
                  </div>
                  <h1>{issue.title}</h1>
                  <p className={styles.desktopOnly}>
                    {ref} · {issue.site_name}
                  </p>
                  <p className={styles.mobileOnly}>{issue.site_name}</p>
                </div>
                <div className={`${styles.chips} ${styles.desktopOnly}`}>
                  <StatusChip status={status} />
                  <span className={`${styles.chip} ${styles[`chip_${issue.priority}`]}`}>{issue.priority}</span>
                </div>
              </header>

              {verifying ? (
                <div className={`${styles.strip} ${styles.stripDone}`}>
                  <Icon name="check-circle" size={16} />
                  <span>
                    {status === "resolved"
                      ? "This issue is resolved. Thank you."
                      : "Sent to your supervisor for verification. You'll be notified if anything needs redoing."}
                  </span>
                </div>
              ) : (
                <div className={styles.strip}>
                  <Icon name="clock" size={16} />
                  <span>
                    {issue.overdue ? "Overdue · was due " : "Due "}
                    {when_label(issue.due_at)}
                  </span>
                  <div className={styles.desktopOnly}>{actionButton}</div>
                </div>
              )}

              {status === "contractor" ? (
                <div className={`${styles.strip} ${styles.stripWarn}`}>
                  <Icon name="alert" size={16} />
                  <span>Your supervisor has been told this needs a contractor.</span>
                </div>
              ) : null}

              <div className={styles.grid}>
                <section className={`${styles.card} ${styles.reportCard}`}>
                  <h2 className={styles.desktopOnly}>Original report</h2>
                  <span className={`${styles.cardLabel} ${styles.mobileOnly}`}>Original report</span>
                  <div className={styles.reportPhotos}>
                    {issue.files.map((file, index) => (
                      <FileThumb className={styles.photo} src={file.url} alt={`Report photo ${index + 1}`} key={file.file_id} />
                    ))}
                  </div>
                  <p>
                    {issue.description
                      ? `“${issue.description}” — ${when_label(issue.reported_at)}`
                      : `Reported ${when_label(issue.reported_at)}`}
                  </p>
                </section>

                <div className={styles.sideColumn}>
                  {issue.instructions ? (
                    <section className={`${styles.card} ${styles.noteCard}`}>
                      <div className={styles.noteHead}>
                        <span className={styles.avatar}>S</span>
                        <span>
                          <strong>From your supervisor</strong>
                        </span>
                      </div>
                      <blockquote>“{issue.instructions}”</blockquote>
                    </section>
                  ) : null}
                  {issue.attempts
                    .filter((attempt) => attempt.decision === "rejected")
                    .map((attempt) => (
                      <section className={`${styles.card} ${styles.noteCard}`} key={attempt.attempt_number}>
                        <div className={styles.noteHead}>
                          <span className={styles.avatar}>S</span>
                          <span>
                            <strong>Fix {attempt.attempt_number} was not accepted</strong>
                          </span>
                        </div>
                        <blockquote>“{attempt.decision_reason}”</blockquote>
                      </section>
                    ))}
                  <section className={`${styles.card} ${styles.doneCard} ${styles.desktopOnly}`}>
                    <h2>When you&apos;re done</h2>
                    <p>Take an after photo from the same angle, then submit. Your supervisor will verify it.</p>
                  </section>
                </div>
              </div>

              {actionButton ? <div className={`${styles.bottomBar} ${styles.mobileOnly}`}>{actionButton}</div> : null}
            </>
          ) : (
            <>
              <header className={styles.pageHeader}>
                <button className={`${styles.headerBack} ${styles.desktopOnly}`} type="button" onClick={goBack} aria-label="Back to issue">
                  <Icon name="back" size={18} />
                </button>
                <div className={styles.headerCopy}>
                  <h1 className={styles.desktopOnly}>Submit fix: {issue.title}</h1>
                  <p className={styles.desktopOnly}>Show the before and after so your supervisor can verify and close the issue.</p>
                </div>
                <div className={`${styles.chips} ${styles.desktopOnly}`}>
                  <StatusChip status={status} />
                </div>
              </header>

              <div className={styles.grid}>
                <section className={`${styles.card} ${styles.fixCard}`}>
                  <div className={styles.beforeAfter}>
                    <div>
                      <span className={styles.cardLabel}>BEFORE (from report)</span>
                      <FileThumb className={`${styles.photo} ${styles.photoBig}`} src={issue.files[0]?.url ?? null} alt="Before photo" />
                    </div>
                    <div>
                      <span className={styles.cardLabel}>AFTER</span>
                      {afterPhotos[0] ? (
                        <span
                          className={`${styles.photo} ${styles.photoBig}`}
                          style={{ backgroundImage: `url(${afterPhotos[0].src})` }}
                          role="img"
                          aria-label="After photo"
                        />
                      ) : (
                        <button className={`${styles.photoBig} ${styles.addBig}`} type="button" onClick={() => fileInput.current?.click()}>
                          <Icon name="plus" size={18} />
                          <span>Add after photo</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className={styles.extraRow}>
                    {extraAfter.map((photo) => (
                      <span
                        className={`${styles.photo} ${styles.photoSmall}`}
                        style={{ backgroundImage: `url(${photo.src})` }}
                        key={photo.id}
                      />
                    ))}
                    {afterPhotos.length ? (
                      <button className={styles.addSmall} type="button" onClick={() => fileInput.current?.click()}>
                        <Icon name="plus" size={16} />
                        <span>
                          <span className={styles.desktopOnly}>Add photo</span>
                          <span className={styles.mobileOnly}>Add</span>
                        </span>
                      </button>
                    ) : null}
                  </div>
                  <input
                    ref={fileInput}
                    className={styles.fileInput}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => {
                      addFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />

                  <label className={styles.fieldLabel} htmlFor="fix-description">
                    What did you do?
                  </label>
                  <textarea
                    id="fix-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="e.g. Replaced washer and tightened tap. Tested 5 mins — no leak. Floor dried."
                    rows={3}
                  />
                  {problem ? <p role="alert">{problem}</p> : null}
                  <p className={`${styles.autoNote} ${styles.mobileOnly}`}>
                    <Icon name="shield" size={14} />
                    Time, location and your name are added automatically.
                  </p>
                </section>

                <div className={styles.sideColumn}>
                  <section className={`${styles.card} ${styles.stampCard} ${styles.desktopOnly}`}>
                    <h2>
                      <Icon name="shield" size={14} />
                      Added automatically
                    </h2>
                    <p>Time, location and your name are stamped on every photo.</p>
                  </section>
                  <button
                    className={`${styles.primaryButton} ${styles.submitButton} ${styles.desktopOnly}`}
                    type="button"
                    disabled={!canSubmit}
                    onClick={() => run_in_background(submitFix())}
                  >
                    <Icon name="check" size={16} />
                    Submit for verification
                  </button>
                </div>
              </div>

              <div className={`${styles.bottomBar} ${styles.mobileOnly}`}>
                <button className={styles.primaryButton} type="button" disabled={!canSubmit} onClick={() => run_in_background(submitFix())}>
                  <Icon name="check" size={16} />
                  Submit for verification
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {sheetOpen ? (
        <div className={styles.scrim} role="presentation" onMouseDown={() => setSheetOpen(false)}>
          <section
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <span className={styles.grabber} aria-hidden="true" />
            <header className={styles.sheetHeader}>
              <h2 id="status-title">Update status</h2>
              <button className={styles.sheetClose} type="button" aria-label="Close" onClick={() => setSheetOpen(false)}>
                <Icon name="x" size={16} />
              </button>
            </header>
            <div className={styles.options} role="radiogroup" aria-labelledby="status-title">
              {choices.map((option) => (
                <button
                  className={`${styles.option} ${option.id === choice ? styles.optionOn : ""}`}
                  type="button"
                  role="radio"
                  aria-checked={option.id === choice}
                  key={option.id}
                  onClick={() => setChoice(option.id)}
                >
                  <span className={`${styles.optionIcon} ${styles[`tone_${option.tone}`]}`}>
                    <Icon name={option.icon} size={16} />
                  </span>
                  <span className={styles.optionCopy}>
                    <strong>{option.title}</strong>
                    <small>{option.hint}</small>
                  </span>
                </button>
              ))}
            </div>
            {choice !== "fixed" ? (
              <textarea
                className={styles.sheetNote}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                placeholder={choice === "contractor" ? "Why does this need a contractor? (required)" : "Optional note for your supervisor"}
                aria-label="Note for your supervisor"
              />
            ) : null}
            {problem ? <p role="alert">{problem}</p> : null}
            <footer className={styles.sheetFooter}>
              <button className={styles.cancelButton} type="button" onClick={() => setSheetOpen(false)}>
                Cancel
              </button>
              <button
                className={styles.primaryButton}
                type="button"
                disabled={busy || (choice === "contractor" && !note.trim())}
                onClick={() => run_in_background(confirmChoice())}
              >
                {busy ? "Saving…" : "Continue"}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </main>
  );
}
