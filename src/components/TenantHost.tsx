"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { api_request } from "@/lib/api";
import { run_in_background } from "@/lib/background";
import type { WorkspaceSummary } from "@/lib/api_types";
import {
  clear_pending_workspace,
  current_subdomain,
  is_app_path,
  read_last_workspace,
  read_pending_workspace,
  tenancy_enabled,
} from "@/lib/tenant";
import { go_to_workspace } from "@/lib/workspace_handoff";
import { log_out } from "@/store/auth_slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { workspace_selected, workspaces_loaded } from "@/store/workspace_slice";

/**
 * Keeps each workspace on its own address.
 * - On acme.purehive.com: the person must belong to "acme" (and that workspace is the one in use), or they are signed out of this address.
 * - On the main site: anyone signed in who belongs to a workspace is moved to that workspace's address, still signed in.
 */
export function TenantHost() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pathname = usePathname() ?? "";
  const hydrated = useAppSelector((state) => state.auth.hydrated);
  const token = useAppSelector((state) => state.auth.token);
  const user = useAppSelector((state) => state.auth.user);
  const workspaces = useAppSelector((state) => state.workspace.list);
  const active_id = useAppSelector((state) => state.workspace.active_id);
  const moving = useRef(false);
  const fetched = useRef(false);

  const user_id = user?.user_id;
  const onboarded = user?.onboarding_step === "complete";

  useEffect(() => {
    if (!tenancy_enabled || !hydrated || !token || !user_id) return;
    const host_slug = current_subdomain();

    if (host_slug) {
      if (workspaces.length === 0) return;
      const match = workspaces.find((workspace) => workspace.workspace_slug === host_slug);
      if (!match) {
        if (moving.current) return;
        moving.current = true;
        run_in_background(
          (async () => {
            await dispatch(log_out());
            router.replace("/login?notice=wrong_workspace");
            moving.current = false;
          })(),
        );
        return;
      }
      if (match.workspace_id !== active_id) dispatch(workspace_selected(match.workspace_id));
      return;
    }

    // On the main site: find out which workspace this person belongs to, then take them there.
    if (!is_app_path(pathname)) return;
    if (workspaces.length === 0) {
      if (!onboarded || fetched.current) return;
      fetched.current = true;
      run_in_background(
        api_request<{ workspaces: WorkspaceSummary[] }>("/api/workspaces", { token, workspace_id: null }).then((data) =>
          dispatch(workspaces_loaded(data.workspaces)),
        ),
      );
      return;
    }
    if (moving.current) return;
    // 1. A workspace named on the sign-in form. A typed one that isn't theirs signs them out; a remembered, untouched one is only a hint.
    const asked = read_pending_workspace();
    if (asked) clear_pending_workspace();
    const asked_match = asked ? workspaces.find((workspace) => workspace.workspace_slug === asked.slug) : undefined;
    if (asked?.strict && !asked_match) {
      moving.current = true;
      run_in_background(
        (async () => {
          await dispatch(log_out());
          router.replace("/login?notice=wrong_workspace");
          moving.current = false;
        })(),
      );
      return;
    }
    // 2. Otherwise: their only workspace, or the one this browser opened last. With several and no clear answer, they choose.
    const remembered = read_last_workspace();
    const target =
      asked_match ??
      (workspaces.length === 1 ? workspaces[0] : undefined) ??
      workspaces.find((workspace) => workspace.workspace_slug === remembered);
    if (!target) {
      moving.current = true;
      router.replace(`/choose-workspace?next=${encodeURIComponent(`${pathname}${window.location.search}`)}`);
      moving.current = false;
      return;
    }
    if (!target.workspace_slug) return;
    moving.current = true;
    run_in_background(
      go_to_workspace(target.workspace_slug, `${pathname}${window.location.search}`, token).catch(() => {
        moving.current = false;
      }),
    );
  }, [hydrated, token, user_id, onboarded, workspaces, active_id, pathname, dispatch, router]);

  return null;
}
