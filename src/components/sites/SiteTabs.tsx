import Link from "next/link";
import { siteRoutes, type SiteRole } from "./siteRoutes";
import styles from "./SiteTabs.module.css";

export type SiteTab = "overview" | "evidence" | "issues" | "requirements";

export function SiteTabs({ current, role = "admin" }: { current: SiteTab; role?: SiteRole }) {
  const routes = siteRoutes(role);
  const tabs: Array<{ id: SiteTab; href: string; desktop: string; mobile: string }> = [
    { id: "overview", href: routes.site, desktop: "Overview", mobile: "Overview" },
    { id: "evidence", href: routes.siteEvidence, desktop: "Evidence (126)", mobile: "Evidence 126" },
    { id: "issues", href: routes.siteIssues, desktop: "Issues (2)", mobile: "Issues 2" },
    { id: "requirements", href: routes.siteRequirements, desktop: "Contract requirements (8)", mobile: "Reqs 8" },
  ];
  return (
    <nav className={styles.tabs} aria-label="Site sections">
      {tabs.map((tab) => {
        const label = tab.desktop === tab.mobile ? tab.desktop : <><span className={styles.desktopLabel}>{tab.desktop}</span><span className={styles.mobileLabel}>{tab.mobile}</span></>;
        return tab.id === current ? (
          <button className={styles.tabActive} type="button" aria-current="page" key={tab.id}>{label}</button>
        ) : (
          <Link className={styles.tab} href={tab.href} key={tab.id}>{label}</Link>
        );
      })}
    </nav>
  );
}
