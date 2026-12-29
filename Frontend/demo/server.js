// Runs the real Qless backend (Backend/src/app.js) inside the browser. Requests the app
// would send to /api are handed to the Express app here instead of the network.
import { app } from '../../Backend/src/app.js';
import { startSimulator } from '../../Backend/src/simulator.js';
import { env } from '../../Backend/src/config/env.js';
import { seedDemo } from '../../Backend/prisma/seed-demo.js';
import { clearAll, getMeta, load, onRemoteChange, prisma, setMeta } from './db.js';

const COOKIES = 'qless-demo-cookies';
const readJar = () => {
  try {
    return JSON.parse(localStorage.getItem(COOKIES)) ?? {};
  } catch {
    return {};
  }
};
const writeJar = (jar) => {
  try {
    localStorage.setItem(COOKIES, JSON.stringify(jar));
  } catch {
    /* private mode: the session lasts until the tab closes */
  }
};

// Fresh demo data every day, so "today" always has a busy queue.
const dayKey = () => new Date().toISOString().slice(0, 10);

export const ready = (async () => {
  const restored = await load();
  if (!restored || getMeta().seededFor !== dayKey()) {
    await seedDemo(prisma);
    setMeta({ seededFor: dayKey() });
  }
  // Only one tab keeps the queues moving; the others follow its saves.
  const run = () => startSimulator(env.SIMULATE_INTERVAL_MS);
  if (navigator.locks) navigator.locks.request('qless-demo-simulator', () => (run(), new Promise(() => {})));
  else run();
})();

const encoder = new TextEncoder();
const openStreams = new Set();

// Another tab changed the data: nudge this tab's screens to refetch.
onRemoteChange(() => openStreams.forEach((write) => write('event: queue\ndata: {}\n\n')));

export async function handle({ method, url, headers, body, signal }) {
  await ready;
  const target = new URL(url, window.location.href);
  return new Promise((resolve) => {
    const closeHandlers = [];
    const resHeaders = { 'content-type': 'application/json' };
    let status = 200;
    let controller = null;
    let closed = false;

    const write = (chunk) => {
      if (!closed) controller?.enqueue(encoder.encode(chunk));
    };
    const close = () => {
      if (closed) return;
      closed = true;
      openStreams.delete(write);
      closeHandlers.forEach((fn) => fn());
      try {
        controller?.close();
      } catch {
        /* already closed */
      }
    };
    signal?.addEventListener('abort', close);

    const req = {
      method,
      url: target.pathname + target.search,
      originalUrl: target.pathname + target.search,
      path: target.pathname,
      params: {},
      query: Object.fromEntries(target.searchParams),
      headers,
      body: body ? JSON.parse(body) : undefined,
      cookies: readJar(),
      on: (event, fn) => event === 'close' && closeHandlers.push(fn),
    };

    const res = {
      status: (code) => ((status = code), res),
      set: (h) => (Object.entries(h).forEach(([k, v]) => (resHeaders[k.toLowerCase()] = v)), res),
      setHeader: (k, v) => ((resHeaders[k.toLowerCase()] = v), res),
      cookie: (name, value) => (writeJar({ ...readJar(), [name]: value }), res),
      clearCookie: (name) => {
        const { [name]: _gone, ...rest } = readJar();
        writeJar(rest);
        return res;
      },
      json: (data) => resolve(new Response(JSON.stringify(data), { status, headers: resHeaders })),
      end: () => resolve(new Response(null, { status, headers: resHeaders })),
      flushHeaders: () => {
        const stream = new ReadableStream({ start: (c) => (controller = c), cancel: close });
        openStreams.add(write);
        resolve(new Response(stream, { status, headers: resHeaders }));
      },
      write,
    };

    app(req, res, (err) => res.status(err?.status ?? 404).json({ message: err?.message ?? 'Not found' }));
  });
}

// "Reset demo": throw away this browser's demo data and start again.
export async function resetDemo() {
  await clearAll();
  writeJar({});
  window.location.reload();
}
