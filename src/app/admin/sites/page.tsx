/* eslint-disable @next/next/no-img-element -- Figma-exported dashboard assets are local SVGs. */
"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import DemoSkeleton from "@/components/DemoSkeleton";
import { useDemoLoading } from "@/lib/use-demo-loading";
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
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.4" />,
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
  { label: "Team & roles", icon: "team" as IconName, href: "/admin/team" },
  { label: "Settings", icon: "settings" as IconName },
];
const filterOptions = [
  { key: "all", label: "All sites · 12" },
  { key: "attention", label: "Needs attention · 3" },
  { key: "healthcare", label: "Healthcare · 2" },
  { key: "education", label: "Education · 3" },
  { key: "archived", label: "Archived · 1" },
] as const;
const siteRows = [
  { name: "Canary Wharf Tower", address: "25 Canada Square, E14", client: "Meridian Facilities", supervisor: "Tunde A.", initials: "TA", coverage: 84, issues: "2 open", issueTone: "warning", last: "08:42 today", tags: ["attention"] },
  { name: "Harbour Medical Centre", address: "3 Dock Rd, SE16", client: "NHS Property Services", supervisor: "Sarah M.", initials: "SM", coverage: 96, issues: "1 open", issueTone: "warning", last: "07:58 today", tags: ["attention", "healthcare"] },
  { name: "St Anne's School", address: "Kennington Ln, SE11", client: "Lambeth Education", supervisor: "Sarah M.", initials: "SM", coverage: 62, issues: "3 open", issueTone: "danger", last: "Yesterday", tags: ["attention", "education"] },
  { name: "One Riverside", address: "1 Riverside Walk, SE1", client: "Riverside Estates", supervisor: "Tunde A.", initials: "TA", coverage: 91, issues: "1 open", issueTone: "warning", last: "07:15 today", tags: ["healthcare"] },
  { name: "Elm Court Housing", address: "Elm Court, N7", client: "Islington Homes", supervisor: "Tunde A.", initials: "TA", coverage: 88, issues: "—", issueTone: "none", last: "Today, 06:40", tags: ["archived"] },
  { name: "Northgate Retail Park", address: "Northgate, E17", client: "Northgate Retail Ltd", supervisor: "Sarah M.", initials: "SM", coverage: 100, issues: "—", issueTone: "none", last: "Yesterday", tags: [] },
  { name: "Kingsway Offices", address: "70 Kingsway, WC2", client: "Meridian Facilities", supervisor: "Tunde A.", initials: "TA", coverage: 73, issues: "1 open", issueTone: "warning", last: "2 days ago", tags: ["attention", "education"] },
];

function NavItem({ label, icon, count, href, active = false }: { label: string; icon: IconName; count?: string; href?: string; active?: boolean }) {
  const content = <><Icon name={icon} size={20} /><span>{label}</span>{count ? <small>{count}</small> : null}</>;
  return href ? <Link className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} href={href}>{content}</Link> : <button className={`${styles.navItem} ${active ? styles.navItemActive : ""}`} type="button">{content}</button>;
}

function SiteRow({ site }: { site: (typeof siteRows)[number] }) {
  const content = <><div className={styles.siteCell}><span className={styles.siteIcon}><img src="/assets/dashboard/sites-building.svg" alt="" /></span><span className={styles.siteCopy}><strong>{site.name}</strong><small>{site.address}</small></span></div><span className={styles.cellText}>{site.client}</span><div className={styles.supervisorCell}><span className={styles.supervisorAvatar}>{site.initials}</span><span>{site.supervisor}</span></div><div className={styles.coverageCell}><span className={styles.progressTrack}><i className={site.coverage >= 90 ? styles.progressSuccess : site.coverage < 75 ? styles.progressDanger : styles.progressWarning} style={{ width: `${site.coverage}%` }} /></span><strong>{site.coverage}%</strong></div><div className={styles.issuesCell}>{site.issueTone === "none" ? <span className={styles.noIssues}>{site.issues}</span> : <span className={`${styles.issueBadge} ${site.issueTone === "danger" ? styles.issueBadgeDanger : styles.issueBadgeWarning}`}><img src={`/assets/dashboard/${site.issueTone === "danger" ? "sites-dot-danger.svg" : "sites-dot.svg"}`} alt="" />{site.issues}</span>}</div><span className={`${styles.cellText} ${site.last === "Yesterday" ? styles.mutedText : ""}`}>{site.last}</span><span className={styles.rowChevron}><img src="/assets/dashboard/sites-chevron-right.svg" alt="" /></span></>;
  return site.name === "Canary Wharf Tower" ? <Link className={styles.tableRow} href="/admin/sites/canary-wharf-tower">{content}</Link> : <div className={styles.tableRow}>{content}</div>;
}

