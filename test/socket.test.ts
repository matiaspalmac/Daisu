import { afterAll, expect, test } from 'bun:test';
import type { ServerWebSocket } from 'bun';

let connections = 0;
let address = '';
let current: ServerWebSocket | undefined;
const server = Bun.serve({
  port: 0,
  fetch: (req, srv) => (address = req.url, srv.upgrade(req) ? undefined : new Response('no', { status: 400 })),
  websocket: {
    open(ws) { connections++; current = ws; },
    message(ws, raw) {
      const { type, id, data } = JSON.parse(String(raw));
      if (type === 'echo') ws.send(JSON.stringify({ type: 'ack', id, data: { ok: true, result: data } }));
      if (type === 'fail') ws.send(JSON.stringify({ type: 'ack', id, data: { ok: false, error: 'nope' } }));
    },
  },
});
Object.assign(globalThis, { location: { protocol: 'http:', host: `localhost:${server.port}` } });
const { socket } = await import('../src/lib/socket');
afterAll(() => { socket.stop(); server.stop(true); });

const opened = () => new Promise<void>(resolve => { const off = socket.on('open', () => { off(); resolve(); }); });

test('responde, avisa de los fallos y se reconecta', async () => {
  let ready = 0;
  const first = opened();
  socket.onReady(() => ready++);
  socket.start();
  socket.start(); // only one connection
  await first;

  expect(await socket.request<{ a: number }>('echo', { a: 1 })).toEqual({ a: 1 });
  await expect(socket.request('fail')).rejects.toThrow('nope');

  const event = new Promise(resolve => socket.on('news', resolve));
  current!.send(JSON.stringify({ type: 'news', data: 5 }));
  expect(await event).toBe(5);

  const lost = socket.request('silence');
  const again = opened();
  current!.close();
  await expect(lost).rejects.toThrow('disconnected');
  await again;
  expect({ connections, ready }).toEqual({ connections: 2, ready: 2 });

  // When the host of the web cannot pass WebSockets on: straight to the API, with a new ticket each time and insisting if there is none
  process.env.NEXT_PUBLIC_WS_URL = `ws://127.0.0.1:${server.port}`;
  let asked = 0;
  globalThis.fetch = (async () => (++asked === 1 ? new Response('', { status: 503 }) : Response.json({ ticket: `t${asked}` }))) as unknown as typeof fetch;
  const direct = opened();
  current!.close();
  await direct;
  expect(address).toBe(`http://127.0.0.1:${server.port}/api/ws?ticket=t2`);
});
