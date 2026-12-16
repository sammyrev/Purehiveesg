/* eslint-disable @next/next/no-img-element -- Evidence photos and local SVG exports are local assets. */
"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import baseStyles from "../../page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "camera" | "chevron-down" | "chevron-left" | "clipboard" | "contract" | "file" | "grid" | "logout" | "message" | "pin" | "settings" | "sites" | "team";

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
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0-0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
};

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
  { label: "Team & roles", icon: "team" as IconName },
  { label: "Settings", icon: "settings" as IconName },
];

const reviewImages = [
  { src: "/assets/dashboard/review-washroom.png", alt: "Washroom inspection — Level 2" },
  { src: "/assets/dashboard/review-lobby.png", alt: "Lobby cleaning evidence" },
  { src: "/assets/dashboard/review-waste-station.png", alt: "Waste station evidence" },
  { src: "/assets/dashboard/review-washroom.png", alt: "Washroom inspection detail" },
] as const;

const checks = [
  { label: "Toilets & urinals cleaned", passed: true },
  { label: "Sinks & taps cleaned", passed: false },
  { label: "Mirrors streak-free", passed: true },
  { label: "Floors mopped & dry", passed: true },
] as const;

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={baseStyles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${baseStyles.navItem} ${active ? baseStyles.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${baseStyles.navItem} ${active ? baseStyles.navItemActive : ""}`} type="button">{content}</button>;
}

export default function EvidenceRecordPage() {
  const loading = useDemoLoading();
  const [activeImage, setActiveImage] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return <main className={`${baseStyles.page} ${styles.recordPage}`}>
    <aside className={`${baseStyles.sidebar} ${styles.recordSidebar}`}>
      <Link className={baseStyles.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={baseStyles.workspaceSwitcher} type="button"><span className={baseStyles.workspaceAvatar}>BC</span><span className={baseStyles.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={baseStyles.navGroup}><span className={baseStyles.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Sites"} />)}</div>
      <div className={baseStyles.navGroup}><span className={baseStyles.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={baseStyles.sidebarSpacer} />
      <div className={baseStyles.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={baseStyles.userRow}><span className={baseStyles.userAvatar}>AO</span><span className={baseStyles.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={baseStyles.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>

    <section className={`${baseStyles.main} ${styles.recordMain}`}>
      <header className={`${baseStyles.topbar} ${styles.recordTopbar}`}><p className={baseStyles.breadcrumb}>Sites / Canary Wharf Tower / EV-20481</p><label className={baseStyles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={baseStyles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={`${baseStyles.content} ${styles.content}`}>
        {loading ? <DemoSkeleton variant="evidence" /> : <>
          <header className={styles.mobileReviewTop}>
            <Link className={styles.mobileBack} href="/admin/sites/canary-wharf-tower/evidence" aria-label="Back to evidence"><Icon name="chevron-left" size={20} /></Link>
            <span>1 of 18</span>
            <div className={styles.mobileMoreWrap}>
              <button className={styles.mobileMore} type="button" aria-label="More options" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>•••</button>
              {menuOpen ? <div className={styles.mobileMoreMenu} role="menu"><button type="button" role="menuitem" onClick={() => setMenuOpen(false)}>Flag record</button><button type="button" role="menuitem" onClick={() => setMenuOpen(false)}>View audit trail</button></div> : null}
            </div>
          </header>
          {menuOpen ? <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}

          <div className={styles.reviewBreadcrumb}><Link href="/admin/sites">Sites</Link><span>/</span><Link href="/admin/sites/canary-wharf-tower">Canary Wharf Tower</Link><span>/</span><span>EV-20481</span></div>
          <header className={styles.reviewHeader}>
            <div><h1>Washroom inspection — Level 2</h1><p>EV-20481 · Canary Wharf Tower · Joseph Bello · Today 08:42</p></div>
            <div className={styles.reviewPager}><button type="button" aria-label="Previous evidence" disabled>‹</button><span>1 of 18</span><button type="button" aria-label="Next evidence">›</button></div>
          </header>

          <div className={styles.reviewLayout}>
            <section className={styles.mediaColumn}>
              <div className={styles.heroPhoto}>
                <img src={reviewImages[activeImage].src} alt={reviewImages[activeImage].alt} />
                <button className={`${styles.heroNav} ${styles.heroPrevious}`} type="button" aria-label="Previous image" disabled={activeImage === 0} onClick={() => setActiveImage((current) => Math.max(0, current - 1))}><img src="/assets/site-detail/evidence-chevron-right.svg" alt="" /></button>
                <button className={`${styles.heroNav} ${styles.heroNext}`} type="button" aria-label="Next image" disabled={activeImage === reviewImages.length - 1} onClick={() => setActiveImage((current) => Math.min(reviewImages.length - 1, current + 1))}><img src="/assets/site-detail/evidence-chevron-right.svg" alt="" /></button>
              </div>
              <div className={styles.mobileRecordSummary}><h1>Washroom inspection — L2</h1><p>Canary Wharf Tower · Joseph Bello · 08:42</p></div>
              <div className={styles.thumbnailRow}>{reviewImages.map((image, index) => <button className={`${styles.thumbnail} ${index === activeImage ? styles.thumbnailActive : ""}`} type="button" key={image.alt} onClick={() => setActiveImage(index)}><img src={image.src} alt={image.alt} /></button>)}</div>
              <section className={styles.checklistCard}>
                <div className={styles.checklistHeader}><h2>Checklist</h2><strong><span>7 passed</span> · <em>1 failed</em></strong></div>
                <ul>{checks.map((check) => <li key={check.label}><span className={check.passed ? styles.checkPassed : styles.checkFailed} role="img" aria-label={check.passed ? "Passed" : "Failed"}>{check.passed ? <img src="/assets/signup/check-circle.svg" alt="" /> : <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="m4.25 4.25 7.5 7.5m0-7.5-7.5 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}</span><span>{check.label}</span>{check.passed ? null : <span className={styles.issueTag}>Issue IS-0317 raised</span>}</li>)}</ul>
                <p className={styles.checklistNote}><span className={styles.checklistNoteSpacer} aria-hidden="true" /><span>“Sink 3 tap loose and dripping. Put out-of-order sign up.” — Joseph</span></p>
              </section>
            </section>

            <aside className={styles.reviewAside}>
              <section className={styles.detailCard}>
                <div className={styles.metaPills}><span><img src="/assets/site-detail/clock.svg" alt="" />08:42 · 8 Dec</span><span><img src="/assets/site-detail/pin.svg" alt="" />GPS verified · 40 m</span><span className={styles.mobileMetaOnly}>4 photos</span><span className={styles.mobileMetaOnly}>7/8</span></div>
                <span className={styles.personPill}><span>JB</span>Joseph Bello</span>
                <div className={styles.mappingPill}><img src="/assets/site-detail/evidence-tag-dot.svg" alt="" />Counts towards Daily washroom inspection (2.1)</div>
                <button className={styles.changeMapping} type="button">Change mapping</button>
              </section>

              <section className={styles.decisionCard}>
                <h2>Your decision</h2>
                <p className={styles.rejectPrompt}>If rejecting, why?</p>
                <div className={styles.reasonChips}><button type="button">Photo unclear</button><button type="button">Area missed</button><button type="button">Wrong activity</button><button type="button">Not to standard</button></div>
                <label className={styles.commentLabel} htmlFor="evidence-comment">Comment for Joseph</label>
                <textarea className={styles.desktopComment} id="evidence-comment" placeholder="Optional when approving" />
                <textarea className={styles.mobileComment} id="evidence-comment-mobile" aria-label="Comment for Joseph" placeholder="Type a note for Joseph..." />
                <div className={styles.decisionActions}><button className={styles.rejectButton} type="button"><span>↻</span>Reject</button><button className={styles.approveButton} type="button"><span>✓</span>Approve</button></div>
                <p className={styles.decisionNote}>Approving adds this record to the client report. Shortcut: A to approve, R to reject.</p>
              </section>
            </aside>
          </div>
        </>}
      </div>
    </section>
  </main>;
}
