// Pixel and Brush website editor – Cloudflare Worker (no database, no npm packages).
//
//   POST /login     password in, 8-hour pass out
//   GET  /page      a page's HTML (current, or an older version with &ref=)
//   GET  /history   the last changes made to a page
//   GET  /images    photos already on the website
//   POST /publish   saves one page and its new photos to GitHub as one commit; GitHub Pages then goes live
//
// Secrets (Cloudflare → pb-editor → Settings → Variables and Secrets), never in the website code:
//   ADMIN_PASSWORD  the editor password, 14 characters or more
//   GITHUB_TOKEN    fine-grained GitHub token: this repository only, "Contents: Read and write"
//
// Only the part between <main> and </main>, the page title and the description can change here.
// Menus, footers, scripts and every other file are out of reach, even with the password.

const REPO = "Saadmarufi/pixelandbrush";
const BRANCH = "main";
const UPLOADS = "assets/img/uploads/";
const LOCKED = new Set(["404.html", "logo-maker.html", "website-editor.html", "website-planner.html", "file-converter.html", "file-compressor.html"]);
const ORIGINS = new Set(["https://pixelandbrush.com", "https://www.pixelandbrush.com"]);
const SESSION_MS = 8 * 3600e3;
const MIN_PASSWORD = 14;
const MAX_FAILS = 8, FAIL_WINDOW = 15 * 60e3;   // wrong passwords per IP
const MAX_IMAGES = 15, MAX_IMAGE_BYTES = 3e6, MAX_MAIN = 600e3;

const fails = new Map();
const enc = new TextEncoder();
class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }

/* ---------------- login ---------------- */

const sha256 = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
const hex = (u8) => [...u8].map((b) => b.toString(16).padStart(2, "0")).join("");

// Signing key comes from both secrets, so changing the password signs everyone out.
async function sign(env, text) {
  const key = await crypto.subtle.importKey("raw", await sha256(`pb-editor|${env.ADMIN_PASSWORD}|${env.GITHUB_TOKEN}`),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}

async function login(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  const now = Date.now();
  const recent = (fails.get(ip) || []).filter((t) => now - t < FAIL_WINDOW);
  if (recent.length >= MAX_FAILS) throw new Problem(429, "Too many wrong passwords. Wait 15 minutes and try again.");
  const { password } = await body(request, 2000);
  if (typeof password !== "string" || !same(await sha256(password), await sha256(env.ADMIN_PASSWORD))) {
    if (fails.size > 5000) fails.clear();
    fails.set(ip, [...recent, now]);
    await new Promise((r) => setTimeout(r, 800));
    throw new Problem(401, "Wrong password.");
  }
  fails.delete(ip);
  const exp = String(now + SESSION_MS);
  return { token: `${exp}.${hex(await sign(env, exp))}` };
}

async function requireLogin(request, env) {
  const [exp, mac] = (request.headers.get("Authorization") || "").replace(/^Bearer /, "").split(".");
  const ok = /^\d+$/.test(exp || "") && mac && same(enc.encode(mac), enc.encode(hex(await sign(env, exp)))) && Number(exp) > Date.now();
  if (!ok) throw new Problem(401, "Please log in again.");
}

/* ---------------- GitHub ---------------- */

async function gh(env, path, init = {}) {
  const r = await fetch(`${env.GITHUB_API || "https://api.github.com"}/repos/${REPO}${path}`, {
    method: init.method || "GET",
    body: init.json ? JSON.stringify(init.json) : undefined,
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "pb-editor" },
  });
  if (r.ok) return r.json();
  console.error("GitHub", r.status, path, await r.text());
  if (r.status === 401) throw new Problem(502, "GitHub refused the key. It may have expired: create a new one and update GITHUB_TOKEN in Cloudflare.");
  if (r.status === 403) throw new Problem(502, "The GitHub key isn't allowed to do this. It needs Contents: Read and write on the pixelandbrush repository.");
  if (r.status === 404) throw new Problem(404, "Not found on GitHub.");
  if (r.status === 409 || r.status === 422) throw new Problem(409, "The website changed while you were publishing. Press Publish again.");
  throw new Problem(502, `GitHub had a problem (${r.status}). Try again in a minute.`);
}
const fromB64 = (b) => Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0));

async function readPage(env, page, ref) {
  const f = await gh(env, `/contents/${page}?ref=${ref}`);
  return { sha: f.sha, html: new TextDecoder().decode(fromB64(f.content)) };
}

function pageName(v) {
  if (typeof v !== "string" || !/^[a-z0-9-]+\.html$/.test(v) || LOCKED.has(v)) throw new Problem(400, "That page can't be edited here.");
  return v;
}

async function history(env, page) {
  const list = await gh(env, `/commits?sha=${BRANCH}&path=${page}&per_page=20`);
  return { versions: list.map((c) => ({ ref: c.sha, date: c.commit.committer.date, note: c.commit.message.split("\n")[0] })) };
}

async function images(env) {
  const t = await gh(env, `/git/trees/${BRANCH}?recursive=1`);
  const paths = t.tree.map((x) => x.path);
  return {
    images: paths.filter((p) => /^assets\/img\/.+\.(webp|jpe?g|png|svg)$/i.test(p)),
    pages: paths.filter((p) => /^[a-z0-9-]+\.html$/.test(p) && !LOCKED.has(p)),
  };
}

/* ---------------- publish ---------------- */

