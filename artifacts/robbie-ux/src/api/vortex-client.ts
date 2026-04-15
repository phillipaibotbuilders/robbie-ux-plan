/**
 * Base fetch wrapper for Vortex API calls.
 *
 * Auth: cookie-based for web. The browser attaches session cookies automatically —
 * no explicit token attachment is required in Phase 0.
 *
 * If a session is required in future, call setAuthTokenGetter() from @workspace/api-client-react
 * before the first fetch.
 */

const BASE = "/api";

export type VortexError = {
  code: string;
  message: string;
};

export class VortexApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, error: VortexError) {
    super(error.message);
    this.name = "VortexApiError";
    this.status = status;
    this.code = error.code;
  }
}

export async function vortexFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const url = `${BASE}${path}`;
  const headers = new Headers(init.headers);

  if (
    init.body != null &&
    !headers.has("content-type") &&
    typeof init.body === "string"
  ) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(url, { ...init, headers });

  if (!response.ok) {
    let errorBody: { error?: VortexError } | null = null;
    try {
      errorBody = await response.json();
    } catch {
    }
    const vortexError = errorBody?.error ?? {
      code: "UNKNOWN",
      message: `HTTP ${response.status} ${response.statusText}`,
    };
    throw new VortexApiError(response.status, vortexError);
  }

  return response.json() as Promise<T>;
}
