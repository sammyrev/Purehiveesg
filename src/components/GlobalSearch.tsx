/* eslint-disable @next/next/no-img-element -- The search icon is a local SVG asset. */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api_request } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";

type Results = {
  sites: { site_id: string; name: string; address: string }[];
  issues: { issue_id: string; title: string; state: string; link: string }[];
  contracts: { contract_id: string; reference: string; name: string }[];
};

/** The top-bar search: waits for two letters, asks the server, and lists the sites, issues and contracts this person may open. */
export function GlobalSearch({ className = "", icon = "/assets/dashboard/topbar-search.svg" }: { className?: string; icon?: string }) {
  const token = useAppSelector((state) => state.auth.token);
  const role = useAppSelector((state) => state.workspace.list.find((item) => item.workspace_id === state.workspace.active_id)?.role ?? state.auth.user?.role);
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLabelElement>(null);

  useEffect(() => {
    if (term.trim().length < 2 || !token) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      api_request<Results>(`/api/dashboard/search?q=${encodeURIComponent(term.trim())}`, { token })
        .then((data) => { if (!cancelled) { setResults(data); setOpen(true); } })
        .catch(() => { if (!cancelled) setResults(null); });
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [term, token]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!(event.target instanceof Node && root.current?.contains(event.target))) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const site_root = role === "supervisor" ? "/supervisor/sites" : role === "admin" ? "/admin/sites" : null;
  const empty = results && !results.sites.length && !results.issues.length && !results.contracts.length;
  const row: React.CSSProperties = { display: "block", padding: "8px 14px", textDecoration: "none", color: "inherit" };
  return (
    <label className={className} ref={root} style={{ position: "relative" }}>
      <img src={icon} alt="" />
      <input placeholder="Search sites, evidence, issues…" aria-label="Search sites, evidence, issues" value={term} onChange={(event) => { setTerm(event.target.value); if (event.target.value.trim().length < 2) setOpen(false); }} onFocus={() => results && setOpen(true)} />
      {open && results ? (
        <div role="listbox" style={{ position: "absolute", left: 0, top: "calc(100% + 8px)", width: 360, maxHeight: 420, overflowY: "auto", background: "#fff", border: "1px solid #e4e2eb", borderRadius: 12, boxShadow: "0 12px 32px rgba(16,24,40,.14)", zIndex: 70 }}>
          {empty ? <p style={{ padding: 14, margin: 0 }}>Nothing found for “{term.trim()}”.</p> : null}
          {site_root && results.sites.length ? <p style={{ margin: 0, padding: "10px 14px 4px", fontSize: 11, fontWeight: 700, color: "#7a7890" }}>SITES</p> : null}
          {site_root ? results.sites.map((site) => <Link prefetch={false} key={site.site_id} href={`${site_root}/${site.site_id}`} style={row} onClick={() => setOpen(false)}><strong style={{ fontSize: 13 }}>{site.name}</strong><small style={{ display: "block", color: "#7a7890" }}>{site.address}</small></Link>) : null}
          {results.issues.length ? <p style={{ margin: 0, padding: "10px 14px 4px", fontSize: 11, fontWeight: 700, color: "#7a7890" }}>ISSUES</p> : null}
          {results.issues.map((issue) => <Link prefetch={false} key={issue.issue_id} href={issue.link} style={row} onClick={() => setOpen(false)}><strong style={{ fontSize: 13 }}>{issue.title}</strong><small style={{ display: "block", color: "#7a7890" }}>{issue.state.replace(/_/g, " ")}</small></Link>)}
          {role === "admin" && results.contracts.length ? <p style={{ margin: 0, padding: "10px 14px 4px", fontSize: 11, fontWeight: 700, color: "#7a7890" }}>CONTRACTS</p> : null}
          {role === "admin" ? results.contracts.map((contract) => <Link prefetch={false} key={contract.contract_id} href={`/admin/contracts/${contract.contract_id}`} style={row} onClick={() => setOpen(false)}><strong style={{ fontSize: 13 }}>{contract.name}</strong><small style={{ display: "block", color: "#7a7890" }}>{contract.reference}</small></Link>) : null}
        </div>
      ) : null}
    </label>
  );
}
