 

import styles from "@/app/admin/dashboard/page.module.css";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationBell } from "./NotificationBell";

export function DashboardTopbar({ breadcrumb, className = "" }: { breadcrumb: string; className?: string }) {
  return (
    <header className={`${styles.topbar} ${className}`}>
      <p className={styles.breadcrumb}>{breadcrumb}</p>
      <GlobalSearch className={styles.search} />
      <NotificationBell />
    </header>
  );
}
