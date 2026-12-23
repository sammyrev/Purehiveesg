"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ApiError, new_idempotency_key } from "@/lib/api";
import { useAction, useResource } from "@/store/useResource";
import styles from "./ReportIssueModal.module.css";
import { on_submit } from "@/lib/background";

const categories = [
  { value: "cleaning", label: "Cleaning" },
  { value: "damage", label: "Damage / repair" },
  { value: "safety", label: "Health & safety" },
  { value: "supplies", label: "Supplies low" },
  { value: "equipment", label: "Equipment" },
  { value: "other", label: "Other" },
];
const priorities = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

/** The form that raises a new issue on a site, for an admin or supervisor. On success it hands back the new issue's id. */
export function ReportIssueModal({
  default_site_id,
  on_close,
  on_created,
}: {
  default_site_id?: string | null;
  on_close: () => void;
  on_created: (issue_id: string) => void;
}) {
  const act = useAction();
  const sites = useResource<{ sites: { site_id: string; name: string }[] }>("sites:all", "/api/sites?page_size=100");
  const team = useResource<{ members: { user_id: string; full_name: string; role: string }[] }>("team:members", "/api/team");
  const [site_id, set_site_id] = useState(default_site_id ?? "");
  const [title, set_title] = useState("");
  const [category, set_category] = useState("damage");
  const [priority, set_priority] = useState("medium");
  const [description, set_description] = useState("");
  const [assignee, set_assignee] = useState("");
  const [due_date, set_due_date] = useState("");
  const [busy, set_busy] = useState(false);
  const [problem, set_problem] = useState<string | null>(null);
  const site_list = sites.data?.sites ?? [];
  const people = (team.data?.members ?? []).filter((member) => member.role === "operator");

  useEffect(() => {
    const on_key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) on_close();
    };
    document.addEventListener("keydown", on_key);
    return () => document.removeEventListener("keydown", on_key);
  }, [busy, on_close]);

  /** Sends the new issue; the server checks every field and the message is shown if it refuses. */
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!site_id) {
      set_problem("Choose the site this is about.");
      return;
    }
    if (!title.trim()) {
      set_problem("Give the issue a short title.");
      return;
    }
    set_busy(true);
    set_problem(null);
    try {
      const created = await act<{ issue: { issue_id: string } }>({
        method: "POST",
        path: "/api/issues",
        idempotency_key: new_idempotency_key(),
        invalidate: ["issues", "dashboard", "home", "site"],
        body: {
          site_id,
          title: title.trim(),
          category,
          priority,
          description: description.trim() || null,
          ...(assignee ? { assignee_user_id: assignee } : {}),
          ...(due_date ? { due_at: new Date(`${due_date}T17:00:00`).toISOString() } : {}),
        },
      });
      on_created(created.issue.issue_id);
    } catch (error) {
      set_problem(error instanceof ApiError ? error.message : "We couldn't report that issue. Please try again.");
      set_busy(false);
    }
  };

  return (
    <div className={styles.layer}>
      <button
        className={styles.scrim}
        type="button"
        aria-label="Close"
        onClick={() => {
          if (!busy) on_close();
        }}
      />
      <form
        className={styles.panel}
        onSubmit={on_submit(submit)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-issue-title"
        noValidate
      >
        <div>
          <h2 id="report-issue-title">Report an issue</h2>
          <p>Tell us what needs fixing. You can assign it to someone now or later.</p>
        </div>
        <label className={styles.field}>
          <span>Site</span>
          <select value={site_id} onChange={(event) => set_site_id(event.target.value)} data-autofocus>
            <option value="">{sites.loading && !sites.data ? "Loading sites…" : "Choose a site"}</option>
            {site_list.map((site) => (
              <option key={site.site_id} value={site.site_id}>
                {site.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>What is wrong?</span>
          <input
            value={title}
            maxLength={200}
            placeholder="e.g. Mop bucket wheel broken"
            onChange={(event) => set_title(event.target.value)}
          />
        </label>
        <div className={styles.row}>
          <label className={styles.field}>
            <span>Category</span>
            <select value={category} onChange={(event) => set_category(event.target.value)}>
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span>Priority</span>
            <select value={priority} onChange={(event) => set_priority(event.target.value)}>
              {priorities.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className={styles.field}>
          <span>
            Details <em>(optional)</em>
          </span>
          <textarea
            rows={3}
            maxLength={4000}
            value={description}
            placeholder="Where it is and anything the person fixing it should know"
            onChange={(event) => set_description(event.target.value)}
          />
        </label>
        <div className={styles.row}>
          <label className={styles.field}>
            <span>
              Assign to <em>(optional)</em>
            </span>
            <select value={assignee} onChange={(event) => set_assignee(event.target.value)}>
              <option value="">Leave unassigned</option>
              {people.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.full_name}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span>
              Due by <em>(optional)</em>
            </span>
            <input type="date" value={due_date} onChange={(event) => set_due_date(event.target.value)} />
          </label>
        </div>
        {problem ? (
          <p className={styles.error} role="alert">
            {problem}
          </p>
        ) : null}
        <div className={styles.footer}>
          <button className={styles.cancel} type="button" disabled={busy} onClick={on_close}>
            Cancel
          </button>
          <button className={styles.submit} type="submit" disabled={busy}>
            {busy ? "Reporting…" : "Report issue"}
          </button>
        </div>
      </form>
    </div>
  );
}
