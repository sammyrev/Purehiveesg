/* eslint-disable @next/next/no-img-element -- The logo is a local SVG export from the referenced Figma screen. */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import styles from "./page.module.css";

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
  users: <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />,
  x: <path d="m7 7 10 10M17 7 7 17" />,
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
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
              onClick={() => complete || current ? onStepClick(item.number as Step) : undefined}
              aria-current={current ? "step" : undefined}
              aria-label={`${item.label}, step ${item.number}${complete ? ", complete" : current ? ", current" : ""}`}
            >
              <span className={styles.stepNumber}>{complete ? <Icon name="check" size={14} /> : item.number}</span>
              <span>{item.label}</span>
            </button>
            {index < steps.length - 1 ? <span className={`${styles.stepLine} ${complete ? styles.stepLineComplete : ""}`} aria-hidden="true" /> : null}
          </div>
        );
      })}
      <div className={styles.mobileStepMeta}>
        <span>{steps[step - 1].label}</span>
        <span>Step {step} of 3</span>
      </div>
      <div className={styles.mobileStepBars} aria-hidden="true">
        {steps.map((item) => <span className={step >= item.number ? styles.mobileStepBarComplete : ""} key={item.label} />)}
      </div>
    </nav>
  );
}

function SelectField({ label, value, onChange, options, id }: { label: string; value: string; onChange: (value: string) => void; options: readonly SelectOption[]; id: string }) {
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
        className={`${styles.selectButton} ${open ? styles.selectButtonOpen : ""}`}
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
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
    </div>
  );
}

