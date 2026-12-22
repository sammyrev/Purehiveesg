export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "https://purehives-backend.onrender.com";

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

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
};

/** Calls the PureHive API and returns `data`; throws ApiError with a readable message otherwise. A File/Blob body is sent as-is with its own type. */
export async function api_request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;
  const is_file = body instanceof Blob;
  let response: Response;

  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": is_file ? body.type : "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : is_file ? body : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Can't reach PureHive right now. Check your connection and try again.", 0);
  }

  const payload = (await response.json().catch(() => ({}))) as ApiResponse<T>;

  if (!response.ok) {
    throw new ApiError(payload.message || "Something went wrong. Please try again.", response.status);
  }

  return payload.data as T;
}
