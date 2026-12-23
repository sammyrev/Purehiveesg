/* eslint-disable @next/next/no-img-element -- The app shell uses local Figma-exported SVG assets. */
"use client";

import { NotificationBell } from "@/components/NotificationBell";
import { GlobalSearch } from "@/components/GlobalSearch";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ApiError, new_idempotency_key, upload_private_file } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { useAction, useResource } from "@/store/useResource";
import shell from "../../dashboard/page.module.css";
import styles from "./page.module.css";
import { run_in_background } from "@/lib/background";

type IconName =
  | "activity"
  | "alert"
  | "bell"
  | "chevron-down"
  | "clipboard"
  | "contract"
  | "file"
  | "grid"
  | "logout"
  | "message"
  | "plus"
  | "search"
  | "settings"
  | "sites"
  | "team"
  | "upload"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  activity: <path d="M4 13h4l2-8 4 14 2-6h4" />,
  alert: <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3h.01" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  clipboard: <path d="M9 5h6m-8 0H5v16h14V5h-2M9 3h6v4H9V3Zm0 8h6m-6 4h6" />,
  contract: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h5" />,
  file: <path d="M7 3h7l4 4v14H7V3Zm7 0v5h4M10 12h5m-5 4h3" />,
  grid: <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" />,
  logout: <path d="M10 5H5v14h5m5-4 4-3-4-3m4 3H9" />,
  message: <path d="M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <path d="m20 20-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  settings: (
    <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
  ),
  sites: <path d="M4 20V7l8-4 8 4v13M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M9 20v-3h6v3" />,
  team: (
    <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5a3 3 0 0 1 0 5m2 9v-1.5a3.5 3.5 0 0 0-2.5-3.35" />
  ),
  upload: <path d="M12 15V4m0 0L8 8m4-4 4 4M5 15v4h14v-4" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={shell.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

type ApiContractFull = {
  contract_id: string;
  reference: string;
  name: string;
  client: { client_id: string; name: string } | null;
  start_date: string;
  end_date: string;
  reporting_cadence: string;
  contact?: { email: string | null };
  sites: { site_id: string; name: string }[];
};
type ApiClient = { client_id: string; name: string };
type ApiSiteOption = { site_id: string; name: string };

const frequencyOptions = ["Weekly", "Monthly", "Quarterly", "None"];
const cadence_of = (label: string): string => label.toLowerCase();
const label_of = (cadence: string): string => (cadence ? cadence[0].toUpperCase() + cadence.slice(1) : "Monthly");

/** Loads the contract being edited (if any), then shows the form. */
function ContractLoader() {
  const edit_id = useSearchParams().get("edit");
  const detail = useResource<{ contract: ApiContractFull }>(`contract:${edit_id}`, edit_id ? `/api/contracts/${edit_id}` : null);
  if (edit_id && !detail.data)
    return (
      <p role="status" style={{ padding: 24 }}>
        Loading contract…
      </p>
    );
  return <ContractForm key={edit_id ?? "new"} editId={edit_id} initial={detail.data?.contract ?? null} />;
}

export default function NewContractPage() {
  return (
    <Suspense fallback={null}>
      <ContractLoader />
    </Suspense>
  );
}

function ContractForm({ editId, initial }: { editId: string | null; initial: ApiContractFull | null }) {
  const router = useRouter();
  const act = useAction();
  const token = useAppSelector((state) => state.auth.token);
  const clients = useResource<{ clients: ApiClient[] }>("clients", "/api/clients");
  const site_list = useResource<{ sites: ApiSiteOption[] }>("sites:options", "/api/sites?status=active&page_size=100");
  const [contractName, setContractName] = useState(initial?.name ?? "");
  const [client, setClient] = useState(initial?.client?.name ?? "");
  const [newClient, setNewClient] = useState("");
  const [clientReference, setClientReference] = useState(initial?.reference ?? "");
  const [startDate, setStartDate] = useState(initial?.start_date ?? "");
  const [endDate, setEndDate] = useState(initial?.end_date ?? "");
  const [siteIds, setSiteIds] = useState<string[]>(initial?.sites.map((site) => site.site_id) ?? []);
  const [frequency, setFrequency] = useState(label_of(initial?.reporting_cadence ?? "monthly"));
  const [contact, setContact] = useState(initial?.contact?.email ?? "");
  const [openDropdown, setOpenDropdown] = useState<"client" | "site" | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileName = file?.name ?? "";
  const clientDropdownRef = useRef<HTMLDivElement | null>(null);
  const siteDropdownRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileClientDropdownRef = useRef<HTMLDivElement | null>(null);
  const mobileSiteDropdownRef = useRef<HTMLDivElement | null>(null);
  const mobileFileInputRef = useRef<HTMLInputElement | null>(null);
  const clientOptions = (clients.data?.clients ?? []).map((item) => item.name);
  const all_sites = site_list.data?.sites ?? [];
  const site_name = (id: string) =>
    all_sites.find((site) => site.site_id === id)?.name ?? initial?.sites.find((site) => site.site_id === id)?.name ?? "Site";

  /** Finds the client's id, creating the client first when the name is new. */
  const resolve_client = async (name: string): Promise<string> => {
    const existing = clients.data?.clients.find((item) => item.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing.client_id;
    const created = await act<{ client: ApiClient }>({ method: "POST", path: "/api/clients", body: { name }, invalidate: ["clients"] });
    return created.client.client_id;
  };

  /** Creates the contract (or saves changes), attaches the chosen document, then opens it. */
  const save = async () => {
    if (!contractName.trim() || !clientReference.trim() || !client.trim() || !startDate || !endDate) {
      setError("Enter the contract name, client, reference and both dates.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const body = {
        name: contractName.trim(),
        reference: clientReference.trim(),
        start_date: startDate,
        end_date: endDate,
        reporting_cadence: cadence_of(frequency),
        contact_email: contact.trim() || null,
      };
      let contract_id = editId ?? "";
      if (editId) {
        await act({ method: "PATCH", path: `/api/contracts/${editId}`, body, invalidate: ["contract", "contracts"] });
        const before = initial?.sites.map((site) => site.site_id) ?? [];
        for (const id of siteIds.filter((item) => !before.includes(item)))
          await act({
            method: "POST",
            path: `/api/contracts/${editId}/sites`,
            body: { site_id: id },
            invalidate: ["contract", "contracts"],
          });
        for (const id of before.filter((item) => !siteIds.includes(item)))
          await act({ method: "DELETE", path: `/api/contracts/${editId}/sites/${id}`, invalidate: ["contract", "contracts"] });
      } else {
        const client_id = await resolve_client(client.trim());
        const created = await act<{ contract: { contract_id: string } }>({
          method: "POST",
          path: "/api/contracts",
          body: { ...body, client_id, site_ids: siteIds },
          idempotency_key: new_idempotency_key(),
          invalidate: ["contracts"],
        });
        contract_id = created.contract.contract_id;
      }
      if (file) {
        const file_url = await upload_private_file(file, "contract_document", token);
        await act({
          method: "POST",
          path: `/api/contracts/${contract_id}/documents`,
          body: { file_url, title: file.name },
          invalidate: ["contract"],
        });
      }
      router.push(`/admin/contracts/${contract_id}`);
    } catch (failure) {
      setError(failure instanceof ApiError ? (failure.field_errors[0]?.message ?? failure.message) : "We couldn't save the contract.");
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (event: PointerEvent) => {
      const dropdownRef = openDropdown === "client" ? clientDropdownRef : siteDropdownRef;
      const mobileDropdownRef = openDropdown === "client" ? mobileClientDropdownRef : mobileSiteDropdownRef;
      if (
        event.target instanceof Node &&
        (dropdownRef.current?.contains(event.target) || mobileDropdownRef.current?.contains(event.target))
      )
        return;
      setOpenDropdown(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openDropdown]);

  const availableSites = all_sites.filter((site) => !siteIds.includes(site.site_id));

  return (
    <main className={shell.page}>
      <AdminSidebar />
      <section className={`${shell.main} ${styles.contractMain}`}>
        <header className={shell.topbar}>
          <p className={shell.breadcrumb}>Contracts / New contract</p>
          <GlobalSearch className={shell.search} icon="/assets/dashboard/topbar-search.svg" />
          <NotificationBell />
        </header>
        <div className={styles.content}>
          {
            <>
              {error ? (
                <p role="alert" style={{ color: "#b42318", margin: "0 0 12px", fontSize: 14 }}>
                  {error}
                </p>
              ) : null}
              <div className={styles.desktopContractCreateView}>
                <div className={styles.pageHeader}>
                  <div className={styles.headingRow}>
                    <Link className={styles.backButton} href="/admin/contracts" aria-label="Back to contracts">
                      <img src="/assets/contracts/chevron-left.svg" alt="" />
                    </Link>
                    <div>
                      <h1>{editId ? "Edit contract" : "New contract"}</h1>
                      <p>{editId ? "Contract details." : "Step 1 of 2 — contract details. You'll add requirements next."}</p>
                    </div>
                  </div>
                  <div className={styles.headerActions}>
                    <Link className={styles.cancelButton} href={editId ? `/admin/contracts/${editId}` : "/admin/contracts"}>
                      Cancel
                    </Link>
                    <button className={styles.saveButton} type="button" disabled={saving} onClick={() => run_in_background(save())}>
                      {saving ? "Saving…" : editId ? "Save changes" : "Save & add requirements"}
                    </button>
                  </div>
                </div>
                <form className={styles.formLayout} onSubmit={(event) => event.preventDefault()}>
                  <section className={styles.formCard}>
                    <h2>Contract details</h2>
                    <label className={styles.formGroup}>
                      <span>Contract name</span>
                      <input
                        className={styles.field}
                        placeholder="e.g. Office cleaning 2026"
                        value={contractName}
                        onChange={(event) => setContractName(event.target.value)}
                      />
                    </label>
                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <span>Client</span>
                        <div className={styles.dropdownWrap} ref={clientDropdownRef}>
                          <button
                            className={styles.fieldButton}
                            type="button"
                            aria-haspopup="listbox"
                            aria-expanded={openDropdown === "client"}
                            onClick={() => setOpenDropdown((current) => (current === "client" ? null : "client"))}
                          >
                            <span>{client || "Choose a client"}</span>
                            <Icon name="chevron-down" size={16} />
                          </button>
                          {openDropdown === "client" ? (
                            <div className={styles.dropdownMenu} role="listbox">
                              {clientOptions.map((option) => (
                                <button
                                  key={option}
                                  type="button"
                                  role="option"
                                  aria-selected={option === client}
                                  onClick={() => {
                                    setClient(option);
                                    setOpenDropdown(null);
                                  }}
                                >
                                  {option}
                                </button>
                              ))}
                              {!editId ? (
                                <span style={{ display: "flex", gap: 6, padding: 6 }}>
                                  <input
                                    aria-label="New client"
                                    placeholder="New client name"
                                    value={newClient}
                                    onChange={(event) => setNewClient(event.target.value)}
                                    style={{
                                      flex: 1,
                                      minWidth: 0,
                                      height: 32,
                                      borderRadius: 6,
                                      border: "1px solid #d0d5dd",
                                      padding: "0 8px",
                                    }}
                                  />
                                  <button
                                    type="button"
                                    disabled={!newClient.trim()}
                                    onClick={() => {
                                      setClient(newClient.trim());
                                      setNewClient("");
                                      setOpenDropdown(null);
                                    }}
                                  >
                                    Use
                                  </button>
                                </span>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </div>
                      <label className={styles.formGroup}>
                        <span>Client contract reference</span>
                        <input
                          className={styles.field}
                          placeholder="Client contract reference"
                          value={clientReference}
                          onChange={(event) => setClientReference(event.target.value)}
                        />
                      </label>
                    </div>
                    <div className={styles.formRow}>
                      <label className={styles.formGroup}>
                        <span>Start date</span>
                        <input
                          className={styles.field}
                          type="date"
                          value={startDate}
                          onChange={(event) => setStartDate(event.target.value)}
                        />
                      </label>
                      <label className={styles.formGroup}>
                        <span>End date</span>
                        <input className={styles.field} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
                      </label>
                    </div>
                    <div className={styles.formGroup}>
                      <span>Sites covered</span>
                      <div className={styles.chipRow}>
                        {siteIds.map((id) => (
                          <span className={styles.siteChip} key={id}>
                            {site_name(id)}
                            <button
                              type="button"
                              aria-label={`Remove ${site_name(id)}`}
                              onClick={() => setSiteIds((current) => current.filter((item) => item !== id))}
                            >
                              <Icon name="x" size={14} />
                            </button>
                          </span>
                        ))}
                        <div className={styles.sitePicker} ref={siteDropdownRef}>
                          <button
                            className={styles.addSiteButton}
                            type="button"
                            onClick={() => setOpenDropdown((current) => (current === "site" ? null : "site"))}
                          >
                            <Icon name="plus" size={14} />
                            Add site
                          </button>
                          {openDropdown === "site" ? (
                            <div className={styles.dropdownMenu} role="listbox">
                              {availableSites.length > 0 ? (
                                availableSites.map((site) => (
                                  <button
                                    key={site.site_id}
                                    type="button"
                                    role="option"
                                    aria-selected="false"
                                    onClick={() => {
                                      setSiteIds((current) => [...current, site.site_id]);
                                      setOpenDropdown(null);
                                    }}
                                  >
                                    {site.name}
                                  </button>
                                ))
                              ) : (
                                <span className={styles.noOptions}>All available sites added</span>
                              )}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className={styles.formGroup}>
                      <span>Client reporting frequency</span>
                      <div className={styles.frequencyRow}>
                        {frequencyOptions.map((option) => (
                          <button
                            className={`${styles.frequencyChip} ${frequency === option ? styles.frequencyActive : ""}`}
                            key={option}
                            type="button"
                            onClick={() => setFrequency(option)}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className={styles.formGroup}>
                      <span>Client contact for reports</span>
                      <input className={styles.field} type="email" value={contact} onChange={(event) => setContact(event.target.value)} />
                      <small>Reports can be shared with this address</small>
                    </label>
                  </section>
                  <aside className={styles.asideStack}>
                    <section className={styles.uploadCard}>
                      <span className={styles.uploadIcon}>
                        <Icon name="upload" size={24} />
                      </span>
                      <h2>Upload the contract or specification</h2>
                      <p>PDF or Word, up to 20 MB. Kept with the contract for audits — we don&apos;t read it automatically in the pilot.</p>
                      <input
                        ref={fileInputRef}
                        className={styles.fileInput}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                      />
                      {fileName ? <small className={styles.fileName}>{fileName}</small> : null}
                      <button className={styles.chooseButton} type="button" onClick={() => fileInputRef.current?.click()}>
                        {fileName ? "Replace file" : "Choose file"}
                      </button>
                    </section>
                    <section className={styles.nextCard}>
                      <h2>What happens next?</h2>
                      {[
                        "Add requirements from the contract (e.g. “Daily washroom inspection”).",
                        "Choose what evidence proves each one — photo, checklist, log, supervisor sign-off.",
                        "Evidence recorded on site is mapped to them automatically.",
                      ].map((step, index) => (
                        <div className={styles.nextRow} key={step}>
                          <span>{index + 1}</span>
                          <p>{step}</p>
                        </div>
                      ))}
                    </section>
                  </aside>
                </form>
              </div>
              <div className={styles.mobileContractCreateView}>
                <header className={styles.mobileContractHeader}>
                  <Link className={styles.mobileBackButton} href="/admin/contracts" aria-label="Back to contracts">
                    <img src="/assets/contracts/chevron-left.svg" alt="" />
                  </Link>
                  <h1>{editId ? "Edit contract" : "New contract"}</h1>
                  <span className={styles.mobileHeaderSpacer} />
                </header>
                <div className={styles.mobileContractBody}>
                  <p className={styles.mobileStep}>Step 1 of 2 · Contract details</p>
                  <form className={styles.mobileContractForm} onSubmit={(event) => event.preventDefault()}>
                    <label className={styles.formGroup}>
                      <span>Contract name</span>
                      <input
                        className={styles.field}
                        placeholder="e.g. Office cleaning 2026"
                        value={contractName}
                        onChange={(event) => setContractName(event.target.value)}
                      />
                    </label>
                    <div className={styles.formGroup}>
                      <span>Client</span>
                      <div className={`${styles.dropdownWrap} ${styles.mobileDropdownWrap}`} ref={mobileClientDropdownRef}>
                        <button
                          className={styles.fieldButton}
                          type="button"
                          aria-haspopup="listbox"
                          aria-expanded={openDropdown === "client"}
                          onClick={() => setOpenDropdown((current) => (current === "client" ? null : "client"))}
                        >
                          <span>{client || "Choose a client"}</span>
                          <img src="/assets/contracts/chevron-down.svg" alt="" />
                        </button>
                        {openDropdown === "client" ? (
                          <div className={styles.dropdownMenu} role="listbox">
                            {clientOptions.map((option) => (
                              <button
                                key={option}
                                type="button"
                                role="option"
                                aria-selected={option === client}
                                onClick={() => {
                                  setClient(option);
                                  setOpenDropdown(null);
                                }}
                              >
                                {option}
                              </button>
                            ))}
                            {!editId ? (
                              <span style={{ display: "flex", gap: 6, padding: 6 }}>
                                <input
                                  aria-label="New client"
                                  placeholder="New client name"
                                  value={newClient}
                                  onChange={(event) => setNewClient(event.target.value)}
                                  style={{
                                    flex: 1,
                                    minWidth: 0,
                                    height: 32,
                                    borderRadius: 6,
                                    border: "1px solid #d0d5dd",
                                    padding: "0 8px",
                                  }}
                                />
                                <button
                                  type="button"
                                  disabled={!newClient.trim()}
                                  onClick={() => {
                                    setClient(newClient.trim());
                                    setNewClient("");
                                    setOpenDropdown(null);
                                  }}
                                >
                                  Use
                                </button>
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <label className={styles.formGroup}>
                      <span>Client reference</span>
                      <input
                        className={styles.field}
                        placeholder="Client contract reference"
                        value={clientReference}
                        onChange={(event) => setClientReference(event.target.value)}
                      />
                    </label>
                    <div className={`${styles.formRow} ${styles.mobileDateRow}`}>
                      <label className={styles.formGroup}>
                        <span>Start</span>
                        <input
                          className={styles.field}
                          type="date"
                          value={startDate}
                          onChange={(event) => setStartDate(event.target.value)}
                        />
                      </label>
                      <label className={styles.formGroup}>
                        <span>End</span>
                        <input className={styles.field} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
                      </label>
                    </div>
                    <div className={styles.formGroup}>
                      <span>Sites covered</span>
                      <div className={`${styles.chipRow} ${styles.mobileSiteChipRow}`}>
                        {siteIds.map((id) => (
                          <span className={styles.siteChip} key={id}>
                            {site_name(id)}
                            <button
                              type="button"
                              aria-label={`Remove ${site_name(id)}`}
                              onClick={() => setSiteIds((current) => current.filter((item) => item !== id))}
                            >
                              <Icon name="x" size={14} />
                            </button>
                          </span>
                        ))}
                        <div className={styles.sitePicker} ref={mobileSiteDropdownRef}>
                          <button
                            className={styles.addSiteButton}
                            type="button"
                            onClick={() => setOpenDropdown((current) => (current === "site" ? null : "site"))}
                          >
                            <Icon name="plus" size={14} />
                            Add
                          </button>
                          {openDropdown === "site" ? (
                            <div className={styles.dropdownMenu} role="listbox">
                              {availableSites.length > 0 ? (
                                availableSites.map((site) => (
                                  <button
                                    key={site.site_id}
                                    type="button"
                                    role="option"
                                    aria-selected="false"
                                    onClick={() => {
                                      setSiteIds((current) => [...current, site.site_id]);
                                      setOpenDropdown(null);
                                    }}
                                  >
                                    {site.name}
                                  </button>
                                ))
                              ) : (
                                <span className={styles.noOptions}>All available sites added</span>
                              )}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className={styles.formGroup}>
                      <span>Reporting frequency</span>
                      <div className={styles.frequencyRow}>
                        {frequencyOptions.slice(0, 3).map((option) => (
                          <button
                            className={`${styles.frequencyChip} ${frequency === option ? styles.frequencyActive : ""}`}
                            key={option}
                            type="button"
                            onClick={() => setFrequency(option)}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                    <section className={`${styles.uploadCard} ${styles.mobileUploadCard}`}>
                      <span className={styles.uploadIcon}>
                        <img src="/assets/contracts/upload.svg" alt="" />
                      </span>
                      <div>
                        <h2>Upload contract (optional)</h2>
                        <p>PDF or Word, kept for audits</p>
                      </div>
                      <input
                        ref={mobileFileInputRef}
                        className={styles.fileInput}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                      />
                      {fileName ? <small className={styles.fileName}>{fileName}</small> : null}
                      <button className={styles.chooseButton} type="button" onClick={() => mobileFileInputRef.current?.click()}>
                        {fileName ? "Replace file" : "Choose file"}
                      </button>
                    </section>
                  </form>
                </div>
                <div className={styles.mobileBottomAction}>
                  <button className={styles.mobileSaveButton} type="button" disabled={saving} onClick={() => run_in_background(save())}>
                    {saving ? "Saving…" : editId ? "Save changes" : "Save & add requirements"}
                  </button>
                </div>
              </div>
            </>
          }
        </div>
      </section>
    </main>
  );
}
