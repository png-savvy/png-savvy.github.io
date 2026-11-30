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
