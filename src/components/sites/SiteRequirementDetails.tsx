/* eslint-disable @next/next/no-img-element -- Site requirement icons are local SVG exports. */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import DemoSkeleton from "@/components/DemoSkeleton";
import { CheckText } from "@/components/CheckText";
import { MobileFooter } from "@/components/MobileFooter";
import { useDemoLoading } from "@/lib/use-demo-loading";
import shell from "@/app/admin/dashboard/page.module.css";
import { siteRoutes, type SiteRole } from "./siteRoutes";
import styles from "./SiteRequirementDetails.module.css";

type IconName = "alert" | "checklist" | "image" | "edit" | "chevron-left" | "more";

const iconPaths: Record<IconName, ReactNode> = {
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  checklist: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  image: <path d="M4 5h16v14H4V5Zm2 11 3-3 2 2 3-4 4 5M9 9h.01" />,
  edit: <path d="m4 17 9-9 4 4-9 9H4v-4Zm8-8 2-2a2.8 2.8 0 1 1 4 4l-2 2" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  more: <><circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="2" fill="currentColor" stroke="none" /></>,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" className={shell.icon} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

type DayStatus = "verified" | "missing" | "closed" | "empty";
const calendarDays: { day: number; status: DayStatus }[] = Array.from({ length: 31 }, (_, index) => ({
  day: index + 1,
  status: index === 0 || index === 1 || index === 3 || index === 4 ? "verified" : index === 2 ? "missing" : index === 5 || index === 6 ? "closed" : "empty",
}));

const linkedEvidence = [
  { day: "Fri 5 Dec", id: "EV-20455", detail: "4 photos · checklist 8/8", mobileDetail: "Joseph B. · 09:10", initials: "JB", person: "Joseph Bello", time: "09:10", verifiedBy: "—", status: "Pending", tone: "pending" },
  { day: "Thu 4 Dec", id: "EV-20431", detail: "4 photos · checklist 8/8", mobileDetail: "Joseph B. · ✓ Tunde A.", initials: "JB", person: "Joseph Bello", time: "08:55", verifiedBy: "Tunde A.", status: "Verified", tone: "verified" },
  { day: "Wed 3 Dec", id: "", detail: "", mobileDetail: "Nothing recorded", initials: "", person: "—", time: "—", verifiedBy: "—", status: "Missing", tone: "missing" },
  { day: "Tue 2 Dec", id: "EV-20388", detail: "4 photos · checklist 8/8", mobileDetail: "Grace K. · ✓ Tunde A.", initials: "GK", person: "Grace Kowalski", time: "09:02", verifiedBy: "Tunde A.", status: "Verified", tone: "verified" },
  { day: "Mon 1 Dec", id: "EV-20361", detail: "4 photos · checklist 8/8", mobileDetail: "Joseph B. · ✓ Tunde A.", initials: "JB", person: "Joseph Bello", time: "08:47", verifiedBy: "Tunde A.", status: "Verified", tone: "verified" },
] as const;

function PhotoThumb() {
  return <span className={styles.photoThumb}><Icon name="image" size={22} /></span>;
}

function PersonAvatar({ initials }: { initials: string }) {
  return initials ? <span className={styles.personAvatar}>{initials}</span> : null;
}

function StatusBadge({ label, tone }: { label: string; tone: "pending" | "verified" | "missing" }) {
  return <span className={`${styles.statusBadge} ${styles[`status${tone[0].toUpperCase()}${tone.slice(1)}`]}`}><i />{label}</span>;
}

function RequirementDetails({ role }: { role: SiteRole }) {
  const routes = siteRoutes(role);
  const [site, setSite] = useState<"Canary Wharf" | "Kingsway">("Canary Wharf");
  const [selectedDay, setSelectedDay] = useState(3);
  const router = useRouter();
  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.history.length <= 1) return;
    event.preventDefault();
    router.back();
  };

  return <div className={styles.detailsView}>
    <header className={styles.detailsHeader}>
      <div className={styles.mobileRequirementHeader}>
        <Link className={styles.mobileBack} href={routes.siteRequirements} aria-label="Back to contract requirements" onClick={goBack}><Icon name="chevron-left" size={20} /></Link>
        <strong>Requirement 2.1</strong>
        <button className={styles.mobileMore} type="button" aria-label="More requirement options"><Icon name="more" size={18} /></button>
      </div>
      <div className={styles.detailsIdentity}>
        <Link className={styles.backButton} href={routes.siteRequirements} aria-label="Back" onClick={goBack}><Icon name="chevron-left" size={20} /></Link>
        <span className={styles.requirementIcon}><Icon name="checklist" size={26} /></span>
        <div>
          <div className={styles.detailsTitleRow}><h1>Daily washroom inspection</h1><span className={styles.partialBadge}><i />Partial</span></div>
          <p>Ref 2.1 · Office cleaning 2025–27 · Daily, Mon–Fri · Photo + checklist + supervisor sign-off</p>
          <div className={styles.mobileRequirementMeta}><span className={styles.partialBadge}><i />Partial</span><span><i />Mon–Fri</span></div>
        </div>
      </div>
      {role === "admin" ? <Link className={styles.editRequirement} href={routes.siteRequirements}><Icon name="edit" size={18} />Edit requirement</Link> : null}
    </header>

    <section className={styles.coverageCard} aria-label="December coverage">
      <div className={styles.coverageHeader}><div><h2>December coverage</h2><p>Required on 23 working days · 7 days elapsed</p></div><span>4 verified · 1 pending · 1 missing</span></div>
      <div className={styles.weekdays} aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
      <div className={styles.calendar} aria-label="December coverage calendar">{calendarDays.map(({ day, status }) => <button className={`${styles.calendarDay} ${styles[`calendar${status[0].toUpperCase()}${status.slice(1)}`]} ${selectedDay === day ? styles.calendarSelected : ""}`} type="button" key={day} aria-label={`December ${day}, ${status}`} onClick={() => setSelectedDay(day)}><span /><small>{day}</small></button>)}</div>
    </section>

    <div className={styles.detailColumns}>
      <section className={styles.linkedCard} aria-label="Linked evidence">
        <div className={styles.cardHeader}><div><h2>Linked evidence</h2><p>This week · Canary Wharf Tower</p></div><div className={styles.siteTabs}><button className={site === "Canary Wharf" ? styles.siteTabActive : ""} type="button" onClick={() => setSite("Canary Wharf")}>Canary Wharf</button><button className={site === "Kingsway" ? styles.siteTabActive : ""} type="button" onClick={() => setSite("Kingsway")}>Kingsway</button></div></div>
        <div className={styles.evidenceTable} role="table" aria-label="Linked evidence for this requirement">
          <div className={styles.evidenceTableHeader} role="row"><span>Day</span><span>Evidence</span><span>Recorded by</span><span>Time</span><span>Verified by</span><span>Status</span></div>
          {linkedEvidence.map((item) => <div className={styles.evidenceRow} role="row" key={item.day}>
            <span className={styles.dayCell}>{item.day}</span>
            {item.id ? <span className={styles.evidenceCell}><span className={styles.evidenceInner}><PhotoThumb /><span><strong>{item.id}</strong><small>{item.detail}</small></span></span></span> : <span className={styles.emptyEvidence}><strong>Nothing</strong></span>}
            <span className={styles.recordedCell}><PersonAvatar initials={item.initials} /><span>{item.person}</span></span>
            <span>{item.time}</span><span>{item.verifiedBy}</span><span><StatusBadge label={item.status} tone={item.tone} /></span>
          </div>)}
        </div>
        <div className={styles.mobileEvidenceList}>
          {linkedEvidence.slice(0, 3).map((item) => <article className={styles.mobileEvidenceRow} key={item.day}>
            <span className={`${styles.mobileEvidenceIcon} ${item.tone === "missing" ? styles.mobileEvidenceMissing : ""}`}>{item.id ? <PhotoThumb /> : <Icon name="alert" size={24} />}</span>
            <span className={styles.mobileEvidenceCopy}><strong>{item.day}{item.id ? ` · ${item.id}` : ""}</strong><small><CheckText text={item.mobileDetail} /></small></span>
            <StatusBadge label={item.status} tone={item.tone} />
          </article>)}
        </div>
      </section>

      <section className={styles.specCard} aria-label="Requirement spec">
        <h2>Requirement spec</h2>
        <div className={styles.specRow}><span>Contract wording</span><strong>“Washrooms to be inspected and cleaned daily with records retained.” (Sched. 2.1)</strong></div>
        <div className={styles.specRow}><span>Evidence needed</span><div className={styles.specChips}><span>• Photo</span><span>• Checklist</span><span>• Sign-off</span></div></div>
        <div className={styles.specRow}><span>Target</span><strong>100% of required days</strong></div>
        <div className={styles.specRow}><span>Auto-mapping</span><strong>Activity = Washroom inspection</strong></div>
        <div className={styles.specRow}><span>In report</span><strong>Monthly · Section 2</strong></div>
      </section>
    </div>
  </div>;
}

export function SiteRequirementDetails({ role = "admin" }: { role?: SiteRole }) {
  const loading = useDemoLoading();
  const routes = siteRoutes(role);
  return <main className={shell.page}>
    <AdminSidebar role={role} />
    <section className={shell.main}>
      <header className={shell.topbar}><p className={shell.breadcrumb}>{routes.sitesLabel} / Canary Wharf Tower / Requirement 2.1</p><label className={shell.search}><img src="/assets/dashboard/topbar-search.svg" alt="" /><input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" /></label><button className={shell.notification} type="button" aria-label="Notifications"><img src="/assets/dashboard/topbar-bell.svg" alt="" /></button></header>
      <div className={styles.content}>{loading ? <DemoSkeleton variant="requirementDetail" /> : <RequirementDetails role={role} />}</div>
    </section>
    <MobileFooter role={role} activeTab="more" />
  </main>;
}
