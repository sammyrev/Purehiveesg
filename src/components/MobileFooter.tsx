"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { WorkspaceSheet } from "./WorkspaceMenu";
import styles from "./MobileFooter.module.css";

export type MobileFooterTab = "home" | "sites" | "issues" | "contracts" | "more" | "capture" | "records" | "profile";

const iconPaths = {
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1V10Z" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  issues: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  contracts: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  records: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />,
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
} as const;

function FooterIcon({ name, size = 20 }: { name: keyof typeof iconPaths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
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

const adminTabs: Array<{
  id: MobileFooterTab;
  label: string;
  href?: string;
  icon: keyof typeof iconPaths;
}> = [
  { id: "home", label: "Home", href: "/admin/dashboard", icon: "home" },
  { id: "sites", label: "Sites", href: "/admin/sites", icon: "sites" },
  { id: "issues", label: "Issues", href: "/admin/issues", icon: "issues" },
  { id: "contracts", label: "Contracts", href: "/admin/contracts", icon: "contracts" },
  { id: "more", label: "More", icon: "menu" },
];

const supervisorTabs: Array<{
  id: MobileFooterTab;
  label: string;
  href?: string;
  icon: keyof typeof iconPaths;
}> = [
  { id: "home", label: "Home", href: "/supervisor/dashboard", icon: "home" },
  { id: "contracts", label: "Verify", href: "/supervisor/evidence", icon: "contracts" },
  { id: "issues", label: "Issues", href: "/supervisor/issues", icon: "issues" },
  { id: "sites", label: "Sites", href: "/supervisor/sites", icon: "sites" },
  { id: "more", label: "More", icon: "menu" },
];

const operatorTabs: Array<{
  id: MobileFooterTab;
  label: string;
  href?: string;
  icon: keyof typeof iconPaths;
}> = [
  { id: "home", label: "Home", href: "/operative/dashboard", icon: "home" },
  { id: "issues", label: "Issues", href: "/operative/issues", icon: "issues" },
  { id: "capture", label: "Capture", href: "/operative/record", icon: "camera" },
  { id: "records", label: "Records", href: "/operative/records", icon: "records" },
  { id: "profile", label: "Profile", href: "/operative/settings", icon: "profile" },
];

function tabForPath(pathname: string, tabs: typeof adminTabs): MobileFooterTab {
  const match = tabs.find((tab) => tab.href && (pathname === tab.href || pathname.startsWith(`${tab.href}/`)));
  return match?.id ?? "more";
}

export function MobileFooter({ role = "admin", activeTab }: { role?: "admin" | "supervisor" | "operator"; activeTab?: MobileFooterTab }) {
  const tabs = role === "operator" ? operatorTabs : role === "supervisor" ? supervisorTabs : adminTabs;
  const pathname = usePathname() ?? "";
  const currentTab = activeTab ?? tabForPath(pathname, tabs);
  const [sheet_open, setSheetOpen] = useState(false);
  return (
    <>
      <nav className={`${styles.nav} ${role === "supervisor" ? styles.supervisorNav : ""}`} aria-label="Primary mobile navigation">
        {tabs.map((tab) => {
          const isCapture = tab.id === "capture";
          const className = `${styles.item}${currentTab === tab.id ? ` ${styles.active}` : ""}${isCapture ? ` ${styles.capture}` : ""}`;
          const content: ReactNode = isCapture ? (
            <>
              <span className={styles.captureButton}>
                <FooterIcon name={tab.icon} size={24} />
              </span>
              <span>{tab.label}</span>
            </>
          ) : (
            <>
              <FooterIcon name={tab.icon} />
              <span>{tab.label}</span>
            </>
          );
          if (tab.href) {
            return (
              <Link className={className} href={tab.href} key={tab.id} aria-current={currentTab === tab.id ? "page" : undefined}>
                {content}
              </Link>
            );
          }
          return (
            <button className={className} type="button" key={tab.id} aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
              {content}
            </button>
          );
        })}
      </nav>
      <WorkspaceSheet open={sheet_open} onClose={() => setSheetOpen(false)} />
    </>
  );
}
