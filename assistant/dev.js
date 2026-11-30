// Local preview: serves the site and the chat API on one port.
//   ANTHROPIC_API_KEY=... node dev.js      (or put the key in .dev.vars)
import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { handleChat } from "./chat.js";
import { handleEvent } from "./track.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, "..");
const port = Number(process.env.PORT || 8788);

const env = { ...process.env };
const varsFile = path.join(here, ".dev.vars");
if (existsSync(varsFile)) {
  for (const line of readFileSync(varsFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (match && !line.trim().startsWith("#")) env[match[1]] = match[2];
  }
}
env.ALLOWED_ORIGINS = env.ALLOWED_ORIGINS || `http://localhost:${port},http://127.0.0.1:${port}`;

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".JPG": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".mp4": "video/mp4", ".wasm": "application/wasm", ".pdf": "application/pdf", ".ico": "image/x-icon",
};

http
  .createServer(async (req, res) => {
    let url;
    try {
      url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    } catch {
      return res.writeHead(400).end("Bad request"); // a malformed address must not take the preview down
    }
    if (url.pathname === "/api/event") {
      // The preview has no database: the event is checked and dropped, and printed so you can see the page reporting.
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const text = Buffer.concat(chunks).toString();
      const response = await handleEvent(new Request(url, { method: req.method, headers: req.headers, body: req.method === "POST" ? text : undefined }), env, req.socket.remoteAddress);
      if (response.status === 204) console.log("event:", text);
      return res.writeHead(response.status).end();
    }
    if (url.pathname === "/api/chat") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
      });
      const knowledge = await readFile(path.join(here, "knowledge.md"), "utf8"); // re-read so edits show up at once
      const response = await handleChat(request, env, knowledge, req.socket.remoteAddress);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (!response.body) return res.end();
      const body = Readable.fromWeb(response.body);
      res.on("close", () => body.destroy());
      return body.pipe(res);
    }
    let file = path.join(siteRoot, decodeURIComponent(url.pathname));
    if (!file.startsWith(siteRoot)) return res.writeHead(403).end();
    if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
    try {
      const data = await readFile(file);
      res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    } catch {
      res.writeHead(404).end("Not found");
    }
  })
  .listen(port, () => {
    console.log(`Site and chat: http://localhost:${port}`);
    if (!env.ANTHROPIC_API_KEY) console.log("No ANTHROPIC_API_KEY set: the page loads but the chat will say it isn't set up.");
  });
