/* eslint-disable @next/next/no-img-element -- The logo is a local SVG export from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { api_request } from "@/lib/api";
import type { OnboardingData } from "@/lib/api_types";
import { address_suffix } from "@/lib/tenant";
import { role_from_label, role_labels } from "@/lib/team_roles";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clear_onboarding_error,
  finish_onboarding,
  load_onboarding,
  save_company,
  save_invites,
  save_workspace,
  upload_company_logo,
} from "@/store/onboarding_slice";
import styles from "./page.module.css";
import { run_in_background } from "@/lib/background";

type Step = 1 | 2 | 3 | 4;
type SelectOption = { label: string; value: string };
type IconName =
  | "arrow-right"
  | "building"
  | "camera"
  | "check"
  | "check-circle"
  | "chevron-down"
  | "chevron-right"
  | "contract"
  | "lock"
  | "plus"
  | "shield"
  | "upload"
  | "users"
  | "x";

const steps = [
  { number: 1, label: "Company profile" },
  { number: 2, label: "Workspace" },
  { number: 3, label: "Invite team" },
] as const;

const iconPaths: Record<IconName, ReactNode> = {
  "arrow-right": <path d="M4 12h15m-5-5 5 5-5 5" />,
  building: <path d="M5 20V6.5L12 3l7 3.5V20M8 9h1m3 0h1m3 0h1M8 13h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  camera: <path d="M4 7h3l1.3-2h7.4L17 7h3v11H4V7Zm4 5.5A4 4 0 1 0 16 12.5a4 4 0 0 0-8 0Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "check-circle": <path d="m7 12 3 3 7-7M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  lock: <path d="M6 10h12v10H6V10Zm3 0V7a3 3 0 0 1 6 0v3m-3 4v2" />,
  plus: <path d="M12 5v14M5 12h14" />,
  shield: <path d="m12 3 7 3v5c0 4.4-2.8 8.1-7 10-4.2-1.9-7-5.6-7-10V6l7-3Zm-3 9 2 2 4-4" />,
  upload: <path d="M12 16V4m0 0L8 8m4-4 4 4M5 14v5h14v-5" />,
  users: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  x: <path d="m7 7 10 10M17 7 7 17" />,
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Stepper({ step, onStepClick }: { step: Step; onStepClick: (value: Step) => void }) {
  return (
    <nav className={styles.stepper} aria-label="Onboarding progress">
      {steps.map((item, index) => {
        const complete = step > item.number;
        const current = step === item.number;
        return (
          <div className={styles.stepGroup} key={item.label}>
            <button
              className={`${styles.stepItem} ${current ? styles.stepCurrent : ""} ${complete ? styles.stepComplete : ""}`}
              type="button"
              onClick={() => (complete || current ? onStepClick(item.number) : undefined)}
              aria-current={current ? "step" : undefined}
              aria-label={`${item.label}, step ${item.number}${complete ? ", complete" : current ? ", current" : ""}`}
            >
              <span className={styles.stepNumber}>{complete ? <Icon name="check" size={14} /> : item.number}</span>
              <span>{item.label}</span>
            </button>
            {index < steps.length - 1 ? (
              <span className={`${styles.stepLine} ${complete ? styles.stepLineComplete : ""}`} aria-hidden="true" />
            ) : null}
          </div>
        );
      })}
      <div className={styles.mobileStepMeta}>
        <span>{steps[step - 1].label}</span>
        <span>Step {step} of 3</span>
      </div>
      <div className={styles.mobileStepBars} aria-hidden="true">
        {steps.map((item) => (
          <span className={step >= item.number ? styles.mobileStepBarComplete : ""} key={item.label} />
        ))}
      </div>
    </nav>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <small className={styles.fieldError} id={`${id}-error`}>
      {error}
    </small>
  ) : null;
}

function SelectField({
  label,
  value,
  onChange,
  options,
  id,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  id: string;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const labelId = `${id}-label`;
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (fieldRef.current && !fieldRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const chooseOption = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div className={`${styles.field} ${styles.customSelect}`} ref={fieldRef}>
      <span id={labelId}>{label}</span>
      <button
        className={`${styles.selectButton} ${open ? styles.selectButtonOpen : ""} ${error ? styles.inputInvalid : ""}`}
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-label={`${label}: ${selectedOption?.label ?? "Select an option"}`}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
          if (event.key === "Escape") {
            setOpen(false);
          }
        }}
      >
        <span className={!selectedOption?.value ? styles.selectPlaceholder : ""}>{selectedOption?.label ?? "Select an option"}</span>
        <Icon name="chevron-down" size={18} />
      </button>
      {open ? (
        <div className={styles.selectMenu} role="listbox" aria-labelledby={labelId}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                className={`${styles.selectOption} ${selected ? styles.selectOptionSelected : ""}`}
                key={`${id}-${option.value || "empty"}`}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => chooseOption(option.value)}
              >
                <span>{option.label}</span>
                {selected ? <Icon name="check" size={16} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
      <FieldError id={id} error={error} />
    </div>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  placeholder,
  optional = false,
  type = "text",
  note,
  mobileNote,
  className,
  error,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  optional?: boolean;
  type?: string;
  note?: string;
  mobileNote?: string;
  className?: string;
  error?: string;
}) {
  return (
    <label className={`${styles.field} ${className ?? ""}`} htmlFor={id}>
      <span>
        {label}
        {optional ? <em> (optional)</em> : null}
      </span>
      <input
        className={error ? styles.inputInvalid : undefined}
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <FieldError id={id} error={error} />
      {!error && note ? <small className={mobileNote ? styles.desktopNote : undefined}>{note}</small> : null}
      {!error && mobileNote ? <small className={styles.mobileNote}>{mobileNote}</small> : null}
    </label>
  );
}

type FieldErrors = Record<string, string>;

const email_pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const slug_pattern = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;
const logo_types = ["image/png", "image/svg+xml"];
const max_logo_bytes = 2 * 1024 * 1024;

function required_error(value: string, message: string, max: number, label: string) {
  if (!value.trim()) return message;
  if (value.trim().length > max) return `${label} must be ${max} characters or fewer.`;
  return "";
}

const server_error_fields: Partial<Record<Step, [RegExp, string][]>> = {
  1: [
    [/companies house/i, "company-number"],
    [/company name/i, "company-name"],
    [/company size/i, "company-size"],
    [/sector/i, "main-sector"],
    [/phone/i, "phone"],
    [/address/i, "registered-address"],
    [/logo/i, "company-logo"],
  ],
  2: [
    [/workspace address|slug/i, "workspace-address"],
    [/workspace name/i, "workspace-name"],
  ],
};

/** The API only returns a message, so match it to the field on the current step it is about. */
function field_for_server_error(step: Step, message: string) {
  return server_error_fields[step]?.find(([pattern]) => pattern.test(message))?.[1] ?? null;
}

