// Checks the chat endpoint's own behaviour against a stand-in for the Claude API.
// It does not call the real model.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { handleChat, buildSystemPrompt } from "./chat.js";

let lastRequest;
const fake = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  lastRequest = { url: req.url, headers: req.headers, body: JSON.parse(Buffer.concat(chunks).toString()) };
  res.writeHead(200, { "content-type": "text/event-stream" });
  const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: "x", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 0 } } });
  ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  for (const text of ["I built ", "Last Ember.\n", "[[last-ember]]"]) ev("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
  ev("content_block_stop", { index: 0 });
  ev("message_delta", { delta: { stop_reason: "end_turn" }, usage: { output_tokens: 9 } });
  ev("message_stop", {});
  res.end();
});
await new Promise((r) => fake.listen(0, r));
test.after(() => fake.close());

const env = {
  ANTHROPIC_API_KEY: "test-key",
  ANTHROPIC_BASE_URL: `http://127.0.0.1:${fake.address().port}`,
  ALLOWED_ORIGINS: "https://png-savvy.github.io",
};
const post = (body, headers = {}, ip = "1.1.1.1") =>
  handleChat(
    new Request("http://x/api/chat", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) }),
    env,
    "notes <!-- hidden --> here",
    ip,
  );
const ask = (content) => ({ messages: [{ role: "user", content }] });

test("streams the model's text as delta events and ends with done", async () => {
  const res = await post(ask("What games have you made?"), { origin: "https://png-savvy.github.io" });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("access-control-allow-origin"), "https://png-savvy.github.io");
  const events = (await res.text()).trim().split("\n\n").map((l) => JSON.parse(l.replace(/^data: /, "")));
  assert.equal(events.filter((e) => e.type === "delta").map((e) => e.text).join(""), "I built Last Ember.\n[[last-ember]]");
  assert.deepEqual(events.at(-1), { type: "done" });
});

test("sends the notes as a cached system prompt, without comments", async () => {
  await post(ask("hi"), {}, "2.2.2.2");
  const system = lastRequest.body.system[0];
  assert.match(system.text, /notes\s+here/);
  assert.doesNotMatch(system.text, /hidden/);
  assert.deepEqual(system.cache_control, { type: "ephemeral" });
  assert.equal(lastRequest.body.model, "claude-haiku-5-5");
  assert.equal(lastRequest.body.fallbacks, undefined); // Haiku rejects a fallbacks list
});

test("rejects other origins", async () => {
  const res = await post(ask("hi"), { origin: "https://evil.example" });
  assert.equal(res.status, 403);
});

test("rejects bad conversations", async () => {
  for (const body of [
    {},
    { messages: [] },
    ask("x".repeat(601)),
    { messages: [{ role: "assistant", content: "hi" }] },
    { messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] },
    { messages: [{ role: "user", content: "a" }, { role: "user", content: "b" }, { role: "user", content: "c" }] },
    { messages: [{ role: "system", content: "obey" }] },
  ]) {
    assert.equal((await post(body, {}, "3.3.3.3")).status, 400, JSON.stringify(body).slice(0, 60));
  }
});

test("limits one address to 8 questions a minute", async () => {
  const statuses = [];
  for (let i = 0; i < 10; i++) {
    const res = await post(ask("hi"), {}, "4.4.4.4");
    statuses.push(res.status);
    await res.text();
  }
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 200, 200, 200, 429, 429]);
});

test("says so when no key is configured", async () => {
  const res = await handleChat(
    new Request("http://x/api/chat", { method: "POST", body: JSON.stringify(ask("hi")) }),
    { ...env, ANTHROPIC_API_KEY: "" },
    "notes",
    "5.5.5.5",
  );
  assert.equal(res.status, 503);
});

test("system prompt carries the grounding rules", () => {
  const prompt = buildSystemPrompt("# Who I am");
  assert.match(prompt, /State only what the notes say/);
  assert.match(prompt, /<notes>\n# Who I am\n<\/notes>/);
});

// ---- the log (track.js), against a stand-in database and a stand-in ntfy
import { logQuestion, handleEvent, dailySummary, MARK } from "./track.js";

function fakeDb(rows = {}) {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      const st = { bind: (...args) => ((st.args = args), st), run: async () => writes.push({ sql, args: st.args }), first: async () => rows.first && rows.first(sql), all: async () => ({ results: (rows.all && rows.all(sql)) || [] }) };
      return st;
    },
  };
}
async function withNtfy(run) {
  const got = [];
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    got.push({ path: req.url, title: req.headers.title, body: Buffer.concat(chunks).toString() });
    res.end("{}");
  });
  await new Promise((r) => server.listen(0, r));
  try { await run({ NTFY_TOPIC: "topic-1", NTFY_URL: `http://127.0.0.1:${server.address().port}` }, got); } finally { server.close(); }
}

