export const SIGNED_OUT = 'daisu:signed-out'

/** fetch to the API, which lives on this same origin: the browser adds the session cookie by itself. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(path, {
    ...init,
    headers: typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : undefined,
  })
  if (res.status === 401) window.dispatchEvent(new Event(SIGNED_OUT))
  return res
}

/** Uploads a picture and returns its address. The API redraws it, so any size up to 5 MB is fine. */
export async function uploadImage(file: File, kind: 'avatar' | 'cover'): Promise<string> {
  const res = await apiFetch(`/api/uploads?kind=${kind}`, { method: 'POST', body: file })
  if (!res.ok) throw new Error(`upload: ${res.status}`)
  return (await res.json()).url
}