function drop_empty(errors: FieldErrors): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

const step_by_server_step: Record<OnboardingData["onboarding_step"], Step> = {
  authenticator: 1,
  company: 1,
  workspace: 2,
  invites: 3,
  complete: 4,
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export default function OnboardingPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const is_hydrated = useAppSelector((state) => state.auth.hydrated);
  const session_token = useAppSelector((state) => state.auth.token);
  const needs_authenticator = useAppSelector((state) => Boolean(state.auth.user && !state.auth.user.authenticator_enabled));
  const onboarding_data = useAppSelector((state) => state.onboarding.data);
  const load_error = useAppSelector((state) => (state.onboarding.load_status === "failed" ? state.onboarding.error : null));

  useEffect(() => {
    if (!is_hydrated) return;
    if (!session_token) {
      router.replace("/signup");
      return;
    }
    if (needs_authenticator) {
      router.replace("/authenticator?mode=setup");
      return;
    }
    run_in_background(dispatch(load_onboarding()));
  }, [is_hydrated, session_token, needs_authenticator, dispatch, router]);

  if (!onboarding_data) {
    return (
      <main className={styles.page}>
        <p className={styles.loadingNote} role="status">
          {load_error ?? "Loading your workspace…"}
        </p>
      </main>
    );
  }

  return <OnboardingForm data={onboarding_data} />;
}

