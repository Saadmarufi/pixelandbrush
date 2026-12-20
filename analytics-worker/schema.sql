-- Run once:  npx wrangler d1 execute pb-analytics --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS events (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  ts        INTEGER NOT NULL,          -- milliseconds since 1970 (UTC)
  visitor   TEXT NOT NULL,             -- random id kept in the visitor's browser
  session   TEXT NOT NULL,             -- one visit; ends after 30 minutes without activity
  type      TEXT NOT NULL,             -- pageview, leave, click, pixi, form, search, notfound
  path      TEXT,
  title     TEXT,
  referrer  TEXT,
  ref_host  TEXT,
  source    TEXT,                      -- google, instagram, direct, utm_source...
  medium    TEXT,                      -- organic, social, referral, direct, utm_medium...
  campaign  TEXT,
  term      TEXT,                      -- search keyword when the referrer or utm_term shows one
  country   TEXT,
  region    TEXT,
  city      TEXT,
  device    TEXT,
  browser   TEXT,
  os        TEXT,
  screen    TEXT,
  lang      TEXT,
  label     TEXT,                      -- clicked text, question typed, form name
  target    TEXT,                      -- clicked link or kind of click
  value     INTEGER,                   -- seconds on the page (leave events)
  scroll    INTEGER                    -- deepest scroll on the page, percent (leave events)
);
CREATE INDEX IF NOT EXISTS ev_ts ON events(ts);
CREATE INDEX IF NOT EXISTS ev_session ON events(session, ts);
CREATE INDEX IF NOT EXISTS ev_type_ts ON events(type, ts);

CREATE TABLE IF NOT EXISTS login_fail (ip TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS lf_ip ON login_fail(ip, ts);
