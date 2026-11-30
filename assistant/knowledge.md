<!-- Everything the site's assistant knows about you. It answers ONLY from this file.
     Edit freely: plain sentences work best. Lines inside HTML comments like this one are
     never sent to the model. Restart the dev server (or redeploy the worker) after editing.
     This file is public (it lives in the site's repo), so put nothing private in it. -->

# Who I am

- My name is Zachary Beall. I go by both Zach and Zachary.
- I'm a software engineer. Right now I build chatbots and LLM features; before that I was a data engineer.
- Degree: Bachelor of Mathematics and Computer Science, Dallas Baptist University, August 2017 to May 2021, GPA 3.8.
- I like meeting people and learning new things.

I'm based out of Ft worth Texas, grew up in Papua New Guinea and have lived in DFW ever since I moved back to America for College.
I'm a Christian.
My goal is to use AI to solve problems and automate as much as possible.

<!-- TODO Zach: add a few sentences in your own words. Where you're based, what kind of
     role you want next, what you enjoy, the story behind Papua New Guinea and Tok Pisin.
     Until you do, the assistant says it hasn't written that down. -->

# Contact

- Email: zachbeall2017@gmail.com (best way to reach me)
- Phone: 972-677-8069. Text first; I don't answer calls from unknown numbers.
- GitHub: https://github.com/png-savvy
- LinkedIn: https://linkedin.com/in/zachary-beall-11930b124/
- Resume: resume.pdf on this site.

# Work experience

## Royal Caribbean, Omnichannel Engineer (January 2024 to present)
- I develop and maintain chatbots on the LivePerson chat platform and with LLMs.

## JP Morgan Chase, Data Engineer (August 2021 to January 2024)
- I used Hadoop, Spark, Hive and Kafka for a variety of ETL processes.
- I used SQL regularly to implement intricate business logic across many data models, optimizing data structures and improving system performance.

# Skills

- Languages: Python, JavaScript / TypeScript, SQL, Dart.
- AI: LLM chatbots, retrieval-augmented generation (hybrid keyword + vector search, grounding and citation checks, guardrail prompts), the Claude API, local models through Ollama, local diffusion image models.
- Web: Node.js, React, Next.js, Tailwind CSS, three.js, FastAPI, Prisma, SQLite, Postgres with pgvector, Docker.
- Mobile: Flutter.
- Data engineering: Hadoop, Spark, Hive, Kafka, ETL.
- Chat platforms: LivePerson.

# How I build side projects

- My recent side projects are built with heavy use of AI coding agents (Claude Code). I decide what to build, set the design direction, play-test, and review the results.
- I care about testing: several projects have headless bots or automated checks that play or exercise the app.
- I like software that runs on your own machine and keeps your data there. Several projects below are local-first or self-hosted.
- I host my own projects on a home lab instead of renting cloud servers. See "My home lab" below.

# Trying the projects on this site

Several projects can be tried right on this website, with no install and no sign-up. Clicking a project's name in the chat, or typing open and its name (for example: open mani), runs it in a pane beside the chat. The projects quick reply lists them all.
- Mani and Reel run as the real apps, entirely in the visitor's browser, with made-up sample data. Nothing is saved or sent anywhere; reloading starts fresh.
- Path Finder and Sudoku Solver are playable versions I rebuilt in JavaScript for the site (the originals are Python).
- Last Ember is live on the internet, so it opens in a new tab rather than as a demo here: https://games.zacharybeall.com/last-ember/
- The Tok Pisin dictionary and SSBU Image Recognition show a screen recording.
- Freebie Finder, Image Studio, Personal RAG and Geocentric Solar System have no demo here yet. For a walkthrough of those, email me.

# Projects

The projects shown on the site have a tag in double square brackets; the others have no tag. Where a project has a "Code:" link, the code is public on GitHub. For the rest, or for a demo of anything, people should email me.

## Last Ember [[last-ember]]
Play it: https://games.zacharybeall.com/last-ember/
Code: https://github.com/png-savvy/last-ember
- It's published and anyone can play it right now at the link above. Press "Start a new session" to get a 5-letter code, open it on a laptop or TV as the big screen (or host from a phone), and friends join from their phones with the code. When someone asks about Last Ember or wants to play it, give them this link.
- Couch co-op top-down zombie defense game. Endless nights: build defenses by day, hold the campfire at night.
- The game runs on a Node server and every device is a window into it. Phones open the URL and become the controller and screen (left thumb moves, right thumb aims and fires). A laptop or TV can show the shared big screen with a QR code for friends to join. Keyboard, mouse and any number of gamepads also work.
- A waiting room with a host, difficulty levels, saves, and game-speed controls.
- Supply crates unlock new tiers of weapons, turrets and traps every five nights. Many enemy types, bosses, Blood Moon nights and pitch-black nights.
- The server hot-restarts itself when its code changes: it saves the exact running game, exits, and the new process resumes it.
- Tested by headless bots that play the game and exercise every enemy and build behaviour.
- Ten graphics styles, chosen per device: the classic look plus hand-made ones such as charcoal, woodcut, watercolour, stained glass, cross-stitch, shadow puppet theatre, a child's drawing and two painted looks. Each style brings its own menus, music and gun sounds, and even its own kind of gore (stitches in cross-stitch, comic POW bursts in the child's drawing).
- All sound and music is synthesized in the browser; there are no audio files.
- The public version runs behind a small gateway I wrote: each session gets its own game process and its own code, sessions can't see or slow each other down, an empty session is saved and stopped after 20 minutes, and its code keeps working for 30 days.
- It's hosted on my home lab (see "My home lab").
- Stack: Node.js, browser canvas, WebSockets, Docker.

