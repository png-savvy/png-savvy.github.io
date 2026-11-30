-- The site's log. Apply with:  npx wrangler d1 execute talk-to-zach --remote --file schema.sql
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (datetime('now')),   -- UTC
  sid TEXT NOT NULL DEFAULT '',                 -- random id for one page load; ties a visit's questions together
  turn INTEGER NOT NULL DEFAULT 1,              -- 1 = first question of the conversation
  question TEXT NOT NULL,
  reply TEXT NOT NULL DEFAULT '',
  flag TEXT NOT NULL DEFAULT '',                -- '' answered, 'unanswered' the notes did not cover it, 'refused'
  country TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS questions_at ON questions (at);
CREATE INDEX IF NOT EXISTS questions_flag ON questions (flag, at);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  sid TEXT NOT NULL,
  name TEXT NOT NULL,                           -- visit, command, open, link
  detail TEXT NOT NULL DEFAULT '',              -- which command, which project, which link, where they came from
  country TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS events_at ON events (at);
