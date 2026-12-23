"use client";

import { useCallback, useEffect } from "react";
import { default_stale_ms, from_failure, load_resource, send_action, type ActionInput } from "./resource_slice";
import { useAppDispatch, useAppSelector } from "./hooks";
import { run_in_background } from "@/lib/background";

export type Resource<T> = { data: T | null; loading: boolean; error: string | null; reload: () => void };

/**
 * Reads one API resource through the Redux cache. Several screens asking for the same key share one request, and data stays fresh for `stale_ms` (30 s by default) before the next screen asks again. Pass `path = null` to wait (for example until an id is known).
 * The screen reloads on its own after any action that invalidates this key.
 */
export function useResource<T>(key: string, path: string | null, options: { stale_ms?: number } = {}): Resource<T> {
  const stale_ms = options.stale_ms ?? default_stale_ms;
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const workspace_id = useAppSelector((state) => state.workspace.active_id);
  const entry = useAppSelector((state) => state.resource.entries[key]);
  const version = entry?.version ?? 0;

  useEffect(() => {
    if (path && token) run_in_background(dispatch(load_resource({ key, path, version, scope: workspace_id, stale_ms })));
  }, [dispatch, key, path, token, workspace_id, version, stale_ms]);

  const reload = useCallback(() => {
    if (path) run_in_background(dispatch(load_resource({ key, path, version, scope: workspace_id, stale_ms, force: true })));
  }, [dispatch, key, path, version, workspace_id, stale_ms]);

  return {
    data: (entry?.data as T | null) ?? null,
    loading: !entry || entry.status === "loading" || entry.status === "idle",
    error: entry?.error ?? null,
    reload,
  };
}

/** Returns a function that runs a write and throws an ApiError (with .code and .details) when the server refuses it. */
export function useAction() {
  const dispatch = useAppDispatch();
  return useCallback(
    async <T = unknown>(input: ActionInput): Promise<T> => {
      const result = await dispatch(send_action(input));
      if (send_action.rejected.match(result))
        throw from_failure(
          result.payload ?? {
            message: "Something went wrong. Please try again.",
            status: 0,
            code: null,
            details: undefined,
            field_errors: [],
          },
        );
      return result.payload as T;
    },
    [dispatch],
  );
}

/** Builds `?a=1&b=2` from the filters that are set. */
export const query_string = (params: Record<string, string | number | boolean | null | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params))
    if (value !== null && value !== undefined && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
};
