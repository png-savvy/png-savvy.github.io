// Project cards shown on the site. The slug must match the [[slug]] tag in assistant/knowledge.md.
//
// demo:  something a visitor can try without leaving the site. It opens in a window over the page.
//          { src: "demos/mani/", note: "..." }            a page from the demos/ folder
//          { video: "vid/pe.mp4", note: "..." }           a screen recording
// play:  a live copy hosted somewhere else, opened in a new tab.
// hero:  a full-resolution picture, for places that show the project large. `img` is the small one for cards.
// link:  where the code or the store page is.
// aliases: other names the chat might use for it. A project's name or alias in a chat reply becomes a link that opens it.
// Clicking a card opens its demo if it has one, else `play`, else `link`; with none of those it asks the chat.
window.PROJECTS = [
  { slug: "last-ember", name: "Last Ember", kind: "Game", img: "img/projects/last-ember.webp", hero: "img/projects/large/last-ember.webp",
    blurb: "Couch co-op zombie defense where every phone in the room is a controller and a screen.",
    stack: "Node.js · Canvas · WebSockets",
    play: "https://games.zacharybeall.com/last-ember/", playLabel: "Play it now",
    link: "https://github.com/png-savvy/last-ember", linkLabel: "Code" },
  { slug: "mani", name: "Mani", kind: "App", img: "img/projects/mani.webp", hero: "img/projects/large/mani.webp",
    blurb: "Self-hosted zero-based budgeting that imports your bank transactions by itself. Named after the Tok Pisin word for money.",
    stack: "TypeScript · React · SQLite · Docker",
    demo: { src: "demos/mani/", note: "The real app with a made-up budget. Nothing is saved; close and reopen to start over. Try Review, then Import on an account." },
    link: "https://github.com/png-savvy/mani", linkLabel: "Code" },
  { slug: "reel", name: "Reel", kind: "App", img: "img/projects/reel.webp", hero: "img/projects/large/reel.webp",
    blurb: "Set a quality bar once and only see movies and shows that clear it, ranked by your taste.",
    stack: "Node.js · React · SQLite · Local-first",
    demo: { src: "demos/reel/", note: "The real app with a made-up catalog (real movie data can't be republished here). Rate a few titles and watch the lists change." },
    link: "https://github.com/png-savvy/reel", linkLabel: "Code" },
  { slug: "freebie-finder", name: "Freebie Finder", kind: "App", img: "img/projects/freebie-finder.webp",
    blurb: "Free local events and food specials on a calendar, a map or a list, gathered by a scheduled job.",
    stack: "Next.js · Prisma · Leaflet" }, // no public link yet
  { slug: "tok-pisin", name: "Tok Pisin English Audio Dictionary", aliases: ["Tok Pisin English dictionary", "Tok Pisin dictionary"], kind: "App", img: "img/projects/tok-pisin.webp", hero: "img/projects/large/tok-pisin.webp",
    blurb: "A Flutter dictionary with a recording of every word in both languages. On Google Play.",
    stack: "Flutter",
    demo: { video: "vid/pe.mp4", note: "A screen recording of the app." },
    link: "https://play.google.com/store/apps/details?id=com.dictionary.PE_4", linkLabel: "Google Play" },
  { slug: "path-finder", name: "Path Finder", kind: "Earlier", img: "img/projects/path-finder.webp", hero: "img/projects/large/path-finder.webp",
    blurb: "A visual A* search. Draw walls and watch it find the shortest way through.",
    stack: "Python · rebuilt in JavaScript for this site",
    demo: { src: "demos/path-finder/", note: "Draw walls, drag the start and the goal, then press Find the path." },
    link: "https://github.com/png-savvy/Path-Finder-A-Star-Search-Algorithm", linkLabel: "Code" },
  { slug: "sudoku", name: "Sudoku Solver", aliases: ["Sudoku"], kind: "Earlier", img: "img/projects/sudoku.webp", hero: "img/projects/large/sudoku.webp",
    blurb: "Watch a sudoku solve itself, one guess and one retreat at a time.",
    stack: "Python · rebuilt in JavaScript for this site",
    demo: { src: "demos/sudoku/", note: "Play it yourself, or press Solve it and watch the backtracking." },
    link: "https://github.com/png-savvy/sudoku-solver", linkLabel: "Code" },
  { slug: "ssbu", name: "SSBU Image Recognition", aliases: ["SSBU tracker"], kind: "Earlier", img: "img/projects/ssbu.webp", hero: "img/projects/large/ssbu.webp",
    blurb: "Tracks characters in Super Smash Bros. Ultimate footage.",
    stack: "Python · OpenCV",
    demo: { video: "vid/tracker_demo.mp4", note: "A recording of the tracker following a match." },
    link: "https://github.com/png-savvy/ssbu_image_recognition", linkLabel: "Code" },
];
