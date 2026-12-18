/* eslint-disable @next/next/no-img-element -- Figma-provided SVG exports are local app assets. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "../dashboard/page.module.css";
import styles from "./page.module.css";

type IconName = "activity" | "alert" | "contract" | "file" | "grid" | "home" | "logout" | "mail" | "message" | "more" | "search" | "settings" | "sites" | "team" | "clipboard";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  home: <path d="m3 10 9-7 9 7v10H5V10m4 10v-6h6v6" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  mail: <path d="M4 6h16v12H4V6Zm0 1 8 6 8-6" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.6" />,
  search: <path d="m20 20-4.5-4.5M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13Z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const members = [
  { initials: "AO", name: "Adaeze Okafor", email: "adaeze@brightwaycleaning.co.uk", role: "Admin", sites: "All sites", lastActive: "Now", status: "Active" },
  { initials: "TA", name: "Tunde Adeyemi", email: "tunde.adeyemi@brightwaycleaning.co.uk", role: "Supervisor", sites: "4 sites", lastActive: "12 min ago", status: "Active" },
  { initials: "SM", name: "Sarah Mensah", email: "s.mensah@brightwaycleaning.co.uk", role: "Supervisor", sites: "3 sites", lastActive: "Yesterday", status: "Active" },
  { initials: "JB", name: "Joseph Bello", email: "j.bello@brightwaycleaning.co.uk", role: "Operative", sites: "Canary Wharf Tower", lastActive: "2 hrs ago", status: "Active" },
  { initials: "GK", name: "Grace Kowalski", email: "g.kowalski@brightwaycleaning.co.uk", role: "Operative", sites: "2 sites", lastActive: "Today, 07:58", status: "Active" },
  { initials: "MR", name: "Marcus Reid", email: "m.reid@brightwaycleaning.co.uk", role: "Operative", sites: "St Anne's School", lastActive: "—", status: "Invited" },
] as const;
const actionOptions = ["Edit member", "Manage sites", "Remove member"] as const;
const mobileMemberOptions = ["Edit member", "Change role", "Manage sites", "Remove member"];

const permissions = [
  ["Company profile & workspace settings", "check", "—", "—"],
  ["Add and edit sites", "check", "—", "—"],
  ["Create contracts & requirements", "check", "—", "—"],
  ["Invite users and assign roles", "check", "—", "—"],
  ["Record work, inspections & photos", "check", "check", "check"],
  ["Report issues", "check", "check", "check"],
  ["Assign & track corrective actions", "check", "own-sites", "—"],
  ["Verify or reject evidence", "check", "own-sites", "—"],
  ["Map evidence to contract requirements", "check", "own-sites", "—"],
  ["Generate & export client reports", "check", "own-sites", "—"],
  ["View audit history", "check", "own-sites", "own-records"],
] as const;
type PermissionValue = "check" | "—" | "own-sites" | "own-records";

const mobileRoleCards = [
  {
    name: "Admin",
    scope: "Whole company, all sites",
    permissions: ["Everything a supervisor can do", "Sites, contracts & requirements", "Invite people & assign roles", "Reports & audit history"],
  },
  {
    name: "Supervisor",
    scope: "Only their assigned sites",
    permissions: ["Verify or reject evidence", "Assign & close corrective actions", "Map evidence to requirements", "Build reports for their sites"],
  },
  {
    name: "Operative",
    scope: "Their sites, their records",
    permissions: ["Record work, checklists & photos", "Report issues", "Submit fixes for assigned issues"],
  },
] as const;

const pendingInvites = [
  { email: "m.reid@brightwaycleaning.co.uk", meta: "Operative · St Anne's · 2 days ago", status: "Invited" },
  { email: "k.osei@brightwaycleaning.co.uk", meta: "Supervisor · Harbour Medical · 9 days ago", status: "Expired" },
] as const;

function PermissionValue({ value }: { value: PermissionValue }) {
  const content = value === "check"
    ? <span className={styles.checkPill}><img src="/assets/team/check.svg" alt="Allowed" /></span>
    : value === "own-sites"
      ? <span className={styles.scopePill}><img src="/assets/team/dot-scope.svg" alt="" />Own sites</span>
      : value === "own-records"
        ? <span className={styles.scopePill}><img src="/assets/team/dot-scope.svg" alt="" />Own records</span>
        : <span className={styles.permissionDash}>—</span>;

  return <span className={styles.permissionCell}>{content}</span>;
}

export default function TeamPage() {
  const loading = useDemoLoading();
  const [activeTab, setActiveTab] = useState<"members" | "pending" | "roles">("members");
  const [query, setQuery] = useState("");
  const [openRole, setOpenRole] = useState<string | null>(null);
  const [openActions, setOpenActions] = useState<string | null>(null);
  const [roles, setRoles] = useState<Record<string, string>>(() => Object.fromEntries(members.map((member) => [member.email, member.role])));
  const openRoleCellRef = useRef<HTMLDivElement | null>(null);
  const openActionCellRef = useRef<HTMLDivElement | null>(null);
  const [mobileMember, setMobileMember] = useState<string | null>(null);
  const sheetMember = members.find((member) => member.email === mobileMember);

  useEffect(() => {
    if (!mobileMember) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMember(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileMember]);

  useEffect(() => {
    if (!openRole && !openActions) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && (openRoleCellRef.current?.contains(event.target) || openActionCellRef.current?.contains(event.target))) return;
      setOpenRole(null);
      setOpenActions(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openActions, openRole]);

  const filteredMembers = useMemo(() => members.filter((member) => {
    const matchesTab = activeTab !== "pending" || member.status === "Invited";
    const search = query.trim().toLowerCase();
    return matchesTab && (!search || [member.name, member.email, member.role, member.sites].some((value) => value.toLowerCase().includes(search)));
  }), [activeTab, query]);

  return <main className={shell.page}>
    <AdminSidebar />
    <section className={shell.main}>
      <header className={styles.mobileTeamHeader}>
        <Link className={styles.mobileTeamBack} href="/admin/dashboard" aria-label="Back to dashboard"><img src="/assets/signup/chevron-left.svg" alt="" /></Link>
        <h1>Team &amp; roles</h1>
        <button type="button" aria-label="More options"><Icon name="more" size={20} /></button>
      </header>
      <header className={shell.topbar}><p className={shell.breadcrumb}>Workspace / Team &amp; roles</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>
        {loading ? <DemoSkeleton variant="team" /> : <>
        <div className={styles.pageHeader}><div><h1>Team &amp; roles</h1><p>Invite people and control what each role can see and do.</p></div><button className={styles.inviteButton} type="button"><img src="/assets/team/invite.svg" alt="" />Invite people</button></div>
        <div className={styles.tabs} role="tablist" aria-label="Team sections">
          <button className={activeTab === "members" ? styles.tabActive : styles.tab} type="button" role="tab" aria-selected={activeTab === "members"} onClick={() => setActiveTab("members")}><span className={styles.desktopTabLabel}>Members (8)</span><span className={styles.mobileTabLabel}>Members 8</span></button>
          <button className={activeTab === "pending" ? styles.tabActive : styles.tab} type="button" role="tab" aria-selected={activeTab === "pending"} onClick={() => setActiveTab("pending")}><span className={styles.desktopTabLabel}>Pending invites (2)</span><span className={styles.mobileTabLabel}>Invites 2</span></button>
          <button className={activeTab === "roles" ? styles.tabActive : styles.tab} type="button" role="tab" aria-selected={activeTab === "roles"} onClick={() => setActiveTab("roles")}><span className={styles.desktopTabLabel}>Roles &amp; permissions</span><span className={styles.mobileTabLabel}>Roles</span></button>
        </div>
        {activeTab === "members" ? <label className={styles.mobileSearch}>
          <Icon name="search" size={20} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people" aria-label="Search people" />
        </label> : null}
        {activeTab === "roles" ? (
          <section className={styles.mobileRoleCards} aria-label="Roles and permissions">
            {mobileRoleCards.map((role) => <article className={styles.mobileRoleCard} key={role.name}>
              <div className={styles.mobileRoleHeader}><strong>{role.name}</strong><span className={styles.mobileRoleScope}><i />{role.scope}</span></div>
              {role.permissions.map((permission) => <div className={styles.mobileRolePermission} key={permission}><img src="/assets/team/check.svg" alt="" /><span>{permission}</span></div>)}
            </article>)}
          </section>
        ) : activeTab === "pending" ? (
          <section className={styles.mobileInvitesCard} aria-label="Pending invites">
            {pendingInvites.map((invite) => <article className={styles.mobileInviteCard} key={invite.email}>
              <div className={styles.mobileInviteTop}><span className={styles.mobileInviteEmail}><span className={styles.mobileInviteIcon}><Icon name="mail" size={18} /></span><strong>{invite.email}</strong></span><span className={`${styles.statusBadge} ${invite.status === "Expired" ? styles.statusExpired : styles.statusInvited}`}><i />{invite.status}</span></div>
              <small>{invite.meta}</small>
              <div className={styles.mobileInviteActions}><button type="button">Resend</button><button type="button">Revoke</button></div>
            </article>)}
          </section>
        ) : (
          <section className={styles.mobileMembersCard} aria-label="Team members">
            {filteredMembers.map((member) => <div className={styles.mobileMemberRow} key={`mobile-${member.email}`}>
              <span className={`${styles.avatar} ${styles.mobileMemberAvatar}`}>{member.initials}</span>
              <span className={styles.mobileMemberIdentity}>
                <strong>{member.name}</strong>
                <small>{roles[member.email]} · {member.sites}</small>
                <span className={`${styles.statusBadge} ${member.status === "Invited" ? styles.statusInvited : styles.statusActive}`}><i />{member.status}</span>
              </span>
              <button className={styles.mobileMemberMore} type="button" aria-label={`Options for ${member.name}`} aria-haspopup="dialog" onClick={() => setMobileMember(member.email)}><Icon name="more" size={22} /></button>
            </div>)}
            {filteredMembers.length === 0 ? <div className={styles.emptyState}>No team members match your search.</div> : null}
          </section>
        )}
        <section className={styles.membersCard} aria-label="Team members">
          <div className={styles.memberHeader}><span>Name</span><span>Role</span><span>Sites</span><span>Last active</span><span>Status</span><span /></div>
          {filteredMembers.map((member) => <div className={styles.memberRow} key={member.email}>
            <div className={styles.memberIdentity}><span className={styles.avatar}>{member.initials}</span><span><strong>{member.name}</strong><small>{member.email}</small></span></div>
            <div className={styles.roleCell} ref={openRole === member.email ? openRoleCellRef : undefined}><button className={styles.roleButton} type="button" aria-haspopup="listbox" aria-expanded={openRole === member.email} onClick={() => setOpenRole((current) => current === member.email ? null : member.email)}><span>{roles[member.email]}</span><img src="/assets/team/chevron-down.svg" alt="" /></button>{openRole === member.email ? <div className={styles.roleMenu} role="listbox">{["Admin", "Supervisor", "Operative"].map((role) => <button key={role} type="button" role="option" aria-selected={roles[member.email] === role} onClick={() => { setRoles((current) => ({ ...current, [member.email]: role })); setOpenRole(null); }}>{role}</button>)}</div> : null}</div>
            <span className={styles.cellText}>{member.sites}</span><span className={styles.cellText}>{member.lastActive}</span>
            <span className={`${styles.statusBadge} ${member.status === "Invited" ? styles.statusInvited : styles.statusActive}`}><img src={member.status === "Invited" ? "/assets/team/dot-invited.svg" : "/assets/team/dot-active.svg"} alt="" />{member.status}</span>
            <div className={styles.actionCell} ref={openActions === member.email ? openActionCellRef : undefined}>
              <button className={styles.moreButton} type="button" aria-label={`More actions for ${member.name}`} aria-expanded={openActions === member.email} onClick={() => { setOpenActions((current) => current === member.email ? null : member.email); setOpenRole(null); }}><img src="/assets/team/more.svg" alt="" /></button>
              {openActions === member.email ? <div className={styles.actionMenu} role="menu">{actionOptions.map((option) => <button key={option} type="button" role="menuitem" onClick={() => setOpenActions(null)}>{option}</button>)}</div> : null}
            </div>
          </div>)}
          {filteredMembers.length === 0 ? <div className={styles.emptyState}>No team members match your search.</div> : null}
        </section>
        <section className={styles.rolesCard} aria-label="Roles and permissions">
          <div className={styles.rolesHeader}><span className={styles.shieldTile}><img src="/assets/team/shield.svg" alt="" /></span><div><h2>Roles &amp; permissions</h2><p>Fixed roles for the pilot. Supervisors only see sites they are assigned to.</p></div></div>
          <div className={styles.permissionTable}>
            <div className={styles.permissionHeader}><span>Permission</span><span>ADMIN</span><span>SUPERVISOR</span><span>OPERATIVE</span></div>
            {permissions.map(([label, admin, supervisor, operative]) => <div className={styles.permissionRow} key={label}><span>{label}</span><PermissionValue value={admin} /><PermissionValue value={supervisor} /><PermissionValue value={operative} /></div>)}
          </div>
        </section>
        </>}
      </div>
      {activeTab !== "roles" ? <button className={styles.mobileInviteFloating} type="button"><img src="/assets/team/invite.svg" alt="" />Invite</button> : null}
      <MobileFooter />
    </section>
    {sheetMember ? <div className={styles.memberSheetLayer}>
      <button className={styles.memberSheetScrim} type="button" aria-label="Close member options" onClick={() => setMobileMember(null)} />
      <div className={styles.memberSheet} role="dialog" aria-modal="true" aria-labelledby="member-sheet-title">
        <span className={styles.memberSheetHandle} aria-hidden="true" />
        <div className={styles.memberSheetHeader}>
          <span className={`${styles.avatar} ${styles.mobileMemberAvatar}`}>{sheetMember.initials}</span>
          <span className={styles.mobileMemberIdentity}><strong id="member-sheet-title">{sheetMember.name}</strong><small>{sheetMember.email}</small></span>
        </div>
        <div className={styles.memberSheetOptions}>
          {(sheetMember.status === "Invited" ? [...mobileMemberOptions.slice(0, 3), "Resend invite", "Remove member"] : mobileMemberOptions).map((option) => <button className={option === "Remove member" ? styles.memberSheetDanger : ""} type="button" key={option} onClick={() => setMobileMember(null)}>{option}</button>)}
        </div>
        <button className={styles.memberSheetCancel} type="button" onClick={() => setMobileMember(null)}>Cancel</button>
      </div>
    </div> : null}
  </main>;
}
