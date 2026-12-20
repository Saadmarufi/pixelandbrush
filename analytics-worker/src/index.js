// Pixel and Brush site analytics – Cloudflare Worker + D1.
//
//   POST /e            visits, clicks and questions sent by assets/track.js on every page
//   GET  /api/stats    the report shown on pixelandbrush.com/analytics.html (needs the password)
//   GET  /api/export   every event in the period as CSV (needs the password)
//
// No IP addresses are stored. Location comes from Cloudflare (country, region, city).
// The dashboard password is the ADMIN_PASSWORD secret; it is never in the website code.

const ALLOWED_ORIGINS = new Set([
  "https://pixelandbrush.com",
  "https://www.pixelandbrush.com",
  "http://localhost:8765",
]);
const KEEP_DAYS = 400;              // about 13 months
const MAX_EVENTS_PER_POST = 40;
const MAX_FAILS = 8;                // wrong passwords allowed per IP every 15 minutes
const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python|java\/|go-http|axios|node-fetch|facebookexternalhit|embedly|whatsapp|telegram|discord|semrush|ahrefs|mj12|dotbot|petal|bytespider|gptbot|claude|perplexity|ccbot/i;

/* ---------------- helpers ---------------- */

function cors(origin, methods = "GET, POST, OPTIONS") {
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : "https://pixelandbrush.com";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
const json = (body, status, origin) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(origin) },
  });

const str = (v, n) => (v == null ? null : String(v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) || null);
const int = (v, lo, hi) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null;
};

function parseUA(ua) {
  const device = /ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua)
    ? "Tablet" : /mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua) ? "Mobile" : "Desktop";
  const browser = /edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera"
    : /samsungbrowser/i.test(ua) ? "Samsung Internet" : /firefox|fxios/i.test(ua) ? "Firefox"
    : /chrome|crios/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "Other";
  const os = /windows/i.test(ua) ? "Windows" : /iphone|ipad|ipod/i.test(ua) ? "iOS"
    : /android/i.test(ua) ? "Android" : /mac os x|macintosh/i.test(ua) ? "macOS"
    : /cros/i.test(ua) ? "ChromeOS" : /linux/i.test(ua) ? "Linux" : "Other";
  return { device, browser, os };
}

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|baidu|yandex|startpage|qwant|brave|search\.aol)\./i;
const SOCIAL = /(^|\.)(facebook|fb|instagram|t\.co|twitter|x|linkedin|lnkd|pinterest|tiktok|youtube|reddit|threads|snapchat)\./i;
const AI = /(^|\.)(chatgpt|openai|perplexity|claude|gemini|copilot|you)\.|bard\.google/i;

// Where the visit came from: utm tags win, then the referring site.
function classify(ref, utm) {
  let host = null, term = utm.term || null;
  try {
    if (ref) {
      const u = new URL(ref);
      host = u.hostname.replace(/^www\./, "");
      if (!term) term = u.searchParams.get("q") || u.searchParams.get("p") || u.searchParams.get("query") || null;
    }
  } catch { /* bad referrer */ }
  let source = utm.source, medium = utm.medium;
  // A click from one page of the site to another keeps the visit's original source.
  if (host && /(^|\.)pixelandbrush\.com$/.test(host)) {
    if (!source) return { host: null, source: null, medium: null, term: null };
    host = null;
  }
  if (!source) {
    if (!host) { source = "direct"; medium = medium || "direct"; }
    else if (AI.test(host + ".")) { source = host.split(".").slice(-2, -1)[0] || host; medium = medium || "ai assistant"; }
    else if (SEARCH.test(host + ".")) { source = host.match(SEARCH)[2].toLowerCase(); medium = medium || "organic search"; }
    else if (SOCIAL.test(host + ".")) { source = host.split(".").slice(-2, -1)[0] || host; medium = medium || "social"; }
    else { source = host; medium = medium || "referral"; }
  }
  return { host, source: str(source, 80), medium: str(medium || "campaign", 40), term: str(term, 150) };
}

function safeEqual(a, b) {
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] || 0) ^ (eb[i] || 0);
  return diff === 0;
}

