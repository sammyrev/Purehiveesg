"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { run_in_background } from "@/lib/background";
import { current_subdomain, tenancy_enabled } from "@/lib/tenant";
import { go_to_workspace } from "@/lib/workspace_handoff";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clear_resources } from "@/store/resource_slice";
import { workspace_selected } from "@/store/workspace_slice";

/** Everything a workspace menu needs: the person's workspaces, the open one, and a way to move to another. */
export const useWorkspaceSwitch = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const workspaces = useAppSelector((state) => state.workspace.list);
  const active_id = useAppSelector((state) => state.workspace.active_id);
  const [switching, setSwitching] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const active = workspaces.find((workspace) => workspace.workspace_id === active_id) ?? null;

  const switch_to = (workspace_id: string, on_done?: () => void) => {
    const chosen = workspaces.find((workspace) => workspace.workspace_id === workspace_id);
    if (!chosen || workspace_id === active_id) {
      on_done?.();
      return;
    }
    setProblem(null);
    // Each workspace has its own address, so switching opens that address, still signed in.
    if (tenancy_enabled && chosen.workspace_slug && token && current_subdomain() !== chosen.workspace_slug) {
      setSwitching(workspace_id);
      run_in_background(
        go_to_workspace(chosen.workspace_slug, "/login", token).catch(() => {
          setSwitching(null);
          setProblem("We couldn't open that workspace. Please try again.");
        }),
      );
      return;
    }
    dispatch(workspace_selected(workspace_id));
    dispatch(clear_resources());
    router.refresh();
    on_done?.();
  };

  return { workspaces, active, active_id, switching, problem, switch_to };
};
