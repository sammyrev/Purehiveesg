import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ApiError, api_request } from "@/lib/api";
import type { AcceptInviteInput, AuthUser, LoginInput, LoginResult, SignUpInput } from "@/lib/api_types";
import { clear_stored_token, read_stored_token, store_token } from "@/lib/session";
import type { RootState } from "./types";

export type PendingLogin = { mfa_token: string; first_name: string };

export type AuthState = {
  token: string | null;
  /** Password accepted, authenticator code still needed. Memory only. */
  pending_login: PendingLogin | null;
  user: AuthUser | null;
  hydrated: boolean;
  status: "idle" | "loading";
  error: string | null;
};

type Session = { token: string; user: AuthUser };

const initial_state: AuthState = {
  token: null,
  pending_login: null,
  user: null,
  hydrated: false,
  status: "idle",
  error: null,
};

export const get_error_message = (error: unknown): string => {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
};

export const sign_up = createAsyncThunk<Session, SignUpInput, { rejectValue: string }>(
  "auth/sign_up",
  async (input, { rejectWithValue }) => {
    try {
      const session = await api_request<Session>("/api/auth/signup", { method: "POST", body: input });
      store_token(session.token);
      return session;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

/** Creates the account behind an emailed invite and signs the person in so they can connect their authenticator. */
export const accept_invite = createAsyncThunk<Session, { invite_token: string; input: AcceptInviteInput }, { rejectValue: string }>(
  "auth/accept_invite",
  async ({ invite_token, input }, { rejectWithValue }) => {
    try {
      const session = await api_request<Session>(`/api/invites/${invite_token}/accept`, { method: "POST", body: input });
      store_token(session.token);
      return session;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export type LoginOutcome = "mfa_required" | "authenticator_setup_required";

/** Step 1: checks the password. The session is only issued after the authenticator code in verify_login. */
export const log_in = createAsyncThunk<LoginOutcome, LoginInput, { rejectValue: string }>(
  "auth/log_in",
  async (input, { dispatch, rejectWithValue }) => {
    try {
      const result = await api_request<LoginResult>("/api/auth/login", { method: "POST", body: input });
      if (result.status === "authenticator_setup_required") {
        // Signed up earlier but never connected an authenticator: resume setup with a normal session.
        store_token(result.token);
        dispatch(session_started({ token: result.token, user: result.user }));
        return "authenticator_setup_required";
      }
      dispatch(login_pending({ mfa_token: result.mfa_token, first_name: result.first_name }));
      return "mfa_required";
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

/** Step 2: exchanges the authenticator (or backup) code for the session. */
export const verify_login = createAsyncThunk<AuthUser, string, { state: RootState; rejectValue: string }>(
  "auth/verify_login",
  async (code, { getState, rejectWithValue }) => {
    const pending_login = getState().auth.pending_login;
    if (!pending_login) {
      return rejectWithValue("Your sign-in session expired. Log in again.");
    }
    try {
      const session = await api_request<Session>("/api/auth/login/verify", {
        method: "POST",
        body: { mfa_token: pending_login.mfa_token, code },
      });
      store_token(session.token);
      return session.user;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

/** Restores the signed-in user from the stored token when the app loads. */
export const restore_session = createAsyncThunk<Session | null>("auth/restore_session", async () => {
  const token = read_stored_token();
  if (!token) return null;

  try {
    const data = await api_request<{ user: AuthUser }>("/api/auth/me", { token });
    return { token, user: data.user };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clear_stored_token();
    }
    return null;
  }
});

export const confirm_authenticator = createAsyncThunk<AuthUser, string, { state: RootState; rejectValue: string }>(
  "auth/confirm_authenticator",
  async (code, { getState, rejectWithValue }) => {
    try {
      const data = await api_request<{ user: AuthUser }>("/api/auth/authenticator/confirm", {
        method: "POST",
        body: { code },
        token: getState().auth.token,
      });
      return data.user;
    } catch (error) {
      return rejectWithValue(get_error_message(error));
    }
  },
);

export const log_out = createAsyncThunk("auth/log_out", async () => {
  clear_stored_token();
});

const auth_slice = createSlice({
  name: "auth",
  initialState: initial_state,
  reducers: {
    clear_auth_error(state) {
      state.error = null;
    },
    login_pending(state, action: { payload: PendingLogin }) {
      state.pending_login = action.payload;
    },
    session_started(state, action: { payload: Session }) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    login_cancelled(state) {
      state.pending_login = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sign_up.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sign_up.fulfilled, (state, action) => {
        state.status = "idle";
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(accept_invite.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(accept_invite.fulfilled, (state, action) => {
        state.status = "idle";
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(accept_invite.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload ?? "Could not create your account.";
      })
      .addCase(sign_up.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload ?? "Could not create your account.";
      })
      .addCase(log_in.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(log_in.fulfilled, (state) => {
        state.status = "idle";
      })
      .addCase(log_in.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload ?? "Could not log you in.";
      })
      .addCase(verify_login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(verify_login.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload;
        // The token was stored by the thunk; mirror it so API calls can use it.
        state.token = read_stored_token();
        state.pending_login = null;
      })
      .addCase(verify_login.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload ?? "Could not verify the code.";
        // An expired or invalid sign-in session can't be retried with another code.
        if (action.payload?.startsWith("Your sign-in session expired")) {
          state.pending_login = null;
        }
      })
      .addCase(log_out.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.pending_login = null;
      })
      .addCase(restore_session.fulfilled, (state, action) => {
        state.hydrated = true;
        if (action.payload) {
          state.token = action.payload.token;
          state.user = action.payload.user;
        }
      })
      .addCase(restore_session.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(confirm_authenticator.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(confirm_authenticator.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload;
      })
      .addCase(confirm_authenticator.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload ?? "Could not confirm the code.";
      });
  },
});

export const { clear_auth_error, login_pending, session_started, login_cancelled } = auth_slice.actions;
export default auth_slice.reducer;
