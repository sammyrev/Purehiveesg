/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { api_request } from "@/lib/api";
import { form_text } from "@/lib/form";
import { home_path_for } from "@/lib/home_path";
import { ApiError } from "@/lib/api";
import {
  address_suffix,
  clear_pending_workspace,
  current_subdomain,
  normalise_workspace_input,
  read_last_workspace,
  remember_pending_workspace,
  root_origin,
  tenancy_enabled,
} from "@/lib/tenant";
import { useAppSelector } from "@/store/hooks";
import { useLogin } from "@/store/use_login";
import authStyles from "./page.module.css";
import sharedStyles from "../signup/page.module.css";
import { on_submit } from "@/lib/background";

/** On a workspace's own address the sign-in names the workspace; a person who was signed out of the wrong one is told why. */
function WorkspaceBanner() {
  const search = useSearchParams();
  const [name, setName] = useState<string | null>(null);
  const slug = typeof window === "undefined" ? null : current_subdomain();
  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    api_request<{ workspace_name: string }>(`/api/workspaces/public/${encodeURIComponent(slug)}`, { workspace_id: null })
      .then((data) => {
        if (!cancelled) setName(data.workspace_name);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [slug]);
  return (
    <>
      <p>{name ? `Log in to ${name}.` : "Log in to your company workspace."}</p>
      {search.get("notice") === "wrong_workspace" ? (
        <p role="alert" style={{ color: "#b42318" }}>
          Your account doesn&apos;t belong to this workspace. Sign in with an account that does.
        </p>
      ) : null}
    </>
  );
}

export default function LoginPage() {
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // On the main site (not a workspace's own address) the person says which workspace they are signing in to.
  const ask_workspace = tenancy_enabled && typeof window !== "undefined" && current_subdomain() === null;
  const [prefilled] = useState(() => (typeof window === "undefined" ? "" : read_last_workspace()));
  const [workspace_value, set_workspace_value] = useState(prefilled);
  const { submit_login, signing_in, error } = useLogin({
    before: ask_workspace
      ? async (form) => {
          const slug = normalise_workspace_input(form_text(form, "workspace"));
          // Leaving it blank is allowed: someone who hasn't set up a workspace yet signs in and finishes setup, and anyone else is
          // taken to the workspace they last used.
          if (!slug) {
            clear_pending_workspace();
            return null;
          }
          // The remembered address is only a hint: if the person left it as it was, it may belong to someone else who used this browser.
          const typed = slug !== prefilled;
          if (typed) {
            try {
              await api_request(`/api/workspaces/public/${encodeURIComponent(slug)}`, { workspace_id: null });
            } catch (problem) {
              return problem instanceof ApiError && problem.status === 404
                ? "We couldn't find a workspace with that address. Check it with your admin."
                : "We couldn't check that workspace. Please try again.";
            }
          }
          remember_pending_workspace(slug, typed);
          return null;
        }
      : undefined,
  });
  const router = useRouter();
  const hydrated = useAppSelector((state) => state.auth.hydrated);
  const token = useAppSelector((state) => state.auth.token);
  const user = useAppSelector((state) => state.auth.user);

  // Someone who is already signed in goes straight to their own dashboard (admin, supervisor or operative).
  useEffect(() => {
    if (hydrated && token && user?.authenticator_enabled) router.replace(home_path_for(user));
  }, [hydrated, token, user, router]);

  return (
    <div className={sharedStyles.page}>
      <AuthBrandPanel />

      <main className={sharedStyles.formArea}>
        <MobileAuthHeader />
        <form className={sharedStyles.form} onSubmit={on_submit(submit_login)}>
          <div className={sharedStyles.formHeader}>
            <h2>Welcome back</h2>
            <Suspense fallback={<p>Log in to your company workspace.</p>}>
              <WorkspaceBanner />
            </Suspense>
          </div>

          <div className={sharedStyles.fields}>
            {ask_workspace ? (
              <label className={sharedStyles.field} htmlFor="workspace">
                <span>Workspace (optional)</span>
                <input
                  id="workspace"
                  name="workspace"
                  type="text"
                  value={workspace_value}
                  onChange={(event) => set_workspace_value(event.target.value)}
                  placeholder="your-company"
                  autoComplete="organization"
                  autoCapitalize="none"
                  spellCheck={false}
                />
                <small style={{ color: "#8b879a", fontSize: 12, lineHeight: "16px" }}>
                  {normalise_workspace_input(workspace_value)
                    ? `${normalise_workspace_input(workspace_value)}${address_suffix()}`
                    : "Leave blank if you haven't created a workspace yet."}
                </small>
              </label>
            ) : null}
            <label className={sharedStyles.field} htmlFor="work-email">
              <span>Work email</span>
              <input id="work-email" name="email" type="email" placeholder="name@company.co.uk" autoComplete="email" required />
            </label>

            <label className={sharedStyles.field} htmlFor="password">
              <span>Password</span>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
            </label>

            <button className={sharedStyles.showPasswordsButton} type="button" onClick={() => setShowPassword((current) => !current)}>
              {showPassword ? "Hide password" : "Show password"}
            </button>
          </div>

          <div className={authStyles.loginOptions}>
            <label className={authStyles.rememberOption} htmlFor="remember-me">
              <span className={authStyles.checkbox}>
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span className={authStyles.checkboxVisual} aria-hidden="true">
                  <img src="/assets/signup/check.svg" alt="" />
                </span>
              </span>
              <span>Keep me signed in</span>
            </label>

            <Link className={authStyles.forgotButton} href="/forgot-password">
              Forgot password?
            </Link>
          </div>

          {error ? (
            <p className={authStyles.loginError} role="alert">
              {error}
            </p>
          ) : null}

          <button className={authStyles.loginButton} type="submit" disabled={signing_in}>
            {signing_in ? "Signing in…" : "Log in"}
          </button>

          <p className={authStyles.newAccount}>
            <span>New to PureHive?</span>
            {tenancy_enabled && typeof window !== "undefined" && current_subdomain() ? (
              <a href={`${root_origin()}/signup`}>Create a company account</a>
            ) : (
              <Link href="/signup">Create a company account</Link>
            )}
          </p>
        </form>
      </main>
    </div>
  );
}