function Field({ label, id, value, onChange, placeholder, optional = false, type = "text", note, mobileNote, className }: { label: string; id: string; value: string; onChange: (value: string) => void; placeholder?: string; optional?: boolean; type?: string; note?: string; mobileNote?: string; className?: string }) {
  return (
    <label className={`${styles.field} ${className ?? ""}`} htmlFor={id}>
      <span>{label}{optional ? <em> (optional)</em> : null}</span>
      <input id={id} name={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {note ? <small className={mobileNote ? styles.desktopNote : undefined}>{note}</small> : null}
      {mobileNote ? <small className={styles.mobileNote}>{mobileNote}</small> : null}
    </label>
  );
}

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>(1);
  const [companyName, setCompanyName] = useState("Brightway Cleaning Ltd");
  const [companyNumber, setCompanyNumber] = useState("12345678");
  const [companySize, setCompanySize] = useState("11–50 staff");
  const [sector, setSector] = useState("Commercial & office cleaning");
  const [phone, setPhone] = useState("020 7946 0321");
  const [address, setAddress] = useState("14 Harbour Street, London SE1 9PG");
  const [logoName, setLogoName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("Brightway Cleaning");
  const [workspaceSlug, setWorkspaceSlug] = useState("brightway");
  const [region, setRegion] = useState("United Kingdom (London)");
  const [period, setPeriod] = useState("Monthly");
  const [invites, setInvites] = useState([
    { id: 1, email: "tunde.adeyemi@brightwaycleaning.co.uk", role: "Supervisor" },
    { id: 2, email: "j.bello@brightwaycleaning.co.uk", role: "Operative" },
  ]);
  const [newInviteEmail, setNewInviteEmail] = useState("");
  const [newInviteRole, setNewInviteRole] = useState("Operative");

  useEffect(() => {
    const urlStep = Number(new URLSearchParams(window.location.search).get("step"));
    if (urlStep < 1 || urlStep > 4 || urlStep === 1) {
      return;
    }

    const frame = window.requestAnimationFrame(() => setStep(urlStep as Step));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const goToStep = (nextStep: Step) => {
    setStep(nextStep);
    window.history.replaceState({}, "", `/admin/onboarding?step=${nextStep}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateInvite = (id: number, field: "email" | "role", value: string) => {
    setInvites((current) => current.map((invite) => (invite.id === id ? { ...invite, [field]: value } : invite)));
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

  const handleStepSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === 1) goToStep(2);
    if (step === 2) goToStep(3);
    if (step === 3) goToStep(4);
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
        <ReadyScreen />
      ) : (
        <div className={styles.content}>
          <Stepper step={step} onStepClick={goToStep} />
          <form className={styles.card} onSubmit={handleStepSubmit}>
            {step === 1 ? (
              <CompanyProfile
                companyName={companyName}
                companyNumber={companyNumber}
                companySize={companySize}
                sector={sector}
                phone={phone}
                address={address}
                logoName={logoName}
                onCompanyName={setCompanyName}
                onCompanyNumber={setCompanyNumber}
                onCompanySize={setCompanySize}
                onSector={setSector}
                onPhone={setPhone}
                onAddress={setAddress}
                onLogo={(file) => setLogoName(file?.name ?? "")}
              />
            ) : null}
            {step === 2 ? (
              <Workspace
                workspaceName={workspaceName}
                workspaceSlug={workspaceSlug}
                region={region}
                period={period}
                onWorkspaceName={setWorkspaceName}
                onWorkspaceSlug={(value) => setWorkspaceSlug(value.toLowerCase().replace(/\s+/g, "-"))}
                onRegion={setRegion}
                onPeriod={setPeriod}
                onBack={() => goToStep(1)}
              />
            ) : null}
            {step === 3 ? (
              <InviteTeam
                invites={invites}
                inviteCount={inviteCount}
                onInvite={updateInvite}
                onAdd={addInvite}
                onRemove={removeInvite}
                onSkip={() => goToStep(4)}
                newInviteEmail={newInviteEmail}
                newInviteRole={newInviteRole}
                onNewInviteEmail={setNewInviteEmail}
                onNewInviteRole={setNewInviteRole}
                onAddMobile={addMobileInvite}
              />
            ) : null}
          </form>
        </div>
      )}
    </main>
  );
}

function CompanyProfile({ companyName, companyNumber, companySize, sector, phone, address, logoName, onCompanyName, onCompanyNumber, onCompanySize, onSector, onPhone, onAddress, onLogo }: { companyName: string; companyNumber: string; companySize: string; sector: string; phone: string; address: string; logoName: string; onCompanyName: (value: string) => void; onCompanyNumber: (value: string) => void; onCompanySize: (value: string) => void; onSector: (value: string) => void; onPhone: (value: string) => void; onAddress: (value: string) => void; onLogo: (file: File | undefined) => void }) {
  return (
    <>
      <div className={styles.cardHeader}>
        <h1>Tell us about your company</h1>
        <p><span className={styles.desktopOnlyCopy}>This appears on your client reports. You can change it later in Settings.</span><span className={styles.mobileOnlyCopy}>Appears on your client reports.</span></p>
      </div>
      <div className={styles.formBody}>
        <Field label="Company name" id="company-name" value={companyName} onChange={onCompanyName} />
        <div className={styles.fieldRow}>
          <Field className={styles.desktopOnlyField} label="Companies House number" id="company-number" value={companyNumber} onChange={onCompanyNumber} optional />
          <SelectField label="Company size" id="company-size" value={companySize} onChange={onCompanySize} options={["1–10 staff", "11–50 staff", "51–250 staff", "250+ staff"].map((option) => ({ label: option, value: option }))} />
        </div>
        <div className={styles.fieldRow}>
          <SelectField label="Main sector" id="main-sector" value={sector} onChange={onSector} options={["Commercial & office cleaning", "Healthcare cleaning", "Education cleaning", "Facilities management"].map((option) => ({ label: option, value: option }))} />
          <Field className={styles.desktopOnlyField} label="Phone" id="phone" value={phone} onChange={onPhone} type="tel" />
        </div>
        <Field label="Registered address" id="registered-address" value={address} onChange={onAddress} />
        <div className={styles.logoUpload}>
          <div className={styles.uploadIcon}><Icon name="upload" size={22} /></div>
          <div className={styles.uploadCopy}><strong>Company logo (optional)</strong><span>{logoName || "Shown on client evidence reports. PNG or SVG, up to 2 MB."}</span></div>
          <label className={styles.uploadButton} htmlFor="company-logo">Upload<input id="company-logo" type="file" accept="image/png,image/svg+xml" onChange={(event) => onLogo(event.target.files?.[0])} /></label>
        </div>
      </div>
      <Footer stepLabel="Step 1 of 3" action="Continue" />
    </>
  );
}

function Workspace({ workspaceName, workspaceSlug, region, period, onWorkspaceName, onWorkspaceSlug, onRegion, onPeriod, onBack }: { workspaceName: string; workspaceSlug: string; region: string; period: string; onWorkspaceName: (value: string) => void; onWorkspaceSlug: (value: string) => void; onRegion: (value: string) => void; onPeriod: (value: string) => void; onBack: () => void }) {
  return (
    <>
      <div className={styles.cardHeader}><h1>Create your workspace</h1><p><span className={styles.desktopOnlyCopy}>A workspace holds your sites, contracts, evidence and reports. One workspace per company.</span><span className={styles.mobileOnlyCopy}>One private workspace per company.</span></p></div>
      <div className={styles.formBody}>
        <Field label="Workspace name" id="workspace-name" value={workspaceName} onChange={onWorkspaceName} />
        <Field label="Workspace address" id="workspace-address" value={workspaceSlug} onChange={onWorkspaceSlug} note={`Your team signs in at ${workspaceSlug || "workspace"}.purehive.app`} mobileNote={`${workspaceSlug || "workspace"}.purehive.app`} />
        <SelectField label="Data storage region" id="storage-region" value={region} onChange={onRegion} options={["United Kingdom (London)", "European Union (Dublin)"].map((option) => ({ label: option, value: option }))} />
        <div className={styles.periodField}><span>Default reporting period</span><div className={styles.periodOptions}>{["Weekly", "Monthly", "Custom"].map((option) => <button key={option} className={`${styles.periodButton} ${period === option ? styles.periodSelected : ""}`} type="button" onClick={() => onPeriod(option)}>{option}</button>)}</div></div>
        <div className={styles.privacyNote}><span className={styles.privacyIcon}><Icon name="shield" size={18} /></span><div><strong>Your workspace is private</strong><p>Only people you invite can see its sites, contracts and evidence. Other companies on PureHive can never access your records.</p></div></div>
      </div>
      <Footer stepLabel="Step 2 of 3" action="Create workspace" onBack={onBack} />
    </>
  );
}

function InviteTeam({ invites, inviteCount, onInvite, onAdd, onRemove, onSkip, newInviteEmail, newInviteRole, onNewInviteEmail, onNewInviteRole, onAddMobile }: { invites: { id: number; email: string; role: string }[]; inviteCount: number; onInvite: (id: number, field: "email" | "role", value: string) => void; onAdd: () => void; onRemove: (id: number) => void; onSkip: () => void; newInviteEmail: string; newInviteRole: string; onNewInviteEmail: (value: string) => void; onNewInviteRole: (value: string) => void; onAddMobile: () => void }) {
  return (
    <>
      <div className={styles.cardHeader}><h1>Invite your team</h1><p><span className={styles.desktopOnlyCopy}>Operatives get a text-friendly invite link to set up their account. You can add more people any time.</span><span className={styles.mobileOnlyCopy}>Operatives get a text-friendly link to set up the app.</span></p></div>
      <div className={styles.formBody}>
        <div className={styles.roleGuide}>
          <RoleCard icon="shield" title="Admin" copy="Manages company, sites, contracts, users and reports." />
          <RoleCard icon="check-circle" title="Supervisor" copy="Assigns issues and verifies evidence for their sites." />
          <RoleCard icon="camera" title="Operative" copy="Records work and uploads evidence from their phone." />
        </div>
        <div className={styles.invites}>
          {invites.map((invite) => <div className={styles.inviteRow} key={invite.id}>
            <label className={`${styles.field} ${styles.emailField}`} htmlFor={`invite-email-${invite.id}`}><span>Email</span><input id={`invite-email-${invite.id}`} type="email" value={invite.email} placeholder="name@company.co.uk" onChange={(event) => onInvite(invite.id, "email", event.target.value)} /></label>
            <SelectField label="Role" id={`invite-role-${invite.id}`} value={invite.role} onChange={(value) => onInvite(invite.id, "role", value)} options={[{ label: "Select role", value: "" }, { label: "Supervisor", value: "Supervisor" }, { label: "Operative", value: "Operative" }]} />
            <button className={styles.removeButton} type="button" onClick={() => onRemove(invite.id)} aria-label="Remove invite"><Icon name="x" size={18} /></button>
          </div>)}
        </div>
        <button className={styles.addButton} type="button" onClick={onAdd}><Icon name="plus" size={17} />Add another person</button>
        <div className={styles.mobileInviteList}>
          {invites.filter((invite) => invite.email.trim()).map((invite) => {
            const initials = invite.email.split("@")[0].split(/[._-]/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
            return <div className={styles.mobileInviteRow} key={`mobile-${invite.id}`}>
              <span className={styles.mobileInviteAvatar}>{initials}</span>
              <span className={styles.mobileInviteCopy}><strong>{invite.email}</strong><small>{invite.role || "Select role"}</small></span>
              <button className={styles.mobileInviteRemove} type="button" aria-label={`Remove ${invite.email}`} onClick={() => onRemove(invite.id)}><Icon name="x" size={18} /></button>
            </div>;
          })}
          <div className={styles.mobileInviteComposer}>
            <label className={styles.field} htmlFor="mobile-invite-email"><span>Email</span><input id="mobile-invite-email" type="email" value={newInviteEmail} placeholder="name@company.co.uk" onChange={(event) => onNewInviteEmail(event.target.value)} /></label>
            <div className={styles.mobileRoleOptions} role="group" aria-label="Invite role">
              {["Admin", "Supervisor", "Operative"].map((role) => <button className={newInviteRole === role ? styles.mobileRoleSelected : ""} key={role} type="button" onClick={() => onNewInviteRole(role)}>{role}</button>)}
            </div>
            <button className={styles.mobileAddInvite} type="button" onClick={onAddMobile}><Icon name="plus" size={17} />Add to list</button>
          </div>
        </div>
      </div>
      <Footer action={`Send ${inviteCount} invite${inviteCount === 1 ? "" : "s"}`} secondaryAction="Skip for now" onSecondary={onSkip} />
    </>
  );
}

function RoleCard({ icon, title, copy }: { icon: IconName; title: string; copy: string }) {
  return <div className={styles.roleCard}><span className={styles.roleIcon}><Icon name={icon} size={18} /></span><strong>{title}</strong><p>{copy}</p></div>;
}

function Footer({ stepLabel, action, onBack, secondaryAction, onSecondary }: { stepLabel?: string; action: string; onBack?: () => void; secondaryAction?: string; onSecondary?: () => void }) {
  const secondaryButton = secondaryAction ? <button className={styles.skipButton} type="button" onClick={onSecondary}>{secondaryAction}</button> : null;

  return <><div className={styles.divider} /><div className={styles.cardFooter}>{stepLabel ? <span>{stepLabel}</span> : secondaryButton}<div className={styles.footerActions}>{onBack ? <button className={styles.backButton} type="button" onClick={onBack}>Back</button> : null}{stepLabel ? secondaryButton : null}<button className={styles.primaryButton} type="submit">{action}<Icon name="arrow-right" size={18} /></button></div></div></>;
}

function ReadyScreen() {
  return <section className={styles.readyScreen} aria-labelledby="ready-title">
    <div className={styles.readyIcon}><Icon name="check" size={34} strokeWidth={2.2} /></div>
    <div className={styles.readyHeader}><h1 id="ready-title">Brightway Cleaning is ready</h1><p>Three quick steps and your team can start capturing evidence.</p></div>
    <div className={styles.checklist}>
      <ReadyItem icon="users" title="Invite your team" copy="2 invites sent" done />
      <ReadyItem icon="building" title="Add your first site" mobileTitle="Add your first site" copy="Buildings or locations you clean" mobileCopy="Buildings you clean" />
      <ReadyItem icon="contract" title="Add a contract and its requirements" mobileTitle="Add a contract" copy="e.g. Daily washroom inspection" mobileCopy="And its requirements" />
    </div>
    <Link className={styles.dashboardButton} href="/admin/dashboard">Go to dashboard<Icon name="arrow-right" size={18} /></Link>
  </section>;
}

function Celebration() {
  return <div className={styles.celebration} aria-hidden="true">
    {Array.from({ length: 24 }, (_, index) => <span className={styles.celebrationPiece} key={index} />)}
  </div>;
}

function ReadyItem({ icon, title, mobileTitle, copy, mobileCopy, done = false }: { icon: IconName; title: string; mobileTitle?: string; copy: string; mobileCopy?: string; done?: boolean }) {
  return <div className={styles.readyItem}><span className={`${styles.readyItemIcon} ${done ? styles.readyItemDone : ""}`}><Icon name={icon} size={20} /></span><span className={styles.readyItemCopy}><strong className={styles.desktopReadyCopy}>{title}</strong><strong className={styles.mobileReadyCopy}>{mobileTitle ?? title}</strong><small className={styles.desktopReadyCopy}>{copy}</small><small className={styles.mobileReadyCopy}>{mobileCopy ?? copy}</small></span>{done ? <span className={styles.doneBadge}><span />Done</span> : <Icon name="chevron-right" size={20} />}</div>;
}
