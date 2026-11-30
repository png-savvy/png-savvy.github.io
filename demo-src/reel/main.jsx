// Reel, running entirely in the browser. The taste profile, scoring, TV analytics and every list are Reel's real
// server code, loaded into the page with an in-memory SQLite database (see ../shim). The catalog is made up
// (./catalog.js) and the outside score sources are off (./stubs/providers.mjs).
import { boot, serve } from '../shim/runtime.js';
import { dispatch } from '../shim/express.js';

await boot();
const { db, setSetting } = await import('../../../reel/server/db.mjs');
const { buildCatalog, sampleRatings } = await import('./catalog.js');
buildCatalog(db);
sampleRatings(db);
setSetting('onboarded', true);
globalThis.__FS_EXISTS = (p) => p.endsWith('catalog.db'); // "the catalog has been built"
const { app } = await import('../../../reel/server/index.mjs');

const titleCase = (s) => s.toLowerCase();
serve(app, {
  overrides: {
    // The real search uses SQLite's full-text index, which the browser build of SQLite leaves out.
    'GET /api/search': async (_body, url) => {
      const words = titleCase(url.searchParams.get('q') || '').split(/\s+/).filter((w) => w && !/^(the|a|an)$/.test(w));
      if (!words.length) return { items: [] };
      const type = url.searchParams.get('type');
      const ids = db
        .prepare(`SELECT id FROM titles WHERE ${words.map(() => "(' ' || lower(title)) LIKE ?").join(' AND ')} ${type === 'movie' || type === 'tv' ? 'AND type = ?' : ''} ORDER BY votes DESC LIMIT 12`)
        .all(...words.map((w) => `% ${w}%`), ...(type === 'movie' || type === 'tv' ? [type] : []))
        .map((r) => r.id);
      const out = await dispatch(app, { method: 'POST', url: '/api/enrich', body: { ids } });
      return JSON.parse(out.body);
    },
  },
});

const [React, { createRoot }, { default: App }] = await Promise.all([
  import('react'),
  import('react-dom/client'),
  import('../../../reel/client/src/App.jsx'),
  import('../../../reel/client/src/styles.css'),
]);
document.getElementById('loading')?.remove();
createRoot(document.getElementById('root')).render(<App />);
