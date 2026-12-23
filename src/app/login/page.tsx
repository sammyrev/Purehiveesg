/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { home_path_for } from "@/lib/home_path";
import { useAppSelector } from "@/store/hooks";
import { useLogin } from "@/store/use_login";
import authStyles from "./page.module.css";
import sharedStyles from "../signup/page.module.css";
import { on_submit } from "@/lib/background";

export default function LoginPage() {
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { submit_login, signing_in, error } = useLogin();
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
            <p>Log in to your company workspace.</p>
          </div>

          <div className={sharedStyles.fields}>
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
            <Link href="/signup">Create a company account</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
