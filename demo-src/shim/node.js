// Stand-ins for the Node built-ins the server code imports. There is no disk in a browser tab, so files never exist
// and writes go nowhere.
const norm = (p) => {
  const out = [];
  for (const part of p.split('/')) {
    if (part === '..') out.pop();
    else if (part && part !== '.') out.push(part);
  }
  return (p.startsWith('/') ? '/' : '') + out.join('/');
};
export const path = {
  sep: '/',
  join: (...a) => norm(a.filter(Boolean).join('/')),
  resolve: (...a) => norm('/' + a.filter(Boolean).reduce((acc, p) => (p.startsWith('/') ? p : acc + '/' + p), '')),
  dirname: (p) => p.replace(/\/[^/]*\/?$/, '') || '/',
  basename: (p) => p.replace(/\/$/, '').split('/').pop(),
  extname: (p) => (/\.[^./]+$/.exec(p) || [''])[0],
  isAbsolute: (p) => p.startsWith('/'),
  normalize: norm,
};
const missing = (p) => { throw Object.assign(new Error('ENOENT: ' + p), { code: 'ENOENT' }); };
export const fs = {
  existsSync: (p) => !!(globalThis.__FS_EXISTS && globalThis.__FS_EXISTS(p)), mkdirSync() {}, chmodSync() {}, writeFileSync() {}, appendFileSync() {}, rmSync() {}, unlinkSync() {},
  renameSync() {}, readdirSync: () => [], readFileSync: missing, statSync: missing, createReadStream: missing,
  promises: { readFile: async (p) => missing(p), writeFile: async () => {}, unlink: async () => {}, mkdir: async () => {} },
};
export const os = { tmpdir: () => '/tmp', homedir: () => '/home/demo', platform: () => 'browser', hostname: () => 'demo' };
export const url = { fileURLToPath: () => '/app/server/index.js', pathToFileURL: (p) => new URL('file://' + p) };

// Not real cryptography: the demo has no password, session or secret to protect. Just enough to hand out ids.
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
function bytesOut(bytes) {
  const b = Uint8Array.from(bytes);
  b.toString = (enc) => (enc === 'hex' ? hex(b) : btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
  return b;
}
function weakHash(text) {
  const out = new Uint8Array(32);
  let h = 2166136261;
  for (let round = 0; round < 32; round++) {
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    h = Math.imul(h ^ round, 16777619);
    out[round] = h >>> 24;
  }
  return out;
}
export const crypto = {
  randomBytes: (n) => bytesOut(globalThis.crypto.getRandomValues(new Uint8Array(n))),
  randomUUID: () => globalThis.crypto.randomUUID(),
  createHash: () => {
    let text = '';
    const h = { update: (v) => ((text += String(v)), h), digest: (enc) => (enc ? bytesOut(weakHash(text)).toString(enc) : bytesOut(weakHash(text))) };
    return h;
  },
  createHmac: () => crypto.createHash(),
  timingSafeEqual: (a, b) => a.length === b.length && Array.from(a).every((v, i) => v === b[i]),
};

export default { ...path, ...fs, ...os, ...url, ...crypto };