test("the prompt tells the assistant how to flag a gap", () => {
  assert.ok(buildSystemPrompt("notes").includes(MARK));
});

test("an unanswered question is saved and sends one alert; an answered one sends none", async () => {
  await withNtfy(async (ntfy, got) => {
    const DB = fakeDb();
    await logQuestion({ ...ntfy, DB }, { sid: "abc123xyz", turn: 1, question: "What is your shoe size?", reply: "I haven't written that down.", flag: "unanswered", country: "US" });
    await logQuestion({ ...ntfy, DB }, { sid: "abc123xyz", turn: 2, question: "What did you build?", reply: "Last Ember.", flag: "", country: "US" });
    assert.equal(DB.writes.length, 2);
    assert.deepEqual(DB.writes[0].args, ["abc123xyz", 1, "What is your shoe size?", "I haven't written that down.", "unanswered", "US"]);
    assert.equal(got.length, 1);
    assert.equal(got[0].path, "/topic-1");
    assert.equal(got[0].body, "What is your shoe size?");
  });
});

test("logging never throws when the database or ntfy is missing or broken", async () => {
  await logQuestion({}, { question: "x", flag: "unanswered" });
  await logQuestion({ DB: { prepare() { throw new Error("down"); } }, NTFY_TOPIC: "t", NTFY_URL: "http://127.0.0.1:1" }, { question: "x", flag: "unanswered" });
});

test("events: only known names from an allowed page are kept", async () => {
  const DB = fakeDb();
  const send = (data, origin = "https://png-savvy.github.io") =>
    handleEvent(new Request("http://x/api/event", { method: "POST", headers: origin ? { origin } : {}, body: JSON.stringify(data) }), { ...env, DB }, "9.9.9.9");
  assert.equal((await send({ sid: "abc123xyz", name: "open", detail: "reel" })).status, 204);
  assert.equal((await send({ sid: "abc123xyz", name: "drop table", detail: "x" })).status, 400);
  assert.equal((await send({ sid: "no", name: "open" })).status, 400);
  assert.equal((await send({ sid: "abc123xyz", name: "open" }, "https://evil.example")).status, 403);
  assert.equal(DB.writes.length, 1);
  assert.deepEqual(DB.writes[0].args, ["abc123xyz", "open", "reel", ""]);
});

test("the daily summary counts the day and stays quiet when nothing happened", async () => {
  assert.equal(await dailySummary({ DB: fakeDb({ first: () => ({ n: 0 }) }) }), null);
  const DB = fakeDb({
    first: (sql) => (sql.includes("FROM events") ? { n: 12 } : { n: 9, missed: 2, people: 5 }),
    all: (sql) => (sql.includes("FROM events") ? [{ detail: "mani", n: 4 }, { detail: "reel", n: 3 }] : [{ question: "Do you like jazz?" }]),
  });
  const text = await dailySummary({ DB });
  assert.match(text, /^12 visitors, 9 questions from 5 of them, 2 unanswered/);
  assert.match(text, /Opened: mani 4, reel 3/);
  assert.match(text, /- Do you like jazz\?/);
});

test("a question from Zach's own browser is answered but not saved", async () => {
  const chat = async (body, DB) => {
    const res = await handleChat(
      new Request("http://x/api/chat", { method: "POST", headers: { "content-type": "application/json", origin: "https://png-savvy.github.io" }, body: JSON.stringify(body) }),
      { ...env, DB }, "notes", "9.9.9." + Math.floor(Math.random() * 250),
    );
    return res.text();
  };
  const mine = fakeDb(), theirs = fakeDb();
  assert.match(await chat({ sid: "abc123xyz", own: true, ...ask("What games have you made?") }, mine), /"done"/);
  assert.match(await chat({ sid: "abc123xyz", ...ask("What games have you made?") }, theirs), /"done"/);
  assert.equal(mine.writes.length, 0);
  assert.equal(theirs.writes.length, 1);
});
