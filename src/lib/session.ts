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