function OnboardingForm({ data }: { data: OnboardingData }) {
  const dispatch = useAppDispatch();
  const is_saving = useAppSelector((state) => state.onboarding.saving);
  const save_error = useAppSelector((state) => state.onboarding.error);
  const [form_message, set_form_message] = useState("");
  const [field_errors, set_field_errors] = useState<FieldErrors>({});
  const message_ref = useRef<HTMLParagraphElement>(null);
  const submitting_ref = useRef(false);
  const [submitting, set_submitting] = useState(false);
  const busy = is_saving || submitting;
  const reached_step = step_by_server_step[data.onboarding_step];
  const [step, setStep] = useState<Step>(() => {
    const url_step = Number(new URLSearchParams(window.location.search).get("step"));
    return url_step >= 1 && url_step < reached_step ? (url_step as Step) : reached_step;
  });
  const [companyName, setCompanyName] = useState(data.company?.company_name ?? "");
  const [companyNumber, setCompanyNumber] = useState(data.company?.company_number ?? "");
  const [companySize, setCompanySize] = useState(data.company?.company_size ?? "");
  const [sector, setSector] = useState(data.company?.sector ?? "");
  const [phone, setPhone] = useState(data.company?.phone ?? "");
  const [address, setAddress] = useState(data.company?.registered_address ?? "");
  const [logoName, setLogoName] = useState("");
  const [logoUrl, setLogoUrl] = useState(data.company?.company_logo_url ?? "");
  const [logoUploading, setLogoUploading] = useState(false);
  const [workspaceName, setWorkspaceName] = useState(data.workspace?.workspace_name ?? data.company?.company_name ?? "");
  const [workspaceSlug, setWorkspaceSlug] = useState(data.workspace?.workspace_slug ?? slugify(data.company?.company_name ?? ""));
  const [region, setRegion] = useState(data.workspace?.data_region ?? "United Kingdom (London)");
  const [period, setPeriod] = useState(data.workspace?.reporting_period ?? "Monthly");
  const [invites, setInvites] = useState(() =>
    data.invites.length
      ? data.invites.map((invite, index) => ({ id: index + 1, email: invite.email, role: role_labels[invite.role] }))
      : [{ id: 1, email: "", role: "" }],
  );
  const [newInviteEmail, setNewInviteEmail] = useState("");
  const [newInviteRole, setNewInviteRole] = useState("Operative");

  useEffect(() => {
    if (form_message) message_ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [form_message]);

  const clear_field_error = (id: string) => {
    set_field_errors((current) => {
      if (!current[id]) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const with_clear = (id: string, setter: (value: string) => void) => (value: string) => {
    setter(value);
    clear_field_error(id);
  };

  /** Shows the errors next to their fields and moves the user to the first one. Returns true when the step is valid. */
  const apply_field_errors = (errors: FieldErrors) => {
    set_field_errors(errors);
    const first_id = Object.keys(errors)[0];
    if (!first_id) return true;
    window.requestAnimationFrame(() => {
      const element = document.getElementById(first_id);
      element?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      element?.focus({ preventScroll: true });
    });
    return false;
  };

  useEffect(() => {
    if (save_error) message_ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [save_error]);

  /** Moves a server error onto its field when the message names one; otherwise it stays in the message box. */
  const show_server_error = (message: string | undefined) => {
    const field_id = message ? field_for_server_error(step, message) : null;
    if (!message || !field_id) return;
    dispatch(clear_onboarding_error());
    apply_field_errors({ [field_id]: message });
  };

  const show_logo_error = (message: string) => set_field_errors((current) => ({ ...current, "company-logo": message }));

  const upload_logo = async (file: File | undefined) => {
    if (!file) return;
    clear_field_error("company-logo");
    if (!logo_types.includes(file.type)) return show_logo_error("Choose a PNG or SVG file.");
    if (file.size > max_logo_bytes) return show_logo_error("The logo must be 2 MB or smaller.");
    setLogoUploading(true);
    const result = await dispatch(upload_company_logo(file));
    setLogoUploading(false);
    if (upload_company_logo.fulfilled.match(result)) {
      setLogoUrl(result.payload);
      setLogoName(file.name);
    } else {
      show_logo_error(result.payload ?? "Could not upload the logo. Try again.");
    }
  };

  const validate_company = () =>
    apply_field_errors(
      drop_empty({
        "company-name": required_error(companyName, "Company name is required.", 200, "Company name"),
        "company-number": companyNumber.trim().length > 20 ? "Companies House number must be 20 characters or fewer." : "",
        "company-size": companySize ? "" : "Choose a company size.",
        "main-sector": sector ? "" : "Choose a main sector.",
        phone: phone.trim().length > 30 ? "Phone must be 30 characters or fewer." : "",
        "registered-address": required_error(address, "Registered address is required.", 300, "Registered address"),
      }),
    );

  const validate_workspace = () =>
    apply_field_errors(
      drop_empty({
        "workspace-name": required_error(workspaceName, "Workspace name is required.", 120, "Workspace name"),
        "workspace-address": !workspaceSlug.trim()
          ? "Workspace address is required."
          : slug_pattern.test(workspaceSlug.trim())
            ? ""
            : "Use 3–40 characters: letters, numbers and hyphens only.",
      }),
    );

  const validate_invites = () => {
    const errors: FieldErrors = {};
    for (const invite of invites) {
      if (!invite.email.trim()) continue;
      if (!email_pattern.test(invite.email.trim())) errors[`invite-email-${invite.id}`] = "Enter a valid email address.";
      if (!invite.role) errors[`invite-role-${invite.id}`] = "Choose a role.";
    }
    return apply_field_errors(errors);
  };

  const goToStep = (nextStep: Step) => {
    set_form_message("");
    set_field_errors({});
    dispatch(clear_onboarding_error());
    setStep(nextStep);
    window.history.replaceState({}, "", `/admin/onboarding?step=${nextStep}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateInvite = (id: number, field: "email" | "role", value: string) => {
    setInvites((current) => current.map((invite) => (invite.id === id ? { ...invite, [field]: value } : invite)));
    clear_field_error(`invite-${field}-${id}`);
  };

  const addInvite = () => {
    setInvites((current) => [...current, { id: Date.now(), email: "", role: "" }]);
  };

  const addMobileInvite = () => {
    if (!newInviteEmail.trim()) return;
    setInvites((current) => [...current, { id: Date.now(), email: newInviteEmail.trim(), role: newInviteRole }]);
    setNewInviteEmail("");
  };

  const removeInvite = (id: number) => {
    setInvites((current) => current.filter((invite) => invite.id !== id));
  };

  const inviteCount = useMemo(() => invites.filter((invite) => invite.email.trim()).length, [invites]);

  const finish_setup = async () => {
    const result = await dispatch(finish_onboarding());
    if (finish_onboarding.fulfilled.match(result)) goToStep(4);
  };

  const submit_invites = async () => {
    if (!validate_invites()) return;
    const filled_invites = invites.filter((invite) => invite.email.trim());
    if (filled_invites.length) {
      const result = await dispatch(
        save_invites(
          filled_invites.map((invite) => ({
            email: invite.email.trim(),
            role: role_from_label(invite.role),
          })),
        ),
      );
      if (!save_invites.fulfilled.match(result)) return;
    }
    await finish_setup();
  };

  const handleStepSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The button only disables after a re-render, so a fast double click could otherwise submit twice.
    if (submitting_ref.current) return;
    submitting_ref.current = true;
    set_submitting(true);
    try {
      await submit_step();
    } finally {
      submitting_ref.current = false;
      set_submitting(false);
    }
  };

  const submit_step = async () => {
    set_form_message("");
    if (step === 1) {
      if (logoUploading || !validate_company()) return;
      const result = await dispatch(
        save_company({
          company_name: companyName.trim(),
          company_number: companyNumber.trim(),
          company_size: companySize,
          sector,
          phone: phone.trim(),
          registered_address: address.trim(),
          company_logo_url: logoUrl,
        }),
      );
      if (save_company.fulfilled.match(result)) {
        setWorkspaceName((current) => current || companyName.trim());
        setWorkspaceSlug((current) => current || slugify(companyName));
        goToStep(2);
      } else {
        show_server_error(result.payload);
      }
    }
    if (step === 2) {
      if (!validate_workspace()) return;
      const result = await dispatch(
        save_workspace({
          workspace_name: workspaceName.trim(),
          workspace_slug: workspaceSlug.trim(),
          data_region: region,
          reporting_period: period,
        }),
      );
      if (save_workspace.fulfilled.match(result)) goToStep(3);
      else show_server_error(result.payload);
    }
    if (step === 3) await submit_invites();
  };

  return (
    <main className={styles.page}>
      {step === 4 ? <Celebration /> : null}
      <header className={styles.topBar}>
        <Link className={styles.logo} href="/" aria-label="PureHive ESG home">
          <img src="/assets/signup/logo-mark.svg" alt="" />
          <span>PureHive ESG</span>
        </Link>
        <div className={styles.privateWorkspace}>
          <Icon name="lock" size={16} />
          <span>Private company workspace</span>
        </div>
      </header>

      {step !== 4 ? (
        <header className={styles.mobileOnboardingHeader}>
          <button className={styles.mobileBackButton} type="button" aria-label="Go back" onClick={() => window.history.back()}>
            <img src="/assets/signup/chevron-left.svg" alt="" />
          </button>
          <span>Set up workspace</span>
        </header>
      ) : null}

      {step === 4 ? (
        <ReadyScreen company_name={data.company?.company_name ?? "Your workspace"} invite_count={data.invites.length} />
      ) : (
        <div className={styles.content}>
          <Stepper step={step} onStepClick={goToStep} />
          <form
            className={styles.card}
            onSubmit={(event) => {
              run_in_background(handleStepSubmit(event));
            }}
          >
            <fieldset className={styles.formFieldset} disabled={busy}>
              {step === 1 ? (
                <CompanyProfile
                  companyName={companyName}
                  companyNumber={companyNumber}
                  companySize={companySize}
                  sector={sector}
                  phone={phone}
                  address={address}
                  logoName={logoName}
                  logoUrl={logoUrl}
                  logoUploading={logoUploading}
                  busy={busy || logoUploading}
                  errors={field_errors}
                  onCompanyName={with_clear("company-name", setCompanyName)}
                  onCompanyNumber={with_clear("company-number", setCompanyNumber)}
                  onCompanySize={with_clear("company-size", setCompanySize)}
                  onSector={with_clear("main-sector", setSector)}
                  onPhone={with_clear("phone", setPhone)}
                  onAddress={with_clear("registered-address", setAddress)}
                  onLogo={(file) => run_in_background(upload_logo(file))}
                />
              ) : null}
              {step === 2 ? (
                <Workspace
                  workspaceName={workspaceName}
                  workspaceSlug={workspaceSlug}
                  savedSlug={data.workspace?.workspace_slug ?? ""}
                  region={region}
                  period={period}
                  busy={busy}
                  errors={field_errors}
                  onWorkspaceName={with_clear("workspace-name", setWorkspaceName)}
                  onWorkspaceSlug={with_clear("workspace-address", (value) =>
                    setWorkspaceSlug(
                      value
                        .toLowerCase()
                        .replace(/\s+/g, "-")
                        .replace(/[^a-z0-9-]/g, ""),
                    ),
                  )}
                  onRegion={setRegion}
                  onPeriod={setPeriod}
                  onBack={() => goToStep(1)}
                />
              ) : null}
              {step === 3 ? (
                <InviteTeam
                  invites={invites}
                  busy={busy}
                  errors={field_errors}
                  inviteCount={inviteCount}
                  onInvite={updateInvite}
                  onAdd={addInvite}
                  onRemove={removeInvite}
                  onSkip={() => run_in_background(finish_setup())}
                  newInviteEmail={newInviteEmail}
                  newInviteRole={newInviteRole}
                  onNewInviteEmail={setNewInviteEmail}
                  onNewInviteRole={setNewInviteRole}
                  onAddMobile={addMobileInvite}
                />
              ) : null}
            </fieldset>
            {form_message || save_error ? (
              <p className={styles.formMessage} ref={message_ref} role="alert">
                {form_message || save_error}
              </p>
            ) : null}
          </form>
        </div>
      )}
    </main>
  );
}

function CompanyProfile({
  companyName,
  companyNumber,
  companySize,
  sector,
  phone,
  address,
  logoName,
  logoUrl,
  logoUploading,
  busy,
  errors,
  onCompanyName,
  onCompanyNumber,
  onCompanySize,
  onSector,
  onPhone,
  onAddress,
  onLogo,
}: {
  companyName: string;
  companyNumber: string;
  companySize: string;
  sector: string;
  phone: string;
  address: string;
  logoName: string;
  logoUrl: string;
  logoUploading: boolean;
  busy: boolean;
  errors: FieldErrors;
  onCompanyName: (value: string) => void;
  onCompanyNumber: (value: string) => void;
  onCompanySize: (value: string) => void;
  onSector: (value: string) => void;
  onPhone: (value: string) => void;
  onAddress: (value: string) => void;
  onLogo: (file: File | undefined) => void;
}) {
  return (
    <>
      <div className={styles.cardHeader}>
        <h1>Tell us about your company</h1>
        <p>
          <span className={styles.desktopOnlyCopy}>This appears on your client reports. You can change it later in Settings.</span>
          <span className={styles.mobileOnlyCopy}>Appears on your client reports.</span>
        </p>
      </div>
      <div className={styles.formBody}>
        <Field label="Company name" id="company-name" value={companyName} onChange={onCompanyName} error={errors["company-name"]} />
        <div className={styles.fieldRow}>
          <Field
            className={styles.desktopOnlyField}
            label="Companies House number"
            id="company-number"
            value={companyNumber}
            onChange={onCompanyNumber}
            optional
            error={errors["company-number"]}
          />
          <SelectField
            label="Company size"
            id="company-size"
            value={companySize}
            onChange={onCompanySize}
            error={errors["company-size"]}
            options={["1–10 staff", "11–50 staff", "51–250 staff", "250+ staff"].map((option) => ({ label: option, value: option }))}
          />
        </div>
        <div className={styles.fieldRow}>
          <SelectField
            label="Main sector"
            id="main-sector"
            value={sector}
            onChange={onSector}
            error={errors["main-sector"]}
            options={["Commercial & office cleaning", "Healthcare cleaning", "Education cleaning", "Facilities management"].map(
              (option) => ({ label: option, value: option }),
            )}
          />
          <Field
            className={styles.desktopOnlyField}
            label="Phone"
            id="phone"
            value={phone}
            onChange={onPhone}
            type="tel"
            error={errors.phone}
          />
        </div>
        <Field
          label="Registered address"
          id="registered-address"
          value={address}
          onChange={onAddress}
          error={errors["registered-address"]}
        />
        <div className={styles.logoUpload}>
          <div className={styles.uploadIcon}>{logoUrl ? <img src={logoUrl} alt="Company logo" /> : <Icon name="upload" size={22} />}</div>
          <div className={styles.uploadCopy}>
            <strong>Company logo (optional)</strong>
            {errors["company-logo"] ? (
              <FieldError id="company-logo" error={errors["company-logo"]} />
            ) : (
              <span role="status">
                {logoUploading
                  ? "Uploading…"
                  : logoName || (logoUrl ? "Logo uploaded." : "Shown on client evidence reports. PNG or SVG, up to 2 MB.")}
              </span>
            )}
          </div>
          <label className={styles.uploadButton} htmlFor="company-logo">
            {logoUrl ? "Replace" : "Upload"}
            <input
              id="company-logo"
              type="file"
              accept="image/png,image/svg+xml"
              disabled={logoUploading}
              aria-describedby={errors["company-logo"] ? "company-logo-error" : undefined}
              onChange={(event) => {
                onLogo(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
      </div>
      <Footer stepLabel="Step 1 of 3" action="Continue" busy={busy} />
    </>
  );
}

type SlugState = { slug: string; status: "ok" | "taken"; reason: string | null };

/** Asks the server, a moment after typing stops, whether a workspace address is free. Returns nothing for an address that was already saved. */
function useSlugCheck(slug: string, saved_slug: string): SlugState | null {
  const [result, setResult] = useState<SlugState | null>(null);
  const checkable = slug.length >= 3 && slug !== saved_slug && /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug);
  useEffect(() => {
    if (!checkable) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api_request<{ available: boolean; reason: string | null }>(`/api/workspaces/availability?slug=${encodeURIComponent(slug)}`, {
        workspace_id: null,
      })
        .then((data) => {
          if (!cancelled) setResult({ slug, status: data.available ? "ok" : "taken", reason: data.reason });
        })
        .catch(() => undefined);
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [slug, checkable]);
  return checkable && result?.slug === slug ? result : null;
}

function Workspace({
  workspaceName,
  workspaceSlug,
  savedSlug,
  region,
  period,
  busy,
  errors,
  onWorkspaceName,
  onWorkspaceSlug,
  onRegion,
  onPeriod,
  onBack,
}: {
  workspaceName: string;
  workspaceSlug: string;
  savedSlug: string;
  region: string;
  period: string;
  busy: boolean;
  errors: FieldErrors;
  onWorkspaceName: (value: string) => void;
  onWorkspaceSlug: (value: string) => void;
  onRegion: (value: string) => void;
  onPeriod: (value: string) => void;
  onBack: () => void;
}) {
  const slug_check = useSlugCheck(workspaceSlug, savedSlug);
  const suffix = address_suffix();
  return (
    <>
      <div className={styles.cardHeader}>
        <h1>Create your workspace</h1>
        <p>
          <span className={styles.desktopOnlyCopy}>
            A workspace holds your sites, contracts, evidence and reports. One workspace per company.
          </span>
          <span className={styles.mobileOnlyCopy}>One private workspace per company.</span>
        </p>
      </div>
      <div className={styles.formBody}>
        <Field
          label="Workspace name"
          id="workspace-name"
          value={workspaceName}
          onChange={onWorkspaceName}
          error={errors["workspace-name"]}
        />
        <Field
          label="Workspace address"
          id="workspace-address"
          value={workspaceSlug}
          onChange={onWorkspaceSlug}
          error={
            errors["workspace-address"] ??
            (slug_check?.status === "taken" ? (slug_check.reason ?? "That address is not available.") : undefined)
          }
          note={
            slug_check?.status === "ok"
              ? `✓ ${workspaceSlug}${suffix} is available. Your team signs in there.`
              : `Your team signs in at ${workspaceSlug || "workspace"}${suffix}`
          }
          mobileNote={`${workspaceSlug || "workspace"}${suffix}`}
        />
        <SelectField
          label="Data storage region"
          id="storage-region"
          value={region}
          onChange={onRegion}
          options={["United Kingdom (London)", "European Union (Dublin)"].map((option) => ({ label: option, value: option }))}
        />
        <div className={styles.periodField}>
          <span>Default reporting period</span>
          <div className={styles.periodOptions}>
            {["Weekly", "Monthly", "Custom"].map((option) => (
              <button
                key={option}
                className={`${styles.periodButton} ${period === option ? styles.periodSelected : ""}`}
                type="button"
                onClick={() => onPeriod(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.privacyNote}>
          <span className={styles.privacyIcon}>
            <Icon name="shield" size={18} />
          </span>
          <div>
            <strong>Your workspace is private</strong>
            <p>
              Only people you invite can see its sites, contracts and evidence. Other companies on PureHive can never access your records.
            </p>
          </div>
        </div>
      </div>
      <Footer stepLabel="Step 2 of 3" action="Create workspace" busy={busy} onBack={onBack} />
    </>
  );
}

function InviteTeam({
  invites,
  busy,
  errors,
  inviteCount,
  onInvite,
  onAdd,
  onRemove,
  onSkip,
  newInviteEmail,
  newInviteRole,
  onNewInviteEmail,
  onNewInviteRole,
  onAddMobile,
}: {
  invites: { id: number; email: string; role: string }[];
  busy: boolean;
  errors: FieldErrors;
  inviteCount: number;
  onInvite: (id: number, field: "email" | "role", value: string) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
  onSkip: () => void;
  newInviteEmail: string;
  newInviteRole: string;
  onNewInviteEmail: (value: string) => void;
  onNewInviteRole: (value: string) => void;
  onAddMobile: () => void;
}) {
  return (
    <>
      <div className={styles.cardHeader}>
        <h1>Invite your team</h1>
        <p>
          <span className={styles.desktopOnlyCopy}>
            Operatives get a text-friendly invite link to set up their account. You can add more people any time.
          </span>
          <span className={styles.mobileOnlyCopy}>Operatives get a text-friendly link to set up the app.</span>
        </p>
      </div>
      <div className={styles.formBody}>
        <div className={styles.roleGuide}>
          <RoleCard icon="shield" title="Admin" copy="Manages company, sites, contracts, users and reports." />
          <RoleCard icon="check-circle" title="Supervisor" copy="Assigns issues and verifies evidence for their sites." />
          <RoleCard icon="camera" title="Operative" copy="Records work and uploads evidence from their phone." />
        </div>
        <div className={styles.invites}>
          {invites.map((invite) => (
            <div className={styles.inviteRow} key={invite.id}>
              <label className={`${styles.field} ${styles.emailField}`} htmlFor={`invite-email-${invite.id}`}>
                <span>Email</span>
                <input
                  className={errors[`invite-email-${invite.id}`] ? styles.inputInvalid : undefined}
                  id={`invite-email-${invite.id}`}
                  type="email"
                  value={invite.email}
                  placeholder="name@company.co.uk"
                  aria-invalid={errors[`invite-email-${invite.id}`] ? true : undefined}
                  aria-describedby={errors[`invite-email-${invite.id}`] ? `invite-email-${invite.id}-error` : undefined}
                  onChange={(event) => onInvite(invite.id, "email", event.target.value)}
                />
                <FieldError id={`invite-email-${invite.id}`} error={errors[`invite-email-${invite.id}`]} />
              </label>
              <SelectField
                label="Role"
                id={`invite-role-${invite.id}`}
                value={invite.role}
                error={errors[`invite-role-${invite.id}`]}
                onChange={(value) => onInvite(invite.id, "role", value)}
                options={[
                  { label: "Select role", value: "" },
                  { label: "Admin", value: "Admin" },
                  { label: "Supervisor", value: "Supervisor" },
                  { label: "Operative", value: "Operative" },
                ]}
              />
              <button className={styles.removeButton} type="button" onClick={() => onRemove(invite.id)} aria-label="Remove invite">
                <Icon name="x" size={18} />
              </button>
            </div>
          ))}
        </div>
        <button className={styles.addButton} type="button" onClick={onAdd}>
          <Icon name="plus" size={17} />
          Add another person
        </button>
        <div className={styles.mobileInviteList}>
          {invites
            .filter((invite) => invite.email.trim())
            .map((invite) => {
              const initials = invite.email
                .split("@")[0]
                .split(/[._-]/)
                .filter(Boolean)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <div className={styles.mobileInviteRow} key={`mobile-${invite.id}`}>
                  <span className={styles.mobileInviteAvatar}>{initials}</span>
                  <span className={styles.mobileInviteCopy}>
                    <strong>{invite.email}</strong>
                    <small>{invite.role || "Select role"}</small>
                  </span>
                  <button
                    className={styles.mobileInviteRemove}
                    type="button"
                    aria-label={`Remove ${invite.email}`}
                    onClick={() => onRemove(invite.id)}
                  >
                    <Icon name="x" size={18} />
                  </button>
                </div>
              );
            })}
          <div className={styles.mobileInviteComposer}>
            <label className={styles.field} htmlFor="mobile-invite-email">
              <span>Email</span>
              <input
                id="mobile-invite-email"
                type="email"
                value={newInviteEmail}
                placeholder="name@company.co.uk"
                onChange={(event) => onNewInviteEmail(event.target.value)}
              />
            </label>
            <div className={styles.mobileRoleOptions} role="group" aria-label="Invite role">
              {["Admin", "Supervisor", "Operative"].map((role) => (
                <button
                  className={newInviteRole === role ? styles.mobileRoleSelected : ""}
                  key={role}
                  type="button"
                  onClick={() => onNewInviteRole(role)}
                >
                  {role}
                </button>
              ))}
            </div>
            <button className={styles.mobileAddInvite} type="button" onClick={onAddMobile}>
              <Icon name="plus" size={17} />
              Add to list
            </button>
          </div>
        </div>
      </div>
      <Footer
        action={`Send ${inviteCount} invite${inviteCount === 1 ? "" : "s"}`}
        secondaryAction="Skip for now"
        busy={busy}
        onSecondary={onSkip}
      />
    </>
  );
}

function RoleCard({ icon, title, copy }: { icon: IconName; title: string; copy: string }) {
  return (
    <div className={styles.roleCard}>
      <span className={styles.roleIcon}>
        <Icon name={icon} size={18} />
      </span>
      <strong>{title}</strong>
      <p>{copy}</p>
    </div>
  );
}

function Footer({
  stepLabel,
  action,
  busy = false,
  onBack,
  secondaryAction,
  onSecondary,
}: {
  stepLabel?: string;
  action: string;
  busy?: boolean;
  onBack?: () => void;
  secondaryAction?: string;
  onSecondary?: () => void;
}) {
  const secondaryButton = secondaryAction ? (
    <button className={styles.skipButton} type="button" disabled={busy} onClick={onSecondary}>
      {secondaryAction}
    </button>
  ) : null;

  return (
    <>
      <div className={styles.divider} />
      <div className={styles.cardFooter}>
        {stepLabel ? <span>{stepLabel}</span> : secondaryButton}
        <div className={styles.footerActions}>
          {onBack ? (
            <button className={styles.backButton} type="button" disabled={busy} onClick={onBack}>
              Back
            </button>
          ) : null}
          {stepLabel ? secondaryButton : null}
          <button className={styles.primaryButton} type="submit" disabled={busy} aria-busy={busy}>
            {action}
            {busy ? <span className={styles.buttonSpinner} aria-hidden="true" /> : <Icon name="arrow-right" size={18} />}
          </button>
        </div>
      </div>
    </>
  );
}

function ReadyScreen({ company_name, invite_count }: { company_name: string; invite_count: number }) {
  return (
    <section className={styles.readyScreen} aria-labelledby="ready-title">
      <div className={styles.readyIcon}>
        <Icon name="check" size={34} strokeWidth={2.2} />
      </div>
      <div className={styles.readyHeader}>
        <h1 id="ready-title">{company_name} is ready</h1>
        <p>Three quick steps and your team can start capturing evidence.</p>
      </div>
      <div className={styles.checklist}>
        <ReadyItem
          icon="users"
          title="Invite your team"
          copy={
            invite_count
              ? `${invite_count} ${invite_count === 1 ? "person" : "people"} invited by email`
              : "Add people any time from Team & roles"
          }
          done={invite_count > 0}
        />
        <ReadyItem
          icon="building"
          title="Add your first site"
          mobileTitle="Add your first site"
          copy="Buildings or locations you clean"
          mobileCopy="Buildings you clean"
        />
        <ReadyItem
          icon="contract"
          title="Add a contract and its requirements"
          mobileTitle="Add a contract"
          copy="e.g. Daily washroom inspection"
          mobileCopy="And its requirements"
        />
      </div>
      <Link className={styles.dashboardButton} href="/admin/dashboard">
        Go to dashboard
        <Icon name="arrow-right" size={18} />
      </Link>
    </section>
  );
}

function Celebration() {
  return (
    <div className={styles.celebration} aria-hidden="true">
      {Array.from({ length: 24 }, (_, index) => (
        <span className={styles.celebrationPiece} key={index} />
      ))}
    </div>
  );
}

function ReadyItem({
  icon,
  title,
  mobileTitle,
  copy,
  mobileCopy,
  done = false,
}: {
  icon: IconName;
  title: string;
  mobileTitle?: string;
  copy: string;
  mobileCopy?: string;
  done?: boolean;
}) {
  return (
    <div className={styles.readyItem}>
      <span className={`${styles.readyItemIcon} ${done ? styles.readyItemDone : ""}`}>
        <Icon name={icon} size={20} />
      </span>
      <span className={styles.readyItemCopy}>
        <strong className={styles.desktopReadyCopy}>{title}</strong>
        <strong className={styles.mobileReadyCopy}>{mobileTitle ?? title}</strong>
        <small className={styles.desktopReadyCopy}>{copy}</small>
        <small className={styles.mobileReadyCopy}>{mobileCopy ?? copy}</small>
      </span>
      {done ? (
        <span className={styles.doneBadge}>
          <span />
          Done
        </span>
      ) : (
        <Icon name="chevron-right" size={20} />
      )}
    </div>
  );
}
