/* eslint-disable @next/next/no-img-element -- The brand mark is a local SVG export shared with the auth flow. */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { AuthUser } from "@/lib/api_types";
import { log_out } from "@/store/auth_slice";
import { clear_resources } from "@/store/resource_slice";
import { workspace_selected } from "@/store/workspace_slice";
import { tenancy_enabled } from "@/lib/tenant";
import { go_to_workspace } from "@/lib/workspace_handoff";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { FeedbackModal } from "./FeedbackModal";
import { OperatorFeedbackModal } from "./OperatorFeedbackModal";
import styles from "./AdminSidebar.module.css";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "camera"
  | "chevron-down"
  | "clipboard"
  | "contract"
  | "file"
  | "grid"
  | "home"
  | "link"
  | "logout"
  | "message"
  | "profile"
  | "settings"
  | "sites"
  | "team";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1V10Z" />,
  link: <path d="m10 13.5 4-4m-7 7-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0m2-2 1-1a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
};

type NavEntry = { label: string; icon: IconName; href?: string; count?: string };

const primaryNav: NavEntry[] = [
  { label: "Dashboard", icon: "grid", href: "/admin/dashboard" },
  { label: "Sites", icon: "sites", href: "/admin/sites" },
  { label: "Evidence", icon: "clipboard", href: "/admin/evidence" },
  { label: "Issues", icon: "alert", href: "/admin/issues" },
  { label: "Contracts", icon: "contract", href: "/admin/contracts" },
  { label: "Reports", icon: "file", href: "/admin/reports" },
];

const workspaceNav: NavEntry[] = [
  { label: "Audit history", icon: "activity", href: "/admin/audit-history" },
  { label: "Team & roles", icon: "team", href: "/admin/team" },
  { label: "Settings", icon: "settings", href: "/admin/settings" },
];

const supervisorPrimaryNav: NavEntry[] = [
  { label: "Dashboard", icon: "grid", href: "/supervisor/dashboard" },
  { label: "My sites", icon: "sites", href: "/supervisor/sites" },
  { label: "Verify evidence", icon: "clipboard", href: "/supervisor/evidence" },
  { label: "Issues", icon: "alert", href: "/supervisor/issues" },
  { label: "Evidence mapping", icon: "link", href: "/supervisor/evidence-mapping" },
  { label: "Reports", icon: "file", href: "/supervisor/reports" },
];

const supervisorWorkspaceNav: NavEntry[] = [
  { label: "Audit history", icon: "activity", href: "/supervisor/audit-history" },
  { label: "Settings", icon: "settings", href: "/supervisor/settings" },
];

const operatorPrimaryNav: NavEntry[] = [
  { label: "Home", icon: "home", href: "/operative/dashboard" },
  { label: "Record work", icon: "camera", href: "/operative/record" },
  { label: "My records", icon: "file", href: "/operative/records" },
  { label: "My issues", icon: "alert", href: "/operative/issues" },
  { label: "My report", icon: "activity", href: "/operative/reports" },
];

const operatorWorkspaceNav: NavEntry[] = [{ label: "Settings", icon: "settings", href: "/operative/settings" }];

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

function NavItem({ label, icon, count, href, active }: NavEntry & { active: boolean }) {
  const className = `${styles.navItem} ${active ? styles.navItemActive : ""}`;
  const content = (
    <>
      <Icon name={icon} size={20} />
      <span>{label}</span>
      {count ? <small>{count}</small> : null}
    </>
  );
  return href ? (
    <Link className={className} href={href} aria-current={active ? "page" : undefined}>
      {content}
    </Link>
  ) : (
    <button className={className} type="button">
      {content}
    </button>
  );
}

const role_labels: Record<AuthUser["role"], string> = { admin: "Company admin", supervisor: "Supervisor", operator: "Operative" };

