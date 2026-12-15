"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./MobileFooter.module.css";

export type MobileFooterTab = "home" | "sites" | "issues" | "contracts" | "more";

const iconPaths = {
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1V10Z" />,
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  issues: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  contracts: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
} as const;

function FooterIcon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}

const tabs: Array<{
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

export function MobileFooter({ active }: { active: MobileFooterTab }) {
  return (
    <nav className={styles.nav} aria-label="Primary mobile navigation">
      {tabs.map((tab) => {
        const className = `${styles.item}${active === tab.id ? ` ${styles.active}` : ""}`;
        const content: ReactNode = (
          <>
            <FooterIcon name={tab.icon} />
            <span>{tab.label}</span>
          </>
        );
        if (tab.href) {
          return (
            <Link className={className} href={tab.href} key={tab.id}>
              {content}
            </Link>
          );
        }
        return (
          <button className={className} type="button" key={tab.id}>
            {content}
          </button>
        );
      })}
    </nav>
  );
}
