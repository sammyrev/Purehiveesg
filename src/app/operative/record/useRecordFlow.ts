"use client";

import { useCallback, useRef, useState } from "react";
import { new_idempotency_key, upload_private_file } from "@/lib/api";
import { check_site_location, type LocationState } from "@/lib/site_location";
import { useAppSelector } from "@/store/hooks";
import { query_string, useAction, useResource } from "@/store/useResource";

export type ApiSite = { site_id: string; name: string; address: string | null; timezone: string };
export type ApiChecklistItem = { item_id: string; label: string; required: boolean; proof_required: boolean };
export type ApiActivity = {
  activity_id: string;
  name: string;
  due_time: string | null;
  weekdays: number[];
  checklist: { items: ApiChecklistItem[] } | null;
};
export type ApiArea = { area_id: string; name: string };

export type EligibleContract = {
  contract_id: string;
  reference?: string;
  name?: string;
  client_name?: string | null;
  requirements: { requirement_id: string; reference?: string; wording?: string }[];
};
export type ContractChoice = { contract_id: string | null; requirement_id: string | null };

export type { LocationState };

export type SubmittedRecord = { record_id: string; submitted_at: string | null; work_date: string; gps_unverified: boolean };

/** All the server work behind the record-work flow: lists, location check, draft, photo upload, submit and issue reports. */
export function useRecordFlow(selected_site_id: string) {
  const token = useAppSelector((state) => state.auth.token);
  const act = useAction();
  const sites = useResource<{ sites: ApiSite[] }>("sites:mine", `/api/sites${query_string({ status: "active", page_size: 100 })}`);
  // Until the person picks a site, work on their first one.
  const site_id = selected_site_id || sites.data?.sites[0]?.site_id || null;
  const activities = useResource<{ activities: ApiActivity[] }>(
    `sites:${site_id}:activities`,
    site_id ? `/api/sites/${site_id}/activities` : null,
  );
  const areas = useResource<{ areas: ApiArea[] }>(`sites:${site_id}:areas`, site_id ? `/api/sites/${site_id}/areas` : null);
  const [location, setLocation] = useState<LocationState>({ status: "idle" });
  // One key per inspection start and one per submit: retrying the same action never creates a second record.
  const start_key = useRef(new_idempotency_key());
  const submit_key = useRef(new_idempotency_key());
  const record_id = useRef<string | null>(null);

  /** Reads the phone's position and records the attempt. A refusal or weak signal never blocks the work; it is flagged for review. */
  const check_location = useCallback(async (): Promise<void> => {
    if (!site_id) return;
    setLocation({ status: "checking" });
    setLocation(await check_site_location(act, site_id));
  }, [act, site_id]);

  /** Starts (or re-finds) the draft inspection so issues can be linked to it before submission. */
  const ensure_draft = useCallback(
    async (activity_id: string | null, area_id: string | null): Promise<string> => {
      if (record_id.current) return record_id.current;
      const data = await act<{ record_id: string }>({
        method: "POST",
        path: "/api/evidence",
        idempotency_key: start_key.current,
        body: { site_id, ...(activity_id ? { activity_id } : {}), ...(area_id ? { area_id } : {}) },
      });
      record_id.current = data.record_id;
      return data.record_id;
    },
    [act, site_id],
  );

  /** Sends each photo to the server, which stores it privately and returns the URL to put in the request. */
  const upload_photos = useCallback(
    (files: File[], purpose: "evidence_photo" | "issue_proof") =>
      Promise.all(files.map((file) => upload_private_file(file, purpose, token, site_id ?? undefined))),
    [site_id, token],
  );

  /** Submits the inspection. Throws an ApiError whose code can be CONTRACT_SELECTION_REQUIRED (details.eligible_contracts) or INSPECTION_INCOMPLETE. */
  const submit = useCallback(
    async (input: {
      activity_id: string | null;
      area_id: string | null;
      checklist: { item_id: string; result: "pass" | "fail" }[];
      files: File[];
      notes: string;
      choice: ContractChoice;
      other_work?: boolean;
    }): Promise<SubmittedRecord> => {
      const id = await ensure_draft(input.activity_id, input.area_id);
      const file_urls = await upload_photos(input.files, "evidence_photo");
      const data = await act<{
        record: { record_id: string; submitted_at: string | null; work_date: string; gps: { unverified: boolean } };
      }>({
        method: "POST",
        path: `/api/evidence/${id}/submit`,
        idempotency_key: submit_key.current,
        invalidate: ["evidence", "dashboard", "home"],
        body: {
          checklist: input.checklist,
          file_urls,
          notes: input.notes.trim() || null,
          area_id: input.area_id,
          ...(input.other_work ? { other_work: true } : {}),
          ...(input.choice.contract_id ? { contract_id: input.choice.contract_id } : {}),
          ...(input.choice.requirement_id ? { requirement_id: input.choice.requirement_id } : {}),
        },
      });
      return {
        record_id: data.record.record_id,
        submitted_at: data.record.submitted_at,
        work_date: data.record.work_date,
        gps_unverified: data.record.gps.unverified,
      };
    },
    [act, ensure_draft, upload_photos],
  );

  /** Sends a corrected version of a rejected inspection. The old version stays in the history. */
  const resubmit = useCallback(
    async (
      redo_id: string,
      input: { checklist: { item_id: string; result: "pass" | "fail" }[]; files: File[]; notes: string; area_id: string | null },
    ): Promise<SubmittedRecord> => {
      const file_urls = await upload_photos(input.files, "evidence_photo");
      const data = await act<{
        record: { record_id: string; submitted_at: string | null; work_date: string; gps: { unverified: boolean } };
      }>({
        method: "POST",
        path: `/api/evidence/${redo_id}/resubmit`,
        idempotency_key: submit_key.current,
        invalidate: ["evidence", "dashboard", "home"],
        body: { checklist: input.checklist, file_urls, notes: input.notes.trim() || null, area_id: input.area_id },
      });
      return {
        record_id: data.record.record_id,
        submitted_at: data.record.submitted_at,
        work_date: data.record.work_date,
        gps_unverified: data.record.gps.unverified,
      };
    },
    [act, upload_photos],
  );

  /** Reports an issue, linked to the inspection draft when there is one. */
  const report_issue = useCallback(
    async (input: {
      title: string;
      category: string;
      priority: string;
      description: string;
      item_id: string | null;
      files: File[];
      link_inspection: boolean;
      activity_id: string | null;
      area_id: string | null;
    }): Promise<{ issue_id: string; title: string }> => {
      const linked = input.link_inspection ? await ensure_draft(input.activity_id, input.area_id) : null;
      const file_urls = await upload_photos(input.files, "issue_proof");
      const data = await act<{ issue: { issue_id: string; title: string } }>({
        method: "POST",
        path: "/api/issues",
        idempotency_key: new_idempotency_key(),
        invalidate: ["issues", "dashboard", "home"],
        body: {
          site_id,
          title: input.title,
          category: input.category,
          priority: input.priority,
          description: input.description.trim() || null,
          file_urls,
          ...(linked ? { record_id: linked, source_item_id: input.item_id } : {}),
        },
      });
      return data.issue;
    },
    [act, ensure_draft, site_id, upload_photos],
  );

  /** Forgets the finished inspection so "Record more work" starts a new one. */
  const reset = useCallback(() => {
    record_id.current = null;
    start_key.current = new_idempotency_key();
    submit_key.current = new_idempotency_key();
  }, []);

  return { site_id, sites, activities, areas, location, check_location, submit, resubmit, report_issue, reset };
}
