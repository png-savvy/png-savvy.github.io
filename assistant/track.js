// What visitors did and asked: a small log in a D1 database, a phone alert (ntfy) when the assistant could not
// answer, and a daily summary. Everything here is optional: with no DB binding or no NTFY_TOPIC it does nothing,
// which is how the local preview and the tests run.
//
// What is kept: the question, the reply, the time, a random id for the visit (made fresh on every page load, never
// stored on the visitor's device) and the country Cloudflare reports. No IP addresses, no cookies.

/** The assistant ends a reply with this when the notes did not cover the question. The page removes it. */
export const MARK = "[[unanswered]]";

const clip = (value, max) => String(value ?? "").slice(0, max);
const cleanSid = (sid) => (typeof sid === "string" && /^[a-z0-9]{6,24}$/.test(sid) ? sid : "");
export { cleanSid };

/** Sends a push notification through ntfy. The topic name is the only secret, so it lives in a Worker secret. */
export async function notify(env, title, body, { tags = "", priority = "default" } = {}) {
  if (!env.NTFY_TOPIC) return false;
  try {
    const res = await fetch(`${env.NTFY_URL || "https://ntfy.sh"}/${encodeURIComponent(env.NTFY_TOPIC)}`, {
      method: "POST",
      headers: { Title: title, Tags: tags, Priority: priority },
      body: clip(body, 1500),
    });
    return res.ok;
  } catch (err) {
    console.error("notify failed:", err && err.message);
    return false;
  }
}

/** Records one question and its reply. `flag` is "" (answered), "unanswered" or "refused". */
export async function logQuestion(env, { sid, turn, question, reply, flag, country }) {
  try {
    if (env.DB) {
      await env.DB.prepare("INSERT INTO questions (sid, turn, question, reply, flag, country) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(cleanSid(sid), turn | 0, clip(question, 600), clip(reply, 4000), flag || "", clip(country, 2))
        .run();
    }
  } catch (err) {
    console.error("logQuestion failed:", err && err.message);
  }
  if (flag === "unanswered") {
    await notify(env, "Question I couldn't answer", clip(question, 400), { tags: "question", priority: "high" });
  }
}

// Things the page may report. Anything else is dropped, so the table cannot be filled with junk.
const EVENTS = new Set(["visit", "command", "open", "link"]);
const seen = new Map(); // best-effort flood limit per address, like the chat's
function flooding(ip, now = Date.now()) {
  const list = (seen.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (list.length >= 200) return true;
  list.push(now);
  seen.set(ip, list);
  if (seen.size > 5000) seen.clear();
  return false;
}

/** POST /api/event: one line from the page about what a visitor did ({ sid, name, detail }). */
export async function handleEvent(request, env, clientIp) {
  const origin = request.headers.get("origin");
  const allowed = (env.ALLOWED_ORIGINS || "https://png-savvy.github.io").split(",").map((s) => s.trim());
  if (request.method !== "POST" || !origin || !allowed.includes(origin)) return new Response(null, { status: 403 });
  const headers = { "access-control-allow-origin": origin, vary: "Origin" };
  let data;
  try {
    data = JSON.parse(clip(await request.text(), 600));
  } catch {
    return new Response(null, { status: 400, headers });
  }
  const sid = cleanSid(data && data.sid);
  if (!sid || !EVENTS.has(data.name)) return new Response(null, { status: 400, headers });
  if (flooding(request.headers.get("cf-connecting-ip") || clientIp || "unknown")) return new Response(null, { status: 429, headers });
  try {
    if (env.DB) {
      await env.DB.prepare("INSERT INTO events (sid, name, detail, country) VALUES (?, ?, ?, ?)")
        .bind(sid, data.name, clip(data.detail, 80), clip(request.cf && request.cf.country, 2))
        .run();
    }
  } catch (err) {
    console.error("event failed:", err && err.message);
  }
  return new Response(null, { status: 204, headers });
}

/** The last day in a few lines, for the daily notification. Returns null when nothing happened. */
export async function dailySummary(env) {
  if (!env.DB) return null;
  const since = "datetime('now', '-1 day')";
  const one = async (sql) => (await env.DB.prepare(sql).first()) || {};
  const visits = (await one(`SELECT COUNT(DISTINCT sid) AS n FROM events WHERE at > ${since}`)).n || 0;
  const q = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(flag = 'unanswered'), 0) AS missed, COUNT(DISTINCT sid) AS people FROM questions WHERE at > ${since}`);
  if (!visits && !q.n) return null;
  const opened = (await env.DB.prepare(`SELECT detail, COUNT(*) AS n FROM events WHERE name = 'open' AND at > ${since} GROUP BY detail ORDER BY n DESC LIMIT 6`).all()).results || [];
  const missed = (await env.DB.prepare(`SELECT question FROM questions WHERE flag = 'unanswered' AND at > ${since} ORDER BY id DESC LIMIT 5`).all()).results || [];
  const lines = [`${visits} visitor${visits === 1 ? "" : "s"}, ${q.n || 0} question${q.n === 1 ? "" : "s"} from ${q.people || 0} of them, ${q.missed || 0} unanswered`];
  if (opened.length) lines.push("Opened: " + opened.map((r) => `${r.detail} ${r.n}`).join(", "));
  if (missed.length) lines.push("Couldn't answer:", ...missed.map((r) => "- " + clip(r.question, 140)));
  return lines.join("\n");
}