async function checkPassword(request, env) {
  if (!env.ADMIN_PASSWORD) return { ok: false, status: 503, error: "ADMIN_PASSWORD is not set on the worker." };
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const since = Date.now() - 15 * 60 * 1000;
  const fails = await env.DB.prepare("SELECT COUNT(*) n FROM login_fail WHERE ip=? AND ts>?").bind(ip, since).first("n");
  if (fails >= MAX_FAILS) return { ok: false, status: 429, error: "Too many wrong passwords. Try again in 15 minutes." };
  const given = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (given && safeEqual(given, env.ADMIN_PASSWORD)) return { ok: true };
  await env.DB.prepare("INSERT INTO login_fail(ip, ts) VALUES(?, ?)").bind(ip, Date.now()).run();
  return { ok: false, status: 401, error: "Wrong password." };
}

/* ---------------- collect ---------------- */

const TYPES = new Set(["pageview", "leave", "click", "pixi", "form", "search", "notfound"]);

async function collect(request, env, origin) {
  if (!ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 204 });
  const ua = request.headers.get("User-Agent") || "";
  if (!ua || BOT_RE.test(ua)) return new Response(null, { status: 204, headers: cors(origin) });
  let body;
  try { body = JSON.parse((await request.text()).slice(0, 64000)); } catch { return new Response(null, { status: 400 }); }
  const visitor = str(body.v, 40), session = str(body.s, 40);
  if (!visitor || !session || !Array.isArray(body.e)) return new Response(null, { status: 400 });

  const cf = request.cf || {};
  const { device, browser, os } = parseUA(ua);
  const now = Date.now();
  const ctx = body.c || {};
  const src = classify(str(ctx.ref, 500), {
    source: str(ctx.us, 80), medium: str(ctx.um, 40), term: str(ctx.ut, 150),
  });

  const stmt = env.DB.prepare(`INSERT INTO events
    (ts, visitor, session, type, path, title, referrer, ref_host, source, medium, campaign, term,
     country, region, city, device, browser, os, screen, lang, label, target, value, scroll)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const rows = [];
  for (const e of body.e.slice(0, MAX_EVENTS_PER_POST)) {
    const type = str(e.t, 12);
    if (!TYPES.has(type)) continue;
    const ts = int(e.ts, now - 6 * 3600e3, now) ?? now;
    const first = type === "pageview" || type === "notfound";
    rows.push(stmt.bind(
      ts, visitor, session, type, str(e.p, 300), first ? str(e.ti, 200) : null,
      first ? str(ctx.ref, 500) : null, first ? src.host : null,
      first ? src.source : null, first ? src.medium : null, first ? str(ctx.uc, 120) : null, first ? src.term : null,
      str(cf.country, 4), str(cf.region, 80), str(cf.city, 80), device, browser, os,
      str(ctx.sc, 20), str(ctx.lg, 20), str(e.l, 300), str(e.g, 400),
      type === "leave" ? int(e.sec, 0, 7200) : null, type === "leave" ? int(e.sd, 0, 100) : null,
    ));
  }
  if (rows.length) await env.DB.batch(rows);
  return new Response(null, { status: 204, headers: cors(origin) });
}

/* ---------------- report ---------------- */

async function stats(request, env, origin, url) {
  const days = int(url.searchParams.get("days"), 1, 400) ?? 30;
  const tz = int(url.searchParams.get("tz"), -840, 840) ?? 0;          // minutes east of UTC
  const to = Date.now(), from = to - days * 86400e3;
  const shift = `${tz >= 0 ? "+" : ""}${tz} minutes`;
  const DB = env.DB;
  const all = (sql, ...b) => DB.prepare(sql).bind(...b).all().then((r) => r.results);
  const W = "ts BETWEEN ? AND ?";

  const q = await Promise.all([
    /* 0 totals */ DB.prepare(`SELECT COUNT(DISTINCT visitor) visitors, COUNT(DISTINCT session) visits,
        SUM(type='pageview') pageviews, SUM(type='click') clicks, SUM(type='pixi') questions,
        SUM(type='form') forms FROM events WHERE ${W}`).bind(from, to).first(),
    /* 1 per session */ all(`SELECT session, MIN(ts) start, MAX(ts) last, SUM(type='pageview') pv,
        SUM(type='click') ck, SUM(COALESCE(value,0)) secs FROM events WHERE ${W} GROUP BY session`, from, to),
    /* 2 daily */ all(`SELECT date(ts/1000,'unixepoch','${shift}') d, COUNT(DISTINCT visitor) visitors,
        COUNT(DISTINCT session) visits, SUM(type='pageview') pageviews FROM events WHERE ${W} GROUP BY d ORDER BY d`, from, to),
    /* 3 pages */ all(`SELECT path, MAX(title) title, SUM(type='pageview') views, COUNT(DISTINCT CASE WHEN type='pageview' THEN visitor END) people,
        ROUND(AVG(CASE WHEN type='leave' THEN value END)) avg_secs, ROUND(AVG(CASE WHEN type='leave' THEN scroll END)) avg_scroll
        FROM events WHERE ${W} AND type IN ('pageview','leave') GROUP BY path ORDER BY views DESC LIMIT 60`, from, to),
    /* 4 entry pages */ all(`SELECT path, COUNT(*) n FROM (SELECT session, path, MIN(ts) FROM events
        WHERE ${W} AND type='pageview' GROUP BY session) GROUP BY path ORDER BY n DESC LIMIT 20`, from, to),
    /* 5 exit pages */ all(`SELECT path, COUNT(*) n FROM (SELECT session, path, MAX(ts) FROM events
        WHERE ${W} AND type='pageview' GROUP BY session) GROUP BY path ORDER BY n DESC LIMIT 20`, from, to),
    /* 6 sources */ all(`SELECT source, medium, COUNT(DISTINCT session) visits, COUNT(DISTINCT visitor) people
        FROM events WHERE ${W} AND source IS NOT NULL GROUP BY source, medium ORDER BY visits DESC LIMIT 40`, from, to),
    /* 7 referrers */ all(`SELECT ref_host host, COUNT(DISTINCT session) visits FROM events
        WHERE ${W} AND ref_host IS NOT NULL GROUP BY ref_host ORDER BY visits DESC LIMIT 40`, from, to),
    /* 8 campaigns */ all(`SELECT campaign, source, medium, COUNT(DISTINCT session) visits FROM events
        WHERE ${W} AND campaign IS NOT NULL GROUP BY campaign, source, medium ORDER BY visits DESC LIMIT 30`, from, to),
    /* 9 keywords */ all(`SELECT term, source, COUNT(DISTINCT session) visits FROM events
        WHERE ${W} AND term IS NOT NULL GROUP BY term, source ORDER BY visits DESC LIMIT 60`, from, to),
    /* 10 typed */ all(`SELECT type, label, COUNT(*) n, MAX(ts) last FROM events
        WHERE ${W} AND type IN ('pixi','search') AND label IS NOT NULL GROUP BY type, lower(label) ORDER BY n DESC, last DESC LIMIT 100`, from, to),
    /* 11 clicks */ all(`SELECT label, target, COUNT(*) n, COUNT(DISTINCT session) visits FROM events
        WHERE ${W} AND type='click' GROUP BY label, target ORDER BY n DESC LIMIT 80`, from, to),
    /* 12 contact */ all(`SELECT CASE WHEN type='form' THEN 'form' ELSE
          CASE WHEN target LIKE 'tel:%' THEN 'phone' WHEN target LIKE '%wa.me%' OR target LIKE '%whatsapp%' THEN 'whatsapp'
               WHEN target LIKE 'mailto:%' THEN 'email' WHEN target LIKE '%instagram.com%' THEN 'instagram' END END kind,
        COUNT(*) n, COUNT(DISTINCT session) visits FROM events WHERE ${W} AND type IN ('click','form') GROUP BY kind`, from, to),
    /* 13 places */ all(`SELECT country, region, city, COUNT(DISTINCT session) visits, COUNT(DISTINCT visitor) people
        FROM events WHERE ${W} AND type='pageview' GROUP BY country, region, city ORDER BY visits DESC LIMIT 60`, from, to),
    /* 14 tech */ all(`SELECT 'device' k, device v, COUNT(DISTINCT session) n FROM events WHERE ${W} GROUP BY device
        UNION ALL SELECT 'browser', browser, COUNT(DISTINCT session) FROM events WHERE ${W} GROUP BY browser
        UNION ALL SELECT 'os', os, COUNT(DISTINCT session) FROM events WHERE ${W} GROUP BY os
        UNION ALL SELECT 'screen', screen, COUNT(DISTINCT session) FROM events WHERE ${W} AND screen IS NOT NULL GROUP BY screen
        UNION ALL SELECT 'lang', lang, COUNT(DISTINCT session) FROM events WHERE ${W} AND lang IS NOT NULL GROUP BY lang`,
        from, to, from, to, from, to, from, to, from, to),
    /* 15 hours */ all(`SELECT CAST(strftime('%H', ts/1000,'unixepoch','${shift}') AS INTEGER) h,
        CAST(strftime('%w', ts/1000,'unixepoch','${shift}') AS INTEGER) wd, COUNT(*) n
        FROM events WHERE ${W} AND type='pageview' GROUP BY h, wd`, from, to),
    /* 16 not found */ all(`SELECT path, COUNT(*) n, MAX(ts) last FROM events WHERE ${W} AND type='notfound'
        GROUP BY path ORDER BY n DESC LIMIT 40`, from, to),
    /* 17 forms */ all(`SELECT label, path, COUNT(*) n FROM events WHERE ${W} AND type='form' GROUP BY label, path ORDER BY n DESC`, from, to),
    /* 18 new vs returning */ DB.prepare(`SELECT SUM(first_seen >= ?) new_people, SUM(first_seen < ?) returning_people FROM
        (SELECT visitor, MIN(ts) first_seen FROM events WHERE ts <= ? GROUP BY visitor HAVING MAX(ts) >= ?)`).bind(from, from, to, from).first(),
  ]);

  const [totals, sessions] = q;
  const bounces = sessions.filter((s) => s.pv <= 1 && s.ck === 0).length;
  const durations = sessions.map((s) => Math.max(s.secs || 0, Math.round((s.last - s.start) / 1000)));
  const summary = {
    ...totals,
    bounce_rate: sessions.length ? Math.round((bounces / sessions.length) * 100) : 0,
    avg_visit_secs: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0,
    pages_per_visit: sessions.length ? +((totals.pageviews || 0) / sessions.length).toFixed(1) : 0,
    ...q[18],
  };

  // The visit log: the latest 100 visits (D1 allows 100 values per query) with every step.
  const recent = sessions.sort((a, b) => b.start - a.start).slice(0, 100).map((s) => s.session);
  let log = [];
  if (recent.length) {
    const marks = recent.map(() => "?").join(",");
    const ev = await all(`SELECT session, visitor, ts, type, path, title, source, medium, term, ref_host, campaign,
        country, region, city, device, browser, os, screen, label, target, value, scroll
        FROM events WHERE session IN (${marks}) ORDER BY ts`, ...recent);
    const by = new Map();
    for (const e of ev) {
      if (!by.has(e.session)) by.set(e.session, { session: e.session, visitor: e.visitor, start: e.ts, steps: [] });
      const v = by.get(e.session);
      if ((e.type === "pageview" || e.type === "notfound") && !v.source) {
        Object.assign(v, { source: e.source, medium: e.medium, term: e.term, ref_host: e.ref_host, campaign: e.campaign,
          country: e.country, region: e.region, city: e.city, device: e.device, browser: e.browser, os: e.os, screen: e.screen });
      }
      v.steps.push({ ts: e.ts, type: e.type, path: e.path, title: e.title, label: e.label, target: e.target, secs: e.value, scroll: e.scroll });
    }
    const visitsPerVisitor = await all(`SELECT visitor, COUNT(DISTINCT session) n FROM events WHERE visitor IN
        (SELECT DISTINCT visitor FROM events WHERE session IN (${marks})) GROUP BY visitor`, ...recent);
    const nv = new Map(visitsPerVisitor.map((r) => [r.visitor, r.n]));
    log = recent.map((id) => by.get(id)).filter(Boolean).map((v) => ({ ...v, visit_no: nv.get(v.visitor) || 1 }));
  }

  return json({
    range: { from, to, days }, summary, daily: q[2], pages: q[3], entry: q[4], exit: q[5], sources: q[6],
    referrers: q[7], campaigns: q[8], keywords: q[9], typed: q[10], clicks: q[11], contact: q[12],
    places: q[13], tech: q[14], hours: q[15], notfound: q[16], forms: q[17], visits: log,
    search_console: await searchConsole(env, days).catch((e) => ({ error: String(e.message || e) })),
  }, 200, origin);
}

async function exportCsv(env, origin, url) {
  const days = int(url.searchParams.get("days"), 1, 400) ?? 30;
  const to = Date.now(), from = to - days * 86400e3;
  const { results } = await env.DB.prepare(`SELECT datetime(ts/1000,'unixepoch') utc_time, visitor, session, type, path, title,
      source, medium, campaign, term, ref_host, country, region, city, device, browser, os, screen, lang, label, target,
      value seconds, scroll FROM events WHERE ts BETWEEN ? AND ? ORDER BY ts LIMIT 200000`).bind(from, to).all();
  const cols = results.length ? Object.keys(results[0]) : ["utc_time"];
  const cell = (v) => (v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const csv = [cols.join(","), ...results.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="pixelandbrush-visits-${days}d.csv"`, "Cache-Control": "no-store", ...cors(origin) } });
}

