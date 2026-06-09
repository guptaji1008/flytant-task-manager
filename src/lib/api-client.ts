export class ApiClientError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

interface ApiEnvelope<T> {
  data?: T;
  error?: { message: string; details?: unknown };
}

/**
 * Thin wrapper around fetch. Sends/receives JSON, always includes cookies, and
 * normalizes the server's { data } / { error } envelope into either a resolved
 * value or a thrown ApiClientError.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    // No JSON body (e.g. 204). Leave payload null.
  }

  if (!response.ok) {
    const message = payload?.error?.message ?? "Request failed";
    throw new ApiClientError(response.status, message, payload?.error?.details);
  }

  return (payload?.data ?? (null as T)) as T;
}
