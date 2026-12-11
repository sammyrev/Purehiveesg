/* eslint-disable @next/next/no-img-element -- The logo is a local SVG export shared with the auth flow. */
import Link from "next/link";
import styles from "./page.module.css";

const starterCards = [
  { label: "Evidence coverage", value: "0%", copy: "Start by adding your first site" },
  { label: "Sites", value: "0", copy: "Buildings or locations you clean" },
  { label: "Contracts", value: "0", copy: "Add requirements to track" },
];

export default function DashboardPage() {
  return (
    <main className={styles.page}>
      <header className={styles.topBar}>
        <Link className={styles.logo} href="/" aria-label="PureHive ESG home">
          <img src="/assets/signup/logo-mark.svg" alt="" />
          <span>PureHive ESG</span>
        </Link>
        <div className={styles.topActions}>
          <span className={styles.workspaceName}>Brightway Cleaning</span>
          <span className={styles.avatar}>AC</span>
        </div>
      </header>

      <section className={styles.content}>
        <div className={styles.headingRow}>
          <div>
            <p className={styles.eyebrow}>Workspace dashboard</p>
            <h1>Good morning, Adaeze</h1>
            <p className={styles.intro}>Your workspace is ready. Complete the setup to start proving the work on every site.</p>
          </div>
          <button className={styles.primaryButton} type="button">Add your first site</button>
        </div>

        <div className={styles.stats}>
          {starterCards.map((card) => <article className={styles.statCard} key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.copy}</small>
          </article>)}
        </div>

        <section className={styles.nextCard}>
          <div className={styles.nextCopy}><span className={styles.checkIcon}>✓</span><div><h2>Finish setting up Brightway Cleaning</h2><p>Add a site and contract to unlock evidence coverage tracking.</p></div></div>
          <Link className={styles.secondaryButton} href="/onboarding?step=3">Review onboarding</Link>
        </section>
      </section>
    </main>
  );
}
