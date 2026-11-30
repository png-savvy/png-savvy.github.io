// Cloudflare Worker entry. Deploy with `npx wrangler deploy` from this folder.
import knowledge from "./knowledge.md";
import { handleChat } from "./chat.js";

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== "/api/chat") return new Response("Not found", { status: 404 });
    return handleChat(request, env, knowledge);
  },
};
