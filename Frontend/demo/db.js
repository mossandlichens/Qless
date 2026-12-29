// The demo's database: in-memory tables, saved to IndexedDB so a visitor's demo survives
// reloads, and shared between their open tabs through a BroadcastChannel.
import { createClient, emptyDb } from './prisma.js';

const DB_NAME = 'qless-demo';
const STORE = 'state';
const KEY = 'db';

export const db = emptyDb();
const listeners = new Set();
export const onRemoteChange = (fn) => listeners.add(fn);

const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('qless-demo') : null;

let saveTimer = null;
let meta = {};
export const getMeta = () => meta;
export const setMeta = (next) => {
  meta = { ...meta, ...next };
  scheduleSave();
};

const openIdb = () =>
  new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });

const idbPromise = openIdb();

const tx = async (mode, fn) => {
  const idb = await idbPromise;
  if (!idb) return null;
  return new Promise((resolve) => {
    const t = idb.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req?.result ?? null);
    t.onerror = () => resolve(null);
  });
};

// Structured clone keeps Dates and Maps, so the tables are stored as they are.
const snapshot = () => ({ meta, tables: Object.fromEntries(Object.entries(db).map(([k, m]) => [k, [...m.values()]])) });

const restore = (saved) => {
  meta = saved?.meta ?? {};
  for (const [name, table] of Object.entries(db)) {
    table.clear();
    for (const row of saved?.tables?.[name] ?? []) table.set(row.id, row);
  }
};

export async function load() {
  const saved = await tx('readonly', (s) => s.get(KEY)).catch(() => null);
  if (saved) restore(saved);
  return Boolean(saved);
}

async function save() {
  saveTimer = null;
  await tx('readwrite', (s) => s.put(snapshot(), KEY)).catch(() => null);
  channel?.postMessage('saved');
}

function scheduleSave() {
  saveTimer ??= setTimeout(save, 100);
}

// Leaving or reloading the page: write pending changes now (keeps a fresh sign-in).
window.addEventListener('pagehide', () => {
  if (saveTimer) {
    clearTimeout(saveTimer);
    save();
  }
});

export async function clearAll() {
  clearTimeout(saveTimer);
  saveTimer = null;
  await tx('readwrite', (s) => s.delete(KEY)).catch(() => null);
  channel?.postMessage('reset');
}

// Another tab saved: reload its copy so both tabs show the same queues.
channel?.addEventListener('message', async ({ data }) => {
  if (data === 'reset') return void window.location.reload();
  if (saveTimer) return; // our own unsaved writes win; we save right after
  await load();
  listeners.forEach((fn) => fn());
});

export const prisma = createClient(db, { onChange: scheduleSave });