const get_initials = (full_name: string) =>
  full_name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function AdminSidebar({ className = "", role = "admin" }: { className?: string; role?: "admin" | "supervisor" | "operator" }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const isActive = (href?: string) => Boolean(href && (pathname === href || pathname.startsWith(`${href}/`)));
  const primaryItems = role === "operator" ? operatorPrimaryNav : role === "supervisor" ? supervisorPrimaryNav : primaryNav;
  const workspaceItems = role === "operator" ? operatorWorkspaceNav : role === "supervisor" ? supervisorWorkspaceNav : workspaceNav;
  const router = useRouter();
  const dispatch = useAppDispatch();
  const auth_user = useAppSelector((state) => state.auth.user);
  const auth_token = useAppSelector((state) => state.auth.token);
  const workspaces = useAppSelector((state) => state.workspace.list);
  const active_workspace = useAppSelector((state) => state.workspace.active_id);
  const workspace_name = workspaces.find((workspace) => workspace.workspace_id === active_workspace)?.company_name ?? "Your workspace";
  const user = {
    initials: auth_user ? get_initials(auth_user.full_name) : "",
    name: auth_user?.full_name ?? "",
    role: role_labels[auth_user?.role ?? role],
  };
  const login_path = "/login";

  const handle_log_out = async () => {
    await dispatch(log_out());
    router.replace(login_path);
  };

  return (
    <>
      <aside className={`${styles.sidebar} ${role === "supervisor" ? styles.supervisorSidebar : ""} ${className}`}>
        <Link className={styles.brand} href="/" aria-label="PureHive ESG home">
          <img src="/assets/signup/logo-mark.svg" alt="" />
          <span>PureHive ESG</span>
        </Link>
        <div className={styles.workspaceSwitcher}>
          <span className={styles.workspaceAvatar}>{get_initials(workspace_name)}</span>
          <span className={styles.workspaceCopy}>
            <strong>{workspace_name}</strong>
            <small>{role === "operator" ? "Operative" : "Company workspace"}</small>
          </span>
        </div>
        <nav className={styles.navGroup} aria-label="Workflow">
          <span className={styles.navLabel}>Workflow</span>
          {primaryItems.map((item) => (
            <NavItem key={item.label} {...item} active={isActive(item.href)} />
          ))}
        </nav>
        <nav className={styles.navGroup} aria-label="Workspace">
          <span className={styles.navLabel}>Workspace</span>
          {workspaceItems.map((item) => (
            <NavItem key={item.label} {...item} active={isActive(item.href)} />
          ))}
        </nav>
        <div className={styles.sidebarSpacer} />
        <div className={styles.feedback}>
          <strong>Pilot programme</strong>
          <p>Something not working? Tell us in under a minute.</p>
          <button type="button" onClick={() => setFeedbackOpen(true)}>
            <Icon name="message" size={16} />
            Give feedback
          </button>
        </div>
        {workspaces.length > 1 ? (
          <select
            aria-label="Workspace"
            value={active_workspace ?? ""}
            onChange={(event) => {
              const chosen = workspaces.find((workspace) => workspace.workspace_id === event.target.value);
              if (tenancy_enabled && chosen?.workspace_slug && auth_token) {
                // Each workspace has its own address, so switching opens that address, still signed in.
                run_in_background(go_to_workspace(chosen.workspace_slug, "/login", auth_token));
                return;
              }
              dispatch(workspace_selected(event.target.value));
              dispatch(clear_resources());
              router.refresh();
            }}
            style={{
              width: "100%",
              margin: "0 0 8px",
              padding: "8px 10px",
              borderRadius: 8,
              border: "1px solid #e4e2eb",
              font: "inherit",
              fontSize: 13,
            }}
          >
            {workspaces.map((workspace) => (
              <option key={workspace.workspace_id} value={workspace.workspace_id}>
                {workspace.workspace_name} · {role_labels[workspace.role]}
              </option>
            ))}
          </select>
        ) : null}
        <div className={styles.userRow}>
          <span className={styles.userAvatar}>{user.initials}</span>
          <span className={styles.userCopy}>
            <strong title={auth_user?.email}>{user.name}</strong>
            <small>{user.role}</small>
          </span>
          <button className={styles.logout} type="button" onClick={() => run_in_background(handle_log_out())} aria-label="Log out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      {feedbackOpen ? (
        role === "operator" ? (
          <OperatorFeedbackModal onClose={() => setFeedbackOpen(false)} />
        ) : (
          <FeedbackModal onClose={() => setFeedbackOpen(false)} />
        )
      ) : null}
    </>
  );
}
