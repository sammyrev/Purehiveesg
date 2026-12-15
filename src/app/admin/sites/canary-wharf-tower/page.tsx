/* eslint-disable @next/next/no-img-element -- Figma-exported dashboard assets are local SVGs. */
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
import { SiteTabs } from "@/components/SiteTabs";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "chevron-down" | "chevron-left" | "contract" | "file" | "grid" | "logout" | "message" | "more" | "settings" | "sites" | "team" | "clipboard";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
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
  { label: "Team & roles", icon: "team" as IconName },
  { label: "Settings", icon: "settings" as IconName },
];

const stats = [
  { label: "Evidence coverage", mobileLabel: "Coverage", value: "84%", note: "Target 95% · Meridian SLA", mobileNote: "Target 95%", icon: "coverage.svg" },
  { label: "Evidence this week", mobileLabel: "This week", value: "64", note: "From 3 operatives", mobileNote: "records", icon: "camera.svg" },
  { label: "Open issues", mobileLabel: "Open issues", value: "2", note: "1 awaiting verification", mobileNote: "", icon: "issues.svg" },
  { label: "Awaiting verification", mobileLabel: "To verify", value: "5", note: "Oldest 26 hrs", mobileNote: "", icon: "clock.svg" },
];

const requirements = [
  { title: "Daily washroom inspection", detail: "Daily · photo + checklist", completed: "5/7", width: "71%", tone: "partial", status: "Partial" },
  { title: "Daily floor cleaning — all levels", detail: "Daily · checklist", completed: "7/7", width: "100%", tone: "covered", status: "Covered" },
  { title: "Daily waste removal", detail: "Daily · log entry", completed: "7/7", width: "100%", tone: "covered", status: "Covered" },
  { title: "Weekly deep clean — kitchens", detail: "Weekly · photos before/after", completed: "0/1", width: "0%", tone: "missing", status: "Missing" },
  { title: "Monthly window cleaning (internal)", detail: "Monthly · photo", completed: "1/1", width: "100%", tone: "covered", status: "Covered" },
] as const;

const team = [
  { initials: "TA", name: "Tunde Adeyemi", role: "Supervisor" },
  { initials: "JB", name: "Joseph Bello", role: "Operative" },
  { initials: "GK", name: "Grace Kowalski", role: "Operative" },
];

const recentEvidence = [
  { src: "/assets/dashboard/review-washroom.png", alt: "Washroom inspection photo", title: "Washroom inspection — Level 2" },
  { src: "/assets/dashboard/review-lobby.png", alt: "Lobby cleaning photo", title: "Lobby clean — reception" },
  { src: "/assets/dashboard/review-waste-station.png", alt: "Waste station photo", title: "Waste station — Block C" },
  { src: "/assets/dashboard/review-washroom.png", alt: "Washroom inspection photo", title: "Washroom inspection — Level 2" },
  { src: "/assets/dashboard/review-lobby.png", alt: "Lobby cleaning photo", title: "Lobby clean — reception" },
  { src: "/assets/dashboard/review-waste-station.png", alt: "Waste station photo", title: "Waste station — Block C" },
  { src: "/assets/dashboard/review-washroom.png", alt: "Washroom inspection photo", title: "Washroom inspection — Level 2" },
  { src: "/assets/dashboard/review-lobby.png", alt: "Lobby cleaning photo", title: "Lobby clean — reception" },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} type="button">{content}</button>;
}

function StatusBadge({ tone, children }: { tone: "partial" | "covered" | "missing"; children: ReactNode }) {
  return <span className={`${styles.statusBadge} ${styles[`statusBadge${tone[0].toUpperCase()}${tone.slice(1)}`]}`}><img src={`/assets/site-detail/${tone === "partial" ? "dot-partial.svg" : tone === "covered" ? "dot-active.svg" : "dot-covered.svg"}`} alt="" />{children}</span>;
}

