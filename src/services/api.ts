export async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`/api/v1/${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function postApi<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`/api/v1/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(err?.error ?? `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const createApi = postApi;

export async function updateApi<T>(path: string, id: string, body: unknown): Promise<T> {
  const res = await fetch(`/api/v1/${path}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(err?.error ?? `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function deleteApi(path: string, id: string): Promise<void> {
  const res = await fetch(`/api/v1/${path}/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(err?.error ?? `API error: ${res.status}`);
  }
}