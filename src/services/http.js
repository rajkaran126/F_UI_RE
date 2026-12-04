/**
 * Thin fetch wrapper. When VITE_API_URL is set the services talk to a REST
 * backend; otherwise they resolve against the local data modules.
 */
export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

export async function http(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || `Request failed (${res.status})`);
  return json.data ?? json;
}