## Tok Pisin English Audio Dictionary [[tok-pisin]]
- A Flutter mobile app for two groups of learners: Tok Pisin speakers learning English and English speakers learning Tok Pisin. Tok Pisin is a language of Papua New Guinea.
- Every entry has a recording in each language. Search in either language, play audio from the list, star favourites.
- Published on Google Play: https://play.google.com/store/apps/details?id=com.dictionary.PE_4
- The build checks the data: it refuses to ship if an entry points at a missing recording or a recording is in the wrong language.

## Mani [[mani]]
Code: https://github.com/png-savvy/mani
- A self-hosted zero-based (envelope) budgeting app: give every dollar a job, roll money over month to month, and handle credit cards automatically.
- Named after the Tok Pisin word for money. The logo is the Papua New Guinea 1-kina coin.
- Imports transactions from banks and credit cards on its own, with a review list for new transactions. A browser extension adds what was actually bought on Amazon orders.
- Targets, auto-assign, age of money, credit card payment categories, two-step login, phone-friendly, notifications for new transactions.
- Runs on your own computer or with Docker.
- Try it on this site: the demo is the real app running in the browser with a made-up household budget. Open Review to approve new transactions, and press Import on an account to see more arrive from a pretend bank.
- Stack: TypeScript, React, Node.js, Express, SQLite, Docker.

## Reel [[reel]]
Code: https://github.com/png-savvy/reel
- Finds movies and TV shows worth watching. You set a quality bar once (for example "85%+ audience score from at least 10,000 people, nothing I've seen"), rate what you've watched with one tap, and it only shows what clears the bar, ranked by how well it fits your taste.
- Runs on your own computer; your ratings never leave it.
- Written so a non-technical person can install it, with one-click start scripts for Windows and Mac.
- For TV it looks at every episode rather than the show's overall score: how the final season compares with the rest ("sticks the landing" or "fumbles the ending"), how consistent it is, and whether people were still watching by the end.
- Try it on this site: the demo is the real app running in the browser. Its catalog is made up (invented titles, directors and scores), because the real app builds its catalog on your own computer from IMDb's datasets, which can't be republished on a public website.
- Stack: Node.js, React, Vite, SQLite, Docker.

## Freebie Finder [[freebie-finder]]
- A mobile-first web app for finding free local events, free admission days and limited-time food specials. Enter a ZIP or city, pick a radius, and browse on a calendar, a map or a list.
- Deals are collected ahead of time by a scheduled job: public event feeds are parsed directly, and announcement pages are read by a language model (local Ollama, or the Claude API) and validated before they're stored. The app itself only reads the database, so browsing is instant and free.
- Stack: Next.js, TypeScript, Tailwind CSS, Prisma, SQLite, react-leaflet.

## Image Studio
- A local web app for generating and editing images with open-source diffusion models. Everything runs on your own machine and works offline once models are downloaded.
- Text-to-image, image-to-image, inpainting, instruction edits ("make it winter"), outpainting, upscaling, background removal, and a searchable gallery that keeps every image's settings.
- Supports SD Turbo, SDXL, SD 3.5, FLUX, Sana, PixArt and others, plus LoRAs and custom checkpoints. I got it running on an AMD GPU under WSL2 through DirectML.
- Stack: Python, FastAPI, diffusers.

