/* eslint-disable @next/next/no-img-element -- Figma-exported dashboard assets are local SVGs. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

const filters = [
  { key: "all", label: "All · 126", mobileLabel: "All 126" },
  { key: "pending", label: "Pending · 5", mobileLabel: "Pending 5" },
  { key: "verified", label: "Verified · 117", mobileLabel: "Verified" },
  { key: "rejected", label: "Rejected · 1", mobileLabel: "Rejected 1" },
  { key: "not-mapped", label: "Not mapped · 3", mobileLabel: "Not mapped" },
] as const;

type FilterKey = (typeof filters)[number]["key"];
type EvidenceStatus = "verified" | "pending" | "rejected";

const evidenceGroups = [
  {
    label: "TODAY · MONDAY 8 DEC",
    mobileLabel: "TODAY · MON 8 DEC",
    items: [
      { title: "Washroom inspection — Level 2", mobileTitle: "Washroom inspection — L2", detail: "Male & female washrooms · 4 photos · checklist 8/8", mobileDetail: "Joseph B. · 08:42 · 4 photos", initials: "JB", person: "Joseph Bello", time: "08:42", requirement: "Daily washroom inspection", status: "pending" as EvidenceStatus, photoSrc: "/assets/dashboard/review-washroom.png" },
      { title: "Floor cleaning — Levels 1–4", mobileTitle: "Floor cleaning — L1–4", detail: "Checklist 12/12", mobileDetail: "Grace K. · 07:30 · checklist", initials: "GK", person: "Grace Kowalski", time: "07:30", requirement: "Daily floor cleaning", status: "verified" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
      { title: "Waste removal", mobileTitle: "Waste removal", detail: "Bin store · 2 photos", mobileDetail: "Joseph B. · 07:05 · 2 photos", initials: "JB", person: "Joseph Bello", time: "07:05", requirement: "Daily waste removal", status: "verified" as EvidenceStatus, photoSrc: "/assets/dashboard/review-waste-station.png" },
    ],
  },
  {
    label: "FRIDAY 5 DEC",
    mobileLabel: "FRIDAY 5 DEC",
    items: [
      { title: "Kitchen deep clean — Level 6", mobileTitle: "Kitchen deep clean — L6", detail: "Before/after · 6 photos", mobileDetail: "Grace K. · 16:20 · Not mapped", initials: "GK", person: "Grace Kowalski", time: "16:20", requirement: "Not mapped", status: "pending" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
      { title: "Washroom inspection — Level 2", mobileTitle: "Washroom inspection — L2", detail: "Checklist 7/8 · tap flagged", mobileDetail: "Joseph B. · 09:10", initials: "JB", person: "Joseph Bello", time: "09:10", requirement: "Daily washroom inspection", status: "rejected" as EvidenceStatus, photoSrc: "/assets/dashboard/review-washroom.png" },
      { title: "Window cleaning (internal)", mobileTitle: "Window cleaning (internal)", detail: "Reception & atrium · 3 photos", mobileDetail: "Marcus R. · 14:00 · 3 photos", initials: "MR", person: "Marcus Reid", time: "14:00", requirement: "Monthly window cleaning", status: "verified" as EvidenceStatus, photoSrc: "/assets/dashboard/review-lobby.png" },
    ],
  },
] as const;

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} type="button">{content}</button>;
}

function EvidenceBadge({ type, children }: { type: "requirement" | EvidenceStatus | "not-mapped"; children: ReactNode }) {
  const icon = type === "requirement" ? "evidence-tag-dot.svg" : type === "verified" ? "dot-active.svg" : type === "pending" ? "pending-dot.svg" : type === "rejected" ? "rejected-dot.svg" : "neutral-dot.svg";
  return <span className={`${styles.badge} ${styles[`badge${type[0].toUpperCase()}${type.slice(1).replace("-", "")}`]}`}><img src={`/assets/site-detail/${icon}`} alt="" />{children}</span>;
}

export default function EvidencePage() {
  const loading = useDemoLoading();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [dateOpen, setDateOpen] = useState(false);
  const [dateRange, setDateRange] = useState("1 – 8 Dec 2025");
  const [menuOpen, setMenuOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const visibleGroups = useMemo(() => evidenceGroups.map((group) => ({
    ...group,
    items: group.items.filter((item) => activeFilter === "all" || activeFilter === item.status || (activeFilter === "not-mapped" && item.requirement === "Not mapped")),
  })).filter((group) => group.items.length > 0), [activeFilter]);

  useEffect(() => {
    if (!dateOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && datePickerRef.current?.contains(target)) return;
      setDateOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDateOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dateOpen]);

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
      <header className={styles.topbar}><p className={styles.breadcrumb}>Sites / Canary Wharf Tower / Evidence</p><label className={styles.globalSearch}><img src="/assets/site-detail/search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/site-detail/bell.svg" alt="" /></button></header>

      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="evidence" /> : <>
        <header className={styles.mobileEvidenceTop}>
          <Link className={styles.mobileBack} href="/admin/sites/canary-wharf-tower" aria-label="Back to site">
            <Icon name="chevron-left" size={20} />
          </Link>
          <h1>Evidence · Canary Wharf</h1>
          <div className={styles.mobileMoreWrap}>
            <button
              className={styles.mobileMore}
              type="button"
              aria-label="More options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon name="more" size={20} />
            </button>
            {menuOpen ? (
              <div className={styles.mobileMoreMenu} role="menu">
                <button type="button" role="menuitem" onClick={() => setMenuOpen(false)}>Edit site</button>
                <button className={styles.mobileMoreDanger} type="button" role="menuitem" onClick={() => setMenuOpen(false)}>Delete site</button>
              </div>
            ) : null}
          </div>
        </header>
        {menuOpen ? <button className={styles.mobileMoreScrim} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}

        <div className={styles.breadcrumbRow}><Link href="/admin/sites">Sites</Link><img src="/assets/site-detail/chevron-right.svg" alt="" /><Link href="/admin/sites/canary-wharf-tower">Canary Wharf Tower</Link></div>
        <div className={styles.siteHeader}>
          <div className={styles.siteIconTile}><img src="/assets/site-detail/building.svg" alt="" /></div>
          <div className={styles.siteHeaderCopy}><div className={styles.siteTitleRow}><h1>Canary Wharf Tower</h1><span className={styles.activeBadge}><img src="/assets/site-detail/dot-active.svg" alt="" />Active</span></div><div className={styles.siteMetaRow}><span><img src="/assets/site-detail/pin.svg" alt="" />25 Canada Square, London E14 5LQ</span><span><img src="/assets/site-detail/contract.svg" alt="" />Meridian Facilities · 2 contracts</span></div></div>
          <div className={styles.siteActions}><button className={styles.secondaryButton} type="button"><img src="/assets/site-detail/edit.svg" alt="" />Edit site</button><button className={styles.primaryButton} type="button"><img src="/assets/site-detail/report.svg" alt="" />Generate report</button></div>
        </div>
        <div className={styles.desktopTabs}><SiteTabs current="evidence" /></div>

        <div className={styles.filterRow}>
          <div className={styles.filterChips}>
            {filters.map((filter) => (
              <button className={`${styles.filterChip} ${activeFilter === filter.key ? styles.filterChipActive : ""}`} key={filter.key} type="button" onClick={() => setActiveFilter(filter.key)}>
                <span className={styles.desktopFilterLabel}>{filter.label}</span>
                <span className={styles.mobileFilterLabel}>{filter.mobileLabel}</span>
              </button>
            ))}
          </div>
          <div className={styles.filterActions}>
            <div className={styles.datePicker} ref={datePickerRef}>
              <button className={styles.dateButton} type="button" aria-haspopup="listbox" aria-expanded={dateOpen} onClick={() => setDateOpen((open) => !open)}>
                <img src="/assets/site-detail/calendar.svg" alt="" />
                <span>{dateRange}</span>
                <img src="/assets/site-detail/chevron-down.svg" alt="" />
              </button>
              {dateOpen ? (
                <div className={styles.dateMenu} role="listbox">
                  {["1 – 8 Dec 2025", "24 Nov – 1 Dec 2025", "17 – 24 Nov 2025"].map((option) => (
                    <button key={option} type="button" role="option" aria-selected={option === dateRange} onClick={() => { setDateRange(option); setDateOpen(false); }}>{option}</button>
                  ))}
                </div>
              ) : null}
            </div>
            <button className={styles.exportButton} type="button"><img src="/assets/site-detail/export.svg" alt="" />Export</button>
          </div>
        </div>

        <div className={styles.groups}>
          {visibleGroups.map((group) => (
            <section className={styles.dayGroup} key={group.label}>
              <div className={styles.dayHeader}>
                <span className={styles.desktopDayLabel}>{group.label}</span>
                <span className={styles.mobileDayLabel}>{group.mobileLabel}</span>
              </div>
              {group.items.map((item, index) => (
                <button className={`${styles.evidenceRow} ${index === group.items.length - 1 ? styles.evidenceRowLast : ""}`} key={`${group.label}-${item.title}-${item.time}`} type="button">
                  <span className={styles.photoPlaceholder}><img className={styles.evidencePhoto} src={item.photoSrc} alt={`${item.title} evidence`} /></span>
                  <span className={styles.evidenceCopy}>
                    <strong>
                      <span className={styles.desktopEvidenceTitle}>{item.title}</span>
                      <span className={styles.mobileEvidenceTitle}>{item.mobileTitle}</span>
                    </strong>
                    <small className={styles.desktopEvidenceDetail}>{item.detail}</small>
                    <small className={styles.mobileEvidenceDetail}>{item.mobileDetail}</small>
                  </span>
                  <span className={styles.personCell}><span className={styles.evidenceAvatar}>{item.initials}</span><span>{item.person}</span></span>
                  <span className={styles.timeCell}>{item.time}</span>
                  <span className={styles.requirementCell}><EvidenceBadge type={item.requirement === "Not mapped" ? "not-mapped" : "requirement"}>{item.requirement}</EvidenceBadge></span>
                  <span className={styles.statusCell}><EvidenceBadge type={item.status}>{item.status[0].toUpperCase() + item.status.slice(1)}</EvidenceBadge></span>
                  <img className={styles.rowChevron} src="/assets/site-detail/evidence-chevron-right.svg" alt="" />
                </button>
              ))}
            </section>
          ))}
        </div>
        </>}
      </div>
    </section>
    <nav className={styles.mobileEvidenceNav} aria-label="Mobile evidence navigation">
      <Link href="/admin/dashboard"><Icon name="grid" size={20} /><span>Home</span></Link>
      <Link className={styles.mobileEvidenceNavActive} href="/admin/sites"><Icon name="sites" size={20} /><span>Sites</span></Link>
      <Link href="/admin/issues"><Icon name="alert" size={20} /><span>Issues</span></Link>
      <Link href="/admin/contracts"><Icon name="contract" size={20} /><span>Contracts</span></Link>
      <button type="button"><Icon name="more" size={20} /><span>More</span></button>
    </nav>
  </main>;
}
