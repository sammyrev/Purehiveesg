"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { GlobalSearch } from "@/components/GlobalSearch";
import { MobileFooter } from "@/components/MobileFooter";
import { NotificationBell } from "@/components/NotificationBell";
import DemoSkeleton from "@/components/DemoSkeleton";
import { ApiError } from "@/lib/api";
import type { AuthUser } from "@/lib/api_types";
import { store_token } from "@/lib/session";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { session_started } from "@/store/auth_slice";
import { useAction, useResource } from "@/store/useResource";
import shell from "@/app/admin/dashboard/page.module.css";
import styles from "./SettingsPage.module.css";
import { open_intro } from "@/store/intro_slice";
import { run_in_background } from "@/lib/background";
import { on_submit } from "@/lib/background";

type Role = "admin" | "supervisor" | "operator";
type Kind = { key: string; group: string; label: string; description: string; enabled: boolean };
type SettingsData = {
  profile: { full_name: string; email: string; phone: string | null; role: Role };
  company: { company_name: string; can_edit: boolean };
  email_notifications: Kind[];
  always_sent: { label: string; description: string }[];
};
type Notice = { tone: "ok" | "error"; text: string } | null;

/** The message to show for a failed save. */
const failure_text = (error: unknown): string => (error instanceof ApiError ? error.message : "We couldn't save that. Please try again.");

/** A white card with a title, a line of help and the controls. */
function Card({ title, copy, children }: { title: string; copy: string; children: ReactNode }) {
  return (
    <section className={styles.card}>
      <header>
        <h2>{title}</h2>
        <p>{copy}</p>
      </header>
      {children}
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function Message({ notice }: { notice: Notice }) {
  return notice ? (
    <p className={notice.tone === "ok" ? styles.ok : styles.error} role={notice.tone === "ok" ? "status" : "alert"}>
      {notice.text}
    </p>
  ) : null;
}

/** The person's own name and phone number. The email is shown but cannot be changed here. */
function DetailsCard({ data, role }: { data: SettingsData; role: Role }) {
  const act = useAction();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const [name, set_name] = useState(data.profile.full_name);
  const [phone, set_phone] = useState(data.profile.phone ?? "");
  const [busy, set_busy] = useState(false);
  const [notice, set_notice] = useState<Notice>(null);
  const changed = name.trim() !== data.profile.full_name || phone.trim() !== (data.profile.phone ?? "");

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      set_notice({ tone: "error", text: "Enter your name." });
      return;
    }
    set_busy(true);
    set_notice(null);
    try {
      const result = await act<{ user: AuthUser }>({
        method: "PATCH",
        path: "/api/settings/profile",
        body: { full_name: name.trim(), phone: phone.trim() },
        invalidate: ["settings", "team", "audit"],
      });
      if (token) dispatch(session_started({ token, user: result.user }));
      set_notice({ tone: "ok", text: "Your details were saved." });
    } catch (error) {
      set_notice({ tone: "error", text: failure_text(error) });
    } finally {
      set_busy(false);
    }
  };

  return (
    <Card title="Your details" copy="How you appear to your team.">
      <form className={styles.form} onSubmit={on_submit(save)} noValidate>
        <div className={styles.row}>
          <Field label="Full name">
            <input value={name} maxLength={200} autoComplete="name" onChange={(event) => set_name(event.target.value)} />
          </Field>
          <Field label="Phone number" hint="Optional. Include the country code.">
            <input
              value={phone}
              type="tel"
              autoComplete="tel"
              placeholder="+44 7700 900123"
              onChange={(event) => set_phone(event.target.value)}
            />
          </Field>
        </div>
        <Field label="Email address" hint="This is what you sign in with. It can't be changed here.">
          <input value={data.profile.email} readOnly disabled />
        </Field>
        <div className={styles.rowEnd}>
          <span className={styles.rolePill}>{role === "admin" ? "Company admin" : role === "supervisor" ? "Supervisor" : "Operative"}</span>
          <Message notice={notice} />
          <button className={styles.primary} type="submit" disabled={busy || !changed}>
            {busy ? "Saving…" : "Save details"}
          </button>
        </div>
      </form>
    </Card>
  );
}

