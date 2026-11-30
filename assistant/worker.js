// Cloudflare Worker entry. Deploy with `npx wrangler deploy` from this folder.
import knowledge from "./knowledge.md";
import { handleChat } from "./chat.js";
import { handleEvent, dailySummary, notify } from "./track.js";

export default {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/chat") return handleChat(request, env, knowledge, undefined, ctx);
    if (pathname === "/api/event") return handleEvent(request, env);
    return new Response("Not found", { status: 404 });
  },
  // Once a day (see [triggers] in wrangler.toml): yesterday in a few lines, sent to my phone. Quiet days send nothing.
  async scheduled(event, env, ctx) {
    const text = await dailySummary(env);
    if (text) ctx.waitUntil(notify(env, "Yesterday on zacharybeall.com", text, { tags: "bar_chart" }));
  },
};
