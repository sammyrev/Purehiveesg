"use client";

import { useEffect, useRef } from "react";
import type { AuthUser } from "@/lib/api_types";
import { useWorkspaceSwitch } from "@/lib/useWorkspaceSwitch";
import styles from "./WorkspaceMenu.module.css";

const role_labels: Record<AuthUser["role"], string> = { admin: "Company admin", supervisor: "Supervisor", operator: "Operative" };

export const initials_of = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** The person's workspaces, one row each. The open one is ticked; choosing another moves them there. */
export function WorkspaceList({ onDone }: { onDone?: () => void }) {
  const { workspaces, active_id, switching, problem, switch_to } = useWorkspaceSwitch();
  return (
    <div className={styles.listWrap}>
      <ul className={styles.list} role="listbox" aria-label="Workspaces">
        {workspaces.map((workspace) => {
          const current = workspace.workspace_id === active_id;
          return (
            <li key={workspace.workspace_id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={current}
                className={`${styles.row} ${current ? styles.rowCurrent : ""}`}
                disabled={switching !== null}
                onClick={() => switch_to(workspace.workspace_id, onDone)}
              >
                <span className={styles.avatar}>{initials_of(workspace.company_name)}</span>
                <span className={styles.copy}>
                  <strong>{workspace.company_name}</strong>
                  <small>
                    {workspace.workspace_name} · {role_labels[workspace.role]}
                  </small>
                </span>
                {switching === workspace.workspace_id ? (
                  <span className={styles.state}>Opening…</span>
                ) : current ? (
                  <svg
                    className={styles.tick}
                    aria-label="Current workspace"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      {problem ? (
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      ) : null}
    </div>
  );
}

/** Closes on Escape or a click elsewhere. */
export function useDismiss(open: boolean, close: () => void, container: React.RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!open) return;
    const on_key = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const on_pointer = (event: PointerEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", on_key);
    document.addEventListener("pointerdown", on_pointer);
    return () => {
      document.removeEventListener("keydown", on_key);
      document.removeEventListener("pointerdown", on_pointer);
    };
  }, [open, close, container]);
}

/** The mobile version: a sheet that slides up from the bottom of the screen. */
export function WorkspaceSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { workspaces } = useWorkspaceSwitch();
  const sheet = useRef<HTMLDivElement>(null);
  useDismiss(open, onClose, sheet);
  useEffect(() => {
    if (open) sheet.current?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <div className={styles.backdrop}>
      <div className={styles.sheet} ref={sheet} role="dialog" aria-modal="true" aria-label="Switch workspace" tabIndex={-1}>
        <span className={styles.grabber} aria-hidden="true" />
        <div className={styles.sheetHead}>
          <h2>{workspaces.length > 1 ? "Switch workspace" : "Your workspace"}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <WorkspaceList onDone={onClose} />
        {workspaces.length === 1 ? (
          <p className={styles.note}>You belong to one workspace. Others you&apos;re invited to will appear here.</p>
        ) : null}
      </div>
    </div>
  );
}
