# The demos on the site

The homepage opens demos from the `../demos` folder, in a pane beside the chat. Two kinds live there:

| Demo | What it is | Where its source is |
|---|---|---|
| `demos/path-finder`, `demos/sudoku` | Small pages written by hand for this site. | Edit the files in `demos/` directly. |
| `demos/mani`, `demos/reel` | The real apps, built to run in a browser tab. | Built by this folder from the app repos. |

`../js/projects.js` says which project opens which demo.

## How the Mani and Reel demos work

Both apps are a web page that talks to a small server with a SQLite database. A static site has no server, so
the demo build puts the server inside the page:

- `shim/sqlite.js` gives the server code the database it expects, backed by SQLite compiled to WebAssembly
  (sql.js). It lives in memory, so every visitor gets their own copy and a reload resets it.
- `shim/express.js` is a tiny stand-in for Express, and `shim/runtime.js` hands the page's own `/api/...`
  requests to it instead of the network.
- `shim/node*.js` stand in for the few Node built-ins the server code imports.
- `mani/stubs` and `reel/stubs` replace only what needs the outside world: sign-in, bank links and phone
  notifications in Mani; the Rotten Tomatoes / TMDB lookups in Reel.
- `mani/seed.ts` creates the made-up budget. `mani/stubs/banks.ts` is the pretend bank behind the Import button.
- `reel/catalog.js` invents the catalog. Reel's real catalog comes from IMDb's datasets, which are licensed for
  personal use and can't be republished on a public site, so every title, name and score in the demo is made up.

The budget maths, imports, reports, taste profile and scoring are the apps' own code, unchanged.

## Rebuilding after changing Mani or Reel

The build reads the app repos from folders next to this site: `../../mani` and `../../reel`. It does not change them.

```bash
npm install
```

```bash
npm run build
```

Then commit the changed files under `../demos`. `npm run build:mani` or `npm run build:reel` builds just one.

If a new version of an app imports a server file or package the demo can't run in a browser, the build or the
demo's start-up will say which; add a stand-in under that demo's `stubs` folder and list it in `build.mjs`.