function MobileSiteCard({ site }: { site: (typeof siteRows)[number] }) {
  const coverageClass = site.coverage >= 90 ? styles.progressSuccess : site.coverage < 75 ? styles.progressDanger : styles.progressWarning;
  const content = <><div className={styles.mobileSiteCardTop}><span className={styles.mobileSiteIcon}><img src="/assets/dashboard/sites-building.svg" alt="" /></span><span className={styles.mobileSiteCopy}><strong>{site.name}</strong><small>{site.client} · {site.supervisor}</small></span>{site.issueTone === "none" ? <span className={styles.mobileSiteChevron}><img src="/assets/dashboard/sites-chevron-right.svg" alt="" /></span> : <span className={`${styles.mobileIssueBadge} ${site.issueTone === "danger" ? styles.issueBadgeDanger : styles.issueBadgeWarning}`}><img src={`/assets/dashboard/${site.issueTone === "danger" ? "sites-dot-danger.svg" : "sites-dot.svg"}`} alt="" />{site.issues}</span>}</div><div className={styles.mobileCoverage}><span className={styles.mobileProgressTrack}><i className={coverageClass} style={{ width: `${site.coverage}%` }} /></span><strong>{site.coverage}%</strong></div></>;
  return site.name === "Canary Wharf Tower" ? <Link className={styles.mobileSiteCard} href="/admin/sites/canary-wharf-tower">{content}</Link> : <article className={styles.mobileSiteCard}>{content}</article>;
}