export default function CanaryWharfTowerPage() {
  const loading = useDemoLoading();
  const [editOpen, setEditOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editDropdown, setEditDropdown] = useState<"client" | "siteType" | "supervisor" | null>(null);
  const [siteName, setSiteName] = useState("Canary Wharf Tower");
  const [client, setClient] = useState("Meridian Facilities Ltd");
  const [address, setAddress] = useState("25 Canada Square, London");
  const [postcode, setPostcode] = useState("E14 5LQ");
  const [siteType, setSiteType] = useState("Commercial office");
  const [supervisor, setSupervisor] = useState("Tunde Adeyemi");
  const [accessNotes, setAccessNotes] = useState("Security desk, ground floor. Store B1, code 4471.");
  const [selectedEvidence, setSelectedEvidence] = useState<(typeof recentEvidence)[number] | null>(null);
  const selectedEvidenceIndex = selectedEvidence ? recentEvidence.indexOf(selectedEvidence) : -1;
  const closeEdit = () => {
    setEditOpen(false);
    setEditDropdown(null);
  };
  const moveEvidence = useCallback((direction: -1 | 1) => {
    const nextIndex = selectedEvidenceIndex + direction;
    if (nextIndex >= 0 && nextIndex < recentEvidence.length) setSelectedEvidence(recentEvidence[nextIndex]);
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
  const renderEditDropdown = (id: "client" | "siteType" | "supervisor", label: string, value: string, options: string[], onChange: (nextValue: string) => void) => <label className={styles.editFormGroup}><span className={styles.editFormLabel}>{label}</span><span className={styles.editDropdownWrap}><button className={styles.editFieldButton} type="button" aria-haspopup="listbox" aria-expanded={editDropdown === id} onClick={() => setEditDropdown((current) => current === id ? null : id)}><span>{value}</span><img src="/assets/dashboard/drawer-chevron.svg" alt="" /></button>{editDropdown === id ? <span className={styles.editDropdownMenu} role="listbox">{options.map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onClick={() => { onChange(option); setEditDropdown(null); }}>{option}</button>)}</span> : null}</span></label>;

  return <main className={styles.page}>
    <aside className={styles.sidebar}>
      <Link className={styles.brand} href="/" aria-label="PureHive ESG home"><img src="/assets/signup/logo-mark.svg" alt="" /><span>PureHive ESG</span></Link>
      <button className={styles.workspaceSwitcher} type="button"><span className={styles.workspaceAvatar}>BC</span><span className={styles.workspaceCopy}><strong>Brightway Cleaning</strong><small>Company workspace</small></span><Icon name="chevron-down" size={16} /></button>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workflow</span>{primaryNav.map((item) => <NavItem key={item.label} {...item} active={item.label === "Sites"} />)}</div>
      <div className={styles.navGroup}><span className={styles.navLabel}>Workspace</span>{workspaceNav.map((item) => <NavItem key={item.label} {...item} />)}</div>
      <div className={styles.sidebarSpacer} />
      <div className={styles.feedback}><strong>Pilot programme</strong><p>Something not working? Tell us in under a minute.</p><button type="button"><Icon name="message" size={16} />Give feedback</button></div>
      <div className={styles.userRow}><span className={styles.userAvatar}>AO</span><span className={styles.userCopy}><strong>Adaeze Okafor</strong><small>Company admin</small></span><Link className={styles.logout} href="/login" aria-label="Log out"><Icon name="logout" size={18} /></Link></div>
    </aside>

    <section className={styles.main}>
      <header className={styles.topbar}><p className={styles.breadcrumb}>Sites / Canary Wharf Tower</p><label className={styles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="site" /> : <>
        <header className={styles.mobileSiteTop}>
          <Link className={styles.mobileBack} href="/admin/sites" aria-label="Back to sites">
            <Icon name="chevron-left" size={20} />
          </Link>
          <h1 className={styles.mobileSiteTitle}>Canary Wharf Tower</h1>
          <div className={styles.mobileMoreWrap}>
            <button
              className={styles.mobileMore}
              type="button"
              aria-label="More site options"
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
                    setEditOpen(true);
                  }}
                >
                  Edit site
                </button>
                <button
                  className={styles.mobileMoreDanger}
                  type="button"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Delete site
                </button>
              </div>
            ) : null}
          </div>
        </header>
        {menuOpen ? <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}

        <div className={styles.breadcrumbRow}><Link href="/admin/sites">Sites</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><span>Canary Wharf Tower</span></div>

        <div className={styles.siteHeader}>
          <div className={styles.siteIconTile}><img src="/assets/site-detail/building.svg" alt="" /></div>
          <div className={styles.siteHeaderCopy}>
            <div className={styles.siteTitleRow}>
              <h1 className={styles.desktopSiteTitle}>Canary Wharf Tower</h1>
              <div className={styles.siteBadgeRow}>
                <span className={styles.activeBadge}><img src="/assets/site-detail/dot-active.svg" alt="" />Active</span>
                <span className={styles.contractsBadge}><img src="/assets/site-detail/dot-partial.svg" alt="" />2 contracts</span>
              </div>
            </div>
            <div className={styles.siteMetaRow}>
              <span className={styles.desktopMeta}><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, London E14 5LQ</span>
              <span className={styles.desktopMeta}><img src="/assets/site-detail/contract.svg" alt="" />Meridian Facilities · 2 contracts</span>
              <span className={styles.mobileMeta}><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, E14 · Meridian Facilities</span>
            </div>
          </div>
          <div className={styles.siteActions}><button className={styles.secondaryButton} type="button" onClick={() => setEditOpen(true)}><img src="/assets/site-detail/edit.svg" alt="" />Edit site</button><button className={styles.primaryButton} type="button"><img src="/assets/site-detail/report.svg" alt="" />Generate report</button></div>
        </div>

        <SiteTabs current="overview" />

        <div className={styles.statsGrid}>
          {stats.map((stat) => (
            <article className={styles.statCard} key={stat.label}>
              <div className={styles.statLabel}>
                <span className={styles.statIconTile}><img src={`/assets/site-detail/${stat.icon}`} alt="" /></span>
                <span className={styles.desktopStatLabel}>{stat.label}</span>
                <span className={styles.mobileStatLabel}>{stat.mobileLabel}</span>
              </div>
              <strong>{stat.value}</strong>
              {stat.note || stat.mobileNote ? (
                <small>
                  <span className={styles.desktopStatNote}>{stat.note}</span>
                  {stat.mobileNote ? <span className={styles.mobileStatNote}>{stat.mobileNote}</span> : null}
                </small>
              ) : null}
            </article>
          ))}
        </div>

        <div className={styles.dashboardGrid}>
          <div className={styles.leftColumn}>
            <section className={`${styles.card} ${styles.contractCard}`}>
              <div className={styles.cardHeader}>
                <div>
                  <h2 className={styles.desktopCardTitle}>Contract requirements · this week</h2>
                  <h2 className={styles.mobileCardTitle}>Requirements this week</h2>
                  <p className={styles.desktopCardCopy}>Meridian Facilities — Office cleaning 2025–27</p>
                </div>
                <button className={styles.textLink} type="button">Open contract<img src="/assets/site-detail/chevron-right-small.svg" alt="" /></button>
              </div>
              <div className={styles.requirements}>
                {requirements.map((requirement) => (
                  <div className={styles.requirementRow} key={requirement.title}>
                    <div className={styles.requirementCopy}>
                      <strong>{requirement.title}</strong>
                      <small className={styles.desktopRequirementDetail}>{requirement.detail}</small>
                    </div>
                    <div className={styles.requirementProgress}>
                      <span className={styles.progressTrack}>
                        <i className={styles[`progress${requirement.tone[0].toUpperCase()}${requirement.tone.slice(1)}`]} style={{ width: requirement.width }} />
                      </span>
                      <strong>{requirement.completed}</strong>
                      <StatusBadge tone={requirement.tone}>{requirement.status}</StatusBadge>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className={`${styles.card} ${styles.evidenceCard}`}>
              <div className={styles.cardHeader}><div><h2>Recent evidence</h2><p>Latest photos from this site</p></div><Link className={styles.textLink} href="/admin/sites/canary-wharf-tower/evidence">All evidence<img src="/assets/site-detail/chevron-right-small.svg" alt="" /></Link></div>
              <div className={styles.photoGrid}>{recentEvidence.map((item, index) => <button className={styles.photoButton} key={`${item.title}-${index}`} type="button" aria-label={`View ${item.alt} in full size`} onClick={() => setSelectedEvidence(item)}><img className={styles.evidencePhoto} src={item.src} alt={item.alt} /></button>)}</div>
            </section>
          </div>

          <div className={styles.rightColumn}>
            <section className={`${styles.card} ${styles.infoCard}`}><div className={styles.cardHeader}><h2>Site information</h2></div>{[["Client", "Meridian Facilities Ltd"], ["Site type", "Commercial office · 14 floors"], ["Supervisor", "Tunde Adeyemi"], ["Access", "Security desk, ground floor. Store B1, code 4471."], ["Added", "12 Mar 2025 by Adaeze O."]].map(([label, value], index) => <div className={`${styles.infoRow} ${index === 4 ? styles.infoRowLast : ""}`} key={label}><span>{label}</span><strong>{value}</strong></div>)}</section>
            <section className={`${styles.card} ${styles.teamCard}`}><div className={styles.cardHeader}><h2>Team on site</h2><button className={styles.textLink} type="button">Manage<img src="/assets/site-detail/chevron-right-small.svg" alt="" /></button></div><div className={styles.teamList}>{team.map((member) => <div className={styles.teamMember} key={member.name}><span className={styles.teamAvatar}>{member.initials}</span><span><strong>{member.name}</strong><small>{member.role}</small></span></div>)}</div></section>
            <section className={`${styles.card} ${styles.qrCard}`}><div className={styles.qrCode} aria-hidden="true">{Array.from({ length: 36 }, (_, index) => <i className={index % 3 === 0 || index % 5 === 0 || index % 7 === 0 ? styles.qrDark : styles.qrLight} key={index} />)}</div><div><h2>Site QR code</h2><p>Operatives scan this to open the site and start recording.</p><button className={styles.textLink} type="button">Download PDF<img src="/assets/site-detail/chevron-right-small.svg" alt="" /></button></div></section>
          </div>
        </div>
        </>}
      </div>
    </section>
    <nav className={styles.mobileSiteNav} aria-label="Mobile site navigation">
      <Link href="/admin/dashboard"><Icon name="grid" size={20} /><span>Home</span></Link>
      <Link className={styles.mobileSiteNavActive} href="/admin/sites"><Icon name="sites" size={20} /><span>Sites</span></Link>
      <Link href="/admin/issues"><Icon name="alert" size={20} /><span>Issues</span></Link>
      <Link href="/admin/contracts"><Icon name="contract" size={20} /><span>Contracts</span></Link>
      <button type="button"><Icon name="more" size={20} /><span>More</span></button>
    </nav>
    {selectedEvidence ? <div className={styles.lightbox} role="dialog" aria-modal="true" aria-labelledby="evidence-preview-title"><button className={styles.lightboxScrim} type="button" aria-label="Close image preview" onClick={() => setSelectedEvidence(null)} /><div className={styles.lightboxPanel}><header className={styles.lightboxHeader}><div><h2 id="evidence-preview-title">{selectedEvidence.title}</h2><p>Recent evidence from Canary Wharf Tower · {selectedEvidenceIndex + 1} of {recentEvidence.length}</p></div><button className={styles.lightboxClose} type="button" aria-label="Close image preview" onClick={() => setSelectedEvidence(null)}>×</button></header><div className={styles.lightboxImageWrap}><button className={`${styles.lightboxNav} ${styles.lightboxPrevious}`} type="button" aria-label="Previous image" onClick={() => moveEvidence(-1)} disabled={selectedEvidenceIndex === 0}><img src="/assets/site-detail/evidence-chevron-right.svg" alt="" /></button><img src={selectedEvidence.src} alt={selectedEvidence.alt} /><button className={`${styles.lightboxNav} ${styles.lightboxNext}`} type="button" aria-label="Next image" onClick={() => moveEvidence(1)} disabled={selectedEvidenceIndex === recentEvidence.length - 1}><img src="/assets/site-detail/evidence-chevron-right.svg" alt="" /></button></div></div></div> : null}
    {editOpen ? <div className={styles.editLayer}>
      <button className={styles.editScrim} type="button" aria-label="Close edit site drawer" onClick={closeEdit} />
      <aside className={styles.editDrawer} role="dialog" aria-modal="true" aria-labelledby="edit-site-title">
        <header className={styles.editDrawerHeader}>
          <button className={styles.editBack} type="button" aria-label="Back" onClick={closeEdit}>
            <Icon name="chevron-left" size={20} />
          </button>
          <div className={styles.editHeaderCopy}>
            <h2 id="edit-site-title">
              <span className={styles.desktopEditTitle}>Edit site information</span>
              <span className={styles.mobileEditTitle}>Edit site</span>
            </h2>
            <p className={styles.editSubtitle}>Changes are recorded in the audit history.</p>
          </div>
          <button className={styles.editClose} type="button" aria-label="Close drawer" onClick={closeEdit}>
            <img src="/assets/dashboard/drawer-close.svg" alt="" />
          </button>
        </header>
        <div className={styles.editBody}>
          <label className={styles.editFormGroup}><span className={styles.editFormLabel}>Site name</span><input className={styles.editField} value={siteName} onChange={(event) => setSiteName(event.target.value)} /></label>
          {renderEditDropdown("client", "Client", client, ["Meridian Facilities Ltd", "NHS Property Services", "Lambeth Education"], setClient)}
          <label className={styles.editFormGroup}><span className={styles.editFormLabel}>Address</span><input className={styles.editField} value={address} onChange={(event) => setAddress(event.target.value)} /></label>
          <div className={styles.editFormRow}><label className={styles.editFormGroup}><span className={styles.editFormLabel}>Postcode</span><input className={styles.editField} value={postcode} onChange={(event) => setPostcode(event.target.value)} /></label>{renderEditDropdown("siteType", "Site type", siteType, ["Commercial office", "Healthcare", "Education", "Residential"], setSiteType)}</div>
          {renderEditDropdown("supervisor", "Site supervisor", supervisor, ["Tunde Adeyemi", "Sarah Mensah", "Adaeze Okafor"], setSupervisor)}
          <label className={styles.editFormGroup}><span className={styles.editFormLabel}>Access notes</span><textarea className={styles.editTextarea} value={accessNotes} onChange={(event) => setAccessNotes(event.target.value)} /></label>
          <div className={styles.archiveNotice}><strong>Archive this site</strong><p>Stops new evidence being recorded. Existing evidence, issues and reports stay in the audit history.</p><button type="button" onClick={closeEdit}>Archive site</button></div>
        </div>
        <footer className={styles.editFooter}>
          <button className={styles.editCancel} type="button" onClick={closeEdit}>Cancel</button>
          <button className={styles.editSave} type="button" onClick={closeEdit}>Save changes</button>
        </footer>
      </aside>
    </div> : null}
  </main>;
}
