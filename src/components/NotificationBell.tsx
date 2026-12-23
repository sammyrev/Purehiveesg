/* eslint-disable @next/next/no-img-element -- The bell is a local SVG asset. */
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/admin/dashboard/page.module.css";
import bell_styles from "./NotificationBell.module.css";
import { when_label } from "@/lib/work_types";
import { useAppSelector } from "@/store/hooks";
import { useAction, useResource } from "@/store/useResource";
import { run_in_background } from "@/lib/background";
import { HelpButton } from "@/components/HelpButton";

type Notice = {
  notification_id: string;
  title: string;
  body: string | null;
  deep_link: string | null;
  is_read: boolean;
  created_at: string;
};

/** How often the bell shakes while there are unread notices. */
const BELL_SHAKE_INTERVAL_MS = 25_000;

/** The bell in the top bar: unread count, the latest notices, and "mark all read". Opening a notice marks it read and goes to what it is about. */
export function NotificationBell() {
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);
  const act = useAction();
  const list = useResource<{ notifications: Notice[]; unread_count: number }>(
    "notifications",
    token ? "/api/notifications?page_size=15" : null,
    { stale_ms: 120_000 },
  );
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [ringing, setRinging] = useState(false);
  const unread_count = list.data?.unread_count ?? 0;

  // With unread notices and the list closed, the bell shakes now and then to catch the eye.
  useEffect(() => {
    if (unread_count === 0 || open) return;
    let stop: number | undefined;
    const ring = () => {
      setRinging(true);
      stop = window.setTimeout(() => setRinging(false), 1000);
    };
    const first = window.setTimeout(ring, 3000);
    const every = window.setInterval(ring, BELL_SHAKE_INTERVAL_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
      window.clearTimeout(stop);
      setRinging(false);
    };
  }, [unread_count, open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (event.target instanceof Node && root.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  /** Marks one notice read, then goes to its page. */
  const open_notice = async (notice: Notice) => {
    setOpen(false);
    if (!notice.is_read)
      await act({ method: "POST", path: `/api/notifications/${notice.notification_id}/read`, invalidate: ["notifications"] }).catch(
        () => undefined,
      );
    if (notice.deep_link) router.push(notice.deep_link);
  };
  const read_all = async () => {
    await act({ method: "POST", path: "/api/notifications/read-all", invalidate: ["notifications"] }).catch(() => undefined);
  };

  const unread = list.data?.unread_count ?? 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <HelpButton />
      <div ref={root} style={{ position: "relative" }}>
        <button
          className={`${styles.notification} ${bell_styles.hoverable}`}
          type="button"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <img className={ringing ? bell_styles.ring : undefined} src="/assets/dashboard/topbar-bell.svg" alt="" />
          {unread ? (
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                minWidth: 16,
                height: 16,
                padding: "0 4px",
                borderRadius: 8,
                background: "#d92d20",
                color: "#fff",
                fontSize: 10,
                lineHeight: "16px",
                fontWeight: 700,
              }}
            >
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </button>
        {open ? (
          <div
            role="menu"
            style={{
              position: "absolute",
              right: 0,
              top: "calc(100% + 8px)",
              width: 340,
              maxHeight: 420,
              overflowY: "auto",
              background: "#fff",
              border: "1px solid #e4e2eb",
              borderRadius: 12,
              boxShadow: "0 12px 32px rgba(16,24,40,.14)",
              zIndex: 60,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 14px",
                borderBottom: "1px solid #eeecf3",
              }}
            >
              <strong>Notifications</strong>
              <button
                type="button"
                disabled={!unread}
                onClick={() => run_in_background(read_all())}
                style={{ border: 0, background: "none", color: "#5b3fd1", cursor: unread ? "pointer" : "default" }}
              >
                Mark all read
              </button>
            </div>
            {(list.data?.notifications ?? []).length === 0 ? (
              <p style={{ padding: 14, margin: 0 }}>{list.loading ? "Loading…" : "You're all caught up."}</p>
            ) : null}
            {(list.data?.notifications ?? []).map((notice) => (
              <button
                key={notice.notification_id}
                type="button"
                role="menuitem"
                onClick={() => run_in_background(open_notice(notice))}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 14px",
                  border: 0,
                  borderBottom: "1px solid #f4f3f8",
                  background: notice.is_read ? "#fff" : "#f6f4ff",
                  cursor: "pointer",
                }}
              >
                <strong style={{ display: "block", fontSize: 13 }}>{notice.title}</strong>
                {notice.body ? <span style={{ display: "block", fontSize: 12, color: "#4b4a58" }}>{notice.body}</span> : null}
                <small style={{ color: "#7a7890" }}>{when_label(notice.created_at)}</small>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
