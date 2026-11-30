// The small part of Express the projects use, enough to route a request to its handler inside the page.

function matcher(path, prefix) {
  if (path instanceof RegExp) return (url) => (path.test(url) ? { params: {}, rest: url } : null);
  if (path === '*' || path === '/*' || path === '/*splat' || path === '/{*splat}') return (url) => ({ params: {}, rest: url });
  const names = [];
  const source = path
    .replace(/\/+$/, '')
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:(\w+)/g, (_, n) => (names.push(n), '([^/]+)'));
  const re = new RegExp('^' + source + (prefix ? '(?=/|$)' : '/?$'), 'i');
  return (url) => {
    const m = re.exec(url);
    if (!m) return null;
    const params = {};
    names.forEach((n, i) => (params[n] = decodeURIComponent(m[i + 1])));
    return { params, rest: url.slice(m[0].length) || '/' };
  };
}

function Router() {
  const stack = [];
  const router = (req, res, next) => router.handle(req, res, next);

  const add = (method, path, fns) => {
    const match = matcher(path, method === 'use');
    for (const fn of fns.flat()) stack.push({ method, match, fn });
  };
  router.use = (...a) => (typeof a[0] === 'function' ? add('use', /^/, a) : add('use', a[0], a.slice(1)), router);
  for (const m of ['get', 'post', 'put', 'delete', 'patch', 'all']) router[m] = (path, ...fns) => (add(m.toUpperCase(), path, fns), router);
  router.set = router.disable = router.enable = () => router;
  router.listen = (...a) => { const cb = a.find((x) => typeof x === 'function'); if (cb) setTimeout(cb); return { close() {}, on() {} }; };

  router.handle = (req, res, done = () => {}) => {
    let i = 0;
    const base = req.url;
    const next = (err) => {
      req.url = base;
      for (;;) {
        const layer = stack[i++];
        if (!layer) return done(err);
        const isErrorHandler = layer.fn.length === 4;
        if (Boolean(err) !== isErrorHandler) continue;
        if (layer.method !== 'use' && layer.method !== 'ALL' && layer.method !== req.method) continue;
        const hit = layer.match(req.path0(base));
        if (!hit) continue;
        try {
          if (layer.method === 'use') {
            req.url = hit.rest + (base.includes('?') ? base.slice(base.indexOf('?')) : '');
          } else req.params = { ...req.params, ...hit.params };
          const out = err ? layer.fn(err, req, res, next) : layer.fn(req, res, next);
          if (out && typeof out.catch === 'function') out.catch(next);
        } catch (e) {
          next(e);
        }
        return;
      }
    };
    next();
  };
  return router;
}

const express = () => Router();
express.Router = Router;
const passThrough = () => (req, res, next) => next();
express.json = express.urlencoded = express.static = express.text = express.raw = passThrough;
export default express;
export { Router };

/** Runs one request through an app or router and resolves with what it answered. */
export function dispatch(app, { method, url, body, headers = {} }) {
  return new Promise((resolve) => {
    const out = { status: 200, headers: { 'content-type': 'application/json' }, body: '' };
    let sent = false;
    const finish = () => { if (!sent) { sent = true; resolve(out); } };
    const u = new URL(url, 'http://demo.local');
    const req = {
      method, url: u.pathname + u.search, originalUrl: u.pathname + u.search, body, headers, params: {},
      query: Object.fromEntries(u.searchParams), ip: '127.0.0.1', ips: [], secure: true, protocol: 'https', hostname: 'demo.local',
      cookies: {}, socket: { remoteAddress: '127.0.0.1' }, on() { return req; }, once() { return req; }, off() { return req; },
      get: (h) => headers[h.toLowerCase()], header: (h) => headers[h.toLowerCase()],
      path0: (full) => full.split('?')[0],
    };
    Object.defineProperty(req, 'path', { get: () => req.url.split('?')[0] });
    const res = {
      headersSent: false, locals: {}, writableEnded: false,
      status(code) { out.status = code; return res; },
      sendStatus(code) { out.status = code; return res.end(); },
      setHeader(k, v) { out.headers[k.toLowerCase()] = String(v); return res; },
      set(k, v) { return typeof k === 'string' ? res.setHeader(k, v) : (Object.entries(k).forEach(([a, b]) => res.setHeader(a, b)), res); },
      header(k, v) { return res.set(k, v); },
      getHeader: (k) => out.headers[k.toLowerCase()],
      removeHeader(k) { delete out.headers[k.toLowerCase()]; },
      type(t) { return res.setHeader('content-type', t.includes('/') ? t : t === 'text' ? 'text/plain' : t === 'csv' ? 'text/csv' : 'application/' + t); },
      attachment() { return res; }, cookie() { return res; }, clearCookie() { return res; }, flushHeaders() {}, on() { return res; }, once() { return res; },
      json(data) { res.setHeader('content-type', 'application/json'); out.body = JSON.stringify(data); return res.end(); },
      send(data) { if (data !== null && typeof data === 'object' && !(data instanceof Uint8Array)) return res.json(data); out.body = data ?? ''; return res.end(); },
      write(chunk) { out.body += chunk; res.headersSent = true; return true; },
      end(chunk) { if (chunk != null) out.body += chunk; res.headersSent = true; res.writableEnded = true; finish(); return res; },
      redirect() { out.status = 404; return res.end(); },
      sendFile() { out.status = 404; return res.end(); },
    };
    app.handle(req, res, (err) => {
      if (sent) return;
      out.status = err ? err.status || 500 : 404;
      out.body = JSON.stringify({ error: err ? err.message || 'Something went wrong' : 'Not found' });
      if (err) console.error(err);
      finish();
    });
  });
}
