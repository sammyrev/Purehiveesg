import styles from "./InviteSkeleton.module.css";

const Bar = ({ className }: { className: string }) => <span className={`${styles.bar} ${className}`} />;

/** The shape of the invite form (invitation card, heading, four fields, button) while the invite is being opened. */
export default function InviteSkeleton() {
  return (
    <div className={styles.stack}>
      <span className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Opening your invite
      </span>
      <div className={styles.card}>
        <Bar className={styles.cardTitle} />
        <Bar className={styles.cardCopy} />
        <Bar className={styles.badge} />
      </div>
      <div>
        <Bar className={styles.heading} />
        <Bar className={styles.headingCopy} />
      </div>
      <div className={styles.fields}>
        {[0, 1, 2, 3].map((field) => (
          <div className={styles.field} key={field}>
            <Bar className={styles.label} />
            <Bar className={styles.input} />
          </div>
        ))}
      </div>
      <Bar className={styles.submit} />
    </div>
  );
}