const FORBIDDEN = [/<\s*(script|iframe|object|embed|base|meta|link|style|frame)\b/gi, /<[^>]*[\s"'/]on[a-z]+\s*=/gi, /javascript\s*:/gi, /\ssrcdoc\s*=/gi];
const count = (s, re) => (s.match(re) || []).length;
const escText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => escText(s).replace(/"/g, "&quot;");
const line = (v, max, what) => {
  const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  if (!s || s.length > max) throw new Problem(400, `The ${what} must be 1 to ${max} characters.`);
  return s;
};

export function splice(html, main, title, description) {
  const open = html.match(/<main\b[^>]*>/), close = html.lastIndexOf("</main>");
  if (!open || close < 0) throw new Problem(400, "This page has no editable area.");
  const start = open.index + open[0].length;
  const old = html.slice(start, close);
  if (typeof main !== "string" || !main.trim() || main.length > MAX_MAIN) throw new Problem(400, "The page is empty or too big.");
  if (/<\/?main\b/i.test(main)) throw new Problem(400, "The page content isn't valid.");
  for (const re of FORBIDDEN) if (count(main, re) > count(old, re)) throw new Problem(400, "Scripts and embeds can't be added with the editor.");
  let head = html.slice(0, start);
  if (title !== undefined) {
    const t = line(title, 120, "page title");
    head = head.replace(/<title>[^<]*<\/title>/, () => `<title>${escText(t)}</title>`)
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g, (_, a) => a + escAttr(t));
  }
  if (description !== undefined) {
    const d = line(description, 320, "description");
    head = head.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g, (_, a) => a + escAttr(d));
  }
  return head + main + html.slice(close);
}

function checkImage(img) {
  if (!img || !/^[a-z0-9-]{1,80}\.(webp|jpg|png)$/.test(img.name || "") || typeof img.data !== "string") throw new Problem(400, "One photo has an invalid name.");
  if (img.data.length > MAX_IMAGE_BYTES * 1.4) throw new Problem(413, "One photo is too big.");
  let b; try { b = fromB64(img.data); } catch { throw new Problem(400, "One photo is damaged."); }
  const h = hex(b.slice(0, 12));
  const kind = h.startsWith("ffd8ff") ? "jpg" : h.startsWith("89504e47") ? "png" : h.startsWith("52494646") && h.slice(16) === "57454250" ? "webp" : "";
  if (!img.name.endsWith("." + kind) || !kind) throw new Problem(400, "Only JPG, PNG and WebP photos can be added.");
  return img;
}

async function publish(request, env) {
  const p = await body(request, 40e6);
  const page = pageName(p.page);
  const imgs = Array.isArray(p.images) ? p.images : [];
  if (imgs.length > MAX_IMAGES) throw new Problem(400, `Publish up to ${MAX_IMAGES} new photos at a time.`);
  imgs.forEach(checkImage);

  const head = (await gh(env, `/git/ref/heads/${BRANCH}`)).object.sha;
  const current = await readPage(env, page, head);
  if (current.sha !== p.sha) throw new Problem(409, "This page was changed somewhere else after you opened it. Reload the page in the editor, then make your changes again.");
  const html = splice(current.html, p.main, p.title, p.description);

  const tree = [{ path: page, mode: "100644", type: "blob", content: html }];
  for (const i of imgs) {
    const blob = await gh(env, "/git/blobs", { method: "POST", json: { content: i.data, encoding: "base64" } });
    tree.push({ path: UPLOADS + i.name, mode: "100644", type: "blob", sha: blob.sha });
  }
  const base = await gh(env, `/git/commits/${head}`);
  const t = await gh(env, "/git/trees", { method: "POST", json: { base_tree: base.tree.sha, tree } });
  const c = await gh(env, "/git/commits", { method: "POST", json: { message: `Edit ${page.replace(".html", "")} page (website editor)`, tree: t.sha, parents: [head] } });
  await gh(env, `/git/refs/heads/${BRANCH}`, { method: "PATCH", json: { sha: c.sha, force: false } });
  return { ok: true, sha: (await gh(env, `/contents/${page}?ref=${c.sha}`)).sha };
}

/* ---------------- router ---------------- */

async function body(request, max) {
  const text = await request.text();
  if (text.length > max) throw new Problem(413, "That's too much to send at once. Publish fewer photos at a time.");
  try { return JSON.parse(text) || {}; } catch { throw new Problem(400, "Bad request."); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), origin = request.headers.get("Origin") || "";
    const allowed = ORIGINS.has(origin) || (env.TEST_ORIGIN && origin === env.TEST_ORIGIN);
    const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin", "X-Content-Type-Options": "nosniff" };
    if (allowed) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400" });
    const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    try {
      if (!allowed) throw new Problem(403, "Open the editor on pixelandbrush.com/admin/edit.");
      if (!env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) throw new Problem(503, "The editor isn't finished: add ADMIN_PASSWORD and GITHUB_TOKEN in Cloudflare.");
      if (env.ADMIN_PASSWORD.length < MIN_PASSWORD) throw new Problem(503, `ADMIN_PASSWORD is too short. Use ${MIN_PASSWORD} characters or more.`);
      const route = `${request.method} ${url.pathname}`;
      if (route === "POST /login") return reply(await login(request, env));
      await requireLogin(request, env);
      if (route === "GET /images") return reply(await images(env));
      if (route === "GET /history") return reply(await history(env, pageName(url.searchParams.get("page"))));
      if (route === "POST /publish") return reply(await publish(request, env));
      if (route === "GET /page") {
        const page = pageName(url.searchParams.get("page")), ref = url.searchParams.get("ref") || BRANCH;
        if (ref !== BRANCH && !/^[0-9a-f]{40}$/.test(ref)) throw new Problem(400, "Unknown version.");
        return reply(await readPage(env, page, ref));
      }
      throw new Problem(404, "Not found.");
    } catch (e) {
      if (!(e instanceof Problem)) console.error(e);
      return reply({ error: e instanceof Problem ? e.message : "Something went wrong in the editor's server." }, e.status || 500);
    }
  },
};
