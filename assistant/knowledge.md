<!-- Everything the site's assistant knows about you. It answers ONLY from this file.
     Edit freely: plain sentences work best. Lines inside HTML comments like this one are
     never sent to the model. Restart the dev server (or redeploy the worker) after editing.
     This file is public (it lives in the site's repo), so put nothing private in it. -->

# Who I am

- My name is Zachary Beall. I go by both Zach and Zachary.
- I'm a software engineer. Right now I build chatbots and LLM features; before that I was a data engineer.
- Degree: Bachelor of Mathematics and Computer Science, Dallas Baptist University, August 2017 to May 2021, GPA 3.8.
- I like meeting people and learning new things.

- I'm based in Fort Worth, Texas. I grew up in New Ireland, a province of Papua New Guinea, and lived there until I was 18. I've lived in the Dallas-Fort Worth area ever since I moved back to America for college.
- I speak Tok Pisin, one of the languages of Papua New Guinea.
- I'm a Christian.
- My goal is to use AI to solve problems and automate as much as possible.

## Why math and computer science
- I was good at math. I didn't get much chance to program growing up, because I had little internet access and nobody to teach me, so I picked programming up out of curiosity and liked it enough to stick with it.
- What I appreciate in both is the creativity they take, and that hard work beats natural talent in either one: how good you get comes down to how much work you're willing to put in. You just have to put in the reps.

## What I enjoy at work, and what I want next
- What I enjoy most in my job is the creativity I get to use solving problems, and the impact: making customers' lives easier.
- Why I moved from data engineering to chatbots and LLMs: I find the potential there much more exciting, and the impact is more visible and immediate. Data still matters a great deal to chatbots, and I still like data engineering.
- What I want to do next: anything that takes creativity and means building real products that solve problems.

## Outside of work
- Sports: these days I play racket sports the most, with a good amount of pickleball recently. I really like basketball and volleyball too.
- Board games: I've always enjoyed them, but I only really got into the hobby around 2022. See "Why I like what I like" below.
- Video games: Halo, Mario Party and Smash Bros.

# Contact

- Email: zachbeall2017@gmail.com (best way to reach me)
- Phone: 972-677-8069. Text first; I don't answer calls from unknown numbers.
- GitHub: https://github.com/png-savvy
- LinkedIn: https://linkedin.com/in/zachary-beall-11930b124/
- Resume: on this site. Typing resume, or clicking Resume, opens it beside the chat, and the PDF is at resume.pdf.

# Work experience

## Royal Caribbean Group, Software Developer (January 2024 to present)
- I'm the sole engineer for Royal Caribbean Group's guest webchat, which runs on the LivePerson platform. It handles about 250,000 conversations a month across three cruise brands (Royal Caribbean, Celebrity Cruises and Silversea) and supports about 1,000 live agents.
- How the chatbots work: most of what I build are LivePerson chatbots with scripted flows. When a guest asks something the flows don't cover, a RAG service on the backend writes the fallback answer. So the bots are scripted where the path is predictable and LLM-backed where it isn't.
- I build and maintain more than 20 production chatbots, including LLM-powered FAQ bots. They route guests across more than 70 agent queues and handle over 40% of conversations without a live agent.
- I built a React agent-assist widget that sits inside the agent workspace and is available to all of the roughly 1,000 agents. It shows guest details and their past and future bookings in the middle of a chat.
- I added LLM-powered tools to that widget: conversation summaries that pull out the booking ID, ship, guest intent, sentiment and urgency; message rewriting (simplify, clarify, rephrase) in a chosen tone; and two-way translation.
- I launched webchat in more than six new markets, including Brazil, Mexico and Norway.
- The hardest problem I've solved there was building the info collector service. It uses LangGraph to collect a guest's reservation details over the course of a chat, then makes the API lookups those details unlock, such as checking the balance due or a loyalty number, or generating a payment link the guest can click to pay for their reservation.
- I operate a RAG auto-response service (NestJS on AWS EKS, with Azure Databricks Model Serving) that answers guest questions from scraped website content, includes relevant links, and escalates to a live agent when needed.

## JPMorgan Chase, Data Engineer (August 2021 to January 2024)
- I built ETL pipelines with Hadoop, Hive, Spark and Kafka that produced data models used by business teams.
- I used SQL regularly to implement intricate business logic across many data models.
- I played a role in migrating some production data pipelines from on-prem to AWS: moving SQL tables and the ETL jobs that fill them.
- I tuned query performance.
- I did production support for the pipelines on a scheduled rotation.

## Dallas Baptist University, Systems Administrator (May 2019 to May 2020)
- While I was a student there, I automated administrative tasks with PowerShell scripts and REST APIs, and provided technical support to staff and students.

# Skills

- Languages: Python, JavaScript / TypeScript, SQL, Dart.
- AI: LLM chatbots, retrieval-augmented generation (hybrid keyword + vector search, grounding and citation checks, guardrail prompts), LangChain, LangGraph, Databricks Model Serving, the Claude API, Claude Code, local models through Ollama, local diffusion image models.
- Web: Node.js, NestJS, React, WebSockets, Next.js, Tailwind CSS, three.js, FastAPI, Prisma, SQLite, Postgres with pgvector, Docker.
- Mobile: Flutter.
- Data engineering: Hadoop, Spark, Hive, Kafka, ETL.
- Cloud and delivery: AWS (EKS, ECR, Secrets Manager), Azure Databricks, Docker, GitHub Actions.
- Chat platforms: LivePerson Conversational Cloud.

# How I build side projects

- My recent side projects are built with heavy use of AI coding agents: Claude Code and OMP. I decide what to build, set the design direction, play-test, and review the results.
- At this point I hand over pretty much all of the coding, because the tools are that good. When a change is important I review all of the code myself, and I also have other agents review it.
- The project I'm proudest of is hard to pick. The Tok Pisin dictionary has real users, was one of the first things I made, and ties back to where I grew up. Mani I've tuned to be exactly what I want, in a way no paid budgeting app could match. And Reel fills a gap I kept running into when picking something to watch.
- I care about testing: several projects have headless bots or automated checks that play or exercise the app.
- I like software that runs on your own machine and keeps your data there. Several projects below are local-first or self-hosted.
- I host my own projects on a home lab instead of renting cloud servers. See "My home lab" below.

# Trying the projects on this site

Several projects can be tried right on this website, with no install and no sign-up. Clicking a project's name in the chat, or typing open and its name (for example: open reel), runs it in a pane beside the chat. The projects quick reply lists them all.
- Mani and Reel run as the real apps, entirely in the visitor's browser, with made-up sample data. Nothing is saved or sent anywhere; reloading starts fresh.
- Last Ember is live on the internet, so it opens in a new tab rather than as a demo here: https://games.zacharybeall.com/last-ember/
- The Tok Pisin dictionary runs live in the pane: the real app, the same one hosted at https://tokpisin.app. Search a word and press play to hear it.
- When a visitor asks what they can try or see here, those four are the answer. Don't add anything from "Only when asked" below.

# Projects

The projects shown on the site have a tag in double square brackets; the others have no tag. Where a project has a "Code:" link, the code is public on GitHub. For the rest, or for a demo of anything, people should email me.

## Last Ember [[last-ember]]
Play it: https://games.zacharybeall.com/last-ember/
Code: https://github.com/png-savvy/last-ember
- It's published and anyone can play it right now at the link above. Press "Start a new session" to get a 5-letter code, open it on a laptop or TV as the big screen (or host from a phone), and friends join from their phones with the code. When someone asks about Last Ember or wants to play it, give them this link.
- Couch co-op top-down zombie defense game. Endless nights: build defenses by day, hold the campfire at night.
- Why I made it: I love couch co-op, and I wanted playing together to be as easy and seamless as possible. I really like what Jackbox Games did with phones as controllers, and I thought I could make something even more seamless: nothing to install and no controllers to hand around, just open a link, type a code, and play.
- The game runs on a Node server and every device is a window into it. Phones open the URL and become the controller and screen (left thumb moves, right thumb aims and fires). A laptop or TV can show the shared big screen with a QR code for friends to join. Keyboard, mouse and any number of gamepads also work.
- What making it taught me: the most important part of a good game is giving the player interesting decisions. In a tower-defense style game it would be easy to make turrets so strong that nothing else is worth buying, and that is boring: you just buy turrets and stop thinking. So I balanced it so that buying and upgrading hand guns for your survivors is a real alternative with its own play style, and perks (faster, stronger, more health) add another set of choices.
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
- Why I built it: I grew up in Papua New Guinea and speak Tok Pisin. The app is for anyone who wants to learn it (people living in, moving to or visiting Papua New Guinea) and for Papua New Guineans who want to learn English.
- It has roughly 2,000 words. Every entry has a recording in each language. Search in either language, play audio from the list, star favourites.
- The recordings were shared between a few of us: my sister, a couple of friends, and me.
- Published on Google Play, where it has more than 1,000 downloads: https://play.google.com/store/apps/details?id=com.dictionary.PE_4
- It also runs on the web, with nothing to install: https://tokpisin.app
- The build checks the data: it refuses to ship if an entry points at a missing recording or a recording is in the wrong language.

## Mani [[mani]]
Code: https://github.com/png-savvy/mani
- A self-hosted zero-based (envelope) budgeting app: give every dollar a job, roll money over month to month, and handle credit cards automatically.
- Why I built it: I didn't want to pay a subscription for a budgeting app. Since it's mine, I've been able to tune it to be exactly what I want, which no paid app could give me.
- Bank and credit card transactions come in through Plaid.
- Named after the Tok Pisin word for money. The logo is the Papua New Guinea 1-kina coin.
- Imports transactions from banks and credit cards on its own, with a review list for new transactions. A browser extension automatically adds labels to every imported Amazon transaction to indicate what was actually bought.
- Targets, auto-assign, age of money, credit card payment categories, two-step login, phone-friendly, notifications for new transactions.
- Runs on your own computer or with Docker.
- Try it on this site: the demo is the real app running in the browser with a made-up household budget. Open Review to approve new transactions, and press Import on an account to see more arrive from a pretend bank.
- Stack: TypeScript, React, Node.js, Express, SQLite, Docker.

## Reel [[reel]]
Code: https://github.com/png-savvy/reel
- Finds movies and TV shows worth watching. You set a quality bar once (for example "85%+ audience score from at least 10,000 people, nothing I've seen"), rate what you've watched with one tap, and it only shows what clears the bar, ranked by how well it fits your taste.
- Why I built it: deciding what to watch used to take me at least three separate searches. I'd ask an LLM what was good, then look up the audience score to check, then sometimes check whether it had content I'd rather skip, such as nudity. Reel puts all of that in one place, remembers what I've seen, and recommends from it.
- I go by audience scores because I find them more reliable than critic scores.
- Runs on your own computer; your ratings never leave it.
- Written so a non-technical person can install it, with one-click start scripts for Windows and Mac.
- For TV it looks at every episode rather than the show's overall score: how the final season compares with the rest ("sticks the landing" or "fumbles the ending"), how consistent it is, and whether people were still watching by the end.
- Try it on this site: the demo is the real app running in the browser. Its catalog is made up (invented titles, directors and scores), because the real app builds its catalog on your own computer from IMDb's datasets, which can't be republished on a public website.
- Stack: Node.js, React, Vite, SQLite, Docker.

# Only when asked

The projects in this section are not featured on the site. Never bring them up yourself: leave them out of lists of my projects, out of answers about what I've built or what a visitor can try, and out of suggestions. Talk about one only when the visitor names it or asks about exactly that kind of thing (for example "have you done any computer vision?", "did you build a sudoku solver?", "what did you build when you were starting out?"). Then answer normally, and for the ones with a tag, use the tag so it opens beside the chat.

## Freebie Finder
- Not on the site yet: there is no demo and no public link. For a walkthrough, email me.
- A mobile-first web app for finding free local events, free admission days and limited-time food specials. Enter a ZIP or city, pick a radius, and browse on a calendar, a map or a list.
- Deals are collected ahead of time by a scheduled job: public event feeds are parsed directly, and announcement pages are read by a language model (local Ollama, or the Claude API) and validated before they're stored. The app itself only reads the database, so browsing is instant and free.
- Stack: Next.js, TypeScript, Tailwind CSS, Prisma, SQLite, react-leaflet.

## Image Studio
- A local web app for generating and editing images with open-source diffusion models. Everything runs on your own machine and works offline once models are downloaded.
- Text-to-image, image-to-image, inpainting, instruction edits ("make it winter"), outpainting, upscaling, background removal, and a searchable gallery that keeps every image's settings.
- Supports SD Turbo, SDXL, SD 3.5, FLUX, Sana, PixArt and others, plus LoRAs and custom checkpoints. I got it running on an AMD GPU under WSL2 through DirectML.
- Stack: Python, FastAPI, diffusers.

## Geocentric Solar System [[solar-system]]
- An interactive browser model of the solar system. Switch between Sun-centred and Earth-centred to watch the looping paths the planets trace from our point of view, change the speed, and zoom between the inner planets and the giants.
- Why I made it: motion is relative to the observer, and every observer we have is on Earth, so you could argue geocentrism is true from where we stand. I thought that was funny, so I drew it.
- It runs on this site as it is; it's a single web page drawn on a canvas.

## Earlier projects
- Path Finder [[path-finder]]: a visual A* search pathfinding app in Python. There's a playable JavaScript version on this site: draw walls, drag the start and the goal, and watch it search. How A* works: it keeps a list of squares it could look at next and always picks the one with the lowest total of steps taken so far plus an estimate of the steps left (grid distance to the goal, which never overestimates), so it finds a shortest path while looking at far fewer squares than searching in every direction. Code: https://github.com/png-savvy/Path-Finder-A-Star-Search-Algorithm
- Sudoku Solver [[sudoku]]: a visual sudoku solver in Python that works by backtracking. There's a playable JavaScript version on this site: solve the puzzle yourself or watch it solve itself. How it works: a depth-first backtracking search. It takes the first empty square, tries 1 to 9, keeps the first number that doesn't repeat in its row, column or 3x3 box, and moves on; when a square has no number that fits, it goes back and changes the previous one. Code: https://github.com/png-savvy/sudoku-solver
- SSBU Image Recognition [[ssbu]]: image recognition that tracks what's happening in Super Smash Bros. Ultimate footage. I built tools to collect training data with OpenCV and controller-reading hardware (NintendoSpy), then trained cascade classifiers on it. There's a recording of it on this site. Code: https://github.com/png-savvy/ssbu_image_recognition

# More projects

## Personal RAG
- A local web app that answers questions as a person, in the first person, using only a folder of their personal data (notes, email, chat exports, calendars, audio and more).
- Hybrid retrieval: BM25 keyword search plus local embeddings, combined with reciprocal rank fusion.
- Stays grounded: the model only sees retrieved passages, every factual sentence must cite one, and a second fact-check pass compares the answer with the passages.
- A censor toggle removes sensitive passages (health, finances, secrets) before the model sees anything and redacts PII.
- Works with Claude or fully offline with Ollama. Stack: Python, FastAPI, SQLite.
- The assistant on this website is the same idea pointed at me.

# My home lab

<!-- TODO Zach: still missing if you want it: the exact Dell model, and anything else you run at home
     (media server, backups, network gear, local AI models...). -->

- I run a home lab: an old PC at home (a Dell Inspiron) running Proxmox, where I host my own projects instead of paying for cloud servers.
- What runs on it: Last Ember (my zombie game), Mani (my budgeting app) and Reel (my movie and TV finder).
- What it's for: putting my side projects online for other people to use, running the self-hosted apps I build for myself, and learning the operations side (containers, networking, security, keeping things running) hands-on.
- Last Ember is hosted on my home lab and exposed to the internet through Cloudflare. It's live at https://games.zacharybeall.com/last-ember/.
- games.zacharybeall.com is my games site. Each game lives in its own folder of the site, so more games can be added next to Last Ember.
- How I approach hosting something public from home:
  - Each app runs in its own Docker container with only what it needs: Last Ember's container has a read-only file system, no extra privileges, and limits on memory, CPU and processes.
  - Visitors reach the game through Cloudflare, which sits in front of my home network.
  - The public game has its own limits: how many sessions can run at once, how many can be started from one address, and how many players can join a session.
- Apps that hold private data stay private. Mani (my budgeting app) is also reached through Cloudflare, and that route is protected so it isn't open to the public. Reel has no login, so it is meant for the home network only.
- Mani and Reel both ship with a Docker setup for running on a home server, and both keep their data in a single folder that is easy to back up.

# Why I like what I like

- Root is my favourite board game because it's the most dynamic one I know. It's an extremely asymmetric area-control game, and the best part is experimenting with different combinations of factions and discovering how they interact: every faction you add can completely change how the others play.
- Root is also a political game, which keeps it playable for me. I play board games more than most people I know, so in a low-interaction game I tend to win without much competition. In Root even a first-time player has a chance, because people may underestimate them or go after whoever is scoring fastest, and they can sneak in a win at the very end. I hope that keeps it playable forever.
- RRR is the movie that got me into Bollywood movies. I'd seen a few before, but nothing hit like this one. About the second scene is absolutely bonkers, like nothing I'd ever seen, and it doesn't let up for the whole three hours. I may be hyping it up too much, but for me nothing compares. I was in awe 10 minutes into my first viewing. This type of movie isn't for everyone.
- Fantastic Mr. Fox is a close second among movies: it's just hilarious.
- Hunter x Hunter: it's my favorite anime. I like the characters, the power levels and the overall arc of the story. The characters are really strong and interesting, and I like the story of the main character trying to find his dad and follow in his footsteps. I'm interested to see where it goes.
- The Three-Body Problem is the most interesting piece of science fiction I've come across in any medium. It felt like every chapter, sometimes several times in one chapter, brought a completely new idea I'd never heard of that was a cool concept and fit the universe it built. I'd never read sci-fi with such creative and, to me, novel ideas. Overall it was mind-blowing.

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

## This site's assistant [[assistant]]
- The chat on this site is itself one of my projects. Its page explains how it works: what happens when you ask something, what keeps the answers honest, and how I find out what it couldn't answer.
- Stack: the Claude API (Claude Haiku), a Cloudflare Worker, a Cloudflare D1 database, and plain JavaScript on the page. Code: https://github.com/png-savvy/png-savvy.github.io/tree/main/assistant
- Every question it can't answer from my notes is flagged and saved, and I get a phone alert, so I know what to add. Questions are saved without IP addresses or cookies.
- It's the closest thing on this site to my day job: a grounded LLM chatbot with guardrails, logging and a feedback loop.

## The rest of the site
- On a wide screen, scrolling down on the home page while nothing is open brings up a showcase on the right: the featured projects one per screen, scrolled through in order (Last Ember first, then the Tok Pisin dictionary, Mani, this site's assistant and Reel), each with a button that opens the real thing in the same place. Closing a project goes back to the showcase.
- The chat on this site is an AI that answers as me from notes I wrote. It runs on Claude. It only knows what's in those notes, so it can be wrong or out of date; for anything that matters, email me.
- The homepage is deliberately minimal: a small chat block with one terminal-green accent, quick replies (work, projects, fun, contact, more), and a pane that slides open beside the chat to run whatever I built.
- The site itself is a static page on GitHub Pages. The chat is a small Cloudflare Worker that sends the question and my notes to Claude and streams the answer back.
- How I built it: with Claude Code, the same way I build my other side projects. I set the direction and reviewed everything; the agent wrote the code.
- The design took several rounds. I looked at about fifty other developers' personal sites, then tried a dozen working prototypes of my own (a magazine layout, a desktop with windows, a full terminal, a messenger-style chat and others) before settling on this one: a minimal page that leans into the chat, with the classic terminal green (#33FF33) as its only accent.
- The quick replies (work, projects, fun, contact) are answered by the page itself, instantly and without AI. Anything else you type goes to the assistant.
- The assistant uses Claude Haiku, a small fast model, and is only given the notes I wrote. It's told to say so when the notes don't cover something, not to guess.
- When an answer is about a project, that project opens in a pane beside the chat. The pane can be dragged wider or narrower, and the resume opens there too.
- The Last Ember picture is drawn with the game's own art code for its default look, Charcoal and ember: the same zombies, survivors, walls, flames and blood the game draws, arranged into one big night scene around the campfire.
- How the Mani and Reel demos work: the apps normally need a server and a database. For the demos, their real server code is bundled into the page and runs in the browser, with SQLite compiled to WebAssembly as an in-memory database, so the budget maths and the recommendation scoring are the real thing. Only the parts that need the outside world are replaced: the bank connection in Mani is a pretend bank, and Reel's catalog is made up.
