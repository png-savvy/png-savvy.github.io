// A made-up catalog for the demo: a few hundred invented movies and shows, with invented directors, ratings, vote
// counts and per-episode ratings. Reel normally builds its catalog on your own computer from IMDb's datasets, which
// can't be republished on a public website, so nothing here is real. The tables match server/build-catalog.mjs, and
// the weighted ratings and TV analytics come from Reel's own functions.
import { computeTvStats, bayes } from '../../../reel/server/tvstats.mjs';

// The same catalog for every visitor.
let state = 91173;
const rand = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
const pick = (list) => list[Math.floor(rand() * list.length)];
const gauss = () => (rand() + rand() + rand() + rand() - 2) / 0.58;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

const FIRST = ['Mara', 'Jonas', 'Ines', 'Tobias', 'Wren', 'Idris', 'Lucia', 'Emeka', 'Saoirse', 'Hiro', 'Anneke', 'Rafael', 'Odile', 'Kwame', 'Petra', 'Silas', 'Yara', 'Bram', 'Noor', 'Calla', 'Dmitri', 'Esme', 'Teo', 'Marguerite'];
const LAST = ['Vantongeren', 'Okonjo-Reyes', 'Halloway', 'Brisbois', 'Kurosawa-Lind', 'Achterberg', 'Dunmore', 'Castellane', 'Mbeki-Strand', 'Roswell', 'Pfeiffenberger', 'Quillfeather', 'Sandoval-Pike', 'Thackeray', 'Umberfield', 'Yevtushenko', 'Zamora-Finch', 'Lindqvist', 'Abernathy-Cole', 'Ferreira-Nash', 'Grzeskowiak', 'Holloway-Tran', 'Ibekwe', 'Juniper'];

