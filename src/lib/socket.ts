/**
 * The one WebSocket of the app, shared by chat, direct messages, the mini chat and the notification bell.
 * It is open while somebody is signed in and reconnects by itself.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handler = (data: any) => void

const REQUEST_TIMEOUT = 15_000

const handlers = new Map<string, Set<Handler>>()
const pending = new Map<number, { resolve: (result: unknown) => void; reject: (error: Error) => void; timer: ReturnType<typeof setTimeout> }>()
let ws: WebSocket | null = null
let wanted = false
let opening = false
let failures = 0
let lastId = 0
let retry: ReturnType<typeof setTimeout> | undefined

const dispatch = (type: string, data?: unknown) => handlers.get(type)?.forEach(handle => handle(data))

function settle(id: number, finish: (entry: NonNullable<ReturnType<typeof pending.get>>) => void) {
  const entry = pending.get(id)
  if (!entry) return
  pending.delete(id)
  clearTimeout(entry.timer)
  finish(entry)
}

/** This same host or, when it cannot pass WebSockets on (Vercel), the API itself. The cookie does not go there, so a ticket for one use does. */
async function address() {
  const direct = process.env.NEXT_PUBLIC_WS_URL
  if (!direct) return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws`
  const res = await fetch('/api/ws-ticket', { method: 'POST' })
  if (!res.ok) throw new Error(`ticket: ${res.status}`)
  return `${direct}/api/ws?ticket=${(await res.json()).ticket}`
}

function again() {
  failures++
  if (failures === 3) dispatch('refused') // perhaps the session ended
  retry = setTimeout(connect, Math.min(1000 * 2 ** (failures - 1), 30_000) * (0.5 + Math.random() / 2))
}

async function connect() {
  clearTimeout(retry)
  if (!wanted || ws || opening) return
  opening = true
  const url = await address().catch(() => null)
  opening = false
  if (!wanted) return
  if (!url) return again()
  const socket = new WebSocket(url)
  ws = socket
  socket.onopen = () => { failures = 0; dispatch('open') }
  socket.onmessage = event => {
    const { type, id, data } = JSON.parse(event.data)
    if (type !== 'ack') return dispatch(type, data)
    settle(id, ({ resolve, reject }) => (data.ok ? resolve(data.result) : reject(new Error(data.error))))
  }
  socket.onclose = () => {
    if (ws !== socket) return
    ws = null
    for (const id of [...pending.keys()]) settle(id, ({ reject }) => reject(new Error('disconnected')))
    dispatch('close')
    if (wanted) again()
  }
}

export const socket = {
  start() {
    wanted = true
    connect()
  },
  stop() {
    wanted = false
    clearTimeout(retry)
    ws?.close()
  },
  get connected() { return ws?.readyState === WebSocket.OPEN },

  /** Listens to an event ('open' and 'close' included). Returns the function that stops listening. */
  on(type: string, handle: Handler) {
    if (!handlers.has(type)) handlers.set(type, new Set())
    handlers.get(type)!.add(handle)
    return () => { handlers.get(type)?.delete(handle) }
  },
  /** Runs now if there is a connection, and again after each reconnection. */
  onReady(handle: () => void) {
    if (socket.connected) handle()
    return socket.on('open', handle)
  },
  /** Sends something whose loss does not matter, such as "typing". */
  send(type: string, data: object = {}) {
    if (socket.connected) ws!.send(JSON.stringify({ type, data }))
  },
  /** Sends an event and waits for the answer; rejects with the message of the API. */
  request<T = void>(type: string, data: object = {}): Promise<T> {
    if (!socket.connected) return Promise.reject(new Error('disconnected'))
    const id = ++lastId
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => settle(id, entry => entry.reject(new Error('timeout'))), REQUEST_TIMEOUT)
      pending.set(id, { resolve: resolve as (result: unknown) => void, reject, timer })
      ws!.send(JSON.stringify({ type, id, data }))
    })
  },
}
