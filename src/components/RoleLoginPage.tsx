"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthBrandPanel, { MobileAuthHeader } from "@/components/AuthBrandPanel";
import authStyles from "@/app/login/page.module.css";
import sharedStyles from "@/app/signup/page.module.css";

export type RoleLogin = "supervisor" | "operator";

const roleDetails: Record<RoleLogin, { name: string; email: string; invitePath: string }> = {
  supervisor: {
    name: "Tunde",
    email: "demo.supervisor@purehive.test",
    invitePath: "/supervisor",
  },
  operator: {
    name: "Joseph",
    email: "demo.operator@purehive.test",
    invitePath: "/operator",
  },
};

export default function RoleLoginPage({ role }: { role: RoleLogin }) {
  const router = useRouter();
  const [rememberMe, setRememberMe] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const details = roleDetails[role];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSigningIn(true);
    router.push(`/authenticator?mode=verify&name=${encodeURIComponent(details.name)}&role=${role}`);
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
            <label className={sharedStyles.field} htmlFor={`${role}-work-email`}>
              <span>Work email</span>
              <input
                id={`${role}-work-email`}
                name="email"
                type="email"
                placeholder="name@company.co.uk"
                defaultValue={details.email}
                autoComplete="email"
                required
              />
            </label>

            <label className={sharedStyles.field} htmlFor={`${role}-password`}>
              <span>Password</span>
              <input
                id={`${role}-password`}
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
            <label className={authStyles.rememberOption} htmlFor={`${role}-remember-me`}>
              <span className={authStyles.checkbox}>
                <input
                  id={`${role}-remember-me`}
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span className={authStyles.checkboxVisual} aria-hidden="true" />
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
            <span>Have an invite?</span>
            <Link href={details.invitePath}>Accept your invite</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
