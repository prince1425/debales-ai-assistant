export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* non-json */
  }
  if (!res.ok) {
    let msg: string = `HTTP ${res.status}`;
    if (json && typeof json === "object" && "error" in json) {
      const err = (json as { error: unknown }).error;
      if (typeof err === "string" && err.length > 0) msg = err;
      else if (err != null) msg = String(err);
    }
    throw new HttpError(res.status, msg);
  }
  return json as T;
}
