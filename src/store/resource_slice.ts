import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ApiError, api_request } from "@/lib/api";
import type { RootState } from "./types";

export type ResourceEntry = {
  status: "idle" | "loading" | "ready" | "error";
  data: unknown;
  error: string | null;
  /** Bumped when a mutation makes the data stale, so mounted screens load it again. */
  version: number;
  /** True while a request for this key is on its way, so a second screen asking for the same key waits instead of calling again. */
  in_flight: boolean;
  in_flight_version: number;
  /** When the data last arrived, which version and path it was loaded for, and for which workspace. */
  loaded_at: number;
  loaded_version: number;
  loaded_path: string | null;
  loaded_scope: string | null;
};

export type ResourceState = { entries: Record<string, ResourceEntry> };

/** A plain-object copy of an ApiError, so it can travel through Redux (errors themselves are not serialisable). */
export type ApiFailure = { message: string; status: number; code: string | null; details: unknown; field_errors: { field: string; message: string }[] };

const initial_state: ResourceState = { entries: {} };
const empty_entry: ResourceEntry = { status: "idle", data: null, error: null, version: 0, in_flight: false, in_flight_version: -1, loaded_at: 0, loaded_version: -1, loaded_path: null, loaded_scope: null };

/** How long loaded data counts as fresh, so moving between pages does not ask the server again. */
export const default_stale_ms = 30_000;

export const to_failure = (error: unknown): ApiFailure => {
  if (error instanceof ApiError) {
    return { message: error.message, status: error.status, code: error.code, details: error.details, field_errors: error.field_errors };
  }
  return { message: error instanceof Error ? error.message : "Something went wrong. Please try again.", status: 0, code: null, details: undefined, field_errors: [] };
};

/** Rebuilds an ApiError from the plain copy, so screens can branch on error.code. */
export const from_failure = (failure: ApiFailure): ApiError => new ApiError(failure.message, failure.status, failure.code, failure.details, failure.field_errors);

type ThunkConfig = { state: RootState; rejectValue: ApiFailure };

export type LoadArg = { key: string; path: string; version: number; scope: string | null; stale_ms: number; force?: boolean };

/**
 * Loads a GET resource into the cache under `key`.
 * It does nothing when the same key is already loading, or when the data for the same path, workspace and version is still fresh.
 * `force` (the reload button, or a change after a write) always asks the server.
 */
export const load_resource = createAsyncThunk<unknown, LoadArg, ThunkConfig>(
  "resource/load",
  async ({ path }, { getState, rejectWithValue }) => {
    try {
      return await api_request<unknown>(path, { token: getState().auth.token });
    } catch (error) {
      return rejectWithValue(to_failure(error));
    }
  },
  {
    condition: ({ key, path, version, scope, stale_ms, force }, { getState }) => {
      const entry = getState().resource.entries[key];
      if (!entry) return true;
      if (force) return true;
      if (entry.in_flight && entry.loaded_path === path && entry.loaded_scope === scope && entry.in_flight_version === version) return false;
      const same = entry.status === "ready" && entry.loaded_path === path && entry.loaded_scope === scope && entry.loaded_version === version;
      return !(same && Date.now() - entry.loaded_at < stale_ms);
    },
  },
);

export type ActionInput = {
  method: "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  body?: unknown;
  idempotency_key?: string;
  /** Cache keys that start with any of these prefixes are marked stale after the action succeeds. */
  invalidate?: string[];
};

/** Runs a write (submit, review, create...) and then marks the listed cached screens stale. */
export const send_action = createAsyncThunk<unknown, ActionInput, ThunkConfig>(
  "resource/action",
  async ({ method, path, body, idempotency_key }, { getState, rejectWithValue }) => {
    try {
      return await api_request<unknown>(path, { method, body, token: getState().auth.token, headers: idempotency_key ? { "Idempotency-Key": idempotency_key } : {} });
    } catch (error) {
      return rejectWithValue(to_failure(error));
    }
  },
);

const resource_slice = createSlice({
  name: "resource",
  initialState: initial_state,
  reducers: {
    invalidate_resources(state, action: PayloadAction<string[]>) {
      for (const [key, entry] of Object.entries(state.entries)) {
        if (action.payload.some((prefix) => key.startsWith(prefix))) entry.version += 1;
      }
    },
    clear_resources() {
      return initial_state;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(load_resource.pending, (state, action) => {
        const entry = (state.entries[action.meta.arg.key] ??= { ...empty_entry });
        entry.status = entry.data === null ? "loading" : entry.status;
        entry.error = null;
        entry.in_flight = true;
        entry.in_flight_version = action.meta.arg.version;
        entry.loaded_path = action.meta.arg.path;
        entry.loaded_scope = action.meta.arg.scope;
      })
      .addCase(load_resource.fulfilled, (state, action) => {
        const entry = (state.entries[action.meta.arg.key] ??= { ...empty_entry });
        if (entry.loaded_path !== action.meta.arg.path) return; // a newer request for another path is on its way
        entry.status = "ready";
        entry.data = action.payload;
        entry.in_flight = false;
        entry.loaded_at = Date.now();
        entry.loaded_version = action.meta.arg.version;
      })
      .addCase(load_resource.rejected, (state, action) => {
        if (action.meta.condition) return; // skipped on purpose, not a failure
        const entry = (state.entries[action.meta.arg.key] ??= { ...empty_entry });
        if (entry.loaded_path !== action.meta.arg.path) return;
        entry.status = "error";
        entry.in_flight = false;
        entry.error = action.payload?.message ?? "Could not load this. Please try again.";
      })
      .addCase(send_action.fulfilled, (state, action) => {
        const prefixes = action.meta.arg.invalidate ?? [];
        for (const [key, entry] of Object.entries(state.entries)) {
          if (prefixes.some((prefix) => key.startsWith(prefix))) entry.version += 1;
        }
      });
  },
});

export const { invalidate_resources, clear_resources } = resource_slice.actions;
export default resource_slice.reducer;