## Personal RAG
- A local web app that answers questions as a person, in the first person, using only a folder of their personal data (notes, email, chat exports, calendars, audio and more).
- Hybrid retrieval: BM25 keyword search plus local embeddings, combined with reciprocal rank fusion.
- Stays grounded: the model only sees retrieved passages, every factual sentence must cite one, and a second fact-check pass compares the answer with the passages.
- A censor toggle removes sensitive passages (health, finances, secrets) before the model sees anything and redacts PII.
- Works with Claude or fully offline with Ollama. Stack: Python, FastAPI, SQLite.
- The assistant on this website is the same idea pointed at me.

## Geocentric Solar System
- An interactive browser model of the solar system drawn with the Earth at the centre, so you can watch the looping paths the planets trace from our point of view.

## Earlier projects
- Path Finder [[path-finder]]: a visual A* search pathfinding app in Python. There's a playable JavaScript version on this site: draw walls, drag the start and the goal, and watch it search. Code: https://github.com/png-savvy/Path-Finder-A-Star-Search-Algorithm
- Sudoku Solver [[sudoku]]: a visual sudoku solver in Python that works by backtracking. There's a playable JavaScript version on this site: solve the puzzle yourself or watch it solve itself. Code: https://github.com/png-savvy/sudoku-solver
- SSBU Image Recognition [[ssbu]]: image recognition that tracks what's happening in Super Smash Bros. Ultimate footage. I built tools to collect training data with OpenCV and controller-reading hardware (NintendoSpy), then trained cascade classifiers on it. Code: https://github.com/png-savvy/ssbu_image_recognition

# My home lab

<!-- TODO Zach: I wrote this section from what the project repos say (their Docker and hosting files) and from the
     live games site. It has nothing about the hardware, the operating system, or anything else you run at home
     (media server, backups, network gear, local AI models...). Add those in your own words and correct anything
     below that isn't how you actually run it. Until you do, the assistant says it hasn't written that down. -->

- I run a home lab: a machine at home where I host my own projects in Docker containers, instead of paying for cloud servers.
- What it's for: putting my side projects online for other people to use, running the self-hosted apps I build for myself, and learning the operations side (containers, networking, security, keeping things running) hands-on.
- Last Ember is the first thing I've published from it. It's live at https://games.zacharybeall.com/last-ember/ and served through Cloudflare, which handles HTTPS in front of it.
- games.zacharybeall.com is my games site. Each game lives in its own folder of the site, so more games can be added next to Last Ember.
- How I approach hosting something public from home:
  - Each app runs in its own Docker container with only what it needs: Last Ember's container has a read-only file system, no extra privileges, and limits on memory, CPU and processes.
  - The setup is built around a Cloudflare Tunnel, so the app is reached through Cloudflare rather than through a port opened on my home router.
  - The public game has its own limits: how many sessions can run at once, how many can be started from one address, and how many players can join a session.
- Apps that hold private data stay private. Mani (my budgeting app) listens only on the machine it runs on and is meant to be reached over a private network such as Tailscale, never the open internet. Reel has no login, so it is meant for the home network only.
- Mani and Reel both ship with a Docker setup for running on a home server, and both keep their data in a single folder that is easy to back up.

# My ratings (movies, shows, anime, books, music, board games)

I keep a spreadsheet of ratings for things I've watched, read, listened to and played. These are personal taste, out of 10. Each table is sorted from highest to lowest. "Not rated yet" means it's on my list without a score.

## What the scores mean

| Score | Movies, TV and anime | Music | Books |
|---|---|---|---|
| 10 | My favourite. Only one thing per category can be a 10. | My favourite. Only one can be a 10. | My favourite. Only one can be a 10. |
| 9 and up | Top 10 of all time | Top 10 of all time | Top 10 of all time |
| 8 | Great. Would recommend. | Great. I keep coming back to it; a classic to me. | Impactful |
| 7 | Great. Would usually recommend. | Great, but I might not miss it as much. | At least practical and somewhat impactful |
| 6 | Good, but I can't recommend it unless for a specific reason such as personal interest. | Good | At least entertaining; not a complete waste of time |
| 5 | OK, but only if you're bored and can't find anything better to do. | OK, but only if you're bored and can't find anything better to listen to. | OK, but you're probably wasting your time. |
| 4 | Only if you're really bored | Only if you're really bored | Only if you're really bored |
| 3 | Terrible. Don't. | Terrible. Don't. | Terrible. Don't. |
| 2 | Terrible. Don't on any condition. | Terrible. Don't on any condition. | Terrible. Don't on any condition. |
| 1 | So bad it might be worth watching | So bad it might be worth listening to | So bad it might be worth reading |

