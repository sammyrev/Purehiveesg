"use client";

import { Suspense, useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminSidebar } from "@/components/AdminSidebar";
import { DashboardTopbar } from "@/components/DashboardTopbar";
import styles from "./page.module.css";

type IconName =
  | "alert" | "back" | "building" | "camera" | "check" | "chevron-down" | "chevron-right" | "clock" | "document" | "grid"
  | "briefcase" | "home" | "image" | "link" | "list-check" | "pencil" | "pin" | "plus" | "qr" | "refresh" | "search" | "shield" | "users";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  back: <path d="m15 5-7 7 7 7" />,
  building: <path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3" />,
  briefcase: <path d="M4 8h16v11H4V8Zm5 0V5h6v3M4 13h16" />,
  camera: <path d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2" />,
  document: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1V10Z" />,
  image: <path d="M4 5h16v14H4V5Zm0 11 4.5-4.5 4 4 3-3L20 16M9 9.5h.01" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  "list-check": <path d="M10 6h10M10 12h10M10 18h10M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" />,
  pencil: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4" />,
  pin: <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  qr: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h2m4 0v2m-4 4h4m-4-2v2" />,
  refresh: <path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4" />,
  search: <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.3-4.3" />,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
  users: <path d="M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1m8-8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8 8v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={styles.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type Step = "site" | "activity" | "checklist" | "photos" | "review" | "report" | "submitted";
type Answer = "pass" | "fail";
type ChecklistItem = { id: string; label: string; hint?: string; issueTitle?: string; issueText?: string };
type Photo = { id: number; src?: string };

const sites = [
  { id: "canary", name: "Canary Wharf Tower", address: "25 Canada Square, E14", shortAddress: "25 Canada Square", distance: "40 m away", near: true },
  { id: "riverside", name: "One Riverside", address: "1 Riverside Walk, SE1", shortAddress: "1 Riverside Walk, SE1", distance: "3.2 km", near: false },
  { id: "kingsway", name: "Kingsway Offices", address: "70 Kingsway, WC2", shortAddress: "70 Kingsway, WC2", distance: "6.8 km", near: false },
];

const activities: Array<{ id: string; title: string; note: string; mobileNote: string; icon: IconName }> = [
  { id: "washroom", title: "Washroom inspection", note: "Due 10:00 · counts towards KPI 2.1", mobileNote: "Due 10:00", icon: "list-check" },
  { id: "floor", title: "Floor cleaning", note: "Daily", mobileNote: "Daily", icon: "grid" },
  { id: "waste", title: "Waste removal", note: "Daily", mobileNote: "Daily", icon: "document" },
  { id: "kitchen", title: "Kitchen clean", note: "Daily", mobileNote: "Daily", icon: "home" },
  { id: "deep", title: "Deep clean", note: "Weekly", mobileNote: "Weekly", icon: "refresh" },
  { id: "other", title: "Other work", note: "Free text", mobileNote: "Free text", icon: "plus" },
];

const areas = ["Level 2 — Male & female washrooms", "Level 1 — Reception washrooms", "Level 3 — Staff washrooms"];

const washroomChecklist: ChecklistItem[] = [
  { id: "toilets", label: "Toilets & urinals cleaned" },
  { id: "sinks", label: "Sinks & taps cleaned", hint: "Tap on sink 3 damaged?", issueTitle: "Damaged tap", issueText: "Tap on sink 3 is loose and leaking. Water pooling on floor." },
  { id: "mirrors", label: "Mirrors streak-free" },
  { id: "floors", label: "Floors mopped & dry" },
  { id: "soap", label: "Soap & paper restocked" },
  { id: "bins", label: "Bins emptied" },
  { id: "odour", label: "Odour check" },
  { id: "dryers", label: "Hand dryers working" },
];

const genericChecklist: ChecklistItem[] = [
  { id: "standard", label: "Work completed to standard" },
  { id: "safe", label: "Area left clean and safe" },
  { id: "stored", label: "Equipment returned to store" },
];

const initialAnswers: Record<string, Answer> = { toilets: "pass", sinks: "fail", mirrors: "pass", floors: "pass", soap: "pass", bins: "pass", odour: "pass" };

