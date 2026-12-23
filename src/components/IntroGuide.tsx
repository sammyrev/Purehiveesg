"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { intro_content, type IntroIcon } from "@/lib/intro_content";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { close_intro, open_intro } from "@/store/intro_slice";
import styles from "./IntroGuide.module.css";

const icon_paths: Record<IntroIcon, ReactNode> = {
  building: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  pin: <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 13h5m-5 4h5" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  redo: <path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4" />,
  grid: <path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" />,
  shield: <path d="M12 3 4 6v6c0 4.5 3.2 7.6 8 9 4.8-1.4 8-4.5 8-9V6l-8-3Zm-3 9 2.2 2.2L15.5 10" />,
};

/** How recently an account must have joined to count as "new" and get the guide on its first visit. */
const new_account_days = 30;
const storage_key = (user_id: string) => `purehive:intro:${user_id}`;
const in_workspace = (pathname: string) => /^\/(admin|supervisor|operative)(\/|$)/.test(pathname);

/**
 * Opens the guide for a brand-new account, and again whenever the person's role changes. It remembers which role's guide was
 * last shown on this browser. An older account that has never seen it is not interrupted: its current role is just recorded.
 */
function useAutoOpen() {
  const dispatch = useAppDispatch();
  const pathname = usePathname() ?? "";
  const user = useAppSelector((state) => state.auth.user);
  const workspaces = useAppSelector((state) => state.workspace.list);
  const active_id = useAppSelector((state) => state.workspace.active_id);
  const joined_at = (workspaces.find((workspace) => workspace.workspace_id === active_id) ?? workspaces[0])?.joined_at ?? null;

  useEffect(() => {
    if (!user || !in_workspace(pathname)) return;
    const key = storage_key(user.user_id);
    const seen = window.localStorage.getItem(key);
    if (seen === user.role) return;
    const is_new = joined_at !== null && Date.now() - new Date(joined_at).getTime() < new_account_days * 86_400_000;
    if (!seen && !is_new) {
      window.localStorage.setItem(key, user.role);
      return;
    }
    dispatch(open_intro());
  }, [user, pathname, joined_at, dispatch]);
}

/** The "How PureHive works" guide. Mounted once for the whole app; open it with `open_intro`. */
export function IntroGuide() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.intro.open);
  const user = useAppSelector((state) => state.auth.user);
  const button_ref = useRef<HTMLButtonElement | null>(null);
  useAutoOpen();

  const close = () => {
    if (user) window.localStorage.setItem(storage_key(user.user_id), user.role);
    dispatch(close_intro());
  };

  useEffect(() => {
    if (!open) return;
    button_ref.current?.focus();
    const on_key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (user) window.localStorage.setItem(storage_key(user.user_id), user.role);
        dispatch(close_intro());
      }
    };
    document.addEventListener("keydown", on_key);
    return () => document.removeEventListener("keydown", on_key);
  }, [open, user, dispatch]);

  if (!open || !user) return null;
  const content = intro_content[user.role];

  return (
    <div className={styles.layer}>
      <button className={styles.scrim} type="button" tabIndex={-1} aria-label="Close guide" onClick={close} />
      <div className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="intro-title">
        <header className={styles.header}>
          <span className={styles.badge}>{content.badge}</span>
          <h2 id="intro-title">{content.title}</h2>
          <p>{content.lead}</p>
        </header>
        <ol className={styles.steps}>
          {content.steps.map((step, index) => (
            <li className={styles.step} key={step.title}>
              <span className={styles.stepIcon}>
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {icon_paths[step.icon]}
                </svg>
                <i>{index + 1}</i>
              </span>
              <strong>{step.title}</strong>
              <small>{step.text}</small>
            </li>
          ))}
        </ol>
        <ul className={styles.tips}>
          {content.tips.map((tip) => (
            <li key={tip}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {icon_paths.shield}
              </svg>
              {tip}
            </li>
          ))}
        </ul>
        <footer className={styles.footer}>
          <button ref={button_ref} className={styles.primary} type="button" onClick={close}>
            Got it, let&apos;s go
          </button>
        </footer>
      </div>
    </div>
  );
}
