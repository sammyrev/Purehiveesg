import type { ReactNode } from "react";
import styles from "./EmptyBasket.module.css";

/** The picture and message shown wherever a table, list or filter has nothing to show. */
export function EmptyBasket({ title, copy, compact = false, action, className = "" }: { title: string; copy?: string; compact?: boolean; action?: ReactNode; className?: string }) {
  return (
    <div className={`${styles.empty} ${compact ? styles.compact : ""} ${className}`} role="status">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small local illustration */}
      <img className={styles.image} src="/assets/dashboard/empty-dashboard.svg" alt="" width={280} height={190} />
      <p className={styles.title}>{title}</p>
      {copy ? <p className={styles.copy}>{copy}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