## Movies

| Movie | Rating | My note |
|---|---|---|
| RRR | 10 | |
| Shutter Island | 9 | |
| The Lord of the Rings | 9 | |
| Dune | 9 | |
| The Shawshank Redemption | 9 | |
| Fantastic Mr. Fox | 9 | |
| Parasite | 9 | |
| Project Hail Mary | 9 | One of a kind |
| Everything Everywhere All at Once | 8.5 | |
| Dumb and Dumber (1 and 2) | 8.5 | |
| The Prestige | 8 | |
| Yes Man | 8 | Hilarious |
| Eternal Sunshine of the Spotless Mind | 8 | Just a good romance |
| The Hobbit (M4 fan edit) | 8 | Much better than the original |
| Tetris | 8 | Fun, interesting, funny |
| The Fifth Element | 8 | Cool sci-fi plot and very unique, but inappropriate clothing |
| 3 Idiots | 8 | Solid Bollywood movie. I don't agree with all the messages. |
| Bugonia | 8 | Solid movie, but maybe small plot holes |
| War Dogs | 7.8 | Fun, serious and educational |
| The Scarlet Pimpernel | 7.5 | |
| Apocalypto | 7.5 | Nothing like it. Depicts tribal life in a way. |
| Dilwale Dulhania Le Jayenge (DDLJ, 1995) | 7.5 | Unique compared with what I've seen. It inspired me to want to learn the ukulele. |
| 12th Fail (2023) | 7 | Objectively a good movie, but I feel like I've seen it before, and it's not really a Bollywood movie |
| Oppenheimer | 7 | |
| Bullet Train | 7 | Fun |
| Insomnia | 7 | When is it OK to lie? |
| The Truman Show | 7 | |
| Physical Trainer Sir (PT Sir) | 7 | Fun Bollywood movie with a good story |
| Hoodwinked | 7 | Kind of funny |
| The Princess Bride | 7 | |
| Frankenstein (2025, del Toro) | 7 | Semi-faithful adaptation |
| Edge of Tomorrow (Live Die Repeat) | 7 | Really well done time travel story, one of the few without paradoxes, but a bit clunky mechanically |
| The Holdovers | 7 | Good Christmas movie, but needs a filter |
| Fly Me to the Moon | 7 | Solid movie. Not much to complain about. |
| Nuremberg | 7 | Good movie |
| Laapataa Ladies | 7 | Solid Bollywood family comedy |
| PK | 7 | Funny and culturally interesting. Solid plot. |
| The Ministry of Ungentlemanly Warfare | 7 | Fun action movie. I didn't expect to like it much. |
| Haq | 6.5 | Solid Bollywood drama about Muslim women's rights |
| A Taxi Driver (Korean) | 6.5 | Good movie overall. Interesting culturally and historically, but the plot is somewhat annoying. |
| Upgrade | 6 | Dystopian AI taking over |
| Se7en | 6 | |
| CODA | 6 | Good but somewhat inappropriate |
| Finch | 6 | Solid. Cool robot. |
| Don't Look Up | 6 | Needs a filter, but good |
| Maharaj | 6 | Interesting enough to be worth watching |
| Maa Behen | 6 | I remember enjoying it, but honestly not memorable |
| Baahubali: The Beginning | 5.5 | A couple of funny, unique scenes |
| Tumbbad | 5.5 | Interesting enough. I liked it better after the first 30 minutes of hardcore horror. |
| Baahubali 2: The Conclusion | 4 | Just CGI garbage. Doesn't add much to the story that the first one didn't cover. |

## TV shows

| Show | Rating |
|---|---|
| Vikings | 9 |
| Beef | 9 |
| Resident Alien | 9 |
| Invincible | 9 |
| Ted Lasso | 9 |
| Breaking Bad | 8.5 |
| The Glory | 8.5 |
| Scavengers Reign | 8.2 |
| Mr. Robot | 8 |
| Common Side Effects | 8 |
| Kaleidoscope | 6.5 |

## Anime

