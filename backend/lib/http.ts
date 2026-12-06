// One helper for calling outside services, so every call has a timeout and clear errors.

import { API_USER_AGENT, DEFAULT_HTTP_TIMEOUT_MS } from "./config";

export class UpstreamError extends Error {}

// Returns the parsed JSON, or null when the service answers "404 not found".
export async function fetchJson<T>(url: string, timeoutMs = DEFAULT_HTTP_TIMEOUT_MS): Promise<T | null> {
  const host = new URL(url).hostname;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": API_USER_AGENT },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch {
    throw new UpstreamError(`Could not reach ${host}`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new UpstreamError(`${host} answered ${res.status}`);
  return (await res.json()) as T;
}