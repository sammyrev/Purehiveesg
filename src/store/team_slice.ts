import { createAsyncThunk, createSlice, type UnknownAction } from "@reduxjs/toolkit";
import { api_request } from "@/lib/api";
import type { Invite, InviteInput, InviteRole, TeamMember, TeamState } from "@/lib/api_types";
import { get_error_message } from "./auth_slice";
import type { RootState } from "./types";

export type TeamSliceState = {
  members: TeamMember[];
  invites: Invite[];
  status: "idle" | "loading" | "ready" | "error";
  /** Set while a change (invite, resend, role, remove) is being saved. */
  saving: boolean;
  error: string | null;
};

const initial_state: TeamSliceState = { members: [], invites: [], status: "idle", saving: false, error: null };

type ThunkConfig = { state: RootState; rejectValue: string };

const request = <T>(path: string, state: RootState, method: "GET" | "POST" | "PATCH" | "DELETE" = "GET", body?: unknown) =>
  api_request<T>(path, { method, body, token: state.auth.token });

export const load_team = createAsyncThunk<TeamState, void, ThunkConfig>(
  "team/load_team",
  async (_unused, { getState, rejectWithValue }) => {
    try {
      return await request<TeamState>("/api/team", getState());
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const invite_team = createAsyncThunk<Invite[], InviteInput[], ThunkConfig>(
  "team/invite_team",
  async (invites, { getState, rejectWithValue }) => {
    try {
      const data = await request<{ invites: Invite[] }>("/api/team/invites", getState(), "POST", { invites });
      return data.invites;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const resend_team_invite = createAsyncThunk<Invite, string, ThunkConfig>(
  "team/resend_team_invite",
  async (invite_id, { getState, rejectWithValue }) => {
    try {
      const data = await request<{ invite: Invite }>(`/api/team/invites/${invite_id}/resend`, getState(), "POST");
      return data.invite;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const revoke_team_invite = createAsyncThunk<string, string, ThunkConfig>(
  "team/revoke_team_invite",
  async (invite_id, { getState, rejectWithValue }) => {
    try {
      await request(`/api/team/invites/${invite_id}`, getState(), "DELETE");
      return invite_id;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const change_member_role = createAsyncThunk<TeamMember, { user_id: string; role: InviteRole }, ThunkConfig>(
  "team/change_member_role",
  async ({ user_id, role }, { getState, rejectWithValue }) => {
    try {
      const data = await request<{ member: TeamMember }>(`/api/team/members/${user_id}`, getState(), "PATCH", { role });
      return data.member;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const remove_team_member = createAsyncThunk<string, string, ThunkConfig>(
  "team/remove_team_member",
  async (user_id, { getState, rejectWithValue }) => {
    try {
      await request(`/api/team/members/${user_id}`, getState(), "DELETE");
      return user_id;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

const team_slice = createSlice({
  name: "team",
  initialState: initial_state,
  reducers: {
    clear_team_error(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(load_team.pending, (state) => {
        // Reloads keep showing the current list; only the first load shows the skeleton.
        if (state.status !== "ready") state.status = "loading";
      })
      .addCase(load_team.fulfilled, (state, action) => {
        state.status = "ready";
        state.members = action.payload.members;
        state.invites = action.payload.invites;
        state.error = null;
      })
      .addCase(load_team.rejected, (state, action) => {
        state.status = "error";
        state.error = action.payload ?? "Could not load your team.";
      })
      .addCase(invite_team.fulfilled, (state, action) => {
        const emails = new Set(action.payload.map((invite) => invite.email));
        state.invites = [...action.payload, ...state.invites.filter((invite) => !emails.has(invite.email))];
      })
      .addCase(resend_team_invite.fulfilled, (state, action) => {
        state.invites = state.invites.map((invite) => (invite.invite_id === action.payload.invite_id ? action.payload : invite));
      })
      .addCase(revoke_team_invite.fulfilled, (state, action) => {
        state.invites = state.invites.filter((invite) => invite.invite_id !== action.payload);
      })
      .addCase(change_member_role.fulfilled, (state, action) => {
        state.members = state.members.map((member) => (member.user_id === action.payload.user_id ? action.payload : member));
      })
      .addCase(remove_team_member.fulfilled, (state, action) => {
        state.members = state.members.filter((member) => member.user_id !== action.payload);
      })
      .addMatcher(
        (action: UnknownAction) =>
          /^team\/(invite_team|resend_team_invite|revoke_team_invite|change_member_role|remove_team_member)\/pending$/.test(action.type),
        (state) => {
          state.saving = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action: UnknownAction) =>
          /^team\/(invite_team|resend_team_invite|revoke_team_invite|change_member_role|remove_team_member)\/fulfilled$/.test(action.type),
        (state) => {
          state.saving = false;
        },
      )
      .addMatcher(
        (action: UnknownAction) =>
          /^team\/(invite_team|resend_team_invite|revoke_team_invite|change_member_role|remove_team_member)\/rejected$/.test(action.type),
        (state, action) => {
          state.saving = false;
          state.error = (action as { payload?: string }).payload ?? "Something went wrong. Please try again.";
        },
      );
  },
});

export const { clear_team_error } = team_slice.actions;
export default team_slice.reducer;
