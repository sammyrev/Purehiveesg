"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ApiError, download_file } from "@/lib/api";
import { run_in_background } from "@/lib/background";
import styles from "./SiteOverview.module.css";

/** The site's real QR code (it opens the site for assigned operatives) and, for admins, the printable PDF. */
export function SiteQrCard({
  site_id,
  qr_locator,
  token,
  can_download,
}: {
  site_id: string;
  qr_locator: string | null;
  token: string | null;
  can_download: boolean;
}) {
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!qr_locator) return;
    let cancelled = false;
    run_in_background(
      QRCode.toDataURL(`${window.location.origin}/s/${qr_locator}`, {
        errorCorrectionLevel: "M",
        margin: 1,
        width: 176,
        color: { dark: "#120048", light: "#ffffff" },
      }).then((url) => {
        if (!cancelled) setImage(url);
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [qr_locator]);

  const download = async () => {
    setBusy(true);
    setProblem("");
    try {
      await download_file(`/api/sites/${site_id}/qr.pdf`, token, "site-qr.pdf");
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "The PDF could not be downloaded. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${styles.card} ${styles.qrCard}`}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- a generated data URL, not a remote image
        <img className={styles.qrImage} src={image} alt="QR code for this site" width={88} height={88} />
      ) : (
        <div className={styles.qrCode} aria-hidden="true" />
      )}
      <div>
        <h2>Site QR code</h2>
        <p>Operatives scan this to open the site and start recording.</p>
        {can_download ? (
          <button
            className={styles.textLink}
            type="button"
            disabled={busy || !qr_locator}
            aria-busy={busy}
            onClick={() => run_in_background(download())}
          >
            {busy ? "Preparing PDF…" : "Download PDF"}
            <img src="/assets/site-detail/chevron-right-small.svg" alt="" />
          </button>
        ) : (
          <small className={styles.qrNote}>An admin can print this code.</small>
        )}
        {problem ? (
          <small className={styles.qrNote} role="alert">
            {problem}
          </small>
        ) : null}
      </div>
    </section>
  );
}
