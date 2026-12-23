"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Invite, InviteRole } from "@/lib/api_types";
import { role_options } from "@/lib/team_roles";
import { clear_team_error, invite_team } from "@/store/team_slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import styles from "./TeamDialogs.module.css";
import { on_submit } from "@/lib/background";

/** Closes on Escape, and focuses the first element marked data-autofocus when it opens. */
function useDialogBehaviour(on_close: () => void, busy: boolean) {
  const panel_ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    panel_ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);

  useEffect(() => {
    const on_key_down = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) on_close();
    };
    document.addEventListener("keydown", on_key_down);
    return () => document.removeEventListener("keydown", on_key_down);
  }, [busy, on_close]);

  return panel_ref;
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function RoleSelect({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: InviteRole | "";
  onChange: (role: InviteRole) => void;
  invalid: boolean;
}) {
  const [open, set_open] = useState(false);
  const wrapper_ref = useRef<HTMLDivElement | null>(null);
  const selected = role_options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const on_pointer_down = (event: PointerEvent) => {
      if (event.target instanceof Node && wrapper_ref.current?.contains(event.target)) return;
      set_open(false);
    };
    document.addEventListener("pointerdown", on_pointer_down);
    return () => document.removeEventListener("pointerdown", on_pointer_down);
  }, [open]);

  return (
    <div className={`${styles.field} ${styles.select} ${invalid ? styles.invalid : ""}`} ref={wrapper_ref}>
      <span id={`${id}-label`}>Role</span>
      <button
        className={styles.selectButton}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => set_open((current) => !current)}
      >
        <span className={selected ? undefined : styles.selectPlaceholder}>{selected?.label ?? "Select role"}</span>
        <Chevron />
      </button>
      {open ? (
        <div className={styles.selectMenu} role="listbox" aria-labelledby={`${id}-label`}>
          {role_options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value);
                set_open(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

type DraftInvite = { id: number; email: string; role: InviteRole | "" };

const looks_like_email = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function InviteDialog({ on_close, on_sent }: { on_close: () => void; on_sent: (invites: Invite[]) => void }) {
  const dispatch = useAppDispatch();
  const saving = useAppSelector((state) => state.team.saving);
  const server_error = useAppSelector((state) => state.team.error);
  const [drafts, set_drafts] = useState<DraftInvite[]>([{ id: 1, email: "", role: "" }]);
  const [errors, set_errors] = useState<Record<string, string>>({});
  const panel_ref = useDialogBehaviour(on_close, saving);

  useEffect(() => {
    dispatch(clear_team_error());
  }, [dispatch]);

  const update_draft = (id: number, patch: Partial<DraftInvite>) => {
    set_drafts((current) => current.map((draft) => (draft.id === id ? { ...draft, ...patch } : draft)));
    set_errors((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch)) delete next[`${key}-${id}`];
      return next;
    });
  };

  const filled_count = drafts.filter((draft) => draft.email.trim()).length;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next_errors: Record<string, string> = {};
    const seen = new Set<string>();
    const filled = drafts.filter((draft) => draft.email.trim() || draft.role);
    if (filled.length === 0) {
      next_errors[`email-${drafts[0].id}`] = "Enter an email address.";
    }
    for (const draft of filled) {
      const email = draft.email.trim().toLowerCase();
      if (!looks_like_email(email)) next_errors[`email-${draft.id}`] = "Enter a valid email address.";
      else if (seen.has(email)) next_errors[`email-${draft.id}`] = "This email is already on the list.";
      if (!draft.role) next_errors[`role-${draft.id}`] = "Choose a role.";
      seen.add(email);
    }
    set_errors(next_errors);
    if (Object.keys(next_errors).length) return;

    const result = await dispatch(invite_team(filled.map((draft) => ({ email: draft.email.trim(), role: draft.role as InviteRole }))));
    if (invite_team.fulfilled.match(result)) on_sent(result.payload);
  };

  return (
    <div className={styles.layer}>
      <button className={styles.scrim} type="button" tabIndex={-1} aria-label="Close" disabled={saving} onClick={on_close} />
      <div className={styles.panel} ref={panel_ref} role="dialog" aria-modal="true" aria-labelledby="invite-dialog-title">
        <div className={styles.header}>
          <h2 id="invite-dialog-title">Invite people</h2>
          <p>We&apos;ll email each person a link to set up their account. Links work for 7 days.</p>
        </div>
        <form onSubmit={on_submit(submit)} noValidate>
          <fieldset className={styles.rows} disabled={saving} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
            {drafts.map((draft, index) => (
              <div className={styles.row} key={draft.id}>
                <label
                  className={`${styles.field} ${errors[`email-${draft.id}`] ? styles.invalid : ""}`}
                  htmlFor={`invite-email-${draft.id}`}
                >
                  <span>Email</span>
                  <input
                    id={`invite-email-${draft.id}`}
                    type="email"
                    autoComplete="off"
                    placeholder="name@company.co.uk"
                    value={draft.email}
                    data-autofocus={index === 0 ? "" : undefined}
                    aria-invalid={errors[`email-${draft.id}`] ? true : undefined}
                    onChange={(event) => update_draft(draft.id, { email: event.target.value })}
                  />
                  {errors[`email-${draft.id}`] ? (
                    <small className={styles.fieldError} role="alert">
                      {errors[`email-${draft.id}`]}
                    </small>
                  ) : null}
                </label>
                <div>
                  <RoleSelect
                    id={`invite-role-${draft.id}`}
                    value={draft.role}
                    invalid={Boolean(errors[`role-${draft.id}`])}
                    onChange={(role) => update_draft(draft.id, { role })}
                  />
                  {errors[`role-${draft.id}`] ? (
                    <small className={styles.fieldError} role="alert">
                      {errors[`role-${draft.id}`]}
                    </small>
                  ) : null}
                </div>
                {drafts.length > 1 ? (
                  <button
                    className={styles.removeRow}
                    type="button"
                    aria-label="Remove this person"
                    onClick={() => set_drafts((current) => current.filter((item) => item.id !== draft.id))}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ))}
            {drafts.length < 20 ? (
              <button
                className={styles.addRow}
                type="button"
                onClick={() => set_drafts((current) => [...current, { id: Date.now(), email: "", role: "" }])}
              >
                + Add another person
              </button>
            ) : null}
          </fieldset>
          {server_error ? (
            <p className={styles.message} role="alert" style={{ marginTop: 14 }}>
              {server_error}
            </p>
          ) : null}
          <div className={styles.footer} style={{ marginTop: 20 }}>
            <button className={styles.cancel} type="button" disabled={saving} onClick={on_close}>
              Cancel
            </button>
            <button className={styles.confirm} type="submit" disabled={saving}>
              {saving ? "Sending…" : `Send ${filled_count || ""} ${filled_count === 1 ? "invite" : "invites"}`.replace("  ", " ")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  subject,
  body,
  confirm_label,
  danger = false,
  busy,
  error,
  on_confirm,
  on_cancel,
}: {
  title: string;
  /** Who or what the action is about (an email, a name). Shown in its own box so long values wrap instead of running off the card. */
  subject?: string;
  body: string;
  confirm_label: string;
  danger?: boolean;
  busy: boolean;
  error: string | null;
  on_confirm: () => void;
  on_cancel: () => void;
}) {
  const panel_ref = useDialogBehaviour(on_cancel, busy);

  return (
    <div className={styles.layer}>
      <button className={styles.scrim} type="button" tabIndex={-1} aria-label="Close" disabled={busy} onClick={on_cancel} />
      <div
        className={`${styles.panel} ${styles.panelNarrow}`}
        ref={panel_ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-body"
      >
        <div className={styles.confirmHead}>
          <span className={`${styles.confirmIcon} ${danger ? styles.confirmIconDanger : ""}`} aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {danger ? (
                <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />
              ) : (
                <path d="M12 3 4 6v6c0 4.5 3.2 7.6 8 9 4.8-1.4 8-4.5 8-9V6l-8-3Zm-3 9 2.2 2.2L15.5 10" />
              )}
            </svg>
          </span>
          <div className={styles.header}>
            <h2 id="confirm-dialog-title">{title}</h2>
            {subject ? <p className={styles.confirmSubject}>{subject}</p> : null}
            <p id="confirm-dialog-body">{body}</p>
          </div>
        </div>
        {error ? (
          <p className={styles.message} role="alert">
            {error}
          </p>
        ) : null}
        <div className={styles.footer}>
          <button className={styles.cancel} type="button" disabled={busy} onClick={on_cancel}>
            Cancel
          </button>
          <button
            className={`${styles.confirm} ${danger ? styles.confirmDanger : ""}`}
            type="button"
            data-autofocus=""
            disabled={busy}
            onClick={on_confirm}
          >
            {busy ? "Working…" : confirm_label}
          </button>
        </div>
      </div>
    </div>
  );
}
