// Starts a demo: loads SQLite, then answers the page's own /api requests from server code running in the same tab.
import initSqlJs from 'sql.js/dist/sql-wasm.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { dispatch } from './express.js';

globalThis.process = globalThis.process || {
  env: {}, argv: [], platform: 'browser', version: 'v20.0.0', versions: {}, pid: 1,
  cwd: () => '/app', on() {}, once() {}, exit() {}, uptime: () => performance.now() / 1000,
  hrtime: Object.assign(() => [0, 0], { bigint: () => 0n }), nextTick: (fn, ...a) => queueMicrotask(() => fn(...a)),
  stdout: { write() {} }, stderr: { write() {} },
};

export async function boot() {
  globalThis.__SQL = await initSqlJs({ locateFile: () => wasmUrl });
}

/**
 * Sends the page's fetch('/api/...') calls to `app` (an Express-style app or router).
 * `strip` is removed from the front of the path first; `overrides` answers some paths without the app.
 */
export function serve(app, { strip = '', overrides = {} } = {}) {
  const realFetch = window.fetch.bind(window);
  const call = async (input, init = {}) => {
    const request = typeof input === 'string' || input instanceof URL ? null : input;
    const u = new URL(request ? request.url : input, location.href);
    if (u.origin !== location.origin || !u.pathname.startsWith('/api/')) return realFetch(input, init);
    const method = (init.method || (request && request.method) || 'GET').toUpperCase();
    const path = u.pathname.slice(strip.length);
    let body;
    if (init.body) { try { body = JSON.parse(init.body); } catch { body = init.body; } }
    const key = method + ' ' + path;
    await new Promise((r) => setTimeout(r, 0)); // stay asynchronous, like a network call
    if (init.signal && init.signal.aborted) throw new DOMException('Aborted', 'AbortError');
    if (key in overrides) {
      const data = await overrides[key](body, u);
      return new Response(JSON.stringify(data ?? { ok: true }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    const out = await dispatch(app, { method, url: path + u.search, body, headers: { 'content-type': 'application/json', 'x-requested-with': 'demo' } });
    return new Response(out.status === 204 || out.status === 304 ? null : out.body, { status: out.status, headers: out.headers });
  };
  window.fetch = call;
  return call;
}
