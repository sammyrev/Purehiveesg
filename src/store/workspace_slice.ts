import { createSlice, type PayloadAction, type UnknownAction } from "@reduxjs/toolkit";
import { clear_stored_workspace_id, read_stored_workspace_id, store_workspace_id } from "@/lib/session";
import type { WorkspaceSummary } from "@/lib/api_types";

export type WorkspaceState = {
  /** The workspace requests act in (sent as X-Workspace-Id). Null until chosen. */
  active_id: string | null;
  list: WorkspaceSummary[];
};

const initial_state: WorkspaceState = { active_id: null, list: [] };

const workspace_slice = createSlice({
  name: "workspace",
  initialState: initial_state,
  reducers: {
    /** Called with the memberships from the signed-in session. Keeps a still-valid saved choice, otherwise the first workspace (the person can switch from the sidebar). */
    workspaces_loaded(state, action: PayloadAction<WorkspaceSummary[]>) {
      state.list = action.payload;
      const saved = read_stored_workspace_id();
      const keep = [state.active_id, saved].find((id) => id && action.payload.some((workspace) => workspace.workspace_id === id)) ?? null;
      state.active_id = keep ?? action.payload[0]?.workspace_id ?? null;
      if (state.active_id) store_workspace_id(state.active_id);
    },
    workspace_selected(state, action: PayloadAction<string>) {
      state.active_id = action.payload;
      store_workspace_id(action.payload);
    },
    workspace_cleared() {
      clear_stored_workspace_id();
      return initial_state;
    },
  },
  extraReducers: (builder) => {
    builder
      // Any sign-in step that returns the session user also carries their memberships.
      .addMatcher(
        (action: UnknownAction) => action.type.startsWith("auth/") && action.type.endsWith("/fulfilled"),
        (state, action: PayloadAction<unknown>) => {
          const payload = action.payload as { user?: { workspaces?: WorkspaceSummary[] }; workspaces?: WorkspaceSummary[] } | null;
          const workspaces = payload?.user?.workspaces ?? payload?.workspaces;
          if (workspaces)
            workspace_slice.caseReducers.workspaces_loaded(state, { type: "workspace/workspaces_loaded", payload: workspaces });
        },
      )
      .addMatcher(
        (action: UnknownAction) => action.type === "auth/log_out/fulfilled",
        () => {
          clear_stored_workspace_id();
          return initial_state;
        },
      );
  },
});

export const { workspaces_loaded, workspace_selected, workspace_cleared } = workspace_slice.actions;
export default workspace_slice.reducer;
