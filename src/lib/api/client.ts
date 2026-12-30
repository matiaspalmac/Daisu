export const SIGNED_OUT = 'daisu:signed-out'

/** Whether the API did not answer: the failure of the server that should reach it is a 404 when it does not exist. */
export const isDown = (status: number) => status === 404 || status >= 500

/** fetch to the API, which lives on this same origin: the browser adds the session cookie by itself. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(path, {
    ...init,
    headers: typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : undefined,
  })
  if (res.status === 401) window.dispatchEvent(new Event(SIGNED_OUT))
  return res
}

/** Makes a picture small enough to send, and turns it the way it was taken: phones keep that apart from the picture. */
export async function shrinkImage(file: File, limit = 1600): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, limit / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) => canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('image'))), 'image/jpeg', 0.9))
}

/** Uploads a picture and returns its address. */
export async function uploadImage(file: File, kind: 'avatar' | 'cover'): Promise<string> {
  const res = await apiFetch(`/api/uploads?kind=${kind}`, { method: 'POST', body: await shrinkImage(file) })
  if (!res.ok) throw new Error(`upload: ${res.status}`)
  return (await res.json()).url
}
