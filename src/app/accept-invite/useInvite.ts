"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { ApiError, api_request } from "@/lib/api";
import type { InvitePreview, InviteRole } from "@/lib/api_types";
import { invite_path_for_role } from "@/lib/team_roles";
import { accept_invite } from "@/store/auth_slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { form_text } from "@/lib/form";

type PreviewState =
  { token: string; status: "ready"; preview: InvitePreview } | { token: string; status: "invalid" | "expired" | "error"; message: string };

const subscribe_to_hash = (on_change: () => void) => {
  window.addEventListener("hashchange", on_change);
  return () => window.removeEventListener("hashchange", on_change);
};

/** The invite token lives in the URL fragment (#token=…) so it never reaches server logs or Referer headers. */
const read_token = () => new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token") ?? "";

/**
 * Shared by the admin, supervisor and operative invite screens: loads the invite, sends people to the screen
 * that matches their role, and creates the account. Returns `problem` when the link can't be used.
 */
export function useInvite(expected_role: InviteRole) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const is_loading = useAppSelector((state) => state.auth.status === "loading");
  const [is_redirecting, set_redirecting] = useState(false);
  const is_submitting = is_loading || is_redirecting;
  const invite_token = useSyncExternalStore(subscribe_to_hash, read_token, () => "");
  const [loaded, set_loaded] = useState<PreviewState | null>(null);
  const [form_message, set_form_message] = useState("");

  useEffect(() => {
    if (!invite_token) return;
    let cancelled = false;
    api_request<{ invite: InvitePreview }>(`/api/invites/${invite_token}`)
      .then(({ invite: preview }) => {
        if (cancelled) return;
        if (preview.role !== expected_role) {
          router.replace(`${invite_path_for_role(preview.role)}${window.location.hash}`);
          return;
        }
        set_loaded({ token: invite_token, status: "ready", preview });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const status = error instanceof ApiError ? error.status : 0;
        const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
        set_loaded({ token: invite_token, status: status === 410 ? "expired" : status === 404 ? "invalid" : "error", message });
      });
    return () => {
      cancelled = true;
    };
  }, [invite_token, expected_role, router]);

  const state = loaded && loaded.token === invite_token ? loaded : null;

  const problem = !invite_token
    ? { title: "This invite link is incomplete", copy: "Open the link from your invite email again, or ask your admin to resend it." }
    : state?.status === "invalid"
      ? { title: "This invite link is no longer valid", copy: "It may have been used or cancelled. Ask your admin to send a new one." }
      : state?.status === "expired"
        ? { title: "This invite has expired", copy: "Invite links work for 7 days. Ask your admin to resend it." }
        : state?.status === "error"
          ? { title: "We couldn't open your invite", copy: state.message }
          : null;

  /** `accepted_terms` is passed by screens that show the checkbox; the others show the terms as a notice. */
  const submit = async (event: FormEvent<HTMLFormElement>, accepted_terms = true) => {
    event.preventDefault();
    if (is_submitting) return;
    set_form_message("");
    if (!accepted_terms) {
      set_form_message("Please accept the pilot terms and privacy notice to continue.");
      return;
    }
    const form_data = new FormData(event.currentTarget);
    const password = form_text(form_data, "password");
    const confirmation = form_text(form_data, "confirmation");
    if (password !== confirmation) {
      set_form_message("Passwords do not match.");
      return;
    }
    const full_name = form_text(form_data, "name").trim();
    const result = await dispatch(accept_invite({ invite_token, input: { full_name, password, confirmation, accepted_terms: true } }));
    if (accept_invite.fulfilled.match(result)) {
      set_redirecting(true);
      // Drop the one-time token from the address bar before moving on.
      window.history.replaceState(null, "", window.location.pathname);
      router.push(`/authenticator?mode=setup&name=${encodeURIComponent(full_name.split(" ")[0])}&role=${result.payload.user.role}`);
      return;
    }
    set_form_message(result.payload ?? "Could not create your account. Please try again.");
  };

  return { state, problem, is_submitting, form_message, set_form_message, submit };
}
