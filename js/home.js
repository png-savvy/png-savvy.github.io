// The homepage: a small chat block, six quick replies, and a pane that opens whatever I built beside it.
// Uses Site from js/site.js and the project list in js/projects.js.
(function () {
  const { el, bySlug, projects } = Site;
  const out = document.getElementById("out"), lines = document.getElementById("lines"), form = document.getElementById("form"), input = document.getElementById("in");
  const more = document.getElementById("more");
  const past = []; let at = 0;
  const asked = new Set();
  let opened = null, recent = [];

  const down = () => { out.scrollTop = out.scrollHeight; };
  const print = (cls, text) => { const d = el("div", "line " + cls, text); lines.append(d); down(); return d; };
  function echo(text) {
    const d = el("div", "line cmd");
    d.append(el("span", "ps"), text); // each look draws its own prompt mark in .ps
    lines.append(d); down();
  }
  /** Lines of "label   value", the label dimmed. A value may be [text, href] to make it a link. */
  function table(rows) {
    const box = el("div", "line res");
    for (const [key, value] of rows) {
      const row = el("div", "kv"), cell = el("div");
      if (Array.isArray(value)) { const a = el("a", null, value[0]); a.href = value[1]; if (!value[1].startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; } cell.append(a); }
      else cell.textContent = value;
      row.append(el("span", null, key), cell);
      box.append(row);
    }
    lines.append(box); down();
  }

  function banner() {}

  // ---- Opening things ----
  const screen = document.getElementById("screen");
  let clearing = 0;
  function open(p, quiet) {
    if (opened === p.slug) { if (!quiet) print("sys", p.name + " is already open."); return; }
    clearTimeout(clearing);
    opened = p.slug;
    document.getElementById("sname").textContent = "~/projects/" + p.slug;
    document.getElementById("snote").textContent = (p.demo && p.demo.note) || p.blurb;
    const view = Site.view(p);
    screen.dataset.loading = "loading " + p.slug + "…";
    screen.replaceChildren(view);
    const ready = () => view.classList.add("ready");
    if (view.tagName === "IFRAME") { view.addEventListener("load", () => setTimeout(ready, 150), { once: true }); setTimeout(ready, 5000); }
    else if (view.tagName === "VIDEO") { view.addEventListener("loadeddata", ready, { once: true }); setTimeout(ready, 3000); }
    else requestAnimationFrame(() => requestAnimationFrame(ready));
    document.body.classList.add("split");
    if (!quiet) print("sys", p.name + " is open" + (innerWidth > 900 ? " on the right" : "") + ".");
    suggest();
  }
  function close() {
    if (!opened) return;
    opened = null;
    document.body.classList.remove("split");
    // Leave what was open in place while the pane slides away, then let it go.
    clearing = setTimeout(() => { if (!opened) screen.replaceChildren(); }, 700);
    suggest();
  }
  document.getElementById("close").addEventListener("click", () => { close(); input.focus(); });
  const flat = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const find = (name) => projects.find((p) => [p.slug, p.name, ...(p.aliases || [])].some((n) => flat(n) === flat(name)))
    || projects.find((p) => flat(p.slug).includes(flat(name)) || flat(p.name).includes(flat(name)));

  // ---- Commands the page answers by itself (instant, no AI call) ----
  const commands = {
    me() {
      table([
        ["name", "Zachary Beall (Zach is fine)"],
        ["now", "Royal Caribbean, Omnichannel Engineer: chatbots on LivePerson and with LLMs (2024 to present)"],
        ["before", "JP Morgan Chase, Data Engineer: Hadoop, Spark, Hive, Kafka, a lot of SQL (2021 to 2024)"],
        ["school", "Dallas Baptist University, B.S. Mathematics and Computer Science, 2021"],
        ["from", "Grew up in Papua New Guinea; in Dallas-Fort Worth since college"],
        ["goal", "Use AI to solve problems and automate as much as possible"],
      ]);
    },
    projects() {
      const box = el("div", "line res");
      for (const p of projects) {
        const row = el("div", "row"), b = el("button", null, p.slug);
        b.addEventListener("click", () => run("open " + p.slug));
        row.append(b, el("span", null, Site.verb(p).toLowerCase() + " · " + p.blurb));
        box.append(row);
      }
      lines.append(box);
      print("sys", "Click a name, or type open <name>, to run it beside the chat.");
    },
    skills() {
      table([
        ["languages", "Python, JavaScript / TypeScript, SQL, Dart"],
        ["ai", "LLM chatbots, retrieval-augmented generation, the Claude API, local models with Ollama, local diffusion models"],
        ["web", "Node.js, React, Next.js, Tailwind, three.js, FastAPI, Prisma, SQLite, Postgres with pgvector, Docker"],
        ["data", "Hadoop, Spark, Hive, Kafka, ETL"],
        ["mobile", "Flutter"],
        ["chat", "LivePerson"],
      ]);
    },
    fun() {
      table([
        ["games", "I made one: Last Ember, couch co-op zombie defense where phones are the controllers"],
        ["tabletop", "Root, Space Base, Dominion, Spirit Island, The Quest for El Dorado, Castles of Burgundy"],
        ["film", "RRR is my only 10. Then Shutter Island, Dune, Parasite, Fantastic Mr. Fox"],
        ["anime", "Hunter x Hunter (10), Fullmetal Alchemist: Brotherhood, Death Note"],
        ["books", "The Three-Body Problem (10), Never Split the Difference"],
        ["music", "Demon Hunter; favourite song is The Saltwater Room by Owl City"],
      ]);
      print("sys", "open last-ember to play, or ask me about any of these.");
      recent = ["last-ember", ...recent.filter((s) => s !== "last-ember")].slice(0, 3);
    },
    contact() {
      table([
        ["email", ["zachbeall2017@gmail.com", "mailto:zachbeall2017@gmail.com"]],
        ["phone", "972-677-8069 (text first; I don't answer unknown numbers)"],
        ["github", ["github.com/png-savvy", "https://github.com/png-savvy"]],
        ["linkedin", ["linkedin.com/in/zachary-beall-11930b124", "https://linkedin.com/in/zachary-beall-11930b124/"]],
        ["resume", ["resume.pdf", "resume.pdf"]],
      ]);
    },
    help() {
      table([["me, projects, skills, fun, contact", "the quick replies below"], ["open <project>", "run it beside the chat"], ["close", "put it away (or press Esc)"], ["clear", "start over"], ["anything else", "a question for my AI stand-in"]]);
    },
    clear() { lines.replaceChildren(); close(); asked.clear(); recent = []; banner(); },
    close() { if (opened) { print("sys", "Closed."); close(); } else print("sys", "Nothing is open."); },
    more() { more.hidden = !more.hidden; suggest(); down(); },
  };
  Object.assign(commands, { whoami: commands.me, about: commands.me, ls: commands.projects, exit: commands.close, "?": commands.help, "...": commands.more, email: commands.contact });

  // ---- The bar: the same six, always ----
  for (const name of ["me", "projects", "skills", "fun", "contact", "..."]) {
    const b = el("button", name === "..." ? "dots" : null, name === "..." ? "more" : name);
    if (name === "...") b.setAttribute("aria-label", "More suggestions");
    b.addEventListener("click", () => (name === "..." ? commands.more() : run(name)));
    document.getElementById("keys").append(b);
  }

  // ---- "more": questions and commands picked from what just happened ----
  const follow = {
    "last-ember": "how do phones become controllers?", mani: "how does mani import bank transactions?", reel: "how does reel judge a tv show?",
    "path-finder": "tell me about path finder", sudoku: "how does the sudoku solver work?", "tok-pisin": "why a tok pisin dictionary?",
    ssbu: "how does the smash tracker work?", "freebie-finder": "how does freebie finder collect deals?",
  };
  const general = ["what do you do for work?", "what can I try right here?", "what have you built with AI?", "what runs on your home lab?", "how did you build this site?", "where did you grow up?"];
  function suggest() {
    const list = [];
    const add = (text, isCommand) => { if (text && list.length < 5 && !asked.has(text) && !list.some((s) => s[0] === text)) list.push([text, isCommand]); };
    if (opened) add("close", true);
    for (const slug of recent) if (slug !== opened) add("open " + slug, true);
    for (const slug of opened ? [opened, ...recent] : recent) add(follow[slug]);
    if (!recent.length && !opened) add("open mani", true);
    for (const text of general) add(text);
    more.replaceChildren(...list.map(([text, isCommand]) => {
      const b = el("button", isCommand ? "run" : null, text);
      b.addEventListener("click", () => run(text));
      return b;
    }));
  }

  // ---- Running a line ----
  async function run(text) {
    text = text.trim();
    if (!text || Site.isBusy()) return;
    past.push(text); at = past.length;
    asked.add(text);
    echo(text);
    const word = text.toLowerCase();
    const opening = /^(open|run|play|watch|try|start|cd)\s+(.+)$/i.exec(text);
    if (commands[word]) { commands[word](); suggest(); down(); return; }
    if (opening) {
      const p = find(opening[2]);
      if (p) { recent = [p.slug, ...recent.filter((s) => s !== p.slug)].slice(0, 3); open(p); }
      else print("res err", "I don't have a project called \"" + opening[2] + "\". Try: projects");
      suggest(); return;
    }
    // Anything else is a question for the assistant. The prompt goes away until the answer has finished typing.
    const res = el("div", "line res"), caret = el("span", "caret");
    res.append(caret);
    lines.append(res);
    down();
    let auto = false;
    const paint = ({ text, slugs, done }) => {
      Site.render(res, text, (p) => run("open " + p.slug));
      if (!done && res.lastElementChild) res.lastElementChild.append(" ", caret);
      // On a wide screen, the first thing an answer is about opens beside the terminal while it is still typing.
      if (!auto && slugs.length && innerWidth > 900) { auto = true; open(bySlug.get(slugs[0]), true); }
      if (done) recent = slugs.slice(0, 3);
      down();
    };
    const reply = await Site.ask(text, paint);
    if (reply.error) { res.classList.add("err"); res.textContent = reply.error; } else paint({ ...reply, done: true });
    suggest(); down();
    input.focus();
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); const text = input.value; input.value = ""; run(text); });
  input.addEventListener("keydown", (e) => {
    // Up and down walk back through what you typed, like a shell.
    if (e.key === "ArrowUp" && at > 0) { e.preventDefault(); input.value = past[--at]; }
    else if (e.key === "ArrowDown" && at < past.length) { e.preventDefault(); input.value = past[++at] || ""; }
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== input && !/^(INPUT|TEXTAREA|BUTTON|A)$/.test(document.activeElement.tagName)) input.focus();
  });
  // Clicking anywhere in the window puts you back on the prompt, unless you are selecting text.
  out.addEventListener("click", (e) => { if (!e.target.closest("a, button") && !String(getSelection())) input.focus(); });
  document.getElementById("clear").addEventListener("click", () => { commands.clear(); suggest(); input.focus(); });

  // A link such as zacharybeall.com/#mani opens that project straight away.
  const linked = bySlug.get(location.hash.slice(1));
  if (linked) { recent = [linked.slug]; open(linked, true); }

  suggest();
  if (matchMedia("(pointer: fine)").matches) input.focus();
})();
