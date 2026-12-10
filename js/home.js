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
    return box;
  }

  // The pitch is the first thing in the conversation (written in index.html), so it scrolls away as you talk.
  const pitch = lines.querySelector(".tag");
  function banner() { if (pitch) lines.prepend(pitch); }

  // Says, once per project, that it runs on my home lab.
  const toldLab = new Set();
  function lab(list, plain) {
    const fresh = list.filter((p) => p.lab && !toldLab.has(p.slug));
    if (!fresh.length) return;
    for (const p of fresh) toldLab.add(p.slug);
    const names = fresh.map((p) => p.name), last = names.pop();
    const who = names.length ? names.join(", ") + " and " + last : last;
    const demo = !plain && fresh.length === 1 && fresh[0].demo && fresh[0].demo.src;
    print("sys", demo ? "This is a demo with made-up data. I host my own copy of " + who + " on my home lab."
      : "I host " + who + " on my home lab.");
  }

  /** After an AI answer: the assistant is asked to say this itself, so this only fills in when it didn't. */
  function labAfter(reply) {
    const named = projects.filter((p) => p.lab && (reply.slugs.includes(p.slug) || new RegExp("\\b" + p.name + "\\b").test(reply.text)));
    if (/home ?lab/i.test(reply.text)) for (const p of named) toldLab.add(p.slug);
    else lab(named, true);
  }

  // ---- Opening things ----
  const screen = document.getElementById("screen");
  let clearing = 0;
  function open(p, quiet, again) {
    if (opened === p.slug) { if (!quiet) print("sys", p.name + " is already open."); return; }
    clearTimeout(clearing);
    if (opened === SHOW) backTo = showAt;
    opened = p.slug; showing = p;
    if (!again) Site.track("open", p.slug);
    document.getElementById("sname").textContent = (p === resume ? "~/" : "~/projects/") + tag(p);
    document.getElementById("snote").textContent = (p.demo && p.demo.note) || p.blurb;
    const view = Site.view(p);
    const shown = p.story && (view.tagName === "VIDEO" || (view.tagName === "IFRAME" && p.demo.phone)) ? told(p, view) : view;
    if (p.story && view.classList.contains("poster")) {
      // With a story, the picture is shown whole at the top and the words sit under it, not over it.
      view.classList.add("has-story");
      view.style.backgroundImage = "";
      const picture = el("img"); picture.src = Site.url(p.hero || p.img); picture.alt = p.name + " in play";
      view.prepend(picture);
      const blurb = view.querySelector(".poster-in p");
      blurb.after(...p.story.lines.map((line) => el("p", "why", line)));
      if (p.clip) {                                    // a recording of it being played
        const v = el("video"); v.src = Site.url(p.clip.src); v.muted = v.defaultMuted = v.loop = v.autoplay = v.playsInline = true; v.controls = false; v.disablePictureInPicture = true; v.setAttribute("muted", ""); v.addEventListener("volumechange", () => { v.muted = true; }); v.preload = "metadata";
        view.querySelector(".poster-in").append(el("p", "shots-h", p.clip.title), v);
      }
      if (p.shots) {                                   // real screenshots, under everything else
        const strip = el("div", "shots");
        for (const [src, caption] of p.shots.list) { const f = el("figure"), im = el("img"); im.src = Site.url(src); im.alt = caption; im.loading = "lazy"; f.append(im, el("figcaption", null, caption)); strip.append(f); }
        view.querySelector(".poster-in").append(el("p", "shots-h", p.shots.title), strip);
      }
    }
    screen.dataset.loading = "loading " + p.slug + "…";
    screen.replaceChildren(shown);
    const ready = () => shown.classList.add("ready");
    if (view.tagName === "IFRAME") { view.addEventListener("load", () => { setTimeout(ready, 150); try { watch(view.contentWindow); } catch (e) {} }, { once: true }); setTimeout(ready, 5000); }
    else if (view.tagName === "VIDEO") { view.addEventListener("loadeddata", ready, { once: true }); setTimeout(ready, 3000); }
    else requestAnimationFrame(() => requestAnimationFrame(ready));
    document.body.classList.add("split");
    if (!quiet) { print("sys", (p.openNote || p.name + " is open") + (innerWidth > 900 ? " on the right" : "") + "."); lab([p]); }
    suggest();
  }
  /** A recording (or a live phone app) with its story beside it: the video keeps its own shape and the notes take the rest of the pane. */
  function told(p, video) {
    const box = el("div", "told"), media = el("div", "told-media"), notes = el("div", "told-notes");
    if (video.tagName === "VIDEO") {
      video.controls = false; // a phone recording reads better without a bar across it; click to pause
      video.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
    } else video.allow = "autoplay"; // a live phone app: let it play its recordings
    media.append(video);
    notes.append(el("small", null, p.kind.toLowerCase()), el("h2", null, p.name));
    for (const line of p.story.lines) notes.append(el("p", null, line));
    if (p.story.facts) {
      const facts = el("dl");
      for (const [key, value] of p.story.facts) facts.append(el("dt", null, key), el("dd", null, value));
      notes.append(facts);
    }
    const links = el("div", "told-links");
    for (const [href, label] of [[p.link, p.linkLabel || "Open"], [video.tagName === "IFRAME" && p.play, p.playLabel]]) {
      if (!href) continue;
      const a = el("a", "poster-go", label + " ↗"); a.href = href; a.target = "_blank"; a.rel = "noopener"; links.append(a);
    }
    notes.append(links);
    box.append(media, notes);
    return box;
  }
  // ---- The showcase: the featured projects, one per screen, to scroll through ----
  // On a wide screen it is what the pane shows before anything is opened, so the first thing a visitor sees is the
  // work itself. Opening a project replaces it; closing that project comes back to the same place.
  const SHOW = "showcase";
  let showAt = 0, backTo = null;
  // What the pane held when it was last put away, so scrolling down again brings back the same thing.
  let showing = null, last = null, lastBack = null;
  function showcase(start) {
    clearTimeout(clearing);
    const list = projects.filter((p) => !p.hidden && p.tour !== false);
    const box = el("div", "showcase"), roll = el("div", "show"), dots = el("nav", "show-dots");
    roll.tabIndex = 0; roll.setAttribute("aria-label", "Featured projects. Scroll or use the arrow keys.");
    dots.setAttribute("aria-label", "Jump to a project");
    const pad = (n) => String(n).padStart(2, "0");
    const panels = list.map((p, i) => {
      const panel = el("section"), media = el("div", "show-media"), words = el("div", "show-words");
      let shot;
      if (p.clip) {            // a silent recording plays while its panel is on screen
        shot = el("video"); shot.muted = shot.defaultMuted = shot.loop = shot.playsInline = true; shot.setAttribute("muted", "");
        shot.disablePictureInPicture = true; shot.preload = "none"; shot.poster = Site.url(p.hero || p.img); shot.dataset.src = Site.url(p.clip.src);
      } else { shot = el("img"); shot.src = Site.url(p.hero || p.img); shot.alt = p.name; if (i) shot.loading = "lazy"; }
      media.append(shot);
      const go = el("button", "poster-go", Site.verb(p).replace(/^Try it$/, "Try") + " " + (p.card || p.name) + " →");
      go.type = "button";
      go.addEventListener("click", () => run("open " + tag(p)));
      media.addEventListener("click", () => run("open " + tag(p)));
      const foot = el("div", "show-foot");
      foot.append(go, el("span", null, pad(i + 1) + " / " + pad(list.length) + (i < list.length - 1 ? "  ·  scroll ↓" : "")));
      words.append(el("small", null, p.kind.toLowerCase()), el("h2", null, p.name), el("p", null, p.blurb), foot);
      panel.append(media, words);
      const dot = el("button"); dot.type = "button"; dot.title = p.name; dot.setAttribute("aria-label", p.name);
      dot.addEventListener("click", () => panel.scrollIntoView({ behavior: "smooth", block: "start" }));
      dots.append(dot);
      return panel;
    });
    roll.append(...panels);
    box.append(roll, dots);
    // Whichever panel fills the view is the current one: its dot lights up and its recording plays.
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const i = panels.indexOf(e.target), v = e.target.querySelector("video");
        if (e.isIntersecting) { showAt = i; [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i)); }
        if (v) { if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }
      }
    }, { root: roll, threshold: 0.6 });
    panels.forEach((x) => seen.observe(x));
    roll.addEventListener("keydown", (e) => {
      const step = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      if (step < 0 && roll.scrollTop <= 2) { close(true); return; }
      panels[Math.max(0, Math.min(panels.length - 1, showAt + step))].scrollIntoView({ behavior: "smooth", block: "start" });
    });
    opened = SHOW; backTo = null;
    document.getElementById("sname").textContent = "~/projects";
    document.getElementById("snote").textContent = "Scroll through what I've built. Each one opens right here.";
    screen.dataset.loading = "";
    screen.replaceChildren(box);
    showAt = Math.max(0, Math.min(panels.length - 1, start || 0));
    if (showAt) panels[showAt].scrollIntoView({ block: "start" });
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("ready")));
    document.body.classList.add("split");
    suggest();
  }
  function close(all) {
    if (!opened) return;
    if (opened !== SHOW && backTo != null && all !== true && innerWidth > 900) { showcase(backTo); return; }
    last = opened === SHOW ? null : showing; lastBack = backTo;
    backTo = null;
    opened = null;
    document.body.classList.remove("split");
    // Leave what was open in place while the pane slides away, then let it go.
    clearing = setTimeout(() => { if (!opened) screen.replaceChildren(); }, 700);
    suggest();
  }
  // ---- Dragging the pane's edge to resize it ----
  // The width lives in the --pane variable the layout already uses, kept between a usable app and a usable chat.
  const grip = document.getElementById("grip");
  const paneWidth = () => screen.parentElement.getBoundingClientRect().width;
  function setPane(px, keep) {
    if (px == null) document.body.style.removeProperty("--pane");
    else document.body.style.setProperty("--pane", "clamp(360px, " + Math.round(px) + "px, calc(100vw - 340px))");
    if (keep) try { px == null ? localStorage.removeItem("pane") : localStorage.setItem("pane", String(Math.round(paneWidth()))); } catch {}
  }
  try { const saved = Number(localStorage.getItem("pane")); if (saved > 0) setPane(saved); } catch {}
  grip.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    document.body.classList.add("sizing");
    const offset = innerWidth - e.clientX - paneWidth(); // keep the edge where it was grabbed
    const move = (m) => setPane(innerWidth - m.clientX - offset);
    const stop = () => {
      grip.removeEventListener("pointermove", move);
      document.body.classList.remove("sizing");
      setPane(paneWidth(), true);
    };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", stop, { once: true });
    grip.addEventListener("pointercancel", stop, { once: true });
  });
  grip.addEventListener("dblclick", () => setPane(null, true));
  grip.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setPane(paneWidth() + (e.key === "ArrowLeft" ? 40 : -40), true); }
    else if (e.key === "Home" || e.key === "Enter") setPane(null, true);
  });

  // ---- The resume opens in the pane like a project (a dark page; the PDF is one click away inside it) ----
  const resume = { slug: "resume", name: "Resume", blurb: "My resume.", demo: { src: "resume/", note: "The same resume as the PDF, in the site's colours. Download the PDF from the top of the page." } };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="resume/"]');
    // A plain click opens it here; a modified click opens the same dark page in its own tab.
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    run("open resume");
  });

  document.getElementById("close").addEventListener("click", () => { close(); input.focus(); });
  /** What a project is called in the list and after "open": its label if it has one, else its slug. */
  const tag = (p) => p.label || p.slug;
  const flat = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const find = (name) => (flat(name) === "resume" || flat(name) === "cv" ? resume : null) || projects.find((p) => [p.slug, p.label || "", p.name, ...(p.aliases || [])].some((n) => flat(n) === flat(name)))
    || projects.find((p) => flat(p.slug).includes(flat(name)) || flat(p.name).includes(flat(name)));

  // ---- Commands the page answers by itself (instant, no AI call) ----
  const commands = {
    me() {
      table([
        ["goal", "Build real products that solve problems"],
        ["based", "Dallas-Fort Worth, Texas"],
        ["school", "Dallas Baptist University, B.S. Mathematics and Computer Science, 2021"],
      ]);
    },
    work() {
      table([
        ["webchat", "Sole engineer for Royal Caribbean Group's guest webchat: about 250K conversations a month across Royal Caribbean, Celebrity Cruises and Silversea, supporting about 1,000 live agents"],
        ["chatbots", "20+ production chatbots on LivePerson, with a RAG service answering what the scripted flows can't. They route guests across 70+ agent queues and handle 40%+ of conversations without a live agent"],
        ["agent tools", "A React widget inside the agent workspace, used by all the agents: guest details and bookings mid-chat, plus LLM conversation summaries, message rewriting and two-way translation"],
        ["collector", "A LangGraph service that gathers a guest's reservation details during a chat, then looks up a balance or loyalty number, or creates a payment link. The hardest problem I've solved there"],
        ["rag", "An auto-response service (NestJS on AWS EKS, Azure Databricks Model Serving) that answers from scraped website content, adds links, and hands off to a live agent when needed"],
        ["before", "JPMorgan Chase, Data Engineer: ETL pipelines with Hadoop, Hive, Spark and Kafka; helped migrate production pipelines and SQL tables from on-prem to AWS; production support on a scheduled rotation (2021 to 2024)"],
      ]);
      const note = print("sys", "Ask me about any of these, or ");
      const a = el("a", null, "view my resume"); a.href = "resume/"; note.append(a, ".");
    },
    projects() {
      const box = el("div", "line res");
      for (const p of projects.filter((p) => !p.hidden)) {
        const row = el("div", "row"), b = el("button", null, tag(p));
        b.addEventListener("click", () => run("open " + tag(p)));
        row.append(b, el("span", null, Site.verb(p).toLowerCase() + " · " + (p.short || p.blurb)));
        box.append(row);
      }
      lines.append(box);
      print("sys", "Click a name to run it beside the chat.");
      lab(projects.filter((p) => !p.hidden));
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
        ["sports", "Racket sports most of all, lately a lot of pickleball. Basketball and volleyball too"],
        ["board games", "Root is my favorite: every faction plays differently, and each one you add changes the whole game. Then Space Base, Dominion, Spirit Island, The Quest for El Dorado, Castles of Burgundy"],
        ["film", "RRR is my favorite: I was in awe 10 minutes into my first viewing and it doesn't let up for three hours. This type of movie isn't for everyone. A close second is Fantastic Mr. Fox: just hilarious"],
        ["anime", "Hunter x Hunter is my favorite: strong characters, and a main character trying to find his dad and follow in his footsteps. Then Fullmetal Alchemist: Brotherhood, Death Note"],
        ["books", "The Three-Body Problem is my favorite: I'd never read sci-fi that introduced such creative and, to me, novel ideas. Overall mind-blowing"],
      ]);
      print("sys", "Ask me about any of these.");
    },
    contact() {
      table([
        ["email", ["zachbeall2017@gmail.com", "mailto:zachbeall2017@gmail.com"]],
        ["phone", "972-677-8069 (a text reaches me fastest)"],
        ["github", ["github.com/png-savvy", "https://github.com/png-savvy"]],
        ["linkedin", ["linkedin.com/in/zachary-beall-11930b124", "https://linkedin.com/in/zachary-beall-11930b124/"]],
        ["resume", ["view resume", "resume/"]],
      ]);
    },
    help() {
      table([["work, projects, fun, contact", "the quick replies below"], ["about me", "the short version of who I am"], ["open <project>", "run it beside the chat"], ["close", "put it away (or press Esc)"], ["clear", "start over"], ["Tab", "finish what you started typing; press again for the next match"], ["anything else", "a question for my AI stand-in"]]);
    },
    clear() { lines.replaceChildren(); close(true); asked.clear(); recent = []; toldLab.clear(); banner(); },
    close() { if (opened) { print("sys", "Closed."); close(); } else print("sys", "Nothing is open."); },
    more() { more.hidden = !more.hidden; dots.setAttribute("aria-expanded", String(!more.hidden)); suggest(); down(); },
  };
  Object.assign(commands, { "about me": commands.me, whoami: commands.me, about: commands.me, ls: commands.projects, exit: commands.close, "?": commands.help, "...": commands.more, email: commands.contact });

  // ---- The bar: the same six, always ----
  let dots;
  for (const name of ["work", "projects", "fun", "contact", "..."]) {
    const b = el("button", name === "..." ? "dots" : null, name === "..." ? "more" : name);
    if (name === "...") { b.setAttribute("aria-label", "More suggestions"); b.setAttribute("aria-expanded", "false"); dots = b; }
    b.addEventListener("click", () => (name === "..." ? commands.more() : run(name)));
    document.getElementById("keys").append(b);
  }

  // ---- "more": questions and commands picked from what just happened ----
  const follow = {
    "last-ember": "how do phones become controllers?", mani: "how does mani import bank transactions?", reel: "how does reel judge a tv show?",
    "path-finder": "tell me about path finder", sudoku: "how does the sudoku solver work?", "tok-pisin": "why a tok pisin dictionary?",
    ssbu: "how does the smash tracker work?", "solar-system": "why draw the solar system around the earth?",
  };
  const general = ["what do you do for work?", "what can I try right here?", "what have you built with AI?", "what runs on your home lab?", "how did you build this site?", "where did you grow up?"];
  function suggest() {
    const list = [];
    const add = (text, isCommand) => { if (text && list.length < 5 && !asked.has(text) && !list.some((s) => s[0] === text)) list.push([text, isCommand]); };
    for (const slug of recent) if (slug !== opened) add("open " + tag(bySlug.get(slug)), true);
    for (const slug of opened ? [opened, ...recent] : recent) add(follow[slug]);
    if (!recent.length && (!opened || opened === SHOW)) add("open budget-app", true);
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
    if (word === "resume" || word === "cv") text = "open resume";
    const opening = /^(open|run|play|watch|try|start|cd)\s+(.+)$/i.exec(text);
    if (commands[word]) { Site.track("command", word); commands[word](); suggest(); down(); return; }
    if (opening) {
      const p = find(opening[2]);
      if (p) { if (p !== resume) recent = [p.slug, ...recent.filter((s) => s !== p.slug)].slice(0, 3); open(p); }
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
      Site.render(res, text, (p) => run("open " + tag(p)));
      if (!done && res.lastElementChild) res.lastElementChild.append(" ", caret);
      // On a wide screen, the first thing an answer is about opens beside the terminal while it is still typing.
      if (!auto && slugs.length && innerWidth > 900) { auto = true; open(bySlug.get(slugs[0]), true); }
      if (done) recent = slugs.slice(0, 3);
      down();
    };
    const reply = await Site.ask(text, paint);
    if (reply.error) { res.classList.add("err"); res.textContent = reply.error; } else { paint({ ...reply, done: true }); labAfter(reply); }
    suggest(); down();
    input.focus();
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); const text = input.value; input.value = ""; run(text); });
  input.addEventListener("keydown", (e) => {
    // Up and down walk back through what you typed, like a shell.
    if (e.key === "ArrowUp" && at > 0) { e.preventDefault(); input.value = past[--at]; }
    else if (e.key === "ArrowDown" && at < past.length) { e.preventDefault(); input.value = past[++at] || ""; }
    else if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) complete(e);
    if (e.key !== "Tab" && e.key !== "Shift") tabbing = null;
  });

  // Tab finishes what you started typing, like a shell: a command, "open <project>", or one of the suggested questions.
  // Tab again moves to the next match (Shift+Tab goes back). With nothing typed, or nothing that matches, Tab is left
  // alone so it still moves to the next button for keyboard users.
  let tabbing = null;
  function choices(typed) {
    const low = typed.toLowerCase();
    const opening = /^(open|run|play|watch|try|start|cd)\s+(.*)$/i.exec(typed);
    if (opening) {
      const rest = opening[2].toLowerCase(), verb = opening[1] + " ";
      const names = [];
      for (const p of projects) for (const n of [tag(p), p.slug, p.name, ...(p.aliases || [])]) {
        if (n.toLowerCase().startsWith(rest)) { names.push(verb + (n === p.name || (p.aliases || []).includes(n) ? n.toLowerCase() : n)); break; }
      }
      return names;
    }
    const all = ["about me", "work", "projects", "fun", "contact", "resume", "help", "skills", "clear", "close",
      ...projects.filter((p) => !p.hidden).map((p) => "open " + tag(p)), ...general, ...Object.values(follow)];
    return [...new Set(all)].filter((c) => c.startsWith(low) && c !== low);
  }
  function complete(e) {
    if (!tabbing) {
      const typed = input.value;
      if (!typed.trim() || input.selectionStart !== typed.length) return;
      const list = choices(typed.replace(/^\s+/, ""));
      if (!list.length) return;
      tabbing = { list, at: -1 };
    }
    e.preventDefault();
    const { list } = tabbing;
    tabbing.at = tabbing.at < 0 ? (e.shiftKey ? list.length - 1 : 0) : (tabbing.at + (e.shiftKey ? -1 : 1) + list.length) % list.length;
    input.value = list[tabbing.at];
  }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== input && !/^(INPUT|TEXTAREA|BUTTON|A)$/.test(document.activeElement.tagName)) input.focus();
  });
  // Clicking anywhere in the window puts you back on the prompt, unless you are selecting text.
  out.addEventListener("click", (e) => { if (!e.target.closest("a, button") && !String(getSelection())) input.focus(); });

  // A link such as zacharybeall.com/#mani opens that project straight away.
  const linked = location.hash === "#resume" ? resume : bySlug.get(location.hash.slice(1));
  if (linked) { recent = linked === resume ? [] : [linked.slug]; open(linked, true); }
  // Scrolling down with nothing open brings the pane up (wide screens only): the project that was open last, or the
  // showcase if there wasn't one. If the conversation itself still has room to scroll, the wheel does that first.
  // Scrolling up puts the pane away again, whatever it holds, once the thing under the pointer is already at its top.
  const cue = document.getElementById("cue");
  let rolled = 0;
  const moved = () => { rolled = performance.now(); };
  const bring = () => { if (last) { const b = lastBack; open(last, true, true); backTo = b; } else showcase(showAt); };
  const atTop = (node) => {
    const doc = (node && node.ownerDocument) || document;
    for (let n = node; n && n.nodeType === 1; n = n.parentElement) if (n.scrollTop > 1) return false;
    return !(doc.scrollingElement && doc.scrollingElement.scrollTop > 1);
  };
  function wheeled(e) {
    if (e.ctrlKey || e.defaultPrevented || innerWidth < 1100) return;   // a demo that uses the wheel itself keeps it
    if (opened) {
      // Not while something is still moving: the tail of a scroll up to the top shouldn't also close the pane.
      if (e.deltaY >= -8 || !atTop(e.target) || performance.now() - rolled < 350) return;
      const was = opened, stamp = rolled;
      // The page can scroll before the wheel is heard; if this turn of the wheel moved anything, it wasn't at the top.
      setTimeout(() => { if (opened === was && rolled === stamp) close(true); }, 80);
      return;
    }
    if (e.deltaY <= 8) return;
    if (e.target.closest && e.target.closest("#out") && out.scrollTop + out.clientHeight < out.scrollHeight - 2) return;
    bring();
  }
  /** A demo runs in its own frame, which keeps its wheel to itself unless it is listened to there as well. */
  function watch(win) {
    win.addEventListener("wheel", wheeled, { passive: true });
    win.addEventListener("scroll", moved, { capture: true, passive: true });
  }
  watch(window);
  if (cue) cue.addEventListener("click", () => { if (!opened) bring(); });

  // For the log: that someone came and from where, and which links out they follow. Nothing they type is sent here.
  let from = "direct";
  try { if (document.referrer) from = new URL(document.referrer).hostname; } catch {}
  Site.track("visit", from + (location.hash ? " " + location.hash : ""));
  if (Site.ownNote) print("sys", Site.ownNote);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (href.startsWith("mailto:")) {
      Site.track("link", "email");
      // A mailto link does nothing on a computer with no mail app, so the click always answers on the page too.
      const said = (ok) => { print("sys", (ok ? "Copied " + Site.EMAIL + " to your clipboard." : "My email is " + Site.EMAIL + ".") + " Your mail app opens too, if you have one set up."); down(); };
      try { navigator.clipboard.writeText(Site.EMAIL).then(() => said(true), () => said(false)); } catch { said(false); }
    }
    else if (/^https?:/.test(href)) Site.track("link", href.replace(/^https?:\/\/(www\.)?/, ""));
  });

  suggest();
  if (matchMedia("(pointer: fine)").matches) input.focus();
})();
