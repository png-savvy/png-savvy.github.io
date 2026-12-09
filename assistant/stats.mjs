// A readable report of who came to the site, from my own log (the D1 database behind the worker).
//   npm run stats        the last 30 days
//   npm run stats 7      the last 7 days
// It counts page loads, not people: there are no cookies, so each load gets a fresh random id.
// My own browsers are left out once I've opened the site with ?me=1 on them.
import { execFileSync } from "node:child_process";

const days = Math.max(1, Math.min(365, parseInt(process.argv[2], 10) || 30));
const since = `datetime('now', '-${days} days')`;
const queries = {
  totals: `SELECT COUNT(DISTINCT sid) AS visits, SUM(name = 'open') AS opens, SUM(name = 'command') AS replies, SUM(name = 'link') AS links FROM events WHERE at > ${since}`,
  asked: `SELECT COUNT(*) AS questions, COUNT(DISTINCT sid) AS askers, SUM(flag = 'unanswered') AS unanswered FROM questions WHERE at > ${since}`,
  byDay: `SELECT date(at) AS day, COUNT(DISTINCT sid) AS visits, SUM(name = 'open') AS opens, SUM(name = 'command') AS replies, SUM(name = 'link') AS links FROM events WHERE at > ${since} GROUP BY day ORDER BY day DESC`,
  from: `SELECT detail AS label, COUNT(*) AS n FROM events WHERE name = 'visit' AND at > ${since} GROUP BY detail ORDER BY n DESC LIMIT 12`,
  country: `SELECT CASE country WHEN '' THEN '(unknown)' ELSE country END AS label, COUNT(DISTINCT sid) AS n FROM events WHERE at > ${since} GROUP BY country ORDER BY n DESC LIMIT 10`,
  opened: `SELECT detail AS label, COUNT(*) AS n FROM events WHERE name = 'open' AND at > ${since} GROUP BY detail ORDER BY n DESC LIMIT 12`,
  replies: `SELECT detail AS label, COUNT(*) AS n FROM events WHERE name = 'command' AND at > ${since} GROUP BY detail ORDER BY n DESC LIMIT 12`,
  links: `SELECT detail AS label, COUNT(*) AS n FROM events WHERE name = 'link' AND at > ${since} GROUP BY detail ORDER BY n DESC LIMIT 12`,
  recent: `SELECT at, flag, question FROM questions WHERE at > ${since} ORDER BY id DESC LIMIT 15`,
};

let out;
try {
  out = execFileSync("npx", ["wrangler", "d1", "execute", "talk-to-zach", "--remote", "--json", "--command", Object.values(queries).join("; ")],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 16 * 1024 * 1024 });
} catch (err) {
  console.error("Could not read the log. Are you signed in? Try: npx wrangler login\n" + String(err.stderr || err.message).slice(-600));
  process.exit(1);
}
const sets = JSON.parse(out.slice(out.indexOf("["))).map((r) => r.results || []);
const data = Object.fromEntries(Object.keys(queries).map((k, i) => [k, sets[i] || []]));

const bar = (n, max) => "█".repeat(Math.max(n ? 1 : 0, Math.round((n / (max || 1)) * 24)));
const heading = (t) => console.log("\n" + t + "\n" + "─".repeat(t.length));
function ranked(title, rows) {
  heading(title);
  if (!rows.length) return console.log("  nothing yet");
  const max = Math.max(...rows.map((r) => r.n)), wide = Math.min(34, Math.max(...rows.map((r) => String(r.label).length)));
  for (const r of rows) console.log("  " + String(r.label).slice(0, 34).padEnd(wide) + "  " + String(r.n).padStart(4) + "  " + bar(r.n, max));
}

const t = data.totals[0] || {}, q = data.asked[0] || {};
heading(`zacharybeall.com, last ${days} days`);
console.log(`  ${t.visits || 0} visits · ${t.opens || 0} projects opened · ${t.replies || 0} quick replies · ${t.links || 0} links followed`);
console.log(`  ${q.questions || 0} questions from ${q.askers || 0} visits · ${q.unanswered || 0} my notes could not answer`);

heading("By day (UTC)");
const most = Math.max(1, ...data.byDay.map((r) => r.visits));
for (const r of data.byDay) console.log(`  ${r.day}  ${String(r.visits).padStart(3)} visits  ${bar(r.visits, most).padEnd(24)}  ${r.opens} opens, ${r.replies} replies, ${r.links} links`);
if (!data.byDay.length) console.log("  nothing yet");

ranked("Where visits came from", data.from);
ranked("Countries", data.country);
ranked("Projects opened", data.opened);
ranked("Quick replies used", data.replies);
ranked("Links followed", data.links);

heading("Latest questions");
for (const r of data.recent) console.log(`  ${r.at.slice(5, 16)}  ${r.flag ? "[" + r.flag + "] " : ""}${String(r.question).replace(/\s+/g, " ").slice(0, 110)}`);
if (!data.recent.length) console.log("  none yet");
console.log("");