const stepLabels = ["Activity", "Checklist", "Photos", "Review"];
const flowSteps: Step[] = ["activity", "checklist", "photos", "review"];

const issueCategories = ["Damage / repair", "Supplies low", "Health & safety", "Access", "Other"];
const issueLocations = ["Level 2 washrooms · Sink 3", "Level 2 washrooms · Sink 2", "Level 2 washrooms · Sink 1", "Level 2 washrooms · Toilets", "Level 2 washrooms · Floor", "Somewhere else on site"];
const urgencies = ["Low", "Medium", "High"] as const;
type Urgency = (typeof urgencies)[number];

function Dropdown({ labelId, value, options, onChange }: { labelId: string; value: string; options: string[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.dropdown} ref={ref}>
      <button className={`${styles.dropdownButton} ${open ? styles.dropdownOpen : ""}`} type="button" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${labelId} ${labelId}-value`} onClick={() => setOpen((current) => !current)}>
        <span id={`${labelId}-value`}>{value}</span>
        <Icon name="chevron-down" size={16} />
      </button>
      {open ? (
        <div className={styles.dropdownMenu} role="listbox" aria-labelledby={labelId}>
          {options.map((option) => (
            <button className={option === value ? styles.optionSelected : ""} type="button" role="option" aria-selected={option === value} key={option} onClick={() => { onChange(option); setOpen(false); }}>
              <span>{option}</span>
              {option === value ? <Icon name="check" size={16} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <ol className={styles.stepper} aria-label="Progress">
      {stepLabels.map((label, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li className={`${styles.stepItem} ${styles[`step_${state}`]}`} key={label} aria-current={state === "current" ? "step" : undefined}>
            <span className={styles.stepDot}>{state === "done" ? <Icon name="check" size={13} /> : index + 1}</span>
            <span className={styles.stepLabel}>{label}</span>
            {index < stepLabels.length - 1 ? <i className={styles.stepLine} /> : null}
          </li>
        );
      })}
    </ol>
  );
}

function AutoCard({ siteName, className = "" }: { siteName: string; className?: string }) {
  const rows: Array<{ icon: IconName; text: string }> = [
    { icon: "pin", text: siteName },
    { icon: "clock", text: "08:42 · Mon 8 Dec" },
    { icon: "users", text: "Joseph Bello" },
    { icon: "shield", text: "GPS verified · 40 m" },
  ];
  return (
    <section className={`${styles.card} ${styles.autoCard} ${className}`}>
      <h2>Added automatically</h2>
      <ul>{rows.map((row) => <li key={row.text}><span><Icon name={row.icon} size={16} /></span>{row.text}</li>)}</ul>
      <p>You can&apos;t edit these — that&apos;s what makes the record trustworthy for clients.</p>
    </section>
  );
}

export default function OperatorRecordPage() {
  return (
    <Suspense fallback={null}>
      <OperatorRecordFlow />
    </Suspense>
  );
}

function OperatorRecordFlow() {
  const router = useRouter();
  const standaloneReport = useSearchParams().get("report") === "1";
  const fileInput = useRef<HTMLInputElement>(null);
  const nextPhotoId = useRef(4);
  const [step, setStep] = useState<Step>(standaloneReport ? "report" : "site");
  const [siteId, setSiteId] = useState("canary");
  const [activityId, setActivityId] = useState("washroom");
  const [area, setArea] = useState(areas[0]);
  const [answers, setAnswers] = useState<Record<string, Answer>>(initialAnswers);
  const [photos, setPhotos] = useState<Photo[]>([{ id: 1 }, { id: 2 }, { id: 3 }]);
  const [notes, setNotes] = useState("");
  const issueFileInput = useRef<HTMLInputElement>(null);
  const [issueCategory, setIssueCategory] = useState(issueCategories[0]);
  const [issueLocation, setIssueLocation] = useState(issueLocations[0]);
  const [issueDescription, setIssueDescription] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("Medium");
  const [issuePhotos, setIssuePhotos] = useState<Photo[]>([]);
  const [reportItemId, setReportItemId] = useState<string | null>(null);
  const [reported, setReported] = useState<{ ref: string; title: string; itemId: string | null } | null>(null);

  const site = sites.find((item) => item.id === siteId) ?? sites[0];
  const activity = activities.find((item) => item.id === activityId) ?? activities[0];
  const checklist = activityId === "washroom" ? washroomChecklist : genericChecklist;
  const answerFor = (id: string): Answer | undefined => (activityId === "washroom" ? answers[id] : answers[`${activityId}:${id}`]);
  const answerKey = (id: string) => (activityId === "washroom" ? id : `${activityId}:${id}`);
  const checked = checklist.filter((item) => answerFor(item.id)).length;
  const passed = checklist.filter((item) => answerFor(item.id) === "pass").length;
  const failedItems = checklist.filter((item) => answerFor(item.id) === "fail");
  const flowIndex = flowSteps.indexOf(step);

  const go = (next: Step) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const goBack = () => step === "report" && standaloneReport ? router.push("/operator/dashboard") : go(step === "activity" ? "site" : step === "report" ? "checklist" : flowSteps[Math.max(flowIndex - 1, 0)]);

  const openReport = (item: ChecklistItem) => {
    setReportItemId(item.id);
    setIssueCategory(issueCategories[0]);
    setIssueLocation(issueLocations[0]);
    setIssueDescription(item.issueText ?? "");
    setUrgency("Medium");
    setIssuePhotos([]);
    go("report");
  };
  const sendReport = () => {
    if (standaloneReport) {
      router.push("/operator/dashboard");
      return;
    }
    const item = checklist.find((entry) => entry.id === reportItemId);
    setReported({ ref: "IS-0317", title: item?.issueTitle ?? issueCategory, itemId: reportItemId });
    go("checklist");
  };
  const addIssueFiles = (files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files).filter((file) => file.type.startsWith("image/")).map((file) => ({ id: nextPhotoId.current++, src: URL.createObjectURL(file) }));
    if (added.length) setIssuePhotos((current) => [...current, ...added]);
  };
  const recordMore = () => {
    setAnswers({});
    setPhotos([]);
    setNotes("");
    setReported(null);
    setReportItemId(null);
    go("activity");
  };

  const addFiles = (files: FileList | File[] | null) => {
    if (!files) return;
    const added = Array.from(files).filter((file) => file.type.startsWith("image/")).map((file) => ({ id: nextPhotoId.current++, src: URL.createObjectURL(file) }));
    if (added.length) setPhotos((current) => [...current, ...added]);
  };
  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    addFiles(event.dataTransfer.files);
  };

  const submit = () => go("submitted");
  const level = area.match(/Level (\d)/)?.[1];
  const issueRaised = reported ? `${reported.ref} · ${reported.title}` : failedItems.length ? "Not reported" : "None";

  const mobileTitle = step === "site" ? "Select site" : step === "activity" ? "Record work" : step === "review" ? "Review & submit" : step === "report" ? "Report an issue" : activity.title;
  const desktopTitle = mobileTitle;
  const desktopSub =
    step === "site" ? "Choose where you're working, or scan the site QR code."
    : step === "activity" ? "What did you do?"
    : step === "checklist" ? area
    : step === "photos" ? `Add photos · ${photos.length} added`
    : step === "report" ? "Your supervisor is notified straight away."
    : "Check everything before it goes to your supervisor.";
  const mobileSub = step === "activity" ? "What did you do?" : step === "checklist" ? `Inspection checklist · ${checked} of ${checklist.length} checked` : `Add photos · ${photos.length} added`;
  const breadcrumb = step === "site" ? "Record work / Select site" : step === "review" ? "Record work / Review" : step === "report" ? "Report an issue" : step === "submitted" ? "Record work / Submitted" : "Record work";

  const photoTiles = photos.map((photo) => <span className={styles.photoTile} key={photo.id} style={photo.src ? { backgroundImage: `url(${photo.src})` } : undefined}>{photo.src ? null : <Icon name="image" size={20} />}</span>);

  return (
    <main className={styles.page}>
      <AdminSidebar role="operator" />
      <section className={styles.main}>
        <DashboardTopbar breadcrumb={breadcrumb} className={styles.topbar} />
        {step !== "submitted" ? (
          <header className={styles.mobileBar}>
            {step !== "site" ? <button className={styles.mobileBack} type="button" onClick={goBack} aria-label="Back"><Icon name="back" size={18} /></button> : <span />}
            <h1>{mobileTitle}</h1>
            <span />
          </header>
        ) : null}

        <div className={styles.content}>
          {step !== "submitted" ? (
            <header className={styles.pageHeader}>
              {step === "activity" || step === "report" ? <button className={styles.headerBack} type="button" onClick={goBack} aria-label="Back"><Icon name="back" size={18} /></button> : null}
              <div className={styles.headerCopy}><h1>{desktopTitle}</h1><p>{desktopSub}</p></div>
              {step === "site" ? <button className={styles.outlineButton} type="button"><Icon name="qr" size={16} />Scan site QR code</button> : step === "report" ? null : <span className={styles.siteChip}><Icon name="pin" size={14} />{site.name}</span>}
            </header>
          ) : null}

          {flowIndex >= 0 && step !== "review" ? (
            <div className={styles.mobileProgress}>
              <div className={styles.mobileProgressText}><span>{mobileSub}</span><span>Step {flowIndex + 1} of 3</span></div>
              <div className={styles.segments}>{[0, 1, 2].map((index) => <i className={index <= flowIndex ? styles.segmentOn : ""} key={index} />)}</div>
            </div>
          ) : null}
          {flowIndex >= 0 ? <Stepper current={flowIndex} /> : null}

          {step === "site" ? (
            <>
              <label className={styles.search}><Icon name="search" size={16} /><input placeholder="Search your sites" aria-label="Search your sites" /></label>
              <button className={`${styles.qrCard} ${styles.mobileOnly}`} type="button">
                <span className={styles.qrIcon}><Icon name="qr" size={20} /></span>
                <span className={styles.qrCopy}><strong>Scan site QR</strong><small>Fastest — find it in the cleaner&apos;s store</small></span>
                <Icon name="chevron-right" size={16} />
              </button>

              <div className={`${styles.siteGrid} ${styles.desktopOnly}`}>
                {sites.map((item) => (
                  <button className={`${styles.siteCard} ${item.id === siteId ? styles.siteSelected : ""}`} type="button" key={item.id} onClick={() => setSiteId(item.id)} aria-pressed={item.id === siteId}>
                    <span className={styles.siteIcon}><Icon name="building" size={18} /></span>
                    <span className={styles.siteCopy}><strong>{item.name}</strong><small>{item.address}</small></span>
                    <em className={`${styles.distancePill} ${item.near ? styles.distanceNear : ""}`}><i />{item.distance}</em>
                    {item.id === siteId ? <span className={styles.siteCheck}><Icon name="check" size={13} /></span> : null}
                  </button>
                ))}
              </div>

              <div className={`${styles.siteLists} ${styles.mobileOnly}`}>
                {[{ label: "Near you", items: sites.filter((item) => item.near) }, { label: "Your other sites", items: sites.filter((item) => !item.near) }].map((group) => (
                  <section key={group.label}>
                    <p className={styles.sectionLabel}>{group.label}</p>
                    {group.items.map((item) => (
                      <button className={`${styles.siteCard} ${item.id === siteId ? styles.siteSelected : ""}`} type="button" key={item.id} onClick={() => setSiteId(item.id)} aria-pressed={item.id === siteId}>
                        <span className={styles.siteIcon}><Icon name="building" size={18} /></span>
                        <span className={styles.siteCopy}><strong>{item.name}</strong><small>{item.near ? `${item.shortAddress} · ${item.distance}` : item.shortAddress}</small></span>
                        {item.id === siteId ? <span className={styles.siteCheck}><Icon name="check" size={13} /></span> : item.near ? null : <span className={styles.siteDistance}>{item.distance}</span>}
                      </button>
                    ))}
                  </section>
                ))}
              </div>
              <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={() => go("activity")}>Continue</button></div>
            </>
          ) : step === "report" ? (
            <div className={styles.grid}>
              <div className={styles.mainColumn}>
                <section className={`${styles.card} ${styles.reportCard}`}>
                  <div className={styles.field} role="group" aria-labelledby="problem-label">
                    <span id="problem-label" className={styles.fieldLabel}>What&apos;s the problem?</span>
                    <div className={styles.chips}>
                      {issueCategories.map((category) => <button className={category === issueCategory ? styles.chipOn : ""} type="button" key={category} aria-pressed={category === issueCategory} onClick={() => setIssueCategory(category)}>{category}</button>)}
                    </div>
                  </div>
                  <div className={styles.field}>
                    <span id="where-label" className={styles.fieldLabel}>Where?</span>
                    <Dropdown labelId="where-label" value={issueLocation} options={issueLocations} onChange={setIssueLocation} />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.fieldLabel} htmlFor="issue-description">Describe it</label>
                    <textarea id="issue-description" value={issueDescription} onChange={(event) => setIssueDescription(event.target.value)} placeholder="What's wrong, and what have you done about it?" rows={3} />
                  </div>
                  <div className={styles.field} role="group" aria-labelledby="urgent-label">
                    <span id="urgent-label" className={styles.fieldLabel}>How urgent?</span>
                    <div className={styles.urgency}>
                      {urgencies.map((level) => <button className={level === urgency ? styles[`urgency${level}`] : ""} type="button" key={level} aria-pressed={level === urgency} onClick={() => setUrgency(level)}>{level}</button>)}
                    </div>
                  </div>
                </section>
              </div>
              <aside className={styles.aside}>
                <section className={`${styles.card} ${styles.issuePhotos}`}>
                  <h2>Photos</h2>
                  <div className={styles.issuePhotoGrid}>
                    {issuePhotos.map((photo) => <span className={styles.photoTile} key={photo.id} style={{ backgroundImage: `url(${photo.src})` }} />)}
                    <button className={styles.browseTile} type="button" onClick={() => issueFileInput.current?.click()}><Icon name="camera" size={18} /><span><span className={styles.desktopOnly}>Add photo</span><span className={styles.mobileOnly}>Add</span></span></button>
                  </div>
                  <input ref={issueFileInput} className={styles.fileInput} type="file" accept="image/*" multiple onChange={(event) => { addIssueFiles(event.target.files); event.target.value = ""; }} />
                </section>
                <section className={`${styles.card} ${styles.linkedCard} ${styles.desktopOnly}`}>
                  <h2>Linked automatically</h2>
                  <p>{standaloneReport ? `${site.name} · 08:40` : `Inspection EV-20481 · ${site.name} · 08:40`}</p>
                </section>
                <button className={`${styles.primaryButton} ${styles.sendButton} ${styles.desktopOnly}`} type="button" disabled={!issueDescription.trim()} onClick={sendReport}>Send to supervisor</button>
              </aside>
              <div className={`${styles.actions} ${styles.mobileOnly}`}>
                <button className={styles.primaryButton} type="button" disabled={!issueDescription.trim()} onClick={sendReport}>Send to supervisor</button>
              </div>
            </div>
          ) : step === "submitted" ? (
            <section className={styles.submitted}>
              <span className={styles.successIcon}><Icon name="check" size={32} /></span>
              <h1>Evidence submitted</h1>
              <p>Sent to Tunde Adeyemi for verification. You&apos;ll be notified if anything needs redoing.</p>
              <dl className={styles.receipt}>
                <div><dt>Reference</dt><dd>EV-20481</dd></div>
                <div><dt>Activity</dt><dd>{activity.title}{level ? ` · L${level}` : ""}</dd></div>
                <div><dt>Submitted</dt><dd>08:42 · Mon 8 Dec</dd></div>
                <div><dt>Photos</dt><dd>{photos.length} uploaded</dd></div>
                <div><dt>Issue raised</dt><dd>{reported ? `${reported.ref} · ${reported.title}` : "None"}</dd></div>
              </dl>
              <p className={`${styles.offlineNote} ${styles.mobileOnly}`}><Icon name="shield" size={16} />No signal? Records are saved on your phone and upload automatically.</p>
              <div className={`${styles.actions} ${styles.submittedActions}`}>
                <button className={styles.homeButton} type="button" onClick={() => router.push("/operator/dashboard")}>Back to home</button>
                <button className={styles.primaryButton} type="button" onClick={recordMore}><Icon name="briefcase" size={16} />Record more work</button>
              </div>
            </section>
          ) : (
            <div className={styles.grid}>
              <div className={styles.mainColumn}>
                {step === "activity" ? (
                  <>
                    <button className={`${styles.siteSwitch} ${styles.mobileOnly}`} type="button" onClick={() => go("site")}><Icon name="pin" size={13} />{site.name}<Icon name="chevron-down" size={13} /></button>
                    <section className={`${styles.card} ${styles.activityCard}`}>
                      <h2 className={styles.desktopOnly}>Activity</h2>
                      <div className={styles.activityGrid} role="radiogroup" aria-label="Activity">
                        {activities.map((item) => (
                          <button className={`${styles.activityTile} ${item.id === activityId ? styles.activitySelected : ""}`} type="button" role="radio" aria-checked={item.id === activityId} key={item.id} onClick={() => setActivityId(item.id)}>
                            <span className={styles.activityIcon}><Icon name={item.icon} size={20} /></span>
                            <strong>{item.title}</strong>
                            <small><span className={styles.desktopOnly}>{item.note}</span><span className={styles.mobileOnly}>{item.mobileNote}</span></small>
                          </button>
                        ))}
                      </div>
                    </section>
                    <section className={`${styles.card} ${styles.areaCard}`}>
                      <span id="area-label" className={styles.fieldLabel}>Area</span>
                      <Dropdown labelId="area-label" value={area} options={areas} onChange={setArea} />
                    </section>
                  </>
                ) : null}

                {step === "checklist" ? (
                  <>
                    <section className={`${styles.card} ${styles.checklistCard}`}>
                      <div className={`${styles.cardHeader} ${styles.desktopOnly}`}><h2>{activity.title} checklist</h2><span>{checked} of {checklist.length} checked</span></div>
                      <ul className={styles.checkList}>
                        {checklist.map((item) => {
                          const answer = answerFor(item.id);
                          return (
                            <li key={item.id}>
                              <div className={`${styles.checkRow} ${answer === "fail" ? styles.checkFail : ""}`}>
                                <span>{item.label}</span>
                                <span className={styles.toggle} role="group" aria-label={item.label}>
                                  <button className={answer === "pass" ? styles.passOn : ""} type="button" aria-pressed={answer === "pass"} onClick={() => setAnswers((current) => ({ ...current, [answerKey(item.id)]: "pass" }))}>Pass</button>
                                  <button className={answer === "fail" ? styles.failOn : ""} type="button" aria-pressed={answer === "fail"} onClick={() => setAnswers((current) => ({ ...current, [answerKey(item.id)]: "fail" }))}>Fail</button>
                                </span>
                              </div>
                              {answer === "fail" ? (
                                <div className={`${styles.alert} ${styles.mobileOnly}`}>
                                  <Icon name="alert" size={16} />
                                  <span><strong>{item.hint ?? "Found a problem?"}</strong><small>Report it now — it&apos;s linked to this inspection.</small></span>
                                  {reported?.itemId === item.id ? <span className={styles.reportedTag}><Icon name="check" size={13} />Reported</span> : <button type="button" onClick={() => openReport(item)}>Report</button>}
                                </div>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                    {failedItems.map((item) => (
                      <div className={`${styles.alert} ${styles.desktopOnly}`} key={item.id}>
                        <Icon name="alert" size={16} />
                        <span><strong>{item.label.replace(/ (cleaned|restocked|emptied|working)$/, "")} failed — {(item.hint ?? "found a problem?").replace(/^./, (letter) => letter.toLowerCase())}</strong><small>Report it now — it&apos;s linked to this inspection.</small></span>
                        {reported?.itemId === item.id ? <span className={styles.reportedTag}><Icon name="check" size={13} />Reported · {reported.ref}</span> : <button type="button" onClick={() => openReport(item)}>Report issue</button>}
                      </div>
                    ))}
                  </>
                ) : null}

                {step === "photos" ? (
                  <>
                    <section className={styles.upload} onClick={() => fileInput.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={onDrop} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") fileInput.current?.click(); }}>
                      <span className={styles.uploadIcon}><Icon name="camera" size={22} /></span>
                      <strong><span className={styles.desktopOnly}>Take photo or drag files here</span><span className={styles.mobileOnly}>Take photo</span></strong>
                      <small><span className={styles.desktopOnly}>Wide shot first, then close-ups · JPG/PNG up to 20 MB</span><span className={styles.mobileOnly}>Wide shot first, then close-ups</span></small>
                    </section>
                    <input ref={fileInput} className={styles.fileInput} type="file" accept="image/*" multiple onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
                    <section className={`${styles.card} ${styles.photosCard}`}>
                      <h2 className={styles.desktopOnly}>Added photos</h2>
                      <div className={styles.photoGrid}>
                        {photoTiles}
                        <button className={styles.browseTile} type="button" onClick={() => fileInput.current?.click()}><Icon name="image" size={20} /><span className={styles.desktopOnly}>Browse files</span><span className={styles.mobileOnly}>Gallery</span></button>
                      </div>
                    </section>
                    <section className={`${styles.card} ${styles.autoChips} ${styles.mobileOnly}`}>
                      <h2>Added automatically</h2>
                      <ul>
                        <li><Icon name="clock" size={14} />08:42 · 8 Dec</li>
                        <li><Icon name="pin" size={14} />{site.name}</li>
                        <li><Icon name="users" size={14} />Joseph Bello</li>
                        <li><Icon name="shield" size={14} />GPS verified</li>
                      </ul>
                    </section>
                  </>
                ) : null}

                {step === "review" ? (
                  <>
                    <section className={`${styles.card} ${styles.summaryCard}`}>
                      <div className={styles.summaryHead}>
                        <span className={styles.activityIcon}><Icon name={activity.icon} size={18} /></span>
                        <span><strong>{activity.title}</strong><small>{area}</small></span>
                        <button type="button" onClick={() => go("activity")}><Icon name="pencil" size={13} /><span className={styles.desktopOnly}>Edit</span><span className={styles.mobileOnly}>Edit</span></button>
                      </div>
                      <div className={styles.reviewPhotos}>{photoTiles}</div>
                      <dl>
                        <div><dt>Checklist</dt><dd>{passed} passed · {failedItems.length} failed</dd></div>
                        <div><dt>Issue raised</dt><dd>{issueRaised}</dd></div>
                        <div><dt>Site</dt><dd>{site.name}</dd></div>
                        <div><dt>Recorded</dt><dd>08:42 · Mon 8 Dec · Joseph Bello</dd></div>
                      </dl>
                    </section>
                    <div className={`${styles.countsCard} ${styles.mobileOnly}`}>
                      <Icon name="link" size={16} />
                      <span><strong>Counts towards: Daily washroom inspection</strong><small>Meridian Facilities contract · KPI 2.1</small></span>
                    </div>
                    <div className={styles.notes}>
                      <label htmlFor="notes">Notes (optional)</label>
                      <textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Anything your supervisor should know?" rows={3} />
                    </div>
                  </>
                ) : null}

                <div className={styles.actions}>
                  {step !== "activity" ? <button className={`${styles.backButton} ${styles.desktopOnly}`} type="button" onClick={goBack}>Back</button> : null}
                  {step === "activity" ? <button className={styles.primaryButton} type="button" onClick={() => go("checklist")}>Next: checklist</button> : null}
                  {step === "checklist" ? <button className={styles.primaryButton} type="button" onClick={() => go("photos")}>Next: photos</button> : null}
                  {step === "photos" ? <button className={styles.primaryButton} type="button" onClick={() => go("review")}>Next: review</button> : null}
                  {step === "review" ? <button className={styles.primaryButton} type="button" onClick={submit}><Icon name="check" size={16} />Submit evidence</button> : null}
                </div>
              </div>

              {step !== "review" ? <aside className={`${styles.aside} ${styles.desktopOnly}`}><AutoCard siteName={site.name} /></aside> : null}
              {step === "review" ? (
                <aside className={`${styles.aside} ${styles.desktopOnly}`}>
                  <div className={styles.countsCard}>
                    <Icon name="link" size={16} />
                    <span><strong>Counts towards</strong><small>Daily {activity.title.toLowerCase()} · Meridian Facilities contract · KPI 2.1</small></span>
                  </div>
                  <section className={`${styles.card} ${styles.nextCard}`}>
                    <h2>What happens next</h2>
                    <p>Tunde Adeyemi (supervisor) reviews it. If anything needs redoing, you&apos;ll see why in My records.</p>
                  </section>
                </aside>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