/** The business name. Only admins can change it; everyone else sees it. */
function BusinessCard({ data }: { data: SettingsData }) {
  const act = useAction();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const [name, set_name] = useState(data.company.company_name);
  const [busy, set_busy] = useState(false);
  const [notice, set_notice] = useState<Notice>(null);
  const editable = data.company.can_edit;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      set_notice({ tone: "error", text: "Enter the business name." });
      return;
    }
    set_busy(true);
    set_notice(null);
    try {
      const result = await act<{ user: AuthUser }>({
        method: "PATCH",
        path: "/api/settings/company",
        body: { company_name: name.trim() },
        invalidate: ["settings", "audit"],
      });
      if (token) dispatch(session_started({ token, user: result.user }));
      set_notice({ tone: "ok", text: "The business name was saved." });
    } catch (error) {
      set_notice({ tone: "error", text: failure_text(error) });
    } finally {
      set_busy(false);
    }
  };

  return (
    <Card
      title="Business"
      copy={
        editable
          ? "The name shown in the sidebar and on reports. Changes are recorded in the audit history."
          : "Only a company admin can change the business name."
      }
    >
      <form className={styles.form} onSubmit={on_submit(save)} noValidate>
        <Field label="Business name">
          <input
            value={name}
            maxLength={200}
            readOnly={!editable}
            disabled={!editable}
            onChange={(event) => set_name(event.target.value)}
          />
        </Field>
        {editable ? (
          <div className={styles.rowEnd}>
            <Message notice={notice} />
            <button className={styles.primary} type="submit" disabled={busy || name.trim() === data.company.company_name}>
              {busy ? "Saving…" : "Save business name"}
            </button>
          </div>
        ) : null}
      </form>
    </Card>
  );
}

/** Changing the password needs the current one. Other devices are signed out. */
function PasswordCard() {
  const act = useAction();
  const dispatch = useAppDispatch();
  const [current, set_current] = useState("");
  const [next, set_next] = useState("");
  const [again, set_again] = useState("");
  const [busy, set_busy] = useState(false);
  const [notice, set_notice] = useState<Notice>(null);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (next.length < 8 || !/\d/.test(next)) {
      set_notice({ tone: "error", text: "Use at least 8 characters, including a number." });
      return;
    }
    if (next !== again) {
      set_notice({ tone: "error", text: "The new passwords don't match." });
      return;
    }
    set_busy(true);
    set_notice(null);
    try {
      const result = await act<{ token: string; user: AuthUser }>({
        method: "POST",
        path: "/api/settings/password",
        body: { current_password: current, new_password: next, confirmation: again },
        invalidate: ["audit"],
      });
      store_token(result.token);
      dispatch(session_started({ token: result.token, user: result.user }));
      set_current("");
      set_next("");
      set_again("");
      set_notice({ tone: "ok", text: "Your password was changed. Any other devices were signed out." });
    } catch (error) {
      set_notice({ tone: "error", text: failure_text(error) });
    } finally {
      set_busy(false);
    }
  };

  return (
    <Card title="Password" copy="Choose a password you don't use anywhere else. Changing it signs you out of other devices.">
      <form className={styles.form} onSubmit={on_submit(save)} noValidate>
        <Field label="Current password">
          <input type="password" autoComplete="current-password" value={current} onChange={(event) => set_current(event.target.value)} />
        </Field>
        <div className={styles.row}>
          <Field label="New password" hint="At least 8 characters, with a number.">
            <input type="password" autoComplete="new-password" value={next} onChange={(event) => set_next(event.target.value)} />
          </Field>
          <Field label="Confirm new password">
            <input type="password" autoComplete="new-password" value={again} onChange={(event) => set_again(event.target.value)} />
          </Field>
        </div>
        <div className={styles.rowEnd}>
          <Message notice={notice} />
          <button className={styles.primary} type="submit" disabled={busy || !current || !next || !again}>
            {busy ? "Changing…" : "Change password"}
          </button>
        </div>
      </form>
    </Card>
  );
}

