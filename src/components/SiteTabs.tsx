import Link from "next/link";
import styles from "./SiteTabs.module.css";

export type SiteTab = "overview" | "evidence";

export function SiteTabs({ current }: { current: SiteTab }) {
  return <nav className={styles.tabs} aria-label="Site sections">
    {current === "overview" ? <button className={styles.tabActive} type="button" aria-current="page">Overview</button> : <Link className={styles.tab} href="/admin/sites/canary-wharf-tower">Overview</Link>}
    {current === "evidence" ? <button className={styles.tabActive} type="button" aria-current="page">Evidence (126)</button> : <Link className={styles.tab} href="/admin/sites/canary-wharf-tower/evidence">Evidence (126)</Link>}
    <button className={styles.tab} type="button">Issues (2)</button>
    <button className={styles.tab} type="button">Contract requirements (8)</button>
  </nav>;
}
