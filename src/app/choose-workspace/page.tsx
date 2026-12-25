"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { run_in_background } from "@/lib/background";
import { safe_next_path } from "@/lib/tenant";
import { go_to_workspace } from "@/lib/workspace_handoff";
import { useAppSelector } from "@/store/hooks";
import styles from "./page.module.css";

/** Shown on the main site to someone who belongs to several workspaces and didn't say which one to open. */
function Chooser() {
  const router = useRouter();
  const search = useSearchParams();
  const next = safe_next_path(search.get("next"));
  const hydrated = useAppSelector((state) => state.auth.hydrated);
  const token = useAppSelector((state) => state.auth.token);
  const workspaces = useAppSelector((state) => state.workspace.list);
  const [opening, setOpening] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && !token) router.replace("/login");
  }, [hydrated, token, router]);

  const open = (slug: string) => {
    if (!token) return;
    setOpening(slug);
    setProblem(null);
    run_in_background(
      go_to_workspace(slug, next, token).catch(() => {
        setOpening(null);
        setProblem("We couldn't open that workspace. Please try again.");
      }),
    );
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1>Choose a workspace</h1>
        <p>Your account belongs to more than one workspace. Pick the one you want to open.</p>
        <ul className={styles.list}>
          {workspaces.map((workspace) => (
            <li key={workspace.workspace_id}>
              <button type="button" className={styles.option} disabled={opening !== null} onClick={() => open(workspace.workspace_slug)}>
                <span className={styles.name}>{workspace.workspace_name}</span>
                <span className={styles.meta}>
                  {workspace.company_name} · {workspace.role === "operator" ? "operative" : workspace.role}
                </span>
                <span className={styles.go}>{opening === workspace.workspace_slug ? "Opening…" : "Open"}</span>
              </button>
            </li>
          ))}
        </ul>
        {problem ? (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        ) : null}
      </section>
    </main>
  );
}

export default function ChooseWorkspacePage() {
  return (
    <Suspense fallback={null}>
      <Chooser />
    </Suspense>
  );
}
