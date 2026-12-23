"use client";

import Link from "next/link";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import { short_ref, when_label, type ApiIssue } from "@/lib/work_types";
import { useState } from "react";
import { query_string, useResource } from "@/store/useResource";
import styles from "./[id]/page.module.css";
import { EmptyBasket } from "@/components/EmptyBasket";
import { Pagination } from "@/components/Pagination";
import { useServerPagination } from "@/lib/use_pagination";
import DemoSkeleton from "@/components/DemoSkeleton";

/** The operative's open fixes. */
export default function OperatorIssuesPage() {
  const [total_rows, set_total_rows] = useState(0);
  const paging = useServerPagination(total_rows);
  const path = `/api/issues${query_string({ state: "open_work", page: paging.page, page_size: paging.page_size })}`;
  const list = useResource<{ issues: ApiIssue[]; pagination: { total: number } }>(`issues:mine:${path}`, path);
  const fresh_total = list.data?.pagination?.total;
  if (fresh_total !== undefined && fresh_total !== total_rows) set_total_rows(fresh_total);
  const issues = list.data?.issues ?? [];

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb="My issues" className={styles.topbar} />
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <div className={styles.headerCopy}>
              <h1>My issues</h1>
              <p>Fixes assigned to you and problems you reported.</p>
            </div>
          </header>
          {list.loading ? (
            <DemoSkeleton variant="list" />
          ) : list.error ? (
            <p role="alert">{list.error}</p>
          ) : issues.length === 0 ? (
            <div className={styles.emptyCard}>
              <EmptyBasket title="Nothing open" copy="Fixes assigned to you and problems you report will appear here." />
            </div>
          ) : (
            <ul>
              {issues.map((issue) => (
                <li key={issue.issue_id}>
                  <Link className={styles.backLink} href={`/operative/issues/${issue.issue_id}`}>
                    {issue.title} · {short_ref("IS", issue.issue_id)} · due {when_label(issue.due_at)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {paging.total > 0 ? <Pagination state={paging} noun="issues" /> : null}
        </div>
      </section>
    </main>
  );
}
