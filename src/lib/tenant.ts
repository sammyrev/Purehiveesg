/**
 * Every workspace lives on its own address: a workspace called "acme" is served at acme.<root domain>.
 * NEXT_PUBLIC_ROOT_DOMAIN holds the root (purehive.com, or localhost:3000 while developing). When it is empty the app stays on one address.
 */
export const root_domain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "").trim().toLowerCase();
export const tenancy_enabled = root_domain !== "";

/** The workspace address in a host ("acme.purehive.com" gives "acme"), or null on the root domain, www, or any other host. */
export const subdomain_of = (host: string): string | null => {
  if (!tenancy_enabled) return null;
  const clean = host.trim().toLowerCase();
  if (clean === root_domain || clean === `www.${root_domain}` || !clean.endsWith(`.${root_domain}`)) return null;
  const label = clean.slice(0, -(root_domain.length + 1));
  return label && !label.includes(".") ? label : null;
};

/** The workspace address of the page being viewed (browser only). */
export const current_subdomain = (): string | null => (typeof window === "undefined" ? null : subdomain_of(window.location.host));

const origin_with = (host: string): string => `${window.location.protocol}//${host}`;

/** The origin of a workspace's own address: https://acme.purehive.com */
export const workspace_origin = (slug: string): string => origin_with(`${slug}.${root_domain}`);

/** The origin of the main site (sign-up, marketing): https://purehive.com */
export const root_origin = (): string => origin_with(root_domain);

/** What the sign-up form shows after the person's chosen address: ".purehive.com". */
export const address_suffix = (): string => `.${tenancy_enabled ? root_domain.replace(/:\d+$/, "") : "purehive.com"}`;

/** Paths inside the signed-in app. */
export const is_app_path = (pathname: string): boolean => /^\/(admin|supervisor|operative)(\/|$)/.test(pathname);

/** Only a path inside this site is a safe place to send someone after signing in. */
export const safe_next_path = (value: string | null | undefined): string =>
  value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/";

/** The workspace a person asked for on the main site's sign-in form. Kept for this tab only, until the sign-in finishes and moves them there. */
const pending_workspace_key = "purehive:login_workspace";
const last_workspace_key = "purehive:last_workspace";

/** A workspace asked for on the sign-in form. "strict" means the person typed it, so it must match their account; a prefilled one is only a hint. */
export type PendingWorkspace = { slug: string; strict: boolean };

export const remember_pending_workspace = (slug: string, strict: boolean): void => {
  try {
    window.sessionStorage.setItem(pending_workspace_key, JSON.stringify({ slug, strict } satisfies PendingWorkspace));
  } catch {
    // Storage can be blocked; the person is then asked to choose instead.
  }
};

/** Remembers the workspace a person opened, so the sign-in form can offer it next time. */
export const remember_workspace = (slug: string): void => {
  try {
    window.localStorage.setItem(last_workspace_key, slug);
  } catch {
    // Nothing to remember.
  }
};

export const read_pending_workspace = (): PendingWorkspace | null => {
  try {
    const raw = window.sessionStorage.getItem(pending_workspace_key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingWorkspace>;
    return typeof parsed.slug === "string" && parsed.slug ? { slug: parsed.slug, strict: parsed.strict === true } : null;
  } catch {
    return null;
  }
};

export const clear_pending_workspace = (): void => {
  try {
    window.sessionStorage.removeItem(pending_workspace_key);
  } catch {
    // Nothing to clear.
  }
};

/** The workspace this browser last signed in to, to prefill the form. */
export const read_last_workspace = (): string => {
  try {
    return window.localStorage.getItem(last_workspace_key) ?? "";
  } catch {
    return "";
  }
};

/** What a person may type for a workspace: "Acme", "acme", or the whole address "acme.purehiveesg.com" all mean "acme". */
export const normalise_workspace_input = (value: string): string => {
  const lowered = value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  const host_root = root_domain.replace(/:\d+$/, "");
  const without_root = host_root && lowered.endsWith(`.${host_root}`) ? lowered.slice(0, -(host_root.length + 1)) : lowered;
  return without_root.replace(/[^a-z0-9-]/g, "");
};
