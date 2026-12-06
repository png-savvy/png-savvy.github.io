// Shared by the homepage and the concept pages: the project list, the chat call, safe text rendering, and what to
// show for a project (its demo, its recording or a poster).
window.Site = (() => {
  const meta = document.querySelector('meta[name="chat-api"]');
  // When the site is run from the dev server (npm run dev), the chat is the local one, not the published worker,
  // which only answers pages on the real domain.
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const API = (!local && meta && meta.content.trim()) || "/api/chat";
  const EMAIL = "zachbeall2017@gmail.com";
  // A random id for this page load, so the log can tell one visit's actions and questions from another's.
  // It is not stored anywhere on the visitor's device and is new every time the page loads.
  const sid = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-4);
  // My own browsers stay out of the visitor log. Opening the site once with ?me=1 marks this browser as mine
  // (?me=0 undoes it); after that nothing it does is counted and its questions are not saved.
  let own = false, ownNote = "";
  try {
    const mark = new URLSearchParams(location.search).get("me");
    if (mark !== null) {
      if (mark === "0") localStorage.removeItem("own"); else localStorage.setItem("own", "1");
      ownNote = mark === "0" ? "This browser counts as a visitor again." : "This browser is marked as yours: its visits and questions are no longer logged.";
      window.history.replaceState(null, "", location.pathname + location.hash);
    }
    own = localStorage.getItem("own") === "1";
  } catch {}
  /** Tells the log what a visitor did: track("open", "reel"). Never holds anything they typed. Failing is fine. */
  function track(name, detail) {
    if (own) return;
    try { navigator.sendBeacon(API.replace(/chat$/, "event"), JSON.stringify({ sid, name, detail: String(detail || "").slice(0, 80) })); } catch {}
  }
  const projects = window.PROJECTS;
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  const history = [];
  let busy = false;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  /** Paths in projects.js are written from the site root. Pages in a subfolder say where that is: data-base="../". */
  const base = (document.currentScript && document.currentScript.dataset.base) || "";
  const url = (path) => (/^https?:/.test(path) ? path : base + path);

  // Every name a reply might use for a project, longest first.
  const named = [];
  for (const p of projects) for (const name of [p.name, ...(p.aliases || [])]) named.push([name, p]);
  named.sort((x, y) => y[0].length - x[0].length);
  const byName = new Map(named);
  const nameSource = "\\b(" + named.map(([n]) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b";

  /**
   * Splits a reply into its text and the projects it is about: the ones it tagged ([[slug]]) first, then any it
   * mentions by name, in the order they come up.
   */
  function parse(raw, done) {
    const slugs = [];
    let text = raw.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, slug) => {
      if (bySlug.has(slug) && !slugs.includes(slug)) slugs.push(slug);
      return "";
    });
    if (!done) text = text.replace(/\[\[?[a-z0-9-]*\]?$/, "");
    for (const m of text.matchAll(new RegExp(nameSource, "g"))) {
      const slug = byName.get(m[1]).slug;
      if (!slugs.includes(slug)) slugs.push(slug);
    }
    return { text: text.replace(/\n{3,}/g, "\n\n").trim(), slugs };
  }

  function inline(parent, text, onProject) {
    const pattern = new RegExp("\\*\\*([^*]+)\\*\\*|(https?:\\/\\/[^\\s<>()]+[^\\s<>().,;:!?'\"])|([\\w.+-]+@[\\w-]+\\.[\\w.-]*\\w)" + (onProject ? "|" + nameSource : ""), "g");
    let last = 0, m;
    while ((m = pattern.exec(text))) {
      if (m.index > last) parent.append(text.slice(last, m.index));
      if (m[1]) inline(parent.appendChild(el("strong")), m[1], onProject);
      else if (m[4]) {
        const p = byName.get(m[4]), a = el("a", "app", m[4]);
        a.href = "#" + p.slug;
        a.addEventListener("click", (e) => { e.preventDefault(); onProject(p); });
        parent.append(a);
      } else {
        const a = el("a", null, m[2] || m[3]);
        a.href = m[2] || "mailto:" + m[3];
        if (m[2]) { a.target = "_blank"; a.rel = "noopener"; }
        parent.append(a);
      }
      last = pattern.lastIndex;
    }
    if (last < text.length) parent.append(text.slice(last));
  }

  /**
   * Writes reply text into `node` as paragraphs and lists. Built from text nodes, never innerHTML.
   * With `onProject`, project names in the text become links that call it with that project.
   */
  function render(node, text, onProject) {
    node.replaceChildren();
    for (const block of text.split(/\n{2,}/)) {
      let list = null, para = null;
      for (const line of block.split("\n")) {
        const item = line.match(/^\s*[-•*]\s+(.*)$/);
        if (item) {
          para = null;
          if (!list) node.append((list = el("ul")));
          inline(list.appendChild(el("li")), item[1], onProject);
        } else if (line.trim()) {
          list = null;
          if (!para) node.append((para = el("p")));
          else para.append(el("br"));
          inline(para, line.trim(), onProject);
        }
      }
    }
  }

  /**
   * Asks the assistant. `onUpdate({ text, slugs, done })` is called as the reply streams in.
   * Resolves with { text, slugs } or { error }.
   */
  async function ask(question, onUpdate = () => {}) {
    question = question.trim();
    if (!question || busy) return { error: "" };
    if (history.length >= 23) return { error: "We've covered a lot. Reload the page to start over, or email me at " + EMAIL + "." };
    busy = true;
    let raw = "", ok = false, problem = "";
    try {
      const send = () => fetch(API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sid, own: own || undefined, messages: history.concat({ role: "user", content: question }) }),
      });
      // A connection that fails before any answer arrives (a dropped first connection, usually) gets one more try.
      const res = await send().catch(() => new Promise((r) => setTimeout(r, 600)).then(send));
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error || "");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let cut;
        while ((cut = buffer.indexOf("\n\n")) >= 0) {
          const line = buffer.slice(0, cut);
          buffer = buffer.slice(cut + 2);
          if (!line.startsWith("data: ")) continue;
          const event = JSON.parse(line.slice(6));
          if (event.type === "delta") raw += event.text;
          else if (event.type === "replace") raw = event.text;
          else if (event.type === "error") problem = event.message;
          else if (event.type === "done") ok = true;
          if (raw && !problem) onUpdate({ ...parse(raw, ok), done: ok });
        }
      }
    } catch (err) {
      // A failed connection is a TypeError with browser wording; show our own message for those.
      problem = err instanceof TypeError ? "" : err.message || "";
    }
    busy = false;
    if (ok && raw && !problem) {
      history.push({ role: "user", content: question }, { role: "assistant", content: raw });
      return parse(raw, true);
    }
    return { error: problem || "I can't reach the assistant right now. Email me at " + EMAIL + "." };
  }

  /** What opening a project means: a demo page, a recording, a live link, or nothing yet. */
  function target(p) {
    if (p.demo && p.demo.src) return { kind: "frame", src: url(p.demo.src), note: p.demo.note };
    if (p.demo && p.demo.video) return { kind: "video", src: url(p.demo.video), note: p.demo.note };
    if (p.play) return { kind: "link", src: p.play, label: p.playLabel || "Play" };
    return { kind: "none" };
  }

  /**
   * The thing to put on screen for a project: its running demo, its recording, or (when neither can be shown in
   * the page) a poster with its picture, a line about it and the link out. Pages style .poster themselves.
   */
  function view(p) {
    const t = target(p);
    if (t.kind === "frame") { const f = el("iframe"); f.src = t.src; f.title = p.name + " demo"; return f; }
    const picture = p.hero || p.img;
    if (t.kind === "video") { const v = el("video"); v.src = t.src; v.controls = v.autoplay = v.loop = v.muted = v.playsInline = true; if (picture) v.poster = url(picture); return v; }
    const poster = el("div", "poster");
    if (picture) poster.style.backgroundImage = `url(${url(picture)})`;
    const box = el("div", "poster-in");
    box.append(el("small", null, p.kind), el("h2", null, p.name), el("p", null, p.blurb));
    if (t.kind === "link") { const a = el("a", "poster-go", t.label + " ↗"); a.href = t.src; a.target = "_blank"; a.rel = "noopener"; box.append(a); box.append(el("em", null, "It's a live multiplayer game, so it opens in its own tab.")); }
    else if (p.link) { const a = el("a", "poster-go", (p.linkLabel || "Open") + " ↗"); a.href = p.link; a.target = "_blank"; a.rel = "noopener"; box.append(a); }
    else box.append(el("em", null, "Not public yet. Ask me about it."));
    poster.append(box);
    return poster;
  }
  const verb = (p) => ({ frame: "Try it", video: "Watch", link: "Play", none: "About" })[target(p).kind];

  return { projects, bySlug, el, url, render, ask, target, view, verb, track, ownNote, EMAIL, isBusy: () => busy };
})();
