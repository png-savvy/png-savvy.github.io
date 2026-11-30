(function () {
  const API = document.querySelector('meta[name="chat-api"]').content.trim() || "/api/chat";
  const EMAIL = "zachbeall2017@gmail.com";
  const MAX_MESSAGES = 23; // the server accepts 24; stop before the last pair can't fit
  const projects = new Map(window.PROJECTS.map((p) => [p.slug, p]));

  const talk = document.getElementById("talk");
  const thread = document.getElementById("thread");
  const form = document.getElementById("form");
  const input = document.getElementById("input");
  const sendBtn = document.getElementById("send");
  const history = []; // {role, content}
  let busy = false;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  function card(p, inChat) {
    const node = el("article", "card");
    if (p.img) {
      const img = el("img");
      img.src = p.img;
      img.alt = p.name + " screenshot";
      img.loading = "lazy";
      node.append(img);
    } else {
      node.append(el("div", "ph", p.name)); // title card until there is a screenshot
    }
    const body = el("div", "body");
    body.append(el("span", "kind", p.kind), el("h3", null, p.name), el("p", null, p.blurb), el("span", "stack", p.stack));
    const askAbout = () => {
      if (busy) return;
      if (!inChat) window.scrollTo({ top: 0 });
      ask("Tell me about " + p.name + ".");
    };
    const actions = el("div", "actions");
    if (p.demo) {
      const tryBtn = el("button", "try", p.demo.video ? "Watch the demo" : "Try the demo");
      tryBtn.type = "button";
      tryBtn.addEventListener("click", () => openDemo(p));
      actions.append(tryBtn);
    }
    for (const [href, label, cls] of [[p.play, p.playLabel || "Play", "try"], [p.link, p.linkLabel || "Open", ""]]) {
      if (!href) continue;
      const a = el("a", cls, label);
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      actions.append(a);
    }
    const askBtn = el("button", "ask", inChat ? "More about it" : "Ask me about it");
    askBtn.type = "button";
    askBtn.addEventListener("click", askAbout);
    actions.append(askBtn);
    body.append(actions);
    node.append(body);

    // The whole card does the most hands-on thing it can: the demo, else the live copy, else the code.
    const target = p.play || p.link;
    const label = p.demo ? (p.demo.video ? "watch the demo" : "try the demo") : p.play ? (p.playLabel || "play") : p.link ? (p.linkLabel || "open") : "";
    if (p.demo) {
      const badge = el("span", "badge", p.demo.video ? "▶ Watch" : "▶ Try it");
      node.prepend(badge);
    } else if (p.play) node.prepend(el("span", "badge", "▶ Play"));
    const open = (e) => {
      if (e.target.closest("a, button")) return;
      if (e.type === "keydown") {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
      }
      if (p.demo) openDemo(p);
      else if (target) window.open(target, "_blank", "noopener");
      else askAbout();
    };
    node.tabIndex = 0;
    node.setAttribute("role", p.demo || !target ? "button" : "link");
    node.setAttribute("aria-label", label ? p.name + ": " + label : "Ask about " + p.name);
    node.addEventListener("click", open);
    node.addEventListener("keydown", open);
    return node;
  }

  // ---- Demo window: a project's demo page (or recording) shown over the site. ----
  const demoBox = document.getElementById("demo");
  const demoStage = document.getElementById("demo-stage");
  let demoReturn = null; // what had focus before the window opened

  function openDemo(p) {
    if (!p || !p.demo) return;
    demoReturn = document.activeElement;
    document.getElementById("demo-title").textContent = p.name;
    document.getElementById("demo-note").textContent = p.demo.note || "";
    const tab = document.getElementById("demo-tab");
    tab.hidden = !p.demo.src;
    if (p.demo.src) tab.href = p.demo.src;
    const code = document.getElementById("demo-code");
    code.hidden = !p.link;
    if (p.link) { code.href = p.link; code.textContent = p.linkLabel || "Code"; }
    let view;
    if (p.demo.video) {
      view = el("video");
      view.src = p.demo.video;
      view.controls = view.autoplay = view.loop = view.muted = view.playsInline = true;
    } else {
      view = el("iframe");
      view.src = p.demo.src;
      view.title = p.name + " demo";
      view.allow = "fullscreen";
    }
    demoStage.replaceChildren(view);
    demoBox.hidden = false;
    document.body.classList.add("demo-open");
    history.replaceState(null, "", "#demo=" + p.slug);
    document.getElementById("demo-close").focus();
  }

  function closeDemo() {
    if (demoBox.hidden) return;
    demoBox.hidden = true;
    demoStage.replaceChildren(); // stops the demo or the recording
    document.body.classList.remove("demo-open");
    history.replaceState(null, "", location.pathname + location.search);
    if (demoReturn && demoReturn.focus) demoReturn.focus();
  }

  document.getElementById("demo-close").addEventListener("click", closeDemo);
  demoBox.addEventListener("click", (e) => { if (e.target === demoBox) closeDemo(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDemo(); });
  // A link such as index.html#demo=mani opens that demo straight away.
  const openLinked = () => {
    const linked = /^#demo=([a-z0-9-]+)$/.exec(location.hash);
    if (linked && demoBox.hidden) openDemo(projects.get(linked[1]));
  };
  addEventListener("hashchange", openLinked);
  setTimeout(openLinked);

  // Project names the assistant might write, longest first so "Tok Pisin English Audio Dictionary" wins over a
  // shorter alias. Only projects with something to open (a demo, a recording or a live copy) become links.
  const named = [];
  for (const p of window.PROJECTS) {
    if (!p.demo && !p.play) continue;
    for (const name of [p.name, ...(p.aliases || [])]) named.push([name, p]);
  }
  named.sort((x, y) => y[0].length - x[0].length);
  const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const namePattern = named.length ? "|\\b(" + named.map(([name]) => escapeRe(name)).join("|") + ")\\b" : "";
  const byName = new Map(named);

  /** A project's name inside a reply: clicking it opens the demo, or the live copy in a new tab. */
  function appLink(name) {
    const p = byName.get(name);
    const a = el("a", "app", name);
    if (p.demo) {
      a.href = "#demo=" + p.slug;
      a.title = (p.demo.video ? "Watch the " : "Open the ") + p.name + " demo";
      a.addEventListener("click", (e) => { e.preventDefault(); openDemo(p); });
    } else {
      a.href = p.play;
      a.target = "_blank";
      a.rel = "noopener";
      a.title = (p.playLabel || "Play") + " (opens in a new tab)";
    }
    return a;
  }

  // Inline formatting: **bold**, bare links, email addresses and project names. Built from text nodes, never innerHTML.
  function inline(parent, text) {
    const pattern = new RegExp("\\*\\*([^*]+)\\*\\*|(https?:\\/\\/[^\\s<>()]+[^\\s<>().,;:!?'\"])|([\\w.+-]+@[\\w-]+\\.[\\w.-]*\\w)" + namePattern, "g");
    let last = 0, m;
    while ((m = pattern.exec(text))) {
      if (m.index > last) parent.append(text.slice(last, m.index));
      if (m[1]) inline(parent.appendChild(el("strong")), m[1]);
      else if (m[4]) parent.append(appLink(m[4]));
      else {
        const a = el("a", null, m[2] || m[3]);
        a.href = m[2] || "mailto:" + m[3];
        if (m[2]) { a.target = "_blank"; a.rel = "noopener"; }
        parent.append(a);
      }
      last = pattern.lastIndex;
    }
    if (last < text.length) parent.append(text.slice(last));
  }

  function renderReply(node, raw, done) {
    // Each [[slug]] becomes a card at the place the reply mentions it (first three projects only).
    const slugs = [];
    let text = raw.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, slug) => {
      if (!projects.has(slug) || slugs.includes(slug) || slugs.length >= 3) return "";
      slugs.push(slug);
      return "\n\n\u0000" + slug + "\n\n";
    });
    if (!done) text = text.replace(/\[\[?[a-z0-9-]*\]?$/, ""); // a tag that is still arriving
    node.replaceChildren(el("span", "who", "Zach's assistant"));
    let cards = null;
    for (const block of text.split(/\n{2,}/)) {
      if (block[0] === "\u0000") {
        if (!cards) node.append((cards = el("div", "cards")));
        cards.append(card(projects.get(block.slice(1).trim()), true));
        continue;
      }
      if (!block.trim()) continue;
      cards = null;
      let list = null, para = null;
      for (const line of block.split("\n")) {
        const item = line.match(/^\s*[-•*]\s+(.*)$/);
        if (item) {
          para = null;
          if (!list) node.append((list = el("ul")));
          inline(list.appendChild(el("li")), item[1]);
        } else if (line.trim()) {
          list = null;
          if (!para) node.append((para = el("p")));
          else para.append(el("br"));
          inline(para, line.trim());
        }
      }
    }
  }

  // Follow the reply as it grows, but never push the visitor's own question off the top.
  function scrollDown() {
    const bottom = talk.offsetTop + talk.offsetHeight - window.innerHeight + 1;
    const question = thread.querySelector(".msg.user:nth-last-of-type(2)");
    const keep = question ? question.getBoundingClientRect().top + window.scrollY - 76 : bottom;
    window.scrollTo({ top: Math.max(0, Math.min(bottom, keep)) });
  }

  function fail(node, message) {
    node.classList.add("error");
    node.replaceChildren(el("span", "who", "Zach's assistant"));
    const p = el("p");
    inline(p, message);
    node.append(p);
  }

  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    busy = true;
    sendBtn.disabled = true;
    talk.classList.add("started");
    thread.append(el("div", "msg user", question));
    const reply = el("div", "msg bot");
    reply.append(el("span", "who", "Zach's assistant"));
    const dots = el("span", "dots");
    dots.append(el("i"), el("i"), el("i"));
    reply.append(dots);
    thread.append(reply);
    scrollDown();

    if (history.length >= MAX_MESSAGES) {
      fail(reply, "We've covered a lot. For anything more, email me at " + EMAIL + " or reload the page to start over.");
      busy = false;
      sendBtn.disabled = false;
      return;
    }

    const messages = history.concat({ role: "user", content: question });
    let text = "", ok = false, problem = "";
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "");
      }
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
          if (event.type === "delta") text += event.text;
          else if (event.type === "replace") text = event.text;
          else if (event.type === "error") problem = event.message;
          else if (event.type === "done") ok = true;
          if (text && !problem) {
            renderReply(reply, text, ok);
            scrollDown();
          }
        }
      }
    } catch (err) {
      problem = err.message || "";
    }

    if (ok && text && !problem) {
      renderReply(reply, text, true);
      history.push({ role: "user", content: question }, { role: "assistant", content: text });
    } else {
      fail(reply, problem || "I can't reach the assistant right now. The project list is below, or email me at " + EMAIL + ".");
    }
    scrollDown();
    busy = false;
    sendBtn.disabled = false;
    if (matchMedia("(pointer: fine)").matches) input.focus();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value;
    if (busy || !q.trim()) return;
    input.value = "";
    input.style.height = "";
    ask(q);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  input.addEventListener("input", () => {
    input.style.height = "";
    input.style.height = Math.min(input.scrollHeight, 140) + "px";
  });
  document.getElementById("chips").addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") ask(e.target.textContent);
  });

  const grid = document.getElementById("grid");
  window.PROJECTS.forEach((p) => grid.append(card(p, false)));
})();
