const token_storage_key = "purehive-session-token";

export const read_stored_token = (): string | null => {
  try {
    return window.localStorage.getItem(token_storage_key);
  } catch {
    return null;
  }
};

export const store_token = (token: string): void => {
  try {
    window.localStorage.setItem(token_storage_key, token);
  } catch {
    // Storage can be blocked (private mode); the session then lasts until the page closes.
  }
};

export const clear_stored_token = (): void => {
  try {
    window.localStorage.removeItem(token_storage_key);
  } catch {
    // Nothing to clear.
  }
};

const workspace_storage_key = "purehive-workspace-id";

/** The workspace the person chose to work in. Sent as X-Workspace-Id on every request. */
export const read_stored_workspace_id = (): string | null => {
  try {
    return window.localStorage.getItem(workspace_storage_key);
  } catch {
    return null;
  }
};

export const store_workspace_id = (workspace_id: string): void => {
  try {
    window.localStorage.setItem(workspace_storage_key, workspace_id);
  } catch {
    // Storage can be blocked; the person is asked to choose again next time.
  }
};

export const clear_stored_workspace_id = (): void => {
  try {
    window.localStorage.removeItem(workspace_storage_key);
  } catch {
    // Nothing to clear.
  }
};