/** One on/off switch per email. A change is saved straight away and put back if it fails. */
function EmailCard({ data }: { data: SettingsData }) {
  const act = useAction();
  const [overrides, set_overrides] = useState<Record<string, boolean>>({});
  const [notice, set_notice] = useState<Notice>(null);
  const kinds = data.email_notifications;
  const groups = Array.from(new Set(kinds.map((kind) => kind.group)));
  const is_on = (kind: Kind) => overrides[kind.key] ?? kind.enabled;

  const toggle = async (kind: Kind) => {
    const turn_on = !is_on(kind);
    set_overrides((current) => ({ ...current, [kind.key]: turn_on }));
    set_notice(null);
    try {
      await act({
        method: "PUT",
        path: "/api/settings/email-notifications",
        body: { preferences: { [kind.key]: turn_on } },
        invalidate: ["settings", "audit"],
      });
      set_notice({ tone: "ok", text: `${kind.label} emails ${turn_on ? "on" : "off"}.` });
    } catch (error) {
      set_overrides((current) => ({ ...current, [kind.key]: !turn_on }));
      set_notice({ tone: "error", text: failure_text(error) });
    }
  };

  return (
    <Card
      title="Email notifications"
      copy="Choose which emails PureHive sends you. You'll still see these updates under the bell in the app."
    >
      <div aria-live="polite">
        <Message notice={notice} />
      </div>
      {groups.map((group) => (
        <div className={styles.group} key={group}>
          <h3>{group}</h3>
          {kinds
            .filter((kind) => kind.group === group)
            .map((kind) => (
              <div className={styles.switchRow} key={kind.key}>
                <span>
                  <strong>{kind.label}</strong>
                  <small>{kind.description}</small>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={is_on(kind)}
                  aria-label={kind.label}
                  className={`${styles.switch} ${is_on(kind) ? styles.switchOn : ""}`}
                  onClick={() => run_in_background(toggle(kind))}
                >
                  <i />
                </button>
              </div>
            ))}
        </div>
      ))}
      <div className={styles.group}>
        <h3>Always sent</h3>
        <p className={styles.alwaysCopy}>These protect your account or confirm something you just did, so they can&apos;t be turned off.</p>
        {data.always_sent.map((email) => (
          <div className={styles.switchRow} key={email.label}>
            <span>
              <strong>{email.label}</strong>
              <small>{email.description}</small>
            </span>
            <em className={styles.locked}>Always on</em>
          </div>
        ))}
      </div>
    </Card>
  );
}

/** A way back to the "How PureHive works" guide. */
function GuideCard() {
  const dispatch = useAppDispatch();
  return (
    <Card title="How PureHive works" copy="A short guide to what you can do in your role.">
      <div className={styles.guideRow}>
        <span>
          <strong>Show the guide again</strong>
          <small>Steps for getting started in your role.</small>
        </span>
        <button type="button" className={styles.link} onClick={() => dispatch(open_intro())}>
          Show guide
        </button>
      </div>
    </Card>
  );
}

/** The Settings page for every role: your details, the business, your password and your email choices. */
export function SettingsPage({ role }: { role: Role }) {
  const settings = useResource<SettingsData>("settings", "/api/settings");
  const data = settings.data;
  return (
    <main className={shell.page}>
      <AdminSidebar role={role} />
      <section className={shell.main}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Workspace / Settings</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          <div className={styles.pageHeader}>
            <h1>Settings</h1>
            <p>Your details, password and the emails you get.</p>
          </div>
          {!data && !settings.error ? <DemoSkeleton variant="list" /> : null}
          {settings.error && !data ? (
            <p className={styles.error} role="alert">
              We couldn&apos;t load your settings.{" "}
              <button type="button" className={styles.link} onClick={settings.reload}>
                Try again
              </button>
            </p>
          ) : null}
          {data ? (
            <div className={styles.stack}>
              <DetailsCard data={data} role={data.profile.role} />
              <BusinessCard data={data} />
              <GuideCard />
              <PasswordCard />
              <EmailCard data={data} />
            </div>
          ) : null}
        </div>
      </section>
      <MobileFooter role={role} />
    </main>
  );
}
