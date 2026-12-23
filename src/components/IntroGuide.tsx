"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { IntroArtwork } from "@/components/IntroArt";
import { intro_content, type IntroContent } from "@/lib/intro_content";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { close_intro, open_intro } from "@/store/intro_slice";
import styles from "./IntroGuide.module.css";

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

/** One step at a time: an illustration, a short line, and Previous / Next / Skip. Mounted only while open, so it always starts at step one. */
function Walkthrough({ content, finish }: { content: IntroContent; finish: () => void }) {
  const [index, set_index] = useState(0);
  const total = content.steps.length;
  const step = content.steps[index];
  const last = index === total - 1;
  const next = () => (last ? finish() : set_index(index + 1));
  const previous = () => set_index(Math.max(0, index - 1));

  useEffect(() => {
    const on_key = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
      if (event.key === "ArrowRight") set_index((value) => Math.min(total - 1, value + 1));
      if (event.key === "ArrowLeft") set_index((value) => Math.max(0, value - 1));
    };
    document.addEventListener("keydown", on_key);
    return () => document.removeEventListener("keydown", on_key);
  }, [finish, total]);

  return (
    <div className={styles.layer}>
      <button className={styles.scrim} type="button" tabIndex={-1} aria-label="Close guide" onClick={finish} />
      <div className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="intro-title">
        <header className={styles.top}>
          <span className={styles.badge}>{content.badge}</span>
          <button
            className={styles.skip}
            type="button"
            onClick={finish}
            style={last ? { visibility: "hidden" } : undefined}
            tabIndex={last ? -1 : 0}
            aria-hidden={last}
          >
            Skip
          </button>
        </header>
        <div className={styles.art} key={step.art}>
          <IntroArtwork name={step.art} />
        </div>
        <div className={styles.copy} aria-live="polite">
          <small>
            {step.module} · {index + 1} of {total}
          </small>
          <h2 id="intro-title">{step.title}</h2>
          <p>{step.text}</p>
        </div>
        <div className={styles.dots} role="tablist" aria-label="Steps">
          {content.steps.map((item, dot) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={dot === index}
              aria-label={`Step ${dot + 1}: ${item.title}`}
              className={dot === index ? styles.dotOn : ""}
              onClick={() => set_index(dot)}
            />
          ))}
        </div>
        <footer className={styles.footer}>
          <button className={styles.back} type="button" onClick={previous} disabled={index === 0}>
            Previous
          </button>
          <button className={styles.primary} type="button" onClick={next} autoFocus>
            {last ? "Get started" : "Next"}
          </button>
        </footer>
      </div>
    </div>
  );
}

/** The "How PureHive works" guide. Mounted once for the whole app; open it with `open_intro`. */
export function IntroGuide() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.intro.open);
  const user = useAppSelector((state) => state.auth.user);
  useAutoOpen();

  const user_id = user?.user_id;
  const role = user?.role;
  const finish = useCallback(() => {
    if (user_id && role) window.localStorage.setItem(storage_key(user_id), role);
    dispatch(close_intro());
  }, [user_id, role, dispatch]);

  if (!open || !user) return null;
  return <Walkthrough content={intro_content[user.role]} finish={finish} />;
}
