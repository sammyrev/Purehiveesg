/* eslint-disable @next/next/no-img-element -- These are exact local SVG exports from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import authStyles from "./page.module.css";
import sharedStyles from "../signup/page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [rememberMe, setRememberMe] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSigningIn(true);
    router.push("/authenticator?mode=verify&name=Adaeze");
  };

  return (
    <div className={sharedStyles.page}>
      <AuthBrandPanel />

      <main className={sharedStyles.formArea}>
        <MobileAuthHeader />
        <form className={sharedStyles.form} onSubmit={handleSubmit}>
          <div className={sharedStyles.formHeader}>
            <h2>Welcome back</h2>
            <p>Log in to your company workspace.</p>
          </div>

          <div className={sharedStyles.fields}>
            <label className={sharedStyles.field} htmlFor="work-email">
              <span>Work email</span>
              <input
                id="work-email"
                name="email"
                type="email"
                placeholder="adaeze@brightwaycleaning.co.uk"
                defaultValue="demo.admin@purehive.test"
                autoComplete="email"
                required
              />
            </label>

            <label className={sharedStyles.field} htmlFor="password">
              <span>Password</span>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••••••"
                defaultValue="PureHiveDemo123!"
                autoComplete="current-password"
                required
              />
            </label>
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

          <button className={authStyles.loginButton} type="submit" disabled={signingIn}>
            {signingIn ? "Signing in…" : "Log in"}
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