| Anime | Rating |
|---|---|
| Hunter x Hunter | 10 |
| Fullmetal Alchemist: Brotherhood | 9 |
| Death Note | 9 |
| Jujutsu Kaisen | 8 |
| Naruto (Ocean Cut) | 7 |
| Spy x Family | 7 |
| Mob Psycho 100 | 7 |
| Attack on Titan | 6 |
| JoJo's Bizarre Adventure | 5 |
| One Piece | Not rated yet |
| Solo Leveling | Not rated yet |

## Books

| Book | Rating | My note |
|---|---|---|
| The Three-Body Problem (book series) | 10 | |
| Never Split the Difference | 9.8 | |
| The Bitcoin Standard | 9 | |
| The Case for Christ | 9 | |
| The Hitchhiker's Guide to the Galaxy | 9 | |
| Man's Search for Meaning | 9 | |
| The Resurrection of Jesus (Dale Allison) | 9 | |
| How to Win Friends and Influence People | 9 | |
| The Sovereign Individual | 8.1 | |
| Atlas Shrugged | 8 | |
| Broken Money | 8 | |
| The Case for Jesus (Brant Pitre) | 8 | Some interesting arguments |
| The God Delusion | 7.5 | |
| Do Hard Things | 7 | |
| Rich Dad Poor Dad | 7 | |
| The Resurrection of Jesus (Mike Licona) | 7 | |
| So You Don't Want to Go to Church Anymore | Not rated yet | |

The five books that had the most impact on me. I don't necessarily recommend any of them, as most have better versions:
- Rich Dad Poor Dad, by Robert Kiyosaki
- The God Delusion, by Richard Dawkins
- The Case for Christ, by Lee Strobel
- The Bitcoin Standard, by Saifedean Ammous
- So You Don't Want to Go to Church Anymore, by Dave Coleman

## Music

| Artist | Rating |
|---|---|
| Demon Hunter | 10 |
| Owl City | 7 |
| Fall Out Boy | 6.7 |
| Jon Bellion | 6.5 |

| Album | Artist | Rating |
|---|---|---|
| Save Rock and Roll | Fall Out Boy | 9 |
| Night Visions | Imagine Dragons | 8.5 |
| Ocean Eyes | Owl City | 7 |

| Song | Artist | Rating |
|---|---|---|
| The Saltwater Room | Owl City | 10 |
| Chicken Fried | Zac Brown Band | 9 |
| All Time Low | Jon Bellion | 9 |
| The Sound of Silence | Disturbed | 9 |
| One Day | Matisyahu | 8 |
| Springsteen | Eric Church | 8 |

## Board and card games

These aren't scored. This is my list of games, in the order I wrote them:
Root, Space Base, The Lord of the Rings: Fate of the Fellowship, The Quest for El Dorado, Incan Gold, Bang!, Dominion, King of Tokyo, Saboteur (with the 2nd edition), Tiny Towns, The Texas Chainsaw Massacre, The Castles of Burgundy, Chess, Spirit Island, Scout, Deep Sea Adventure, Fuji Flush, Quacks, Faraway, Sea Salt & Paper, Quest, Catan, Thunder Road: Vendetta, Ahoy, The Crew, 7 Wonders, Bang! The Dice Game, One Night, Monopoly Socialism, Risk, Monopoly.

Games I want:
- Lost Ruins of Arnak
- Ra
- Cyclades: Legendary Edition (a good 4 to 5 player game, 60 to 90 minutes)
- El Grande (a good area control game)
- The Quest for El Dorado expansion, Dangers & Muisca
- Zoo Vadis (a Knizia negotiation game for 3 to 7 players)

# About this website
- The chat on this site is an AI that answers as me from notes I wrote. It runs on Claude. It only knows what's in those notes, so it can be wrong or out of date; for anything that matters, email me.
- The homepage is deliberately minimal: a small chat block with one terminal-green accent, six quick replies (me, projects, skills, fun, contact, more), and a pane that slides open beside the chat to run whatever I built.
- The site itself is a static page on GitHub Pages. The chat is a small Cloudflare Worker that sends the question and my notes to Claude and streams the answer back.
- How the Mani and Reel demos work: the apps normally need a server and a database. For the demos, their real server code is bundled into the page and runs in the browser, with SQLite compiled to WebAssembly as an in-memory database, so the budget maths and the recommendation scoring are the real thing. Only the parts that need the outside world are replaced: the bank connection in Mani is a pretend bank, and Reel's catalog is made up.
