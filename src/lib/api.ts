export class ApiError extends Error {
  detail?: string;

  constructor(message: string, detail?: string) {
    super(message);
    this.name = "ApiError";
    this.detail = detail;
  }
}

const OFFLINE = "Inkwell can't reach its memory right now.";

/** Fetches JSON and turns every failure, including `{ error }` in a 200, into a readable ApiError. */
export async function request<T>(url: string, init?: { method?: string; body?: unknown; signal?: AbortSignal }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init?.method,
      signal: init?.signal,
      ...(init?.body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(init.body),
      }),
    });
  } catch (e) {
    if (init?.signal?.aborted) throw e;
    throw new ApiError("Inkwell couldn't connect. Check your internet connection.");
  }

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError(OFFLINE, `HTTP ${res.status}: the reply was not JSON`);
  }

  const reason = data && typeof data === "object" && "error" in data ? String(data.error) : undefined;
  if (res.status >= 500) throw new ApiError(OFFLINE, reason ?? `HTTP ${res.status}`);
  if (!res.ok || reason) throw new ApiError(reason ?? `The request failed (HTTP ${res.status}).`);
  return data as T;
}

export function toApiError(e: unknown): ApiError {
  return e instanceof ApiError ? e : new ApiError("Something went wrong.", e instanceof Error ? e.message : undefined);
}
