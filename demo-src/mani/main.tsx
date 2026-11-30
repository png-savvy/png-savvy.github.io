// Mani, running entirely in the browser. The app's server code (budget maths, imports, reports) is the real thing,
// loaded into the page with an in-memory SQLite database; see ../shim. Only bank links, sign-in and notifications
// are replaced (./stubs).
import { boot, serve } from '../shim/runtime.js';

await boot();
const { api } = await import('../../../mani/server/api.ts');
const { seed } = await import('./seed.ts');
await seed();
const call = serve(api, {
  strip: '/api',
  overrides: { 'GET /version': () => ({ build: 'demo' }), 'GET /auth/status': () => ({ setUp: true, authed: true }) },
});

// The two download links on Settings point at server addresses. Hand over the CSV; the database backup is left out.
document.addEventListener('click', async (e) => {
  const a = (e.target as HTMLElement).closest?.('a[href^="/api/export/"]') as HTMLAnchorElement | null;
  if (!a) return;
  e.preventDefault();
  if (!a.pathname.endsWith('.csv')) return alert('Backups are switched off in the demo.');
  const blob = await (await call(a.pathname)).blob();
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'transactions-demo.csv' });
  link.click();
  URL.revokeObjectURL(link.href);
});

const [React, ReactDOM, { HashRouter }, { default: App }] = await Promise.all([
  import('react'),
  import('react-dom/client'),
  import('react-router-dom'),
  import('../../../mani/client/src/App.tsx'),
  import('../../../mani/client/src/styles.css'),
]);

document.getElementById('loading')?.remove();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
);
