import { createAsyncThunk, createSlice, type UnknownAction } from "@reduxjs/toolkit";
import { api_request } from "@/lib/api";
import type {
  AuthenticatorSetup,
  Company,
  CompanyInput,
  Invite,
  InviteInput,
  OnboardingData,
  Workspace,
  WorkspaceInput,
} from "@/lib/api_types";
import { get_error_message, log_in, log_out } from "./auth_slice";
import type { RootState } from "./types";

export type OnboardingState = {
  authenticator_setup: AuthenticatorSetup | null;
  setup_status: "idle" | "loading" | "ready" | "failed";
  setup_error: string | null;
  data: OnboardingData | null;
  load_status: "idle" | "loading" | "ready" | "failed";
  saving: boolean;
  error: string | null;
};

const initial_state: OnboardingState = {
  authenticator_setup: null,
  setup_status: "idle",
  setup_error: null,
  data: null,
  load_status: "idle",
  saving: false,
  error: null,
};

type ThunkConfig = { state: RootState; rejectValue: string };

/** Creates a TOTP secret and backup codes. Runs once per page load; the server replaces any unconfirmed secret. */
export const load_authenticator_setup = createAsyncThunk<AuthenticatorSetup, void, ThunkConfig>(
  "onboarding/load_authenticator_setup",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await api_request<AuthenticatorSetup>("/api/auth/authenticator/setup", {
        method: "POST",
        token: getState().auth.token,
      });
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
  { condition: (_, { getState }) => ["idle", "failed"].includes(getState().onboarding.setup_status) },
);

export const load_onboarding = createAsyncThunk<OnboardingData, void, ThunkConfig>(
  "onboarding/load_onboarding",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await api_request<OnboardingData>("/api/onboarding", { token: getState().auth.token });
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
  { condition: (_, { getState }) => ["idle", "failed"].includes(getState().onboarding.load_status) },
);

export const save_company = createAsyncThunk<Company, CompanyInput, ThunkConfig>(
  "onboarding/save_company",
  async (input, { getState, rejectWithValue }) => {
    try {
      const data = await api_request<{ company: Company }>("/api/onboarding/company", {
        method: "PUT",
        body: input,
        token: getState().auth.token,
      });
      return data.company;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

/** Sends the logo file to the API, which stores it in S3 and returns its URL. */
export const upload_company_logo = createAsyncThunk<string, File, ThunkConfig>(
  "onboarding/upload_company_logo",
  async (file, { getState, rejectWithValue }) => {
    try {
      const data = await api_request<{ company_logo_url: string }>("/api/onboarding/company/logo", {
        method: "POST",
        body: file,
        token: getState().auth.token,
      });
      return data.company_logo_url;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const save_workspace = createAsyncThunk<Workspace, WorkspaceInput, ThunkConfig>(
  "onboarding/save_workspace",
  async (input, { getState, rejectWithValue }) => {
    try {
      const data = await api_request<{ workspace: Workspace }>("/api/onboarding/workspace", {
        method: "PUT",
        body: input,
        token: getState().auth.token,
      });
      return data.workspace;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const save_invites = createAsyncThunk<Invite[], InviteInput[], ThunkConfig>(
  "onboarding/save_invites",
  async (invites, { getState, rejectWithValue }) => {
    try {
      const data = await api_request<{ invites: Invite[] }>("/api/onboarding/invites", {
        method: "POST",
        body: { invites },
        token: getState().auth.token,
      });
      return data.invites;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const finish_onboarding = createAsyncThunk<void, void, ThunkConfig>(
  "onboarding/finish_onboarding",
  async (_, { getState, rejectWithValue }) => {
    try {
      await api_request("/api/onboarding/complete", { method: "POST", token: getState().auth.token });
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

const onboarding_slice = createSlice({
  name: "onboarding",
  initialState: initial_state,
  reducers: {
    clear_onboarding_error(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(load_authenticator_setup.pending, (state) => {
        state.setup_status = "loading";
        state.setup_error = null;
      })
      .addCase(load_authenticator_setup.fulfilled, (state, action) => {
        state.setup_status = "ready";
        state.authenticator_setup = action.payload;
      })
      .addCase(load_authenticator_setup.rejected, (state, action) => {
        state.setup_status = "failed";
        state.setup_error = action.payload ?? "Could not start authenticator setup.";
      })
      .addCase(load_onboarding.pending, (state) => {
        state.load_status = "loading";
      })
      .addCase(load_onboarding.fulfilled, (state, action) => {
        state.load_status = "ready";
        state.data = action.payload;
      })
      .addCase(load_onboarding.rejected, (state, action) => {
        state.load_status = "failed";
        state.error = action.payload ?? "Could not load your workspace setup.";
      })
      .addCase(save_company.fulfilled, (state, action) => {
        if (state.data) {
          state.data.company = action.payload;
          if (state.data.onboarding_step === "company") state.data.onboarding_step = "workspace";
        }
      })
      .addCase(save_workspace.fulfilled, (state, action) => {
        if (state.data) {
          state.data.workspace = action.payload;
          if (state.data.onboarding_step === "workspace") state.data.onboarding_step = "invites";
        }
      })
      .addCase(save_invites.fulfilled, (state, action) => {
        if (state.data) state.data.invites = action.payload;
      })
      .addCase(finish_onboarding.fulfilled, (state) => {
        if (state.data) state.data.onboarding_step = "complete";
      })
      // Everything here belongs to one person. Starting a new sign-in or signing out must not leave
      // the previous person's authenticator QR code, backup codes or company details behind.
      .addCase(log_in.pending, () => initial_state)
      .addCase(log_out.fulfilled, () => initial_state)
      .addMatcher(
        (action: UnknownAction) => /^onboarding\/save_|^onboarding\/finish_/.test(action.type) && action.type.endsWith("/pending"),
        (state) => {
          state.saving = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action: UnknownAction) => /^onboarding\/save_|^onboarding\/finish_/.test(action.type) && action.type.endsWith("/fulfilled"),
        (state) => {
          state.saving = false;
        },
      )
      .addMatcher(
        (action: UnknownAction) => /^onboarding\/save_|^onboarding\/finish_/.test(action.type) && action.type.endsWith("/rejected"),
        (state, action) => {
          state.saving = false;
          state.error = (action as { payload?: string }).payload ?? "Something went wrong. Please try again.";
        },
      );
  },
});

export const { clear_onboarding_error } = onboarding_slice.actions;
export default onboarding_slice.reducer;
