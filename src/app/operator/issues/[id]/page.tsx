"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { cropStyle } from "../../records/data";
import { issues, statusLabel, type IssueStatus } from "../data";
import styles from "./page.module.css";

type IconName = "alert" | "arrow-right" | "back" | "check" | "check-circle" | "clock" | "image" | "plus" | "shield" | "x";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "arrow-right": <path d="M5 12h14m-6-6 6 6-6 6" />,
  back: <path d="m15 5-7 7 7 7" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 12l2 2 4-4" />,
  clock: <path d="M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 7v5l3 2" />,
  image: <path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm4 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 6-5-5-9 9" />,
  plus: <path d="M12 5v14M5 12h14" />,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type Stage = "details" | "fix";
type Choice = "fixed" | "working" | "contractor";
type Photo = { id: number; src: string };

const choices: Array<{ id: Choice; title: string; hint: string; icon: IconName; tone: string }> = [
  { id: "fixed", title: "Fixed — add proof", hint: "Upload after photos for Tunde to verify", icon: "check-circle", tone: "green" },
  { id: "working", title: "Still working on it", hint: "Keeps status as in progress", icon: "clock", tone: "blue" },
  { id: "contractor", title: "Can’t fix — needs contractor", hint: "Tunde will be notified to escalate", icon: "alert", tone: "red" },
];

function StatusChip({ status }: { status: IssueStatus }) {
  return <span className={`${styles.chip} ${styles[`chip_${status}`]}`}>{statusLabel[status]}</span>;
}

