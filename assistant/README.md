# Talk to Zach: the site's chat assistant

The homepage (`../index.html`) is a chat that answers as Zach from the notes in
[`knowledge.md`](knowledge.md). GitHub Pages can't run code, so the chat itself is a small
Cloudflare Worker in this folder.

| File | What it is |
|---|---|
| `knowledge.md` | Everything the assistant knows. Edit this to change its answers. |
| `chat.js` | One chat turn: input checks, rate limit, the prompt, the Claude call, streaming. |
| `worker.js` | Cloudflare Worker entry. |
| `dev.js` | Local preview: serves the site and the chat on one port. |
| `test.mjs` | Checks the endpoint against a stand-in for the Claude API. |
| `../js/projects.js` | The project list. Slugs match the `[[slug]]` tags in `knowledge.md`. |
| `../js/site.js` | Shared by every page: the chat call, safe text rendering, and what to show for a project. |
| `../js/home.js`, `../css/home.css` | The homepage: the chat block, the quick replies and the pane that opens projects. The quick replies (me, skills, fun, contact) are written out in `home.js`, so update them there when `knowledge.md` changes. |
| `../demos/` | The demos the cards open (built files; see `../demo-src/README.md`). |

## Preview on this computer

Put a Claude API key (from https://platform.claude.com) in a file named `.dev.vars` here:

```
ANTHROPIC_API_KEY=sk-ant-...
```

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:8788. Edits to `knowledge.md` show up on the next question.

## Put it online

1. Create a free Cloudflare account, then from this folder:

   ```bash
   npx wrangler login
   ```

   ```bash
   npx wrangler secret put ANTHROPIC_API_KEY
   ```

   ```bash
   npx wrangler deploy
   ```

2. The last command prints the worker's address. Put it, with `/api/chat` on the end, in the
   `chat-api` meta tag near the top of `../index.html`.
3. Push the site. If it is served from a custom domain, add that domain to `ALLOWED_ORIGINS`
   in `wrangler.toml` and deploy again.
4. Set a monthly spend limit on the API key's workspace in the Claude console. The worker
   limits each visitor to 8 questions a minute and 80 a day, but that count is kept in memory
   and is only a speed bump; the spend limit is the real cap.

After changing `knowledge.md`, run `npx wrangler deploy` again.

## Cost

The default model is `claude-haiku-5-5` at low effort: roughly $0.70 per 1,000 answers, so
under $1 a month for a personal site. To trade cost for quality, set `CHAT_MODEL` in
`wrangler.toml` to `claude-sonnet-5-5` (about 20 times the price) or `claude-opus-5-5` (about 40).

## Visitor log and phone alerts

The worker keeps a small log in a Cloudflare D1 database (`talk-to-zach`) and sends phone alerts through
[ntfy](https://ntfy.sh). The code is `track.js`; the tables are in `schema.sql`.

- **What is kept:** each question and reply, the time, the country Cloudflare reports, and a random id for that
  page load. Also what the page reports about a visit: that it happened and from which site, quick replies used,
  projects opened, links followed. No IP addresses and no cookies.
- **Unanswered questions:** the assistant ends a reply with `[[unanswered]]` when the notes did not cover the
  question. The page hides it; the worker flags the row and sends an alert straight away.
- **Daily summary:** at 14:00 UTC the worker sends yesterday's numbers. Quiet days send nothing.
- **Reading it:** `npm run stats` prints a report of the last 30 days (visits by day, where they came from, projects opened, quick replies, links followed, latest questions); `npm run stats 7` for another number of days. `npm run unanswered` and `npm run questions` list questions.
- **Alerts:** subscribe in the ntfy app to the topic stored in the `NTFY_TOPIC` secret (a copy is in `.dev.vars`,
  which is not committed). To change it: `npx wrangler secret put NTFY_TOPIC`. Anyone who knows the topic name can
  read the alerts, so keep it out of the repo.
- **Setting up from scratch:** `npx wrangler d1 create talk-to-zach`, put the id in `wrangler.toml`, then
  `npx wrangler d1 execute talk-to-zach --remote --file schema.sql`.
