// Builds the in-browser demos into ../demos. Run from this folder:  npm install && npm run build
// It reads the project sources from the repos checked out next to this site (../../mani, ../../reel); those
// repos are not changed. The built files in ../demos are what the website serves, so commit them.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const here = path.dirname(fileURLToPath(import.meta.url));
const projects = path.resolve(here, '../..');
const shim = (f) => path.join(here, 'shim', f);

// Server-side packages and Node built-ins, replaced by browser stand-ins.
const alias = [
  { find: /^better-sqlite3$/, replacement: shim('sqlite.js') },
  { find: /^express$/, replacement: shim('express.js') },
  ...['fs', 'path', 'os', 'url', 'crypto'].map((m) => ({ find: new RegExp(`^(node:)?${m}$`), replacement: shim(`node-${m}.js`) })),
];

/**
 * - Packages imported by files in the project repos are looked up in this folder's node_modules (the repos next
 *   door need no install of their own).
 * - `swap` replaces whole server files with demo stand-ins: { 'server/banks.ts': 'mani/stubs/banks.ts' }.
 * - `edit` rewrites source text: [[/file pattern/, (code) => code]].
 */
function demoPlugin({ repo, swap = {}, edit = [] }) {
  const swaps = new Map(Object.entries(swap).map(([from, to]) => [path.join(projects, repo, from), path.join(here, to)]));
  return {
    name: 'site-demo',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!importer) return null;
      if (source.startsWith('.')) {
        const target = path.resolve(path.dirname(importer), source.split('?')[0]);
        if (swaps.has(target) && !importer.startsWith(path.join(here, repo))) return swaps.get(target);
        return null;
      }
      if (!importer.startsWith(here) && !path.isAbsolute(source) && !source.startsWith('\0')) {
        return this.resolve(source, path.join(here, 'index.js'), { skipSelf: true });
      }
      return null;
    },
    transform(code, id) {
      let out = code;
      for (const [pattern, fn] of edit) if (pattern.test(id)) out = fn(out);
      return out === code ? null : { code: out, map: null };
    },
  };
}

const demos = {
  mani: {
    plugin: {
      repo: 'mani',
      swap: {
        'server/security.ts': 'mani/stubs/security.ts',
        'server/totp.ts': 'mani/stubs/totp.ts',
        'server/push.ts': 'mani/stubs/push.ts',
        'server/banks.ts': 'mani/stubs/banks.ts',
      },
      // The app's logo is addressed from the site root; the demo lives in a folder.
      edit: [
        [/mani\/client\/src\/.*\.tsx$/, (code) => code.replaceAll('"/mani-coin-', '"./mani-coin-')],
        // The site the demo sits in is dark, so the demo always uses Mani's dark theme, whatever the visitor's computer is set to.
        [/mani\/client\/src\/styles\.css$/, (code) => code.replace('@media (prefers-color-scheme: dark)', '@media all')],
      ],
    },
    copy: [['mani/client/public/mani-coin-64.png', 'mani-coin-64.png'], ['mani/client/public/mani-coin-128.png', 'mani-coin-128.png']],
  },
  reel: {
    plugin: {
      repo: 'reel',
      swap: { 'server/providers.mjs': 'reel/stubs/providers.mjs' },
      edit: [
        // The server keeps its app to itself; the demo needs to hand requests to it.
        [/reel\/server\/index\.mjs$/, (code) => code + '\nexport { app };\n'],
        // Made-up titles have no pages on other sites to link to.
        [/reel\/client\/src\/TitleModal\.jsx$/, (code) => code.replace(/<a href=\{item\.imdbUrl\}[^>]*>IMDb ↗<\/a>/, '').replace('href={item.imdbUrl} ', '')],
      ],
    },
    copy: [],
  },
};

const only = process.argv.slice(2);
for (const [name, demo] of Object.entries(demos)) {
  if (only.length && !only.includes(name)) continue;
  if (!fs.existsSync(path.join(projects, demo.plugin.repo))) {
    console.error(`Skipping ${name}: ${path.join(projects, demo.plugin.repo)} is not there.`);
    continue;
  }
  const outDir = path.resolve(here, '../demos', name);
  await build({
    configFile: false,
    root: path.join(here, name),
    base: './',
    publicDir: false,
    logLevel: 'warn',
    plugins: [demoPlugin(demo.plugin), react()],
    resolve: { alias },
    build: { outDir, emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 2500 },
  });
  for (const [from, to] of demo.copy) fs.copyFileSync(path.join(projects, from), path.join(outDir, to));
  console.log(`Built demos/${name}`);
}
