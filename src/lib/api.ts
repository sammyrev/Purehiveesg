import { read_stored_workspace_id } from "./session";
export const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://purehives-backend.onrender.com";

export const adminTokenStorageKey = "purehive-admin-token";

export type WaitlistSubmission = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  jobTitle: string;
  companySize: string;
  region: string;
  publicSector: string;
  challenge: string;
  evidenceMethods: string[];
  timeSpent: string;
  interests: string[];
  createdAt: string;
};

export type AdminSession = {
  token: string;
  username: string;
  expiresAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
  total?: number;
};

export class AdminUnauthorizedError extends Error {
  constructor(message = "Unauthorized.") {
    super(message);
    this.name = "AdminUnauthorizedError";
  }
}

const readJson = async <T>(response: Response): Promise<ApiResponse<T>> => {
  return (await response.json()) as ApiResponse<T>;
};

export async function loginAdmin(username: string, password: string): Promise<AdminSession> {
  const response = await fetch(`${apiUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    cache: "no-store",
  });

  const payload = await readJson<AdminSession>(response);

  if (!response.ok || !payload.data?.token) {
    throw new Error(payload.message || "Could not sign in.");
  }

  return payload.data;
}

export async function fetchWaitlistSubmissions(token: string): Promise<WaitlistSubmission[]> {
  const response = await fetch(`${apiUrl}/api/waitlist`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const payload = await readJson<WaitlistSubmission[]>(response);

  if (response.status === 401) {
    throw new AdminUnauthorizedError(payload.message || "Unauthorized.");
  }

  if (!response.ok) {
    throw new Error(payload.message || "Could not load Founding Partner applications.");
  }

  return payload.data ?? [];
}

export class ApiError extends Error {
  status: number;
  /** Machine-readable reason such as CONTRACT_SELECTION_REQUIRED or STALE_REVISION. Branch on this, never on the message. */
  code: string | null;
  /** Recovery data from the server, for example the eligible contracts. */
  details: unknown;
  /** Field-level validation messages when the status is 422. */
  field_errors: { field: string; message: string }[];

  constructor(
    message: string,
    status: number,
    code: string | null = null,
    details: unknown = undefined,
    field_errors: { field: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.field_errors = field_errors;
  }
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  /** Overrides the stored workspace. Pass null to send no workspace header (sign-in and onboarding calls). */
  workspace_id?: string | null;
  /** Extra headers such as Idempotency-Key. */
  headers?: Record<string, string>;
};

/** Calls the PureHive API and returns `data`; throws ApiError with a readable message otherwise. A File/Blob body is sent as-is with its own type. */
export async function api_request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, headers = {} } = options;
  const workspace_id =
    options.workspace_id === undefined && typeof window !== "undefined" ? read_stored_workspace_id() : options.workspace_id;
  const is_file = body instanceof Blob;
  let response: Response;

  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": is_file ? body.type : "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspace_id ? { "X-Workspace-Id": workspace_id } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : is_file ? body : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Can't reach PureHive right now. Check your connection and try again.", 0);
  }

  const payload = (await response.json().catch(() => ({}))) as ApiResponse<T>;

  if (!response.ok) {
    const body_errors = (payload as { errors?: { field: string; message: string }[] }).errors ?? [];
    throw new ApiError(
      payload.message || "Something went wrong. Please try again.",
      response.status,
      (payload as { code?: string }).code ?? null,
      (payload as { details?: unknown }).details,
      body_errors,
    );
  }

  return payload.data as T;
}

/** A new random key for one user action. Reuse the same key when retrying that action so the server never repeats it. */
export const new_idempotency_key = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export type PrivateFilePurpose = "evidence_photo" | "issue_proof" | "contract_document" | "feedback_screenshot";

/**
 * Sends a file to the server, which stores it (images in the public S3 folder, documents privately) and returns the URL to put in the next request body.
 * The browser never talks to the storage bucket directly.
 */
export async function upload_private_file(
  file: File,
  purpose: PrivateFilePurpose,
  token: string | null,
  site_id?: string,
): Promise<string> {
  const query = new URLSearchParams({ purpose, file_name: file.name, ...(site_id ? { site_id } : {}) });
  const data = await api_request<{ file: { file_url: string } }>(`/api/files?${query.toString()}`, { method: "POST", body: file, token });
  return data.file.file_url;
}

/** Gets the address of a stored file: a short-lived signed link for a private contract document (images do not need this; their URL comes with the record). */
export async function get_private_file_link(file_id: string, token: string | null): Promise<string> {
  const data = await api_request<{ url: string }>(`/api/files/${file_id}/access`, { token });
  return data.url;
}

/** Downloads a file response (CSV, Excel, PDF) and hands it to the browser as a save-as download. */
export async function download_file(path: string, token: string | null, fallback_name: string): Promise<void> {
  const workspace_id = read_stored_workspace_id();
  const response = await fetch(`${apiUrl}${path}`, {
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(workspace_id ? { "X-Workspace-Id": workspace_id } : {}) },
    cache: "no-store",
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new ApiError(payload.message || "The download failed. Please try again.", response.status);
  }
  const name = /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? fallback_name;
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoking straight away cancels the download in some browsers, so give it a moment first.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