export default function SitesPage() {
  const loading = useDemoLoading();
  const [filter, setFilter] = useState<(typeof filterOptions)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"client" | "siteType" | "supervisor" | null>(null);
  const [siteName, setSiteName] = useState("Canary Wharf Tower");
  const [client, setClient] = useState("Meridian Facilities Ltd");
  const [address, setAddress] = useState("25 Canada Square, London");
  const [postcode, setPostcode] = useState("E14 5LQ");
  const [siteType, setSiteType] = useState("Commercial office");
  const [supervisor, setSupervisor] = useState("Tunde Adeyemi");
  const [notes, setNotes] = useState("Security desk, ground floor. Store B1, code 4471.");
  const [operatives, setOperatives] = useState([
    { id: "joseph", initials: "JB", name: "Joseph Bello" },
    { id: "grace", initials: "GK", name: "Grace Kowalski" },
  ]);
  const filteredRows = useMemo(() => siteRows.filter((site) => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery = !normalizedQuery || [site.name, site.address, site.client, site.supervisor].some((value) => value.toLowerCase().includes(normalizedQuery));
    const matchesFilter = filter === "all" || site.tags.includes(filter);
    return matchesQuery && matchesFilter;
  }), [filter, query]);
  const closeDrawer = () => {
    setDrawerOpen(false);
    setOpenDropdown(null);
  };
  const addOperative = () => {
    setOperatives((current) => current.some((operative) => operative.id === "tunde") ? current : [...current, { id: "tunde", initials: "TA", name: "Tunde Adeyemi" }]);
  };
  const renderDropdown = (id: "client" | "siteType" | "supervisor", label: string, value: string, options: string[], onChange: (nextValue: string) => void) => <div className={styles.formGroup}>
    <span className={styles.formLabel}>{label}</span>
    <div className={styles.dropdownWrap}>
      <button className={styles.fieldButton} type="button" aria-haspopup="listbox" aria-expanded={openDropdown === id} onClick={() => setOpenDropdown((current) => current === id ? null : id)}><span>{value}</span><img src="/assets/dashboard/drawer-chevron.svg" alt="" /></button>
      {openDropdown === id ? <div className={styles.dropdownMenu} role="listbox">{options.map((option) => <button key={option} type="button" role="option" aria-selected={option === value} onClick={() => { onChange(option); setOpenDropdown(null); }}>{option}</button>)}</div> : null}
    </div>
  </div>;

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
      <header className={styles.topbar}><p className={styles.breadcrumb}>Sites</p><label className={styles.globalSearch}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={styles.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="sites" /> : <>
        <header className={styles.mobileSitesHeader}>
          <h1>Sites</h1>
          <button type="button" aria-label="More site options"><Icon name="more" size={20} /></button>
        </header>
        <div className={styles.mobileSitesControls}>
          <label className={styles.mobileSiteSearch}>
            <img src="/assets/dashboard/topbar-search.svg" alt="" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites" aria-label="Search sites" />
          </label>
          <div className={styles.mobileFilterChips}>
            {filterOptions.map((option) => (
              <button
                className={`${styles.filterChip} ${filter === option.key ? styles.filterChipActive : ""}`}
                key={option.key}
                type="button"
                onClick={() => setFilter(option.key)}
              >
                {option.key === "all" ? "All · 12" : option.key === "attention" ? "Needs attention · 3" : option.label.split(" · ")[0]}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.mobileSiteList}>
          {filteredRows.map((site) => <MobileSiteCard key={site.name} site={site} />)}
          {filteredRows.length === 0 ? <div className={styles.emptyState}>No sites match your search.</div> : null}
        </div>
        <div className={styles.pageHeader}><div><h1>Sites</h1><p>Buildings and locations your teams clean. Each site has its own evidence, issues and contract requirements.</p></div><button className={styles.addButton} type="button" onClick={() => setDrawerOpen(true)}><img src="/assets/dashboard/sites-plus.svg" alt="" />Add site</button></div>
        <div className={styles.filters}><div className={styles.filterChips}>{filterOptions.map((option) => <button className={`${styles.filterChip} ${filter === option.key ? styles.filterChipActive : ""}`} key={option.key} type="button" onClick={() => setFilter(option.key)}>{option.label}</button>)}</div><span className={styles.filterSpacer} /><label className={styles.tableSearch}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites" aria-label="Search sites" /></label></div>
        <div className={styles.tableScroll}><section className={styles.tableCard}><div className={styles.tableHeader}><span>Site</span><span>Client</span><span>Supervisor</span><span>Evidence coverage</span><span>Open issues</span><span>Last evidence</span><span /></div>{filteredRows.map((site) => <SiteRow key={site.name} site={site} />)}{filteredRows.length === 0 ? <div className={styles.emptyState}>No sites match your search.</div> : null}</section></div>
        </>}
      </div>
    </section>
    <button className={styles.mobileAddButton} type="button" onClick={() => setDrawerOpen(true)}><img src="/assets/dashboard/sites-plus.svg" alt="" />Add site</button>
    <nav className={styles.mobileSitesNav} aria-label="Mobile Sites navigation"><Link href="/admin/dashboard"><Icon name="grid" size={20} /><span>Home</span></Link><Link className={styles.mobileSitesNavActive} href="/admin/sites"><Icon name="sites" size={20} /><span>Sites</span></Link><Link href="/admin/issues"><Icon name="alert" size={20} /><span>Issues</span></Link><Link href="/admin/contracts"><Icon name="contract" size={20} /><span>Contracts</span></Link><button type="button"><Icon name="more" size={20} /><span>More</span></button></nav>
    {drawerOpen ? <div className={styles.drawerLayer}>
      <button className={styles.scrim} type="button" aria-label="Close add site drawer" onClick={closeDrawer} />
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="add-site-title">
        <header className={styles.drawerHeader}>
          <button className={styles.drawerBack} type="button" aria-label="Back to sites" onClick={closeDrawer}>
            <Icon name="chevron-left" size={20} />
          </button>
          <div className={styles.drawerHeaderCopy}>
            <h2 id="add-site-title">Add new site</h2>
            <p className={styles.drawerSubtitle}>Add a building or location your team cleans.</p>
          </div>
          <button className={styles.drawerClose} type="button" aria-label="Close drawer" onClick={closeDrawer}>
            <img src="/assets/dashboard/drawer-close.svg" alt="" />
          </button>
        </header>
        <div className={styles.drawerBody}>
          <label className={styles.formGroup}>
            <span className={styles.formLabel}>Site name</span>
            <input className={styles.field} value={siteName} onChange={(event) => setSiteName(event.target.value)} />
          </label>
          {renderDropdown("client", "Client", client, ["Meridian Facilities Ltd", "NHS Property Services", "Lambeth Education"], setClient)}
          <label className={styles.formGroup}>
            <span className={styles.formLabel}>Address</span>
            <input className={styles.field} value={address} onChange={(event) => setAddress(event.target.value)} />
          </label>
          <div className={styles.formRow}>
            <label className={styles.formGroup}>
              <span className={styles.formLabel}>Postcode</span>
              <input className={styles.field} value={postcode} onChange={(event) => setPostcode(event.target.value)} />
            </label>
            {renderDropdown("siteType", "Site type", siteType, ["Commercial office", "Healthcare", "Education", "Residential"], setSiteType)}
          </div>
          {renderDropdown("supervisor", "Site supervisor", supervisor, ["Tunde Adeyemi", "Sarah Mensah", "Adaeze Okafor"], setSupervisor)}
          <div className={`${styles.formGroup} ${styles.desktopOnlyField}`}>
            <span className={styles.formLabel}>Operatives on this site</span>
            <div className={styles.operativeList}>
              {operatives.map((operative) => (
                <span className={styles.operativeChip} key={operative.id}>
                  <span className={styles.operativeAvatar}>{operative.initials}</span>
                  <strong>{operative.name}</strong>
                  <button type="button" aria-label={`Remove ${operative.name}`} onClick={() => setOperatives((current) => current.filter((item) => item.id !== operative.id))}>
                    <img src="/assets/dashboard/drawer-remove.svg" alt="" />
                  </button>
                </span>
              ))}
              <button className={styles.addOperative} type="button" onClick={addOperative}>
                <img src="/assets/dashboard/drawer-plus.svg" alt="" />
                Add operative
              </button>
            </div>
          </div>
          <label className={styles.formGroup}>
            <span className={styles.formLabel}>
              <span className={styles.desktopOnlyCopy}>Access notes (optional)</span>
              <span className={styles.mobileOnlyCopy}>Access notes</span>
            </span>
            <textarea className={styles.textarea} value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <div className={`${styles.drawerAlert} ${styles.desktopOnlyField}`}>
            <img src="/assets/dashboard/drawer-shield.svg" alt="" />
            <div>
              <strong>A site QR code is created automatically</strong>
              <p>Print it for the cleaner&apos;s cupboard. Operatives scan it to open this site and start recording — no searching on their phone.</p>
            </div>
          </div>
        </div>
        <footer className={styles.drawerFooter}>
          <button className={`${styles.cancelButton} ${styles.desktopOnlyField}`} type="button" onClick={closeDrawer}>Cancel</button>
          <button className={styles.saveButton} type="button" onClick={closeDrawer}>Save site</button>
        </footer>
      </aside>
    </div> : null}
  </main>;
}