/* ---------------- Google Search Console (optional) ---------------- */
// Google keywords, impressions, clicks and positions. Needs the GSC_SERVICE_ACCOUNT secret
// (a Google Cloud service account key, JSON) added as a user on the Search Console property.

let gscCache = { key: "", at: 0, data: null };

const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlStr = (s) => b64url(new TextEncoder().encode(s));

async function googleToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64urlStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64urlStr(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claim}`));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${head}.${claim}.${b64url(sig)}` });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Google sign-in failed: ${j.error_description || j.error || r.status}`);
  return j.access_token;
}

async function searchConsole(env, days) {
  if (!env.GSC_SERVICE_ACCOUNT || !env.GSC_SITE) return { connected: false };
  const key = `${env.GSC_SITE}|${days}`;
  if (gscCache.key === key && Date.now() - gscCache.at < 3600e3) return gscCache.data;
  const token = await googleToken(JSON.parse(env.GSC_SERVICE_ACCOUNT));
  const day = (d) => new Date(Date.now() - d * 86400e3).toISOString().slice(0, 10);
  const span = { startDate: day(days + 2), endDate: day(0) };   // Google's data runs 2 to 3 days behind
  const api = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(env.GSC_SITE)}/searchAnalytics/query`;
  const ask = (dimensions, rowLimit) => fetch(api, { method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...span, dimensions, rowLimit }) }).then(async (r) => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error?.message || `Search Console error ${r.status}`);
      return (j.rows || []).map((x) => ({ keys: x.keys, clicks: x.clicks, impressions: x.impressions,
        ctr: Math.round(x.ctr * 1000) / 10, position: Math.round(x.position * 10) / 10 }));
    });
  const [queries, pages, daily, countries, devices, queryPages, totals] = await Promise.all([
    ask(["query"], 250), ask(["page"], 100), ask(["date"], 500), ask(["country"], 30), ask(["device"], 5),
    ask(["query", "page"], 250), ask([], 1),
  ]);
  const data = { connected: true, site: env.GSC_SITE, ...span, totals: totals[0] || null,
    queries, pages, daily, countries, devices, queryPages };
  gscCache = { key, at: Date.now(), data };
  return data;
}

/* ---------------- router ---------------- */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    try {
      if (url.pathname === "/e" && request.method === "POST") return await collect(request, env, origin);
      if (url.pathname === "/api/stats" || url.pathname === "/api/export") {
        if (!ALLOWED_ORIGINS.has(origin)) return json({ error: "Open the dashboard on pixelandbrush.com." }, 403, origin);
        const auth = await checkPassword(request, env);
        if (!auth.ok) return json({ error: auth.error }, auth.status, origin);
        return url.pathname === "/api/stats" ? await stats(request, env, origin, url) : await exportCsv(env, origin, url);
      }
      return new Response("Pixel and Brush analytics", { status: 200 });
    } catch (e) {
      console.error(e);
      return json({ error: "Something went wrong on the analytics server." }, 500, origin);
    }
  },
  async scheduled(_event, env) {
    await env.DB.prepare("DELETE FROM events WHERE ts < ?").bind(Date.now() - KEEP_DAYS * 86400e3).run();
    await env.DB.prepare("DELETE FROM login_fail WHERE ts < ?").bind(Date.now() - 86400e3).run();
  },
};
