"use client";

import { useState } from "react";

export type SitePerson = { user_id: string; full_name: string; role: "supervisor" | "operator"; email?: string };

const role_word = (role: string): string => (role === "supervisor" ? "Supervisor" : "Operative");
const initials_of = (name: string): string =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/**
 * The "Site team" part of the Edit site drawer. Changes are only staged here (nothing is sent until the drawer is saved):
 * `removed` lists current people to take off the site, `added` lists people to put on it.
 */
export function SiteTeamEditor({
  current,
  everyone,
  removed,
  added,
  loading,
  on_remove,
  on_undo_remove,
  on_add,
  on_undo_add,
  styles,
}: {
  current: SitePerson[];
  everyone: SitePerson[];
  removed: string[];
  added: SitePerson[];
  loading: boolean;
  on_remove: (user_id: string) => void;
  on_undo_remove: (user_id: string) => void;
  on_add: (person: SitePerson) => void;
  on_undo_add: (user_id: string) => void;
  styles: Record<string, string>;
}) {
  const [picking, setPicking] = useState(false);
  const [search, setSearch] = useState("");
  const on_site = new Set([...current.map((person) => person.user_id), ...added.map((person) => person.user_id)]);
  const available = everyone.filter((person) => !on_site.has(person.user_id));
  const emails = new Map(everyone.map((person) => [person.user_id, person.email ?? ""]));
  const email_of = (person: SitePerson): string => person.email ?? emails.get(person.user_id) ?? "";
  const term = search.trim().toLowerCase();
  const matches = available.filter((person) => `${person.full_name} ${person.email ?? ""}`.toLowerCase().includes(term));
  const rows = [
    ...current.map((person) => ({ person, state: removed.includes(person.user_id) ? "removed" : "kept" })),
    ...added.map((person) => ({ person, state: "added" })),
  ];

  return (
    <div className={styles.teamEditor} id="site-team">
      <span className={styles.editFormLabel}>Site team</span>
      {rows.length === 0 ? <p className={styles.teamEditorEmpty}>No one is assigned to this site yet.</p> : null}
      <ul className={styles.teamEditorList}>
        {rows.map(({ person, state }) => (
          <li className={`${styles.teamEditorRow} ${state === "removed" ? styles.teamEditorRemoved : ""}`} key={person.user_id}>
            <span className={styles.teamAvatar}>{initials_of(person.full_name)}</span>
            <span className={styles.teamEditorName}>
              <strong>{person.full_name}</strong>
              <small>{email_of(person) || role_word(person.role)}</small>
              {state !== "kept" ? <small>{state === "added" ? "Will be added" : "Will be removed"}</small> : null}
            </span>
            <span className={styles.pickerRole}>{role_word(person.role)}</span>
            {state === "removed" ? (
              <button type="button" className={styles.teamEditorAction} onClick={() => on_undo_remove(person.user_id)}>
                Undo
              </button>
            ) : (
              <button
                type="button"
                className={`${styles.teamEditorAction} ${styles.teamEditorDanger}`}
                aria-label={`Remove ${person.full_name} from this site`}
                onClick={() => (state === "added" ? on_undo_add(person.user_id) : on_remove(person.user_id))}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {picking ? (
        <div className={styles.picker}>
          <div className={styles.pickerHead}>
            <input
              className={styles.pickerSearch}
              type="search"
              autoFocus
              placeholder="Search by name or email"
              aria-label="Search people to add"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button
              type="button"
              className={styles.teamEditorAction}
              onClick={() => {
                setPicking(false);
                setSearch("");
              }}
            >
              Done
            </button>
          </div>
          <ul className={styles.pickerList}>
            {loading ? <li className={styles.pickerNote}>Loading people…</li> : null}
            {!loading && available.length === 0 ? <li className={styles.pickerNote}>Everyone is already on this site.</li> : null}
            {!loading && available.length > 0 && matches.length === 0 ? (
              <li className={styles.pickerNote}>No one matches “{search.trim()}”.</li>
            ) : null}
            {matches.map((person) => (
              <li key={person.user_id}>
                <button type="button" className={styles.pickerRow} onClick={() => on_add(person)}>
                  <span className={styles.teamAvatar}>{initials_of(person.full_name)}</span>
                  <span className={styles.teamEditorName}>
                    <strong>{person.full_name}</strong>
                    <small>{email_of(person)}</small>
                  </span>
                  <span className={styles.pickerRole}>{role_word(person.role)}</span>
                  <span className={styles.pickerAdd}>+ Add</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <button type="button" className={styles.addPerson} onClick={() => setPicking(true)}>
          <span aria-hidden="true">+</span> Add a person
        </button>
      )}
    </div>
  );
}
