// Project cards shown on the site. The slug must match the [[slug]] tag in assistant/knowledge.md.
//
// lab:   true when I host it on my home lab; the chat says so the first time it comes up.
// demo:  something a visitor can try without leaving the site. It opens in a window over the page.
//          { src: "demos/mani/", note: "..." }            a page from the demos/ folder
//          { video: "vid/ssbu.mp4", note: "..." }         a screen recording
//          { src: "https://...", phone: true, note: "..." } a phone app hosted elsewhere, shown phone-shaped beside its story
// play:  a live copy hosted somewhere else, opened in a new tab.
// hero:  a full-resolution picture, for places that show the project large. `img` is the small one for cards.
// link:  where the code or the store page is.
// aliases: other names the chat might use for it. A project's name or alias in a chat reply becomes a link that opens it.
// tour: false leaves it out of the scroll-through showcase (it stays in the projects list).
// short: a few words for the projects list, where the full blurb would not fit on a line.
// label: the short name shown in the projects list and typed after "open", when the slug alone doesn't say what it is.
// story: the story behind a project. Beside a phone-shaped recording or app it fills the space next to it; on a
//        poster (a project that opens elsewhere) it sits under the blurb.
// hidden: true keeps it out of the projects list and the suggestions. It still opens when the chat brings it up or
//         someone types open <name>. (Freebie Finder is left out altogether until it has something to show.)
// Clicking a card opens its demo if it has one, else `play`, else `link`; with none of those it asks the chat.
window.PROJECTS = [
  { slug: "last-ember", lab: true, name: "Last Ember", kind: "Game", img: "img/projects/last-ember.webp", hero: "img/projects/large/last-ember.webp",
    blurb: "Couch co-op zombie defense where every phone in the room is a controller and a screen.",
    short: "co-op zombie defense, phones are the controllers",
    story: {
      lines: [
        "I love couch co-op, and I wanted to streamline setup to the max.",
        "Jackbox Games showed how well it works when the phone in everyone's pocket is the controller. Why not skip installing a game too? Just open a link, type a code, and you're ready to go.",
        "You don't need a group to try it. It plays solo on a single phone, or on a laptop with keyboard and mouse, and friends can join later with the code.",
      ],
    },
    playNote: "Opens in its own tab. Play solo on one phone or laptop, or share the code so friends can join.",
    clip: { src: "vid/last-ember.mp4", title: "A real night in the game: night 15, four survivors played by bots." },
    shots: { title: "It comes in ten graphics styles. Four of them:", list: [
      ["img/projects/last-ember/charcoal.webp", "Charcoal and ember"], ["img/projects/last-ember/glass.webp", "Stained glass"],
      ["img/projects/last-ember/stitch.webp", "Cross-stitch sampler"], ["img/projects/last-ember/swirl.webp", "Swirling night"] ] },
    stack: "Node.js · Canvas · WebSockets",
    play: "https://games.zacharybeall.com/last-ember/", playLabel: "Play it now",
    link: "https://github.com/png-savvy/last-ember", linkLabel: "Code" },
  { slug: "tok-pisin", card: "Tok Pisin Dictionary", name: "Tok Pisin English Audio Dictionary", aliases: ["Tok Pisin English dictionary", "Tok Pisin dictionary"], kind: "App", img: "img/projects/tok-pisin.webp", hero: "img/projects/large/tok-pisin.webp",
    blurb: "A dictionary with a recording of every word in both languages. On Google Play and the web.",
    short: "audio dictionary, on Google Play and the web",
    stack: "Flutter",
    demo: { src: "https://tokpisin.app/?speak=english", phone: true, note: "The real app, running live. Search a word and press play to hear it." },
    play: "https://tokpisin.app/?speak=english", playLabel: "Open full size",
    // story: shown beside the app. Each string is a paragraph; facts are short "label, value" lines under them.
    story: {
      lines: [
        "I grew up in New Ireland, Papua New Guinea, and I speak Tok Pisin. I built this for anyone who wants to learn it, whether they live there, are moving there or are just visiting, and for Papua New Guineans who want to learn English.",
        "It has roughly 2,000 words, and every one has a recording in both languages, so you hear the word as well as read it. My sister, a couple of friends and I recorded them between us.",
        "The build checks the data before anything ships: it refuses to go out if an entry points at a missing recording, or if a recording is in the wrong language.",
      ],
      facts: [["words", "about 2,000"], ["built with", "Flutter"], ["published", "Google Play, tokpisin.app"], ["downloads", "1K+"]],
    },
    link: "https://play.google.com/store/apps/details?id=com.dictionary.PE_4", linkLabel: "Google Play" },
  { slug: "mani", lab: true, label: "budget-app", name: "Mani", kind: "App", img: "img/projects/mani.webp", hero: "img/projects/large/mani.webp",
    blurb: "Self-hosted zero-based budgeting that imports your bank transactions by itself. Named after the Tok Pisin word for money.",
    short: "zero-based budgeting with auto bank import",
    stack: "TypeScript · React · SQLite · Docker",
    demo: { src: "demos/mani/", note: "The real app with a made-up budget. Nothing is saved; close and reopen to start over. Try Review, then Import on an account." },
    link: "https://github.com/png-savvy/mani", linkLabel: "Code" },
  { slug: "assistant", card: "this site's assistant", name: "This site's assistant", aliases: ["the assistant", "site assistant", "chatbot"], kind: "AI", img: "img/projects/assistant.webp", hero: "img/projects/large/assistant.webp",
    blurb: "The chat on this page: an LLM that answers as me, using only notes I wrote, and tells me what it couldn't answer.",
    verb: "Read", openNote: "The write-up on how this chat works is open", short: "how the AI chat on this page works",
    stack: "Claude API · Cloudflare Workers · D1 · vanilla JS",
    demo: { src: "demos/assistant/", note: "A write-up of how the chat on this page works. The chat itself is on the left." },
    link: "https://github.com/png-savvy/png-savvy.github.io/tree/main/assistant", linkLabel: "Code" },
  { slug: "reel", lab: true, name: "Reel", kind: "App", img: "img/projects/reel.webp", hero: "img/projects/large/reel.webp",
    blurb: "Set a quality bar once and only see movies and shows that clear it, ranked by your taste.",
    short: "movie and TV picks that clear your quality bar",
    stack: "Node.js · React · SQLite · Local-first",
    demo: { src: "demos/reel/", note: "The real app with a made-up catalog (real movie data can't be republished here). Rate a few titles and watch the lists change." },
    link: "https://github.com/png-savvy/reel", linkLabel: "Code" },
  { slug: "path-finder", hidden: true, name: "Path Finder", kind: "Earlier", img: "img/projects/path-finder.webp", hero: "img/projects/large/path-finder.webp",
    blurb: "A visual A* search. Draw walls and watch it find the shortest way through.",
    stack: "Python · rebuilt in JavaScript for this site",
    demo: { src: "demos/path-finder/", note: "Draw walls, drag the start and the goal, then press Find the path." },
    link: "https://github.com/png-savvy/Path-Finder-A-Star-Search-Algorithm", linkLabel: "Code" },
  { slug: "sudoku", hidden: true, name: "Sudoku Solver", aliases: ["Sudoku"], kind: "Earlier", img: "img/projects/sudoku.webp", hero: "img/projects/large/sudoku.webp",
    blurb: "Watch a sudoku solve itself, one guess and one retreat at a time.",
    stack: "Python · rebuilt in JavaScript for this site",
    demo: { src: "demos/sudoku/", note: "Play it yourself, or press Solve it and watch the backtracking." },
    link: "https://github.com/png-savvy/sudoku-solver", linkLabel: "Code" },
  { slug: "ssbu", hidden: true, name: "SSBU Image Recognition", aliases: ["SSBU tracker"], kind: "Earlier", img: "img/projects/ssbu.webp", hero: "img/projects/large/ssbu.webp",
    blurb: "Tracks characters in Super Smash Bros. Ultimate footage.",
    stack: "Python · OpenCV",
    demo: { video: "vid/tracker_demo.mp4", note: "A recording of the tracker following a match." },
    link: "https://github.com/png-savvy/ssbu_image_recognition", linkLabel: "Code" },
  { slug: "solar-system", hidden: true, tour: false, short: "the solar system drawn around the Earth", name: "Geocentric Solar System", aliases: ["Solar System"], kind: "Toy", img: "img/projects/large/solar-system.webp", hero: "img/projects/large/solar-system.webp",
    blurb: "The solar system drawn with the Earth at the centre, so the planets trace the loops we see from here.",
    stack: "JavaScript · Canvas",
    demo: { src: "demos/solar-system/", note: "Switch between Sun-centred and Earth-centred, and change the speed to watch the loops form." } },
];
