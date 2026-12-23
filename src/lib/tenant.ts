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
