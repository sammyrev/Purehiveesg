import { api_request } from "@/lib/api";
import { remember_workspace, workspace_origin } from "@/lib/tenant";

/**
 * Opens a path on a workspace's own address already signed in. Each address is a separate browser origin, so the session cannot be
 * shared; the server gives a one-minute, one-use code instead, carried in the address fragment so it never reaches a server log.
 */
export const go_to_workspace = async (slug: string, path: string, token: string): Promise<void> => {
  const { code } = await api_request<{ code: string }>("/api/workspaces/handoff", { method: "POST", body: { slug }, token });
  remember_workspace(slug);
  window.location.assign(`${workspace_origin(slug)}/auth/handoff?next=${encodeURIComponent(path)}#code=${encodeURIComponent(code)}`);
};