export default function OperatorIssuePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const issue = issues.find((entry) => entry.id === params?.id);
  const fileInput = useRef<HTMLInputElement>(null);
  const nextPhotoId = useRef(1);
  const [stage, setStage] = useState<Stage>("details");
  const [status, setStatus] = useState<IssueStatus>("assigned");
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
    return (
      <main className={styles.page}>
        <AdminSidebar role="operator" />
        <section className={styles.main}>
          <DashboardTopbar breadcrumb="My issues" className={styles.topbar} />
          <div className={styles.content}>
            <div className={styles.notFound}>
              <h1>Issue not found</h1>
              <p>We couldn&apos;t find {params?.id ?? "that issue"} assigned to you.</p>
              <Link className={styles.backLink} href="/operator/dashboard">Back to home</Link>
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
  const goBack = () => (stage === "fix" ? go("details") : router.push("/operator/dashboard"));
  const openSheet = () => {
    setChoice("fixed");
    setSheetOpen(true);
  };
  const confirmChoice = () => {
    setSheetOpen(false);
    if (choice === "fixed") {
      setStatus("in-progress");
      go("fix");
    } else {
      setStatus(choice === "working" ? "in-progress" : "contractor");
    }
  };
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files).filter((file) => file.type.startsWith("image/")).map((file) => ({ id: nextPhotoId.current++, src: URL.createObjectURL(file) }));
    if (added.length) setAfterPhotos((current) => [...current, ...added]);
  };
  const submitFix = () => {
    setStatus("verifying");
    go("details");
  };

  const canSubmit = afterPhotos.length > 0 && description.trim().length > 0;
  const mainAction = status === "assigned" ? "Start work" : "Update status";
  const verifying = status === "verifying";
  const breadcrumb = stage === "fix" ? `My issues / ${issue.id} / Submit fix` : `My issues / ${issue.id}`;
  const mobileTitle = stage === "fix" ? `Fix: ${issue.fixTitle}` : issue.id;
  const extraAfter = afterPhotos.slice(1);

  const actionButton = verifying ? null : (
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
          <button className={styles.mobileBack} type="button" onClick={goBack} aria-label="Back"><Icon name="back" size={18} /></button>
          <h1>{mobileTitle}</h1>
          <span />
        </header>

        <div className={styles.content}>
          {stage === "details" ? (
            <>
              <header className={styles.pageHeader}>
                <div className={styles.headerCopy}>
                  <div className={`${styles.chips} ${styles.mobileOnly}`}><StatusChip status={status} /><span className={`${styles.chip} ${styles.chip_high}`}>{issue.priority}</span></div>
                  <h1>{issue.title}</h1>
                  <p className={styles.desktopOnly}>{issue.id} · {issue.site} · {issue.location}</p>
                  <p className={styles.mobileOnly}>{issue.location.replace(", ", " · ")}</p>
                </div>
                <div className={`${styles.chips} ${styles.desktopOnly}`}><StatusChip status={status} /><span className={`${styles.chip} ${styles.chip_high}`}>{issue.priority}</span></div>
              </header>

              {verifying ? (
                <div className={`${styles.strip} ${styles.stripDone}`}>
                  <Icon name="check-circle" size={16} />
                  <span>Sent to Tunde for verification. You&apos;ll be notified if anything needs redoing.</span>
                </div>
              ) : (
                <div className={styles.strip}>
                  <Icon name="clock" size={16} />
                  <span className={styles.desktopOnly}>{issue.due}</span>
                  <span className={styles.mobileOnly}>{issue.dueMobile}</span>
                  <div className={styles.desktopOnly}>{actionButton}</div>
                </div>
              )}

              {status === "contractor" ? (
                <div className={`${styles.strip} ${styles.stripWarn}`}>
                  <Icon name="alert" size={16} />
                  <span>Tunde has been told this needs a contractor.</span>
                </div>
              ) : null}

              <div className={styles.grid}>
                <section className={`${styles.card} ${styles.reportCard}`}>
                  <h2 className={styles.desktopOnly}>Original report</h2>
                  <span className={`${styles.cardLabel} ${styles.mobileOnly}`}>Original report</span>
                  <div className={styles.reportPhotos}>
                    {issue.report.photos.map((photo) => <span className={styles.photo} style={cropStyle(photo)} role="img" aria-label={photo.alt} key={photo.alt} />)}
                  </div>
                  <p>
                    <span className={styles.mobileOnly}>{issue.report.text}</span>
                    <span className={styles.desktopOnly}>“{issue.report.text.replace(/\.$/, "")}.” — {issue.report.by}, {issue.report.time}</span>
                  </p>
                </section>

                <div className={styles.sideColumn}>
                  <section className={`${styles.card} ${styles.noteCard}`}>
                    <div className={styles.noteHead}>
                      <span className={styles.avatar}>{issue.from.initials}</span>
                      <span><strong>From {issue.from.name} ({issue.from.role})</strong><small>{issue.from.time}</small></span>
                    </div>
                    <blockquote>“{issue.from.message}”</blockquote>
                  </section>
                  <section className={`${styles.card} ${styles.doneCard} ${styles.desktopOnly}`}>
                    <h2>When you&apos;re done</h2>
                    <p>Take an after photo from the same angle, then submit. Tunde will verify it.</p>
                  </section>
                </div>
              </div>

              {actionButton ? <div className={`${styles.bottomBar} ${styles.mobileOnly}`}>{actionButton}</div> : null}
            </>
          ) : (
            <>
              <header className={styles.pageHeader}>
                <button className={`${styles.headerBack} ${styles.desktopOnly}`} type="button" onClick={goBack} aria-label="Back to issue"><Icon name="back" size={18} /></button>
                <div className={styles.headerCopy}>
                  <h1 className={styles.desktopOnly}>Submit fix: {issue.fixTitle}</h1>
                  <p className={styles.desktopOnly}>Show the before and after so Tunde can verify and close the issue.</p>
                </div>
                <div className={`${styles.chips} ${styles.desktopOnly}`}><StatusChip status={status} /></div>
              </header>

              <div className={styles.grid}>
                <section className={`${styles.card} ${styles.fixCard}`}>
                  <div className={styles.beforeAfter}>
                    <div>
                      <span className={styles.cardLabel}>BEFORE (from report)</span>
                      <span className={`${styles.photo} ${styles.photoBig}`} style={cropStyle(issue.report.photos[0])} role="img" aria-label="Before photo" />
                    </div>
                    <div>
                      <span className={styles.cardLabel}>AFTER</span>
                      {afterPhotos[0] ? (
                        <span className={`${styles.photo} ${styles.photoBig}`} style={{ backgroundImage: `url(${afterPhotos[0].src})` }} role="img" aria-label="After photo" />
                      ) : (
                        <button className={`${styles.photoBig} ${styles.addBig}`} type="button" onClick={() => fileInput.current?.click()}><Icon name="plus" size={18} /><span>Add after photo</span></button>
                      )}
                    </div>
                  </div>
                  <div className={styles.extraRow}>
                    {extraAfter.map((photo) => <span className={`${styles.photo} ${styles.photoSmall}`} style={{ backgroundImage: `url(${photo.src})` }} key={photo.id} />)}
                    {afterPhotos.length ? <button className={styles.addSmall} type="button" onClick={() => fileInput.current?.click()}><Icon name="plus" size={16} /><span><span className={styles.desktopOnly}>Add photo</span><span className={styles.mobileOnly}>Add</span></span></button> : null}
                  </div>
                  <input ref={fileInput} className={styles.fileInput} type="file" accept="image/*" multiple onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />

                  <label className={styles.fieldLabel} htmlFor="fix-description">What did you do?</label>
                  <textarea id="fix-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. Replaced washer and tightened tap. Tested 5 mins — no leak. Floor dried." rows={3} />
                  <p className={`${styles.autoNote} ${styles.mobileOnly}`}><Icon name="shield" size={14} />Time, location and your name are added automatically.</p>
                </section>

                <div className={styles.sideColumn}>
                  <section className={`${styles.card} ${styles.stampCard} ${styles.desktopOnly}`}>
                    <h2><Icon name="shield" size={14} />Added automatically</h2>
                    <p>Time, location and your name are stamped on every photo.</p>
                  </section>
                  <button className={`${styles.primaryButton} ${styles.submitButton} ${styles.desktopOnly}`} type="button" disabled={!canSubmit} onClick={submitFix}><Icon name="check" size={16} />Submit for verification</button>
                </div>
              </div>

              <div className={`${styles.bottomBar} ${styles.mobileOnly}`}>
                <button className={styles.primaryButton} type="button" disabled={!canSubmit} onClick={submitFix}><Icon name="check" size={16} />Submit for verification</button>
              </div>
            </>
          )}
        </div>
      </section>

      {sheetOpen ? (
        <div className={styles.scrim} role="presentation" onMouseDown={() => setSheetOpen(false)}>
          <section className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="status-title" onMouseDown={(event) => event.stopPropagation()}>
            <span className={styles.grabber} aria-hidden="true" />
            <header className={styles.sheetHeader}>
              <h2 id="status-title">Update status</h2>
              <button className={styles.sheetClose} type="button" aria-label="Close" onClick={() => setSheetOpen(false)}><Icon name="x" size={16} /></button>
            </header>
            <div className={styles.options} role="radiogroup" aria-labelledby="status-title">
              {choices.map((option) => (
                <button className={`${styles.option} ${option.id === choice ? styles.optionOn : ""}`} type="button" role="radio" aria-checked={option.id === choice} key={option.id} onClick={() => setChoice(option.id)}>
                  <span className={`${styles.optionIcon} ${styles[`tone_${option.tone}`]}`}><Icon name={option.icon} size={16} /></span>
                  <span className={styles.optionCopy}><strong>{option.title}</strong><small>{option.hint}</small></span>
                </button>
              ))}
            </div>
            <footer className={styles.sheetFooter}>
              <button className={styles.cancelButton} type="button" onClick={() => setSheetOpen(false)}>Cancel</button>
              <button className={styles.primaryButton} type="button" onClick={confirmChoice}>Continue</button>
            </footer>
          </section>
        </div>
      ) : null}
    </main>
  );
}
