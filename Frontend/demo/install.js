// Entry for the GitHub Pages demo build (vite --mode demo). Routes every /api call the app
// makes (axios, fetch streams, EventSource) to the backend running in this tab.
import axios from 'axios';
import { handle, resetDemo } from './server.js';

const nativeFetch = window.fetch.bind(window);
const isApi = (url) => new URL(url, window.location.href).pathname.startsWith('/api/');

async function demoFetch(input, init = {}) {
  const request = input instanceof Request ? input : null;
  const url = request ? request.url : String(input);
  if (!isApi(url)) return nativeFetch(input, init);

  const method = (init.method ?? request?.method ?? 'GET').toUpperCase();
  const headers = {};
  new Headers(init.headers ?? request?.headers).forEach((v, k) => (headers[k] = v));
  let body = init.body ?? (request && !['GET', 'HEAD'].includes(method) ? await request.text() : undefined);
  if (body != null && typeof body !== 'string') body = await new Response(body).text();
  return handle({ method, url, headers, body: body || undefined, signal: init.signal ?? request?.signal });
}

window.fetch = demoFetch;
axios.defaults.adapter = 'fetch';
axios.defaults.env = { ...axios.defaults.env, fetch: demoFetch };

// The public display screen listens with EventSource; read the same stream through demoFetch.
const NativeEventSource = window.EventSource;
class DemoEventSource {
  constructor(url) {
    this.url = url;
    this.readyState = 0;
    this.listeners = {};
    this.controller = new AbortController();
    this.run();
  }

  addEventListener(type, fn) {
    (this.listeners[type] ??= new Set()).add(fn);
  }

  removeEventListener(type, fn) {
    this.listeners[type]?.delete(fn);
  }

  close() {
    this.readyState = 2;
    this.controller.abort();
  }

  async run() {
    try {
      const res = await demoFetch(this.url, { signal: this.controller.signal });
      this.readyState = 1;
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return;
        buffer += value;
        let idx;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const frame = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          let event = 'message';
          let data = '';
          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) event = line.slice(6).trim();
            else if (line.startsWith('data:')) data += line.slice(5).trim();
          }
          if (data) this.listeners[event]?.forEach((fn) => fn(new MessageEvent(event, { data })));
        }
      }
    } catch {
      /* closed */
    }
  }
}
window.EventSource = function EventSource(url, options) {
  return isApi(url) ? new DemoEventSource(url) : new NativeEventSource(url, options);
};

window.qlessDemo = { reset: resetDemo };