// Each genre: nouns and descriptors titles are built from, a typical second genre, and a one-line premise.
const GENRES = {
  'Sci-Fi': { n: ['Orbit', 'Signal', 'Colony', 'Drift', 'Parallax', 'Lattice', 'Perihelion', 'Relay'], a: ['Silent', 'Outer', 'Ninth', 'Hollow', 'Last', 'Borrowed'], also: ['Adventure', 'Thriller', 'Drama'], plot: 'a crew far from home finds that the mission they were sent on is not the one they were told about' },
  Crime: { n: ['Ledger', 'Alibi', 'Racket', 'Witness', 'Informant', 'Verdict', 'Getaway', 'Syndicate'], a: ['Crooked', 'Quiet', 'Paper', 'Midnight', 'Honest', 'Second'], also: ['Drama', 'Thriller', 'Mystery'], plot: 'a small job goes wrong and everyone involved has a different story about why' },
  Comedy: { n: ['Wedding', 'Roommate', 'Reunion', 'Intern', 'Road Trip', 'Neighbor', 'Bake-Off', 'Timeshare'], a: ['Worst', 'Accidental', 'Unlicensed', 'Extremely Normal', 'Third', 'Emergency'], also: ['Romance', 'Family', 'Drama'], plot: 'a simple favour turns into the longest weekend of several people\'s lives' },
  Drama: { n: ['Harvest', 'Inheritance', 'Winter', 'Orchard', 'Letters', 'Tide', 'Homecoming', 'Estuary'], a: ['Long', 'Quiet', 'Borrowed', 'Unfinished', 'Other', 'Small'], also: ['Romance', 'History', 'Biography'], plot: 'a family comes back together for one season and has to decide what to keep' },
  Horror: { n: ['Cellar', 'Lantern', 'Hollow', 'Marsh', 'Vigil', 'Lodger', 'Thicket', 'Nursery'], a: ['Black', 'Sleeping', 'Hungry', 'Sunken', 'Thirteenth', 'Smiling'], also: ['Mystery', 'Thriller'], plot: 'the new owners of an old house learn why it was so cheap' },
  Thriller: { n: ['Protocol', 'Passenger', 'Deadline', 'Courier', 'Blackout', 'Handler', 'Crossing', 'Asset'], a: ['Final', 'Blind', 'Cold', 'Zero', 'Double', 'Unlisted'], also: ['Action', 'Crime', 'Mystery'], plot: 'an ordinary person picks up the wrong bag and has until morning to give it back' },
  Action: { n: ['Convoy', 'Vanguard', 'Overpass', 'Firebreak', 'Strike Team', 'Gauntlet', 'Outpost', 'Breach'], a: ['Iron', 'Rogue', 'Burning', 'Fifth', 'Maximum', 'Last'], also: ['Adventure', 'Thriller', 'Sci-Fi'], plot: 'a retired specialist takes one more job to protect the people who took them in' },
  Fantasy: { n: ['Cartographer', 'Thornwood', 'Lamplighter', 'Ember Crown', 'Tidecaller', 'Stonewright', 'Gloaming', 'Wayfarer'], a: ['Hidden', 'Seventh', 'Forgotten', 'Glass', 'Wandering', 'Elder'], also: ['Adventure', 'Family', 'Drama'], plot: 'an apprentice inherits a map of a country that is not supposed to exist' },
  Romance: { n: ['Postcard', 'Ferry', 'Bookshop', 'Sublet', 'Vineyard', 'Layover', 'Duet', 'Balcony'], a: ['Late', 'Borrowed', 'Almost', 'Winter', 'Second', 'Rainy'], also: ['Comedy', 'Drama'], plot: 'two people who keep missing each other finally end up in the same place' },
  Animation: { n: ['Otter', 'Lighthouse', 'Kite', 'Robot', 'Gardener', 'Comet', 'Tugboat', 'Clockmaker'], a: ['Littlest', 'Brave', 'Sleepy', 'Clockwork', 'Runaway', 'Paper'], also: ['Family', 'Adventure', 'Comedy'], plot: 'a small hero leaves home for the first time to fix something only they can fix' },
  Mystery: { n: ['Cipher', 'Conservatory', 'Almanac', 'Parlour', 'Footnote', 'Keyhole', 'Understudy', 'Séance'], a: ['Missing', 'Curious', 'Locked', 'Gilded', 'Unsigned', 'Ninth'], also: ['Crime', 'Drama', 'Thriller'], plot: 'a guest disappears from a house nobody could have left' },
  Documentary: { n: ['Glacier', 'Archive', 'Pollinators', 'Shipyard', 'Night Shift', 'Watershed', 'Signal Tower', 'Seed Vault'], a: ['Inside the', 'After the', 'Last of the', 'Voices from the', 'Under the', 'Beyond the'], also: ['History', 'Biography'], plot: 'the people who do an overlooked job explain, in their own words, what it takes' },
  Western: { n: ['Territory', 'Railhead', 'Drover', 'Mesa', 'Creek', 'Deputy', 'Homestead', 'Canyon'], a: ['Dry', 'Lonesome', 'Red', 'Crooked', 'High', 'Dusty'], also: ['Drama', 'Adventure'], plot: 'a stranger rides into a town that would rather not be found' },
  War: { n: ['Ridge', 'Armistice', 'Signalman', 'Trenchline', 'Evacuation', 'Dispatch', 'Bridgehead', 'Furlough'], a: ['Last', 'Northern', 'Winter', 'Forgotten', 'Thin', 'Distant'], also: ['Drama', 'History'], plot: 'a small unit is asked to hold a place nobody expects them to hold' },
};
const GENRE_WEIGHT = { Drama: 5, Comedy: 5, 'Sci-Fi': 4, Crime: 4, Thriller: 4, Action: 4, Horror: 3, Fantasy: 3, Romance: 3, Animation: 3, Mystery: 3, Documentary: 2, Western: 1, War: 1 };
const GENRE_BAG = Object.entries(GENRE_WEIGHT).flatMap(([g, w]) => Array(w).fill(g));
const PLACES = ['Halvard Bay', 'Marrow Street', 'Kestrel Point', 'Low Tide', 'Saint Odalys', 'the Ninth Floor', 'Pine Barrow', 'Quarry Lake', 'Elsewhere', 'the Far Shore'];

const used = new Set();
function makeTitle(genre) {
  const g = GENRES[genre];
  for (let tries = 0; tries < 60; tries++) {
    const n = pick(g.n), a = pick(g.a), roll = rand();
    const title = genre === 'Documentary' ? `${a} ${n}`
      : roll < 0.4 ? `The ${a} ${n}`
      : roll < 0.6 ? `${n} at ${pick(PLACES)}`.replace('at the', 'on the')
      : roll < 0.75 ? `${a} ${n}`
      : roll < 0.88 ? `${pick(FIRST)} and the ${n}`
      : `${n}, ${pick(['Again', 'Mostly', 'Eventually', 'Part Two', 'Reconsidered'])}`;
    if (!used.has(title)) { used.add(title); return title; }
  }
  const title = `${pick(g.a)} ${pick(g.n)} ${used.size}`;
  used.add(title);
  return title;
}

