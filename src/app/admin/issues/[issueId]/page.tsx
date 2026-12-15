/* eslint-disable @next/next/no-img-element -- Figma-style interface icons and demo evidence use local assets. */
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useCallback, useEffect, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "bell" | "camera" | "check" | "chevron-down" | "chevron-left" | "chevron-right" | "clipboard" | "close" | "contract" | "edit" | "file" | "grid" | "image" | "logout" | "message" | "more" | "refresh" | "settings" | "sites" | "team" | "users";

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
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
  refresh: <path d="M20 11a8 8 0 0 0-14-4L4 9m0 0V5m0 4h4M4 13a8 8 0 0 0 14 4l2-2m0 0v4m0-4h-4" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  users: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const primaryNav = [
  { label: "Dashboard", icon: "grid" as IconName, href: "/admin/dashboard" },
  { label: "Sites", icon: "sites" as IconName, href: "/admin/sites" },
  { label: "Evidence", icon: "clipboard" as IconName, count: "12", href: "/admin/evidence" },
  { label: "Issues", icon: "alert" as IconName, count: "5", href: "/admin/issues" },
  { label: "Contracts", icon: "contract" as IconName, href: "/admin/contracts" },
  { label: "Reports", icon: "file" as IconName },
];
const workspaceNav = [
  { label: "Audit history", icon: "activity" as IconName, href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];

const issueDetails: Record<string, {
  title: string;
  subtitle: string;
  mobileLocation: string;
  status: string;
  priority: string;
  location: string;
  area: string;
  assignee: string;
  initials: string;
  due: string;
  category: string;
  quote: string;
  resolutionNote: string;
}> = {
  "IS-0317": {
    title: "Damaged washroom tap",
    subtitle: "IS-0317 · Canary Wharf Tower · Level 2 washrooms, sink 3",
    mobileLocation: "Canary Wharf · L2 washrooms, sink 3",
    status: "Awaiting verification",
    priority: "High",
    location: "Canary Wharf Tower",
    area: "Level 2 washrooms · sink 3",
    assignee: "Joseph Bello",
    initials: "JB",
    due: "Today, 14:00",
    category: "Damage / repair",
    quote: "“Tap on sink 3 is loose and leaking. Water pooling on floor. Put out-of-order sign up.”",
    resolutionNote: "Replaced washer and tightened tap. Tested 5 minutes — no leak.",
  },
};

type EvidenceItem = {
  src: string;
  alt: string;
  title: string;
  context: string;
};

const issueEvidence: EvidenceItem[] = [
  { src: "/assets/dashboard/review-washroom.png", alt: "Washroom inspection evidence", title: "Washroom inspection — Level 2", context: "Original report" },
  { src: "/assets/dashboard/review-lobby.png", alt: "Washroom inspection detail", title: "Washroom inspection — Level 2", context: "Original report" },
  { src: "/assets/dashboard/review-washroom.png", alt: "Before resolution evidence", title: "Washroom inspection — Level 2", context: "Resolution submitted · Before" },
  { src: "/assets/dashboard/review-lobby.png", alt: "After resolution evidence", title: "Washroom inspection — Level 2", context: "Resolution submitted · After" },
  { src: "/assets/dashboard/review-waste-station.png", alt: "Close-up resolution evidence", title: "Washroom inspection — Level 2", context: "Resolution submitted · After · close-up" },
];

const correctiveAssignees = [
  { name: "Grace Kowalski", initials: "GK", detail: "Operative · on site now", onSite: true },
  { name: "Marcus Reid", initials: "MR", detail: "Operative · 2 open tasks" },
  { name: "Tunde Adeyemi", initials: "TA", detail: "Supervisor" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${shell.navItem} ${active ? shell.navItemActive : ""}`} type="button">{content}</button>;
}

function Badge({ children, tone }: { children: ReactNode; tone: "warning" | "danger" | "neutral" | "contract" }) {
  return <span className={`${styles.badge} ${styles[`badge${tone[0].toUpperCase()}${tone.slice(1)}`]}`}><i />{children}</span>;
}

function StatusTrack() {
  const steps = [
    { label: "Open", time: "08:40", state: "done" },
    { label: "Assigned", time: "08:51", state: "done" },
    { label: "In progress", time: "11:05", state: "done" },
    { label: "Awaiting verification", time: "13:32", state: "current" },
    { label: "Resolved", time: "—", state: "future" },
  ] as const;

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
              <small>{step.time}</small>
            </div>
          </div>
          {index < steps.length - 1 ? (
            <span className={`${styles.trackLine} ${index >= 3 ? styles.trackLineFuture : ""}`} aria-hidden="true" />
          ) : null}
        </Fragment>
      ))}
    </section>
  );
}

function MobileProgress() {
  return (
    <div className={styles.mobileProgress} aria-label="Issue progress">
      <div className={styles.mobileProgressTrack}>
        <i className={styles.mobileProgressDone} />
        <i className={styles.mobileProgressDone} />
        <i className={styles.mobileProgressDone} />
        <i className={styles.mobileProgressCurrent} />
        <i className={styles.mobileProgressFuture} />
      </div>
      <small>Step 4 of 5 · fix submitted 13:32</small>
    </div>
  );
}

function EvidenceImage({ src, alt, label, size = "original", onClick }: { src: string; alt: string; label?: string; size?: "original" | "resolution"; onClick: () => void }) {
  return <div className={`${styles.evidenceImageWrap} ${size === "resolution" ? styles.resolutionImageWrap : ""}`}><button className={styles.evidenceImageButton} type="button" aria-label={`View ${alt} in full size`} onClick={onClick}><img className={`${styles.evidenceImage} ${size === "resolution" ? styles.resolutionImage : ""}`} src={src} alt={alt} /></button>{label ? <span>{label}</span> : null}</div>;
}

export default function IssueDetailPage() {
  const loading = useDemoLoading();
  const params = useParams<{ issueId?: string }>();
  const issueId = params?.issueId ?? "IS-0317";
  const issue = issueDetails[issueId] ?? {
    ...issueDetails["IS-0317"],
    title: "Issue details",
    subtitle: `${issueId} · Brightway Cleaning`,
    mobileLocation: `${issueId} · Brightway Cleaning`,
  };
  const [comment, setComment] = useState("");
  const [reviewAction, setReviewAction] = useState<"reject" | "approve" | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("Not fully fixed");
  const [rejectComment, setRejectComment] = useState("Tap still drips slightly in the after video. Please replace the full cartridge — spare in store B1.");
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState("Grace Kowalski");
  const [assignDueDate, setAssignDueDate] = useState("Today");
  const [assignDueTime, setAssignDueTime] = useState("12:30");
  const [assignInstructions, setAssignInstructions] = useState("Use wet-floor signs. Spill kit is in the lobby cupboard.");
  const [requirePhotos, setRequirePhotos] = useState(true);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const selectedEvidenceIndex = selectedEvidence ? issueEvidence.indexOf(selectedEvidence) : -1;
  const moveEvidence = useCallback((direction: -1 | 1) => {
    const nextIndex = selectedEvidenceIndex + direction;
    if (nextIndex >= 0 && nextIndex < issueEvidence.length) setSelectedEvidence(issueEvidence[nextIndex]);
  }, [selectedEvidenceIndex]);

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

  return <main className={shell.page}>
    <aside className={shell.sidebar}>
      <Link className={shell.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={shell.workspaceSwitcher} type="button"><span className={shell.workspaceAvatar}>BC</span><span className={shell.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Issues"} />)}</div>
      <div className={shell.navGroup}><span className={shell.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={shell.sidebarSpacer} />
      <div className={shell.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={shell.userRow}><span className={shell.userAvatar}>AO</span><span className={shell.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={shell.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Issues / {issueId}</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="issueDetail" /> : <>
          <header className={styles.mobileIssueTop}>
            <Link className={styles.mobileBack} href="/admin/issues" aria-label="Back to issues">
              <Icon name="chevron-left" size={20} />
            </Link>
            <h1>{issueId}</h1>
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
          {menuOpen ? <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}

          <div className={styles.breadcrumbRow}><Link href="/admin/issues">Issues</Link><Icon name="chevron-right" size={14} /><span>{issueId}</span></div>
          <div className={styles.issueHeader}>
            <div className={styles.issueHeaderCopy}>
              <h1 className={styles.issueTitle}>{issue.title}</h1>
              <div className={styles.issueBadgeRow}>
                <Badge tone="warning">{issue.status}</Badge>
                <Badge tone="danger">{issue.priority}</Badge>
              </div>
              <p className={styles.issueSubtitleDesktop}>{issue.subtitle}</p>
              <p className={styles.issueSubtitleMobile}>{issueId} · Brightway Cleaning</p>
            </div>
            <div className={styles.issueActions}>
              <button className={styles.secondaryButton} type="button" onClick={() => setAssignModalOpen(true)}><Icon name="edit" size={18} />Reassign</button>
              <button className={styles.moreButton} type="button" aria-label="More issue actions"><img src="/assets/team/more.svg" alt="" /></button>
            </div>
          </div>
          <StatusTrack />
          <MobileProgress />
          <div className={styles.columns}>
            <section className={`${styles.card} ${styles.detailsCard}`}>
              <div className={styles.cardHeader}><div><h2>Details</h2></div></div>
              <dl className={styles.detailsList}>
                <div><dt>Site</dt><dd>{issue.location}</dd></div>
                <div><dt>Area</dt><dd>{issue.area}</dd></div>
                <div><dt>Priority</dt><dd><Badge tone="danger">{issue.priority}</Badge></dd></div>
                <div><dt>Assigned to</dt><dd><span className={styles.person}><span className={styles.avatar}>{issue.initials}</span>{issue.assignee}</span></dd></div>
                <div><dt>Due</dt><dd>{issue.due}</dd></div>
                <div><dt>Linked to</dt><dd><Badge tone="contract">Daily washroom inspection</Badge></dd></div>
              </dl>
            </section>
            <div className={styles.leftColumn}>
              <section className={styles.card}><div className={styles.cardHeader}><div><h2>Original report</h2><p>Reported by Joseph Bello · 08:40 · from inspection EV-20481</p></div><Badge tone="neutral">{issue.category}</Badge></div><div className={`${styles.photoRow} ${styles.originalPhotoRow}`}><EvidenceImage src={issueEvidence[0].src} alt={issueEvidence[0].alt} onClick={() => setSelectedEvidence(issueEvidence[0])} /><EvidenceImage src={issueEvidence[1].src} alt={issueEvidence[1].alt} onClick={() => setSelectedEvidence(issueEvidence[1])} /></div><p className={styles.quote}>{issue.quote}</p></section>
              <section className={styles.card}><div className={styles.cardHeader}><div><h2>Resolution submitted</h2><p>Joseph Bello · 13:32 today · 4h 52m after report</p></div></div><div className={`${styles.photoRow} ${styles.resolutionPhotoRow}`}><EvidenceImage size="resolution" src={issueEvidence[2].src} alt={issueEvidence[2].alt} label="BEFORE" onClick={() => setSelectedEvidence(issueEvidence[2])} /><EvidenceImage size="resolution" src={issueEvidence[3].src} alt={issueEvidence[3].alt} label="AFTER" onClick={() => setSelectedEvidence(issueEvidence[3])} /><EvidenceImage size="resolution" src={issueEvidence[4].src} alt={issueEvidence[4].alt} label="AFTER · close-up" onClick={() => setSelectedEvidence(issueEvidence[4])} /></div><p className={styles.quote}>“Replaced washer and tightened tap. Tested for 5 minutes — no leak. Floor dried and sign removed.”</p></section>
              <section className={`${styles.card} ${styles.reviewCard}`}><div className={styles.cardHeader}><div><h2>Your review</h2><p>Approving closes the issue and adds it to the evidence record.</p></div></div><label className={styles.commentField}><span>Comment <small>(required if rejecting)</small></span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Type a note for Joseph…" /></label><div className={styles.reviewActions}><button className={styles.rejectButton} type="button" onClick={() => setRejectModalOpen(true)}><Icon name="close" size={18} />Reject &amp; reopen</button><button className={styles.approveButton} type="button" onClick={() => setReviewAction("approve")}><Icon name="check" size={18} />Approve &amp; close issue</button></div>{reviewAction ? <p className={styles.reviewFeedback}>{reviewAction === "approve" ? "Issue marked ready to close." : "Issue will be reopened for more work."}</p> : null}</section>
            </div>
            <section className={`${styles.card} ${styles.activityCard}`}>
              <div className={styles.cardHeader}><div><h2>Activity</h2><p>Full audit trail</p></div></div>
              <div className={styles.activityList}>
                <div className={styles.activityItem}><span className={`${styles.activityIcon} ${styles.activityAlert}`}><Icon name="alert" size={14} /></span><span><strong>Reported by Joseph Bello</strong><small>08:40 · during washroom inspection</small></span></div>
                <div className={styles.activityItem}><span className={`${styles.activityIcon} ${styles.activityUsers}`}><Icon name="users" size={14} /></span><span><strong>Assigned to Joseph Bello by Tunde A.</strong><small>08:51 · due 14:00 · “Washer kit in store B1”</small></span></div>
                <div className={styles.activityItem}><span className={`${styles.activityIcon} ${styles.activityRefresh}`}><Icon name="refresh" size={14} /></span><span><strong>Status → In progress</strong><small>11:05 · Joseph Bello</small></span></div>
                <div className={styles.activityItem}><span className={`${styles.activityIcon} ${styles.activityCamera}`}><Icon name="camera" size={14} /></span><span><strong>Resolution submitted with 3 photos</strong><small>13:32 · Joseph Bello</small></span></div>
              </div>
            </section>
          </div>
        </>}
      </div>
      <div className={styles.mobileActionBar}>
        <button className={styles.mobileReject} type="button" onClick={() => setRejectModalOpen(true)}>Reject &amp; reopen</button>
        <button className={styles.mobileApprove} type="button" onClick={() => setReviewAction("approve")}><Icon name="check" size={18} />Approve &amp; close</button>
      </div>
    </section>
    {selectedEvidence ? <div className={styles.lightbox} role="dialog" aria-modal="true" aria-labelledby="evidence-preview-title"><button className={styles.lightboxScrim} type="button" aria-label="Close image preview" onClick={() => setSelectedEvidence(null)} /><div className={styles.lightboxPanel}><header className={styles.lightboxHeader}><div><h2 id="evidence-preview-title">{selectedEvidence.title}</h2><p>{selectedEvidence.context} · {selectedEvidenceIndex + 1} of {issueEvidence.length}</p></div><button className={styles.lightboxClose} type="button" aria-label="Close image preview" onClick={() => setSelectedEvidence(null)}>×</button></header><div className={styles.lightboxImageWrap}><button className={`${styles.lightboxNav} ${styles.lightboxPrevious}`} type="button" aria-label="Previous image" onClick={() => moveEvidence(-1)} disabled={selectedEvidenceIndex === 0}><img src="/assets/site-detail/evidence-chevron-right.svg" alt="" /></button><img src={selectedEvidence.src} alt={selectedEvidence.alt} /><button className={`${styles.lightboxNav} ${styles.lightboxNext}`} type="button" aria-label="Next image" onClick={() => moveEvidence(1)} disabled={selectedEvidenceIndex === issueEvidence.length - 1}><img src="/assets/site-detail/evidence-chevron-right.svg" alt="" /></button></div></div></div> : null}
    {assignModalOpen ? <div className={styles.assignModalLayer}><button className={styles.assignModalScrim} type="button" aria-label="Close assignment dialog" onClick={() => setAssignModalOpen(false)} /><div className={styles.assignModal} role="dialog" aria-modal="true" aria-labelledby="assign-action-title"><header className={styles.assignModalHeader}><div><h2 id="assign-action-title">Assign corrective action</h2><p>Choose who will fix this and by when. They&apos;ll get a notification on their phone.</p></div><button className={styles.assignModalClose} type="button" aria-label="Close assignment dialog" onClick={() => setAssignModalOpen(false)}><Icon name="close" size={18} /></button></header><div className={styles.assignModalBody}><div className={styles.assignIssueSummary}><span className={styles.assignIssueIcon}><Icon name="image" size={24} /></span><span className={styles.assignIssueCopy}><strong>IS-0318 · Spill in main lobby</strong><small>One Riverside · Lobby · reported by Grace K. 1h ago</small></span><span className={styles.assignMediumBadge}><i />Medium</span></div><div className={styles.assignFieldGroup}><strong>Assign to</strong><div className={styles.assignAssigneeList}>{correctiveAssignees.map((assignee) => <button className={`${styles.assignAssignee} ${selectedAssignee === assignee.name ? styles.assignAssigneeSelected : ""}`} type="button" key={assignee.name} onClick={() => setSelectedAssignee(assignee.name)}><span className={styles.assignAvatar}>{assignee.initials}</span><span className={styles.assignAssigneeCopy}><strong>{assignee.name}</strong><small>{assignee.detail}</small></span>{assignee.onSite ? <span className={styles.assignOnSite}><i />On site</span> : null}<span className={styles.assignRadio}>{selectedAssignee === assignee.name ? <span /> : null}</span></button>)}</div></div><div className={styles.assignDueRow}><label><span>Due date</span><input value={assignDueDate} onChange={(event) => setAssignDueDate(event.target.value)} /></label><label><span>Due time</span><input value={assignDueTime} onChange={(event) => setAssignDueTime(event.target.value)} /></label></div><label className={styles.assignInstructions}><span>Instructions</span><textarea value={assignInstructions} onChange={(event) => setAssignInstructions(event.target.value)} /></label><button className={styles.assignToggleRow} type="button" role="switch" aria-checked={requirePhotos} onClick={() => setRequirePhotos((current) => !current)}><span className={`${styles.assignToggle} ${requirePhotos ? styles.assignToggleOn : ""}`}><span /></span><span>Require before/after photos to close</span></button></div><footer className={styles.assignModalFooter}><button className={styles.assignCancel} type="button" onClick={() => setAssignModalOpen(false)}>Cancel</button><button className={styles.assignConfirm} type="button" onClick={() => setAssignModalOpen(false)}><Icon name="check" size={18} />Assign to {selectedAssignee.split(" ")[0]}</button></footer></div></div> : null}
    {rejectModalOpen ? <div className={styles.rejectModalLayer}><button className={styles.rejectModalScrim} type="button" aria-label="Close reject resolution dialog" onClick={() => setRejectModalOpen(false)} /><div className={styles.rejectModal} role="dialog" aria-modal="true" aria-labelledby="reject-resolution-title"><header className={styles.rejectModalHeader}><div><h2 id="reject-resolution-title">Reject resolution &amp; reopen</h2><p>The issue goes back to Joseph with your reason. The rejection is kept in the audit history.</p></div><button className={styles.rejectModalClose} type="button" aria-label="Close reject resolution dialog" onClick={() => setRejectModalOpen(false)}><Icon name="close" size={18} /></button></header><div className={styles.rejectModalBody}><div className={styles.rejectReasonGroup}><strong>Why are you rejecting?</strong><div className={styles.rejectReasonChips}>{["Photo unclear", "Not fully fixed", "Wrong area", "Needs contractor"].map((reason) => <button className={`${styles.rejectChip} ${rejectReason === reason ? styles.rejectChipSelected : ""}`} key={reason} type="button" aria-pressed={rejectReason === reason} onClick={() => setRejectReason(reason)}>{reason}</button>)}</div></div><label className={styles.rejectComment}><span>Comment for Joseph (required)</span><textarea value={rejectComment} onChange={(event) => setRejectComment(event.target.value)} /></label><div className={styles.rejectAlert}><Icon name="alert" size={20} /><div><strong>Status will change to Reopened</strong><p>Due time resets to today 17:00. Joseph is notified immediately.</p></div></div></div><footer className={styles.rejectModalFooter}><button className={styles.rejectCancel} type="button" onClick={() => setRejectModalOpen(false)}>Cancel</button><button className={styles.rejectConfirm} type="button" onClick={() => { setReviewAction("reject"); setRejectModalOpen(false); }}><Icon name="close" size={18} />Reject &amp; reopen</button></footer></div></div> : null}
  </main>;
}
