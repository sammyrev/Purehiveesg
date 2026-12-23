"use client";

import { useEffect, useRef, useState } from "react";
import { run_in_background } from "@/lib/background";

type Detector = { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> };
type DetectorCtor = new (options: { formats: string[] }) => Detector;

/** Pulls the site code out of a scanned link (…/s/<code>) or a typed code. */
export const locator_from = (text: string): string => {
  const value = text.trim();
  const match = /\/s\/([A-Za-z0-9_-]+)/.exec(value);
  return match ? match[1] : value;
};

/** A camera pop-up that reads a site QR code, with a typed-code fallback for browsers that cannot scan. */
export function QrScanner({ onCode, onClose, error }: { onCode: (locator: string) => void; onClose: () => void; error: string | null }) {
  const video = useRef<HTMLVideoElement>(null);
  const [typed, setTyped] = useState("");
  const [camera_note, setCameraNote] = useState<string | null>(null);

  useEffect(() => {
    const Detector = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      run_in_background(
        Promise.resolve().then(() =>
          setCameraNote(
            "This browser can't scan from the camera. Open your phone's camera app and scan the code, or type the code printed under it.",
          ),
        ),
      );
      return;
    }
    let stream: MediaStream | null = null;
    let stopped = false;
    const detector = new Detector({ formats: ["qr_code"] });

    /** Looks at the camera picture a few times a second until a code is found. */
    const look = async () => {
      if (stopped || !video.current) return;
      try {
        const found = await detector.detect(video.current);
        if (found[0]?.rawValue) {
          onCode(locator_from(found[0].rawValue));
          return;
        }
      } catch {
        // A frame that cannot be read is skipped.
      }
      window.setTimeout(() => run_in_background(look()), 300);
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((media) => {
        if (stopped) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        if (video.current) {
          video.current.srcObject = media;
          run_in_background(video.current.play().then(() => run_in_background(look())));
        }
      })
      .catch(() => setCameraNote("We couldn't open the camera. Allow camera access, or type the code printed under the QR."));
    return () => {
      stopped = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onCode]);

  return (
    <div
      role="presentation"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(16,24,40,.6)",
        display: "grid",
        placeItems: "center",
        zIndex: 50,
        padding: 16,
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Scan site QR code"
        onClick={(event) => event.stopPropagation()}
        style={{ background: "#fff", borderRadius: 14, padding: 20, width: "min(420px, 100%)", display: "grid", gap: 12 }}
      >
        <h2 style={{ margin: 0, fontSize: 18 }}>Scan site QR code</h2>
        <video
          ref={video}
          muted
          playsInline
          style={{ width: "100%", borderRadius: 10, background: "#101828", aspectRatio: "4 / 3", objectFit: "cover" }}
        />
        {camera_note ? <p style={{ margin: 0, fontSize: 14, color: "#475467" }}>{camera_note}</p> : null}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (typed.trim()) onCode(locator_from(typed));
          }}
          style={{ display: "flex", gap: 8 }}
        >
          <input
            aria-label="Site code"
            placeholder="Type the site code"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            style={{ flex: 1, minWidth: 0, height: 40, borderRadius: 8, border: "1px solid #d0d5dd", padding: "0 10px" }}
          />
          <button
            type="submit"
            disabled={!typed.trim()}
            style={{ height: 40, padding: "0 14px", borderRadius: 8, border: 0, background: "#0b7a53", color: "#fff", fontWeight: 600 }}
          >
            Go
          </button>
        </form>
        {error ? (
          <p role="alert" style={{ margin: 0, fontSize: 14, color: "#b42318" }}>
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          style={{ height: 40, borderRadius: 8, border: "1px solid #d0d5dd", background: "#fff", fontWeight: 600 }}
        >
          Cancel
        </button>
      </section>
    </div>
  );
}