// Poster art. The real app gets posters from Rotten Tomatoes or TMDB; made-up titles have none, so each one gets a
// small drawing instead: colours and a motif chosen by genre, varied by the title, with the title lettered on it.
const POSTER_STYLE = {
  'Sci-Fi': ['#0b1d3a', '#3d6fd1', '#9fd3ff', 'planet'], Crime: ['#1c1a17', '#8a6d2f', '#f1d48a', 'blinds'], Comedy: ['#f2b53a', '#e2572b', '#fff3d1', 'dots'],
  Drama: ['#3a2a3f', '#b0607a', '#f7d9c4', 'horizon'], Horror: ['#120a0d', '#7a1420', '#e8d9c9', 'moon'], Thriller: ['#101820', '#c8402c', '#f2efe9', 'slash'],
  Action: ['#2a0f0a', '#e8622a', '#ffe0a8', 'slash'], Fantasy: ['#1d1638', '#7c5bd0', '#f3e7a9', 'peaks'], Romance: ['#7a2748', '#e98aa2', '#fff0ea', 'dots'],
  Animation: ['#1f7a8c', '#f4d35e', '#fffbe6', 'hills'], Mystery: ['#16242b', '#4f8a8b', '#e9dfc7', 'blinds'], Documentary: ['#e8e2d3', '#31473a', '#16201a', 'grid'],
  Western: ['#7b3b1d', '#e9a03b', '#fff1cf', 'horizon'], War: ['#2b2f25', '#7c8363', '#e7e2cf', 'peaks'],
};
function posterFor(title, genre, year, maker) {
  let h = 2166136261;
  for (const c of title) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const r = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
  const [bg, mid, ink, motif] = POSTER_STYLE[genre] || POSTER_STYLE.Drama;
  const x = 60 + r() * 180, y = 110 + r() * 110, size = 46 + r() * 50;
  let art = '';
  if (motif === 'planet') {
    for (let i = 0; i < 26; i++) art += `<circle cx="${(r() * 300).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(0.6 + r() * 1.4).toFixed(1)}" fill="${ink}" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
    art += `<circle cx="${x}" cy="${y}" r="${size}" fill="${mid}"/><ellipse cx="${x}" cy="${y}" rx="${size * 1.7}" ry="${size * 0.32}" fill="none" stroke="${ink}" stroke-width="3" transform="rotate(${-25 + r() * 20} ${x} ${y})"/>`;
  } else if (motif === 'blinds') {
    for (let i = 0; i < 9; i++) art += `<rect x="-40" y="${30 + i * 30}" width="400" height="${6 + r() * 12}" fill="${mid}" opacity="${(0.25 + r() * 0.5).toFixed(2)}" transform="rotate(${-18} 150 150)"/>`;
    art += `<circle cx="${x}" cy="${y}" r="${size * 0.45}" fill="${ink}"/><rect x="${x - size * 0.16}" y="${y}" width="${size * 0.32}" height="${size * 0.9}" fill="${ink}"/>`;
  } else if (motif === 'dots') {
    for (let i = 0; i < 14; i++) art += `<circle cx="${(r() * 300).toFixed(0)}" cy="${(r() * 290).toFixed(0)}" r="${(8 + r() * 34).toFixed(0)}" fill="${i % 3 ? mid : ink}" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`;
  } else if (motif === 'horizon') {
    art += `<circle cx="${x}" cy="${y + 40}" r="${size * 1.1}" fill="${ink}" opacity="0.9"/>`;
    for (let i = 0; i < 5; i++) art += `<rect x="0" y="${200 + i * 22}" width="300" height="${14 + i * 3}" fill="${mid}" opacity="${(0.9 - i * 0.14).toFixed(2)}"/>`;
  } else if (motif === 'moon') {
    art += `<circle cx="${x}" cy="${y - 20}" r="${size}" fill="${ink}" opacity="0.92"/><circle cx="${x + size * 0.35}" cy="${y - 30}" r="${size * 0.9}" fill="${bg}"/>`;
    let pts = '0,330 ';
    for (let i = 0; i <= 12; i++) pts += `${i * 25},${(230 + r() * 70).toFixed(0)} ${i * 25 + 12},${(190 + r() * 60).toFixed(0)} `;
    art += `<polygon points="${pts}300,330" fill="${mid}"/>`;
  } else if (motif === 'slash') {
    for (let i = 0; i < 6; i++) art += `<rect x="${(-60 + r() * 300).toFixed(0)}" y="-60" width="${(10 + r() * 46).toFixed(0)}" height="520" fill="${i % 2 ? mid : ink}" opacity="${(0.3 + r() * 0.6).toFixed(2)}" transform="rotate(${28 + r() * 8} 150 200)"/>`;
  } else if (motif === 'peaks') {
    art += `<circle cx="${x}" cy="${y - 40}" r="${size * 0.5}" fill="${ink}"/>`;
    for (let i = 0; i < 5; i++) { const px = r() * 300, w = 90 + r() * 110, ht = 90 + r() * 130; art += `<polygon points="${px - w},330 ${px},${330 - ht} ${px + w},330" fill="${mid}" opacity="${(0.45 + i * 0.12).toFixed(2)}"/>`; }
  } else if (motif === 'hills') {
    art += `<circle cx="${x}" cy="${y - 30}" r="${size * 0.8}" fill="${mid}"/>`;
    for (let i = 0; i < 4; i++) art += `<ellipse cx="${(r() * 300).toFixed(0)}" cy="${330 - i * 6}" rx="${(140 + r() * 90).toFixed(0)}" ry="${(70 + r() * 60).toFixed(0)}" fill="${i % 2 ? '#2f9e7e' : '#58c29a'}" opacity="0.92"/>`;
  } else {
    for (let i = 1; i < 10; i++) art += `<line x1="${i * 30}" y1="0" x2="${i * 30}" y2="320" stroke="${mid}" stroke-width="1" opacity="0.5"/><line x1="0" y1="${i * 32}" x2="300" y2="${i * 32}" stroke="${mid}" stroke-width="1" opacity="0.5"/>`;
    art += `<circle cx="${x}" cy="${y}" r="${size}" fill="none" stroke="${mid}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="${size * 0.3}" fill="${mid}"/>`;
  }
  // Letter the title in up to four lines.
  const lines = [];
  for (const word of title.split(' ')) {
    if (lines.length && (lines[lines.length - 1] + ' ' + word).length <= 13) lines[lines.length - 1] += ' ' + word;
    else lines.push(word);
  }
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = Math.min(40, Math.floor(430 / Math.max(longest, 6)), Math.floor(110 / lines.length) + 8);
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const serif = ['Drama', 'Fantasy', 'Mystery', 'Western', 'Romance', 'Horror'].includes(genre);
  const text = lines.map((l, i) => `<text x="22" y="${392 - (lines.length - 1 - i) * fs * 1.08}" font-size="${fs}">${esc(serif ? l : l.toUpperCase())}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><rect width="300" height="450" fill="${bg}"/>${art}`
    + `<rect y="250" width="300" height="200" fill="url(#f)"/><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}" stop-opacity="0"/><stop offset=".55" stop-color="${bg}"/></linearGradient></defs>`
    + `<g fill="${ink}" font-family="${serif ? "Georgia,'Times New Roman',serif" : "'Arial Narrow','Helvetica Neue',Arial,sans-serif"}" font-weight="700">${text}</g>`
    + `<text x="22" y="30" fill="${ink}" opacity=".8" font-family="Arial,sans-serif" font-size="12" letter-spacing="1.5">${esc(maker.toUpperCase())} · ${year}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

export function buildCatalog(db) {
  db.exec(`
    CREATE TABLE titles (id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL, original TEXT, year INTEGER, end_year INTEGER,
      runtime INTEGER, genres TEXT, rating REAL, votes INTEGER, bayes REAL, directors TEXT, kind TEXT);
    CREATE TABLE episodes (id TEXT PRIMARY KEY, parent TEXT NOT NULL, season INTEGER, episode INTEGER, title TEXT, rating REAL, votes INTEGER);
    CREATE TABLE people (id TEXT PRIMARY KEY, name TEXT);
    CREATE TABLE title_people (title_id TEXT, person_id TEXT, role TEXT);
    CREATE TABLE tv_stats (id TEXT PRIMARY KEY, seasons INTEGER, eps INTEGER, ep_avg REAL, consistency REAL, landing REAL, retention REAL,
      hype_gap REAL, peak_season INTEGER, good_through INTEGER, worth REAL, season_means TEXT, ended INTEGER);
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT);
    CREATE INDEX idx_ep_parent ON episodes(parent, season, episode);
    CREATE INDEX idx_tp_title ON title_people(title_id);
    CREATE INDEX idx_tp_person ON title_people(person_id);
  `);
  const thisYear = new Date().getFullYear();

  // Directors and writers: each leans toward a couple of genres and is reliably better or worse than average.
  const people = [];
  const names = new Set();
  while (people.length < 64) {
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    if (names.has(name)) continue;
    names.add(name);
    people.push({ id: `p${String(people.length + 1).padStart(3, '0')}`, name, genres: [pick(GENRE_BAG), pick(GENRE_BAG)], skill: gauss() * 0.45, tv: people.length % 3 === 0 });
  }
  const insPerson = db.prepare('INSERT INTO people VALUES (?, ?)');
  const insTitle = db.prepare('INSERT INTO titles (id,type,title,year,end_year,runtime,genres,rating,votes,directors,kind) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  const insTP = db.prepare('INSERT INTO title_people VALUES (?,?,?)');
  const insEp = db.prepare('INSERT INTO episodes VALUES (?,?,?,?,?,?,?)');
  const insPlot = db.prepare('INSERT INTO ext (title_id, plot, poster) VALUES (?, ?, ?)');
  const year = () => Math.round(thisYear - Math.min(62, Math.abs(gauss()) * 16 + rand() * 6));

  const tx = db.transaction(() => {
    for (const p of people) insPerson.run(p.id, p.name);
    const makers = (tv) => people.filter((p) => p.tv === tv);

    for (let i = 1; i <= 300; i++) {
      const maker = pick(makers(false));
      const genre = rand() < 0.65 ? pick(maker.genres) : pick(GENRE_BAG);
      const g = GENRES[genre];
      const genres = [genre, ...(rand() < 0.75 ? [pick(g.also)] : [])].filter((x, k, all) => all.indexOf(x) === k);
      const quality = clamp(6.55 + maker.skill + gauss() * 0.8, 3.4, 9.2);
      // Better films get seen by more people, with a lot of luck either way.
      const votes = Math.round(Math.exp(clamp(8.4 + (quality - 6.5) * 0.9 + gauss() * 1.7, 6.3, 14.4)));
      const id = `mv${String(i).padStart(4, '0')}`;
      const title = makeTitle(genre), released = year();
      insTitle.run(id, 'movie', title, released, null, Math.round(clamp(104 + gauss() * 17, 78, 178)), genres.join(','), Math.round(quality * 10) / 10, votes, maker.name, 'movie');
      insTP.run(id, maker.id, 'director');
      insPlot.run(id, `In this ${genre.toLowerCase()} from ${maker.name}, ${g.plot}. (A made-up title for the demo.)`, posterFor(title, genre, released, maker.name));
    }

    for (let i = 1; i <= 110; i++) {
      const maker = pick(makers(true));
      const genre = rand() < 0.6 ? pick(maker.genres) : pick(GENRE_BAG);
      const g = GENRES[genre];
      const genres = [genre, ...(rand() < 0.75 ? [pick(g.also)] : [])].filter((x, k, all) => all.indexOf(x) === k);
      const base = clamp(7.25 + maker.skill + gauss() * 0.65, 4.8, 9.3);
      const seasons = rand() < 0.22 ? 1 : 1 + Math.floor(rand() * rand() * 8) + 1;
      const start = Math.max(1985, year() - Math.floor(seasons / 2));
      const ended = seasons === 1 || start + seasons < thisYear - 1 || rand() < 0.3;
      // How a show ages: most hold steady, some fade, a few get better, a few collapse in the last season.
      const arc = rand();
      const slope = arc < 0.5 ? gauss() * 0.04 : arc < 0.78 ? -0.12 - rand() * 0.12 : arc < 0.9 ? 0.08 + rand() * 0.08 : 0;
      const collapse = arc >= 0.9 && seasons > 1 ? 0.8 + rand() * 1.1 : 0;
      const wobble = 0.15 + rand() * 0.45;
      const keep = clamp(0.86 + slope * 1.4 + gauss() * 0.06, 0.45, 1.02); // share of viewers who come back each season
      const audience = Math.exp(clamp(7.2 + (base - 7.2) * 1.0 + gauss() * 1.5, 5.2, 11.3));
      const id = `tv${String(i).padStart(4, '0')}`;
      let sum = 0, count = 0;
      for (let s = 1; s <= seasons; s++) {
        const eps = seasons === 1 ? 6 + Math.floor(rand() * 4) : 8 + Math.floor(rand() * 5);
        for (let e = 1; e <= eps; e++) {
          const lift = e === eps ? 0.25 : e === 1 ? 0.1 : 0; // finales and premieres rate a little higher
          const r = clamp(base + 0.25 + slope * (s - 1) - (s === seasons ? collapse : 0) + lift + gauss() * wobble, 3.5, 9.9);
          const v = Math.max(6, Math.round(audience * keep ** (s - 1) * (0.85 + rand() * 0.3) * (e === eps || e === 1 ? 1.3 : 1)));
          insEp.run(`${id}s${s}e${e}`, id, s, e, `Episode ${e}`, Math.round(r * 10) / 10, v);
          sum += r; count++;
        }
      }
      // Show-level ratings run a little above the episode average, more so for shows that fell away.
      const rating = clamp(Math.round((sum / count * 0.6 + base * 0.4 + 0.15) * 10) / 10, 4, 9.5);
      const votes = Math.round(audience * (9 + rand() * 9));
      const title = makeTitle(genre);
      insTitle.run(id, 'tv', title, start, ended ? Math.min(thisYear, start + seasons - 1) : null, Math.round(clamp(42 + gauss() * 11, 22, 62)), genres.join(','), rating, votes, maker.name, seasons === 1 && rand() < 0.7 ? 'tvMiniSeries' : 'tvSeries');
      insTP.run(id, maker.id, 'creator');
      insPlot.run(id, `In this ${genre.toLowerCase()} series from ${maker.name}, ${g.plot}. (A made-up title for the demo.)`, posterFor(title, genre, start, maker.name));
    }

    // From here down is what server/build-catalog.mjs does with the real data.
    const mean = {};
    for (const t of ['movie', 'tv']) mean[t] = db.prepare('SELECT avg(rating) a FROM titles WHERE type=?').get(t).a;
    const updB = db.prepare('UPDATE titles SET bayes=? WHERE id=?');
    const insStats = db.prepare('INSERT INTO tv_stats VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
    const epsOf = db.prepare('SELECT season, episode, rating, votes FROM episodes WHERE parent=? ORDER BY season, episode');
    for (const t of db.prepare('SELECT id,type,rating,votes,end_year FROM titles').all()) {
      const b = bayes(t.rating, t.votes, mean[t.type], t.type === 'movie' ? 2500 : 1500);
      updB.run(b, t.id);
      if (t.type !== 'tv') continue;
      const s = computeTvStats(epsOf.all(t.id), { rating: t.rating, bayes: b, ended: t.end_year != null });
      if (s) insStats.run(t.id, s.seasons, s.eps, s.epAvg, s.consistency, s.landing, s.retention, s.hypeGap, s.peakSeason, s.goodThrough, s.worth, JSON.stringify(s.seasonMeans), t.end_year != null ? 1 : 0);
    }
    db.prepare('INSERT INTO meta VALUES (?,?)').run('built_at', new Date().toISOString());
    db.prepare('INSERT INTO meta VALUES (?,?)').run('mean_movie', String(mean.movie));
    db.prepare('INSERT INTO meta VALUES (?,?)').run('mean_tv', String(mean.tv));
  });
  tx();
}

/** A visitor who has already rated a handful, so "For you" and the match scores have something to go on. */
export function sampleRatings(db) {
  const rate = db.prepare('INSERT OR IGNORE INTO ratings (title_id, value, ts) VALUES (?, ?, ?)');
  const top = (type, genre, n, value, order = 'votes DESC') =>
    db.prepare(`SELECT id FROM titles WHERE type = ? AND (',' || genres || ',') LIKE ? ORDER BY ${order} LIMIT ?`).all(type, `%,${genre},%`, n)
      .forEach((r, i) => rate.run(r.id, value, Date.now() - i * 60000));
  top('movie', 'Sci-Fi', 4, 2);
  top('movie', 'Crime', 3, 1);
  top('movie', 'Horror', 3, -2);
  top('movie', 'Romance', 2, -1);
  top('tv', 'Mystery', 3, 2);
  top('tv', 'Sci-Fi', 2, 1);
  top('tv', 'Comedy', 2, -1);
}
