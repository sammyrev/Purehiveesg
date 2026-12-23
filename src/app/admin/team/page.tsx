/* eslint-disable @next/next/no-img-element -- Figma-provided SVG exports are local app assets. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { MobileFooter } from "@/components/MobileFooter";
import { ConfirmDialog, InviteDialog } from "@/components/TeamDialogs";
import type { Invite, InviteRole } from "@/lib/api_types";
import { initials_for, relative_time, role_labels, role_options } from "@/lib/team_roles";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  change_member_role,
  clear_team_error,
  load_team,
  remove_team_member,
  resend_team_invite,
  revoke_team_invite,
} from "@/store/team_slice";
import shell from "../dashboard/page.module.css";
import styles from "./page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { usePagination } from "@/lib/use_pagination";
import { fmt_count } from "@/lib/format";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "contract"
  | "file"
  | "grid"
  | "home"
  | "logout"
  | "mail"
  | "message"
  | "more"
  | "search"
  | "settings"
  | "sites"
  | "team"
  | "clipboard";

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
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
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

type Row = {
  key: string;
  kind: "member" | "invite";
  id: string;
  initials: string;
  name: string;
  subline: string;
  email: string;
  role: InviteRole;
  sites: string;
  last_active: string;
  status: "Active" | "Invited" | "Expired";
  can_manage: boolean;
};

type Confirmation = { kind: "remove" | "revoke" | "make_admin"; row: Row };
type Notice = { tone: "success" | "error"; text: string };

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
    permissions: [
      "Everything a supervisor can do",
      "Sites, contracts & requirements",
      "Invite people & assign roles",
      "Reports & audit history",
    ],
  },
  {
    name: "Supervisor",
    scope: "Only their assigned sites",
    permissions: [
      "Verify or reject evidence",
      "Assign & close corrective actions",
      "Map evidence to requirements",
      "Build reports for their sites",
    ],
  },
  {
    name: "Operative",
    scope: "Their sites, their records",
    permissions: ["Record work, checklists & photos", "Report issues", "Submit fixes for assigned issues"],
  },
] as const;

function invite_rows(invites: Invite[]): Row[] {
  return invites.map((invite) => ({
    key: `invite-${invite.invite_id}`,
    kind: "invite",
    id: invite.invite_id,
    initials: initials_for(invite.email),
    name: invite.email,
    subline: invite.status === "expired" ? "Invite expired" : `Invited ${relative_time(invite.invited_at).toLowerCase()}`,
    email: invite.email,
    role: invite.role,
    sites: "—",
    last_active: "—",
    status: invite.status === "expired" ? "Expired" : "Invited",
    can_manage: true,
  }));
}

function PermissionValue({ value }: { value: PermissionValue }) {
  const content =
    value === "check" ? (
      <span className={styles.checkPill}>
        <img src="/assets/team/check.svg" alt="Allowed" />
      </span>
    ) : value === "own-sites" ? (
      <span className={styles.scopePill}>
        <img src="/assets/team/dot-scope.svg" alt="" />
        Own sites
      </span>
    ) : value === "own-records" ? (
      <span className={styles.scopePill}>
        <img src="/assets/team/dot-scope.svg" alt="" />
        Own records
      </span>
    ) : (
      <span className={styles.permissionDash}>—</span>
    );

  return <span className={styles.permissionCell}>{content}</span>;
}

export default function TeamPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const hydrated = useAppSelector((state) => state.auth.hydrated);
  const token = useAppSelector((state) => state.auth.token);
  const current_role = useAppSelector((state) => state.auth.user?.role);
  const authenticator_enabled = useAppSelector((state) => state.auth.user?.authenticator_enabled);
  const { members, invites, status, saving, error } = useAppSelector((state) => state.team);
  const loading = !hydrated || status === "idle" || status === "loading";

  const [activeTab, setActiveTab] = useState<"members" | "pending" | "roles">("members");
  const [query, setQuery] = useState("");
  const [openRole, setOpenRole] = useState<string | null>(null);
  const [openActions, setOpenActions] = useState<string | null>(null);
  const openRoleCellRef = useRef<HTMLDivElement | null>(null);
  const openActionCellRef = useRef<HTMLDivElement | null>(null);
  const [mobileMember, setMobileMember] = useState<string | null>(null);
  const [mobileChangingRole, setMobileChangingRole] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    if (current_role && current_role !== "admin") {
      router.replace(current_role === "supervisor" ? "/supervisor/dashboard" : "/operative/dashboard");
      return;
    }
    if (authenticator_enabled === false) {
      router.replace("/authenticator?mode=setup");
      return;
    }
    run_in_background(dispatch(load_team()));
  }, [hydrated, token, current_role, authenticator_enabled, dispatch, router]);

  const rows = useMemo(() => {
    const member_rows: Row[] = members.map((member) => ({
      key: `member-${member.user_id}`,
      kind: "member",
      id: member.user_id,
      initials: initials_for(member.full_name),
      name: member.full_name,
      subline: member.email,
      email: member.email,
      role: member.role,
      sites: member.role === "admin" ? "All sites" : "—",
      last_active: member.is_current_user ? "Now" : relative_time(member.last_active_at),
      status: "Active",
      can_manage: !member.is_current_user && !member.is_owner,
    }));
    const search = query.trim().toLowerCase();
    const matches = (row: Row) =>
      !search || [row.name, row.email, role_labels[row.role], row.sites].some((value) => value.toLowerCase().includes(search));
    const all_invites = invite_rows(invites);
    const source = activeTab === "pending" ? all_invites : [...member_rows, ...all_invites.filter((row) => row.status === "Invited")];
    return source.filter(matches);
  }, [members, invites, query, activeTab]);

  const paging = usePagination(rows, `${activeTab}|${query}`);
  const member_count = members.length + invites.filter((invite) => invite.status === "pending").length;
  const sheet_row = rows.find((row) => row.key === mobileMember);

  const close_menus = useCallback(() => {
    setOpenRole(null);
    setOpenActions(null);
  }, []);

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
      if (
        event.target instanceof Node &&
        (openRoleCellRef.current?.contains(event.target) || openActionCellRef.current?.contains(event.target))
      )
        return;
      close_menus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [close_menus, openActions, openRole]);

  const apply_role = async (row: Row, role: InviteRole) => {
    const result = await dispatch(change_member_role({ user_id: row.id, role }));
    if (change_member_role.fulfilled.match(result)) {
      setNotice({ tone: "success", text: `${row.name} is now ${role_labels[role]}.` });
      return true;
    }
    setNotice({ tone: "error", text: result.payload ?? "Could not change the role." });
    return false;
  };

  const request_role_change = (row: Row, role: InviteRole) => {
    close_menus();
    setMobileMember(null);
    if (role === row.role) return;
    if (role === "admin") {
      dispatch(clear_team_error());
      setConfirmation({ kind: "make_admin", row });
      return;
    }
    run_in_background(apply_role(row, role));
  };

  const resend = async (row: Row) => {
    close_menus();
    setMobileMember(null);
    const result = await dispatch(resend_team_invite(row.id));
    if (resend_team_invite.fulfilled.match(result)) {
      setNotice(
        result.payload.email_sent
          ? { tone: "success", text: `Invite sent again to ${row.email}.` }
          : { tone: "error", text: `We couldn't email ${row.email}. Check the address, then try Resend again.` },
      );
    } else {
      setNotice({ tone: "error", text: result.payload ?? "Could not resend the invite." });
    }
  };

  const ask_to_confirm = (kind: Confirmation["kind"], row: Row) => {
    close_menus();
    setMobileMember(null);
    dispatch(clear_team_error());
    setConfirmation({ kind, row });
  };

  const run_confirmation = async () => {
    if (!confirmation) return;
    const { kind, row } = confirmation;
    if (kind === "make_admin") {
      if (await apply_role(row, "admin")) setConfirmation(null);
      return;
    }
    const result = await dispatch(kind === "remove" ? remove_team_member(row.id) : revoke_team_invite(row.id));
    if (result.meta.requestStatus === "fulfilled") {
      setNotice({ tone: "success", text: kind === "remove" ? `${row.name} was removed.` : `The invite to ${row.email} was revoked.` });
      setConfirmation(null);
    }
  };

  const invites_sent = (sent: Invite[]) => {
    setInviting(false);
    const failed = sent.filter((invite) => invite.email_sent === false);
    if (failed.length === 0) {
      setNotice({
        tone: "success",
        text: sent.length === 1 ? `Invite emailed to ${sent[0].email}.` : `${fmt_count(sent.length)} invites emailed.`,
      });
    } else {
      setNotice({
        tone: "error",
        text: `Saved, but we couldn't email ${failed.map((invite) => invite.email).join(", ")}. Use Resend invite to try again.`,
      });
    }
    setActiveTab("members");
  };

  const open_invite = () => {
    close_menus();
    setNotice(null);
    setInviting(true);
  };

  const confirmation_copy = confirmation
    ? confirmation.kind === "remove"
      ? {
          title: "Remove this member?",
          subject: `${confirmation.row.name} · ${confirmation.row.email}`,
          body: "They lose access straight away. You can invite them again later.",
          label: "Remove member",
          danger: true,
        }
      : confirmation.kind === "revoke"
        ? {
            title: "Revoke this invite?",
            subject: confirmation.row.email,
            body: "The link in their email stops working.",
            label: "Revoke invite",
            danger: true,
          }
        : {
            title: "Make this person an Admin?",
            subject: `${confirmation.row.name} · ${confirmation.row.email}`,
            body: "Admins can manage the company, sites, contracts, users and reports.",
            label: "Make admin",
            danger: false,
          }
    : null;

  const status_class = (row_status: Row["status"]) =>
    row_status === "Active" ? styles.statusActive : row_status === "Invited" ? styles.statusInvited : styles.statusExpired;
  const status_dot = (row_status: Row["status"]) =>
    row_status === "Active" ? (
      <img src="/assets/team/dot-active.svg" alt="" />
    ) : row_status === "Invited" ? (
      <img src="/assets/team/dot-invited.svg" alt="" />
    ) : (
      <i />
    );

  const menu_actions = (row: Row) =>
    row.kind === "invite"
      ? [
          { label: "Resend invite", run: () => run_in_background(resend(row)), danger: false },
          { label: "Revoke invite", run: () => ask_to_confirm("revoke", row), danger: true },
        ]
      : row.can_manage
        ? [{ label: "Remove member", run: () => ask_to_confirm("remove", row), danger: true }]
        : [];

  return (
    <main className={shell.page}>
      <AdminSidebar />
      <section className={shell.main}>
        <header className={styles.mobileTeamHeader}>
          <Link className={styles.mobileTeamBack} href="/admin/dashboard" aria-label="Back to dashboard">
            <img src="/assets/signup/chevron-left.svg" alt="" />
          </Link>
          <h1>Team &amp; roles</h1>
          <button type="button" aria-label="More options">
            <Icon name="more" size={20} />
          </button>
        </header>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Workspace / Team &amp; roles</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {loading ? (
            <DemoSkeleton variant="team" />
          ) : status === "error" ? (
            <div className={styles.loadError} role="alert">
              <p>{error ?? "Could not load your team."}</p>
              <button type="button" onClick={() => run_in_background(dispatch(load_team()))}>
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className={styles.pageHeader}>
                <div>
                  <h1>Team &amp; roles</h1>
                  <p>Invite people and control what each role can see and do.</p>
                </div>
                <button className={styles.inviteButton} type="button" onClick={open_invite}>
                  <img src="/assets/team/invite.svg" alt="" />
                  Invite people
                </button>
              </div>
              {notice ? (
                <p
                  className={`${styles.notice} ${notice.tone === "error" ? styles.noticeError : ""}`}
                  role={notice.tone === "error" ? "alert" : "status"}
                >
                  {notice.text}
                  <button type="button" aria-label="Dismiss message" onClick={() => setNotice(null)}>
                    ×
                  </button>
                </p>
              ) : null}
              <div className={styles.tabs} role="tablist" aria-label="Team sections">
                <button
                  className={activeTab === "members" ? styles.tabActive : styles.tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "members"}
                  onClick={() => setActiveTab("members")}
                >
                  <span className={styles.desktopTabLabel}>Members · {fmt_count(member_count)}</span>
                  <span className={styles.mobileTabLabel}>Members · {fmt_count(member_count)}</span>
                </button>
                <button
                  className={activeTab === "pending" ? styles.tabActive : styles.tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "pending"}
                  onClick={() => setActiveTab("pending")}
                >
                  <span className={styles.desktopTabLabel}>Pending invites · {fmt_count(invites.length)}</span>
                  <span className={styles.mobileTabLabel}>Invites · {fmt_count(invites.length)}</span>
                </button>
                <button
                  className={`${activeTab === "roles" ? styles.tabActive : styles.tab} ${styles.rolesTab}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "roles"}
                  onClick={() => setActiveTab("roles")}
                >
                  <span className={styles.desktopTabLabel}>Roles &amp; permissions</span>
                  <span className={styles.mobileTabLabel}>Roles</span>
                </button>
              </div>
              {activeTab !== "roles" ? (
                <label className={styles.desktopSearch}>
                  <Icon name="search" size={18} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={activeTab === "pending" ? "Search invites" : "Search people by name or email"}
                    aria-label={activeTab === "pending" ? "Search invites" : "Search people"}
                  />
                </label>
              ) : null}
              {activeTab === "members" ? (
                <label className={styles.mobileSearch}>
                  <Icon name="search" size={20} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search people"
                    aria-label="Search people"
                  />
                </label>
              ) : null}
              {activeTab === "roles" ? (
                <section className={styles.mobileRoleCards} aria-label="Roles and permissions">
                  {mobileRoleCards.map((role) => (
                    <article className={styles.mobileRoleCard} key={role.name}>
                      <div className={styles.mobileRoleHeader}>
                        <strong>{role.name}</strong>
                        <span className={styles.mobileRoleScope}>
                          <i />
                          {role.scope}
                        </span>
                      </div>
                      {role.permissions.map((permission) => (
                        <div className={styles.mobileRolePermission} key={permission}>
                          <img src="/assets/team/check.svg" alt="" />
                          <span>{permission}</span>
                        </div>
                      ))}
                    </article>
                  ))}
                </section>
              ) : activeTab === "pending" ? (
                <section className={styles.mobileInvitesCard} aria-label="Pending invites">
                  {paging.rows.map((row) => (
                    <article className={styles.mobileInviteCard} key={row.key}>
                      <div className={styles.mobileInviteTop}>
                        <span className={styles.mobileInviteEmail}>
                          <span className={styles.mobileInviteIcon}>
                            <Icon name="mail" size={18} />
                          </span>
                          <strong>{row.email}</strong>
                        </span>
                        <span className={`${styles.statusBadge} ${status_class(row.status)}`}>
                          <i />
                          {row.status}
                        </span>
                      </div>
                      <small>
                        {role_labels[row.role]} · {row.subline}
                      </small>
                      <div className={styles.mobileInviteActions}>
                        <button type="button" disabled={saving} onClick={() => run_in_background(resend(row))}>
                          Resend
                        </button>
                        <button type="button" disabled={saving} onClick={() => ask_to_confirm("revoke", row)}>
                          Revoke
                        </button>
                      </div>
                    </article>
                  ))}
                  {rows.length === 0 ? (
                    <EmptyBasket
                      title={query ? "No invites match" : "No pending invites"}
                      copy={query ? "Try a different search." : "Invites you send will appear here."}
                    />
                  ) : null}
                </section>
              ) : (
                <section className={styles.mobileMembersCard} aria-label="Team members">
                  {paging.rows.map((row) => (
                    <div className={styles.mobileMemberRow} key={`mobile-${row.key}`}>
                      <span className={`${styles.avatar} ${styles.mobileMemberAvatar}`}>{row.initials}</span>
                      <span className={styles.mobileMemberIdentity}>
                        <strong>{row.name}</strong>
                        <small>
                          {role_labels[row.role]} · {row.sites}
                        </small>
                        <span className={`${styles.statusBadge} ${status_class(row.status)}`}>
                          <i />
                          {row.status}
                        </span>
                      </span>
                      <button
                        className={styles.mobileMemberMore}
                        type="button"
                        aria-label={`Options for ${row.name}`}
                        aria-haspopup="dialog"
                        onClick={() => {
                          setMobileChangingRole(false);
                          setMobileMember(row.key);
                        }}
                      >
                        <Icon name="more" size={22} />
                      </button>
                    </div>
                  ))}
                  {rows.length === 0 ? <EmptyBasket title="No team members match" copy="Try a different search." /> : null}
                </section>
              )}
              <section className={styles.membersCard} aria-label="Team members">
                {rows.length > 0 ? (
                  <div className={styles.memberHeader}>
                    <span>Name</span>
                    <span>Role</span>
                    <span>Sites</span>
                    <span>Last active</span>
                    <span>Status</span>
                    <span />
                  </div>
                ) : null}
                {paging.rows.map((row) => {
                  const actions = menu_actions(row);
                  return (
                    <div className={styles.memberRow} key={row.key}>
                      <div className={styles.memberIdentity}>
                        <span className={styles.avatar}>{row.initials}</span>
                        <span>
                          <strong>{row.name}</strong>
                          <small>{row.subline}</small>
                        </span>
                      </div>
                      {row.kind === "member" && row.can_manage ? (
                        <div className={styles.roleCell} ref={openRole === row.key ? openRoleCellRef : undefined}>
                          <button
                            className={styles.roleButton}
                            type="button"
                            aria-haspopup="listbox"
                            aria-expanded={openRole === row.key}
                            disabled={saving}
                            onClick={() => {
                              setOpenRole((current) => (current === row.key ? null : row.key));
                              setOpenActions(null);
                            }}
                          >
                            <span>{role_labels[row.role]}</span>
                            <img src="/assets/team/chevron-down.svg" alt="" />
                          </button>
                          {openRole === row.key ? (
                            <div className={styles.roleMenu} role="listbox">
                              {role_options.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  role="option"
                                  aria-selected={row.role === option.value}
                                  onClick={() => request_role_change(row, option.value)}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <div className={styles.roleCell}>
                          <span className={styles.roleStatic}>{role_labels[row.role]}</span>
                        </div>
                      )}
                      <span className={styles.cellText}>{row.sites}</span>
                      <span className={styles.cellText}>{row.last_active}</span>
                      <span className={`${styles.statusBadge} ${status_class(row.status)}`}>
                        {status_dot(row.status)}
                        {row.status}
                      </span>
                      <div className={styles.actionCell} ref={openActions === row.key ? openActionCellRef : undefined}>
                        {actions.length ? (
                          <button
                            className={styles.moreButton}
                            type="button"
                            aria-label={`More actions for ${row.name}`}
                            aria-expanded={openActions === row.key}
                            onClick={() => {
                              setOpenActions((current) => (current === row.key ? null : row.key));
                              setOpenRole(null);
                            }}
                          >
                            <img src="/assets/team/more.svg" alt="" />
                          </button>
                        ) : null}
                        {openActions === row.key ? (
                          <div className={styles.actionMenu} role="menu">
                            {actions.map((action) => (
                              <button
                                key={action.label}
                                type="button"
                                role="menuitem"
                                className={action.danger ? styles.actionDanger : undefined}
                                onClick={action.run}
                              >
                                {action.label}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
                {rows.length === 0 ? (
                  <EmptyBasket
                    title={activeTab === "pending" && !query ? "No pending invites" : "No team members match"}
                    copy={activeTab === "pending" && !query ? "Invites you send will appear here." : "Try a different search."}
                  />
                ) : null}
              </section>
              {activeTab !== "roles" && rows.length > 0 ? <Pagination state={paging} noun="people" /> : null}
              <section className={styles.rolesCard} aria-label="Roles and permissions">
                <div className={styles.rolesHeader}>
                  <span className={styles.shieldTile}>
                    <img src="/assets/team/shield.svg" alt="" />
                  </span>
                  <div>
                    <h2>Roles &amp; permissions</h2>
                    <p>Fixed roles for the pilot. Supervisors only see sites they are assigned to.</p>
                  </div>
                </div>
                <div className={styles.permissionTable}>
                  <div className={styles.permissionHeader}>
                    <span>Permission</span>
                    <span>ADMIN</span>
                    <span>SUPERVISOR</span>
                    <span>OPERATIVE</span>
                  </div>
                  {permissions.map(([label, admin, supervisor, operative]) => (
                    <div className={styles.permissionRow} key={label}>
                      <span>{label}</span>
                      <PermissionValue value={admin} />
                      <PermissionValue value={supervisor} />
                      <PermissionValue value={operative} />
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
        {activeTab !== "roles" && !loading && status !== "error" ? (
          <button className={styles.mobileInviteFloating} type="button" onClick={open_invite}>
            <img src="/assets/team/invite.svg" alt="" />
            Invite
          </button>
        ) : null}
        <MobileFooter />
      </section>
      {sheet_row ? (
        <div className={styles.memberSheetLayer}>
          <button
            className={styles.memberSheetScrim}
            type="button"
            aria-label="Close member options"
            onClick={() => setMobileMember(null)}
          />
          <div className={styles.memberSheet} role="dialog" aria-modal="true" aria-labelledby="member-sheet-title">
            <span className={styles.memberSheetHandle} aria-hidden="true" />
            <div className={styles.memberSheetHeader}>
              <span className={`${styles.avatar} ${styles.mobileMemberAvatar}`}>{sheet_row.initials}</span>
              <span className={styles.mobileMemberIdentity}>
                <strong id="member-sheet-title">{sheet_row.name}</strong>
                <small>{sheet_row.subline}</small>
              </span>
            </div>
            <div className={styles.memberSheetOptions}>
              {sheet_row.kind === "invite" ? (
                <>
                  <button type="button" onClick={() => run_in_background(resend(sheet_row))}>
                    Resend invite
                  </button>
                  <button className={styles.memberSheetDanger} type="button" onClick={() => ask_to_confirm("revoke", sheet_row)}>
                    Revoke invite
                  </button>
                </>
              ) : sheet_row.can_manage ? (
                mobileChangingRole ? (
                  role_options.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={sheet_row.role === option.value}
                      onClick={() => request_role_change(sheet_row, option.value)}
                    >
                      {option.label}
                      {sheet_row.role === option.value ? " ✓" : ""}
                    </button>
                  ))
                ) : (
                  <>
                    <button type="button" onClick={() => setMobileChangingRole(true)}>
                      Change role
                    </button>
                    <button className={styles.memberSheetDanger} type="button" onClick={() => ask_to_confirm("remove", sheet_row)}>
                      Remove member
                    </button>
                  </>
                )
              ) : (
                <p className={styles.memberSheetNote}>
                  {sheet_row.status === "Active" && sheet_row.role === "admin"
                    ? "You can't change your own account or the company owner here."
                    : "This account can't be changed here."}
                </p>
              )}
            </div>
            <button className={styles.memberSheetCancel} type="button" onClick={() => setMobileMember(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      {inviting ? <InviteDialog on_close={() => setInviting(false)} on_sent={invites_sent} /> : null}
      {confirmation && confirmation_copy ? (
        <ConfirmDialog
          title={confirmation_copy.title}
          subject={confirmation_copy.subject}
          body={confirmation_copy.body}
          confirm_label={confirmation_copy.label}
          danger={confirmation_copy.danger}
          busy={saving}
          error={error}
          on_confirm={() => run_in_background(run_confirmation())}
          on_cancel={() => setConfirmation(null)}
        />
      ) : null}
    </main>
  );
}
