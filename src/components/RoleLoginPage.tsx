/* eslint-disable @next/next/no-img-element -- Local SVG checkbox asset from the signup design. */
"use client";

import Link from "next/link";
import { useState } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import { useLogin } from "@/store/use_login";
import authStyles from "@/app/login/page.module.css";
import sharedStyles from "@/app/signup/page.module.css";

export type RoleLogin = "supervisor" | "operator";

export default function RoleLoginPage({ role }: { role: RoleLogin }) {
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { submit_login, signing_in, error } = useLogin(role);

  return (
    <div className={sharedStyles.page}>
      <AuthBrandPanel />

      <main className={sharedStyles.formArea}>
        <MobileAuthHeader />
        <form className={sharedStyles.form} onSubmit={submit_login}>
          <div className={sharedStyles.formHeader}>
            <h2>Welcome back</h2>
            <p>Log in to your company workspace.</p>
          </div>

          <div className={sharedStyles.fields}>
            <label className={sharedStyles.field} htmlFor={`${role}-work-email`}>
              <span>Work email</span>
              <input
                id={`${role}-work-email`}
                name="email"
                type="email"
                placeholder="name@company.co.uk"
                autoComplete="email"
                required
              />
            </label>

            <label className={sharedStyles.field} htmlFor={`${role}-password`}>
              <span>Password</span>
              <input
                id={`${role}-password`}
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
            </label>

            <button
              className={sharedStyles.showPasswordsButton}
              type="button"
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? "Hide password" : "Show password"}
            </button>
          </div>

          <div className={authStyles.loginOptions}>
            <label className={authStyles.rememberOption} htmlFor={`${role}-remember-me`}>
              <span className={authStyles.checkbox}>
                <input
                  id={`${role}-remember-me`}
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

          {error ? <p className={authStyles.loginError} role="alert">{error}</p> : null}

          <button className={authStyles.loginButton} type="submit" disabled={signing_in}>
            {signing_in ? "Signing in…" : "Log in"}
          </button>
        </form>
      </main>
    </div>
  );
}
