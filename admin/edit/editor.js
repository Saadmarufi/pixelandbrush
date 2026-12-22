/* Pixel and Brush website editor. The password is checked by the worker (editor-worker/), never here. */
(() => {
"use strict";
const API = "https://pb-editor.marufi-saad.workers.dev";
const UP = "/assets/img/uploads/";
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const btn = (text, onclick, cls = "") => el("button", { type: "button", textContent: text, onclick, className: cls });
const S = { token: sessionStorage.getItem("pb_edit") || "", page: "", sha: "", title: "", desc: "", title0: "", desc0: "",
  images: new Map(), pages: [], library: [], sel: null, undo: [], redo: [], last: "", saved: "", busy: false };
let doc, main;

/* ---------- small helpers ---------- */
let toastT;
function toast(text, ms = 5000) { const t = $("#toast"); t.textContent = text; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms); }
async function api(path, data) {
  let r;
  try {
    r = await fetch(API + path, { method: data ? "POST" : "GET", cache: "no-store", body: data ? JSON.stringify(data) : undefined,
      headers: { ...(data ? { "Content-Type": "application/json" } : {}), ...(S.token ? { Authorization: "Bearer " + S.token } : {}) } });
  } catch { throw new Error("Can't reach the editor's server. Check your internet, or finish the setup in Cloudflare."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && path !== "/login") { S.token = ""; sessionStorage.removeItem("pb_edit"); $("#login").hidden = false; $("#app").hidden = true; $("#loginErr").textContent = "Your login ended. Log in again; your changes are kept as a draft."; }
    throw new Error(j.error || "Something went wrong.");
  }
  return j;
}
function dialog(title, ...body) { const d = $("#dlg"); d.replaceChildren(el("h2", { textContent: title }), ...body); if (!d.open) d.showModal(); return d; }
function ask(title, text, yes) {
  return new Promise((res) => {
    let ok = false;
    const d = dialog(title, el("p", { textContent: text }), el("div", { className: "row" },
      btn("Cancel", () => d.close(), "btn ghost"), btn(yes, () => { ok = true; d.close(); }, "btn")));
    d.addEventListener("close", () => res(ok), { once: true });
  });
}

/* ---------- drafts (kept in this browser until published) ---------- */
const db = new Promise((res) => { try { const r = indexedDB.open("pb-editor", 1); r.onupgradeneeded = () => r.result.createObjectStore("drafts"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
const store = async (mode, fn) => { const d = await db; if (!d) return; return new Promise((res) => { const q = fn(d.transaction("drafts", mode).objectStore("drafts")); q.onsuccess = () => res(q.result); q.onerror = () => res(); }); };
let draftT;
function keepDraft() {
  clearTimeout(draftT); const page = S.page;
  draftT = setTimeout(() => { if (page !== S.page) return;
    if (dirty()) store("readwrite", (s) => s.put({ sha: S.sha, main: output(), title: S.title, desc: S.desc, images: [...S.images.values()].map(({ name, blob }) => ({ name, blob })) }, page));
    else store("readwrite", (s) => s.delete(page)); }, 500);
}

/* ---------- page in and out ---------- */
const VIEW_CSS = `.intro,.fab-wrap,.ambient,.grain{display:none!important}
main .rv,main .reveal,main .load{opacity:1!important;transform:none!important;animation:none!important}
header#top{position:absolute!important}header#top,footer{opacity:.45}
main *{cursor:default}main :is(h1,h2,h3,h4,h5,h6,p,li,summary,figcaption,a,span,blockquote){cursor:text}main img{cursor:grab}
main img:hover,main :is(h1,h2,h3,h4,p,li,summary,figcaption):hover{outline:1px dashed #F49B0C;outline-offset:3px}
[data-pbsel]{outline:3px solid #F49B0C!important;outline-offset:3px!important}
[data-pbdrop]{outline:4px dashed #12804a!important;outline-offset:2px!important}
.pbx-track{scrollbar-width:auto!important}`;
const show = (src) => { const n = (src || "").split("/").pop(); return S.images.get(n)?.url; };

// The page exactly as it will be saved: editor marks removed, new photos pointing to their final address.
function output() {
  const c = main.cloneNode(true);
  c.querySelectorAll("*").forEach((n) => {
    if (n.dataset?.pbsrc) n.setAttribute("src", n.dataset.pbsrc);
    if (n.dataset?.pbopen) n.removeAttribute("open");
    for (const a of ["data-pbsrc", "data-pbopen", "data-pbsel", "data-pbdrop", "contenteditable", "spellcheck"]) n.removeAttribute(a);
  });
  return c.innerHTML;
}
function dress() {   // after loading HTML into the preview: show unpublished photos, open the FAQs
  main.querySelectorAll("img").forEach((i) => { const u = show(i.getAttribute("src")); if (u) { i.dataset.pbsrc = i.getAttribute("src"); i.src = u; } });
  main.querySelectorAll("details:not([open])").forEach((d) => { d.dataset.pbopen = "1"; d.open = true; });
}
function setMain(html) { main.innerHTML = html; dress(); S.sel = null; }
const dirty = () => !!main && (S.last !== S.saved || S.title !== S.title0 || S.desc !== S.desc0);
function status() {
  $("#publish").disabled = !dirty() || S.busy; $("#undo").disabled = !S.undo.length; $("#redo").disabled = !S.redo.length;
  $("#state").textContent = S.busy ? "Working…" : dirty() ? "Not published yet" : "No changes";
}
function changed() {   // call after every edit
  const now = output();
  if (now !== S.last) { S.undo.push(S.last); if (S.undo.length > 80) S.undo.shift(); S.redo = []; S.last = now; }
  status(); keepDraft();
}
function step(from, to) { if (!from.length) return; endText(); to.push(S.last); S.last = from.pop(); setMain(S.last); status(); keepDraft(); panel(); }

async function openPage(page, ref) {
  S.busy = true; status();
  try {
    const now = await api("/page?page=" + page), old = ref ? await api(`/page?page=${page}&ref=${ref}`) : null;
    const src = new DOMParser().parseFromString(now.html, "text/html");
    S.page = page; S.sha = now.sha; S.sel = null; S.undo = []; S.redo = [];
    S.title = S.title0 = src.title; S.desc = S.desc0 = src.querySelector('meta[name="description"]')?.content || "";
    if (!ref) { S.images.forEach((i) => URL.revokeObjectURL(i.url)); S.images.clear(); }
    src.head.prepend(el("base", { href: "/" })); src.head.append(el("style", { textContent: VIEW_CSS }));
    const f = $("#view");
    await new Promise((res) => { f.onload = res; f.srcdoc = "<!doctype html>" + src.documentElement.outerHTML; });
    doc = f.contentDocument; main = doc.querySelector("main"); dress(); wire();
    S.last = S.saved = output();
    if (old) {
      const m = new DOMParser().parseFromString(old.html, "text/html");
      setMain(m.querySelector("main").innerHTML); S.title = m.title; S.desc = m.querySelector('meta[name="description"]')?.content || S.desc; changed();
      toast("This is the older version. Press Publish to bring it back.", 8000);
    } else {
      const d = await store("readonly", (s) => s.get(page));
      if (d && await ask("Unpublished changes", d.sha === S.sha ? "You have changes on this page that aren't published. Continue with them?" : "You have unpublished changes, but the page was updated since. Continuing replaces that update with your draft.", "Continue my changes")) {
        d.images.forEach((i) => S.images.set(i.name, { ...i, url: URL.createObjectURL(i.blob) }));
        setMain(d.main); S.title = d.title; S.desc = d.desc; changed();
      } else if (d) store("readwrite", (s) => s.delete(page));
    }
  } catch (e) { toast(e.message, 9000); }
  $("#page").value = S.page; S.busy = false; status(); panel();
}

/* ---------- selecting and typing ---------- */
const TEXT = "h1,h2,h3,h4,h5,h6,p,li,summary,figcaption,blockquote,dt,dd,td,th,legend,strong,a,span,small,em,b,div,label";
const hasText = (n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.data.trim());
const isApp = (n) => !!n.closest("form,button,input,select,textarea,#pcBuilder");
let typing = null, typeT;
function endText() { if (!typing) return; clearTimeout(typeT); typing.removeAttribute("contenteditable"); typing.removeAttribute("spellcheck"); typing = null; changed(); }
function select(n, type) {
  if (typing && typing !== n) endText();
  main.querySelectorAll("[data-pbsel]").forEach((x) => x.removeAttribute("data-pbsel"));
  S.sel = n || null;
  if (n) n.setAttribute("data-pbsel", "");
  if (n && type && typing !== n) { typing = n; n.contentEditable = "true"; n.spellcheck = true; n.focus({ preventScroll: true }); }
  panel();
}
function textBox(t) {   // the block of text around what was clicked
  let n = t; while (n !== main && !(n.matches(TEXT) && hasText(n))) n = n.parentElement;
  if (n === main) return null;
  const block = n.closest("h1,h2,h3,h4,h5,h6,p,li,summary,figcaption,blockquote,dt,dd,td,th,.btn,.pbx-btn,.hm-btn");
  return block && main.contains(block) && hasText(block) ? block : n;
}
function wire() {
  doc.addEventListener("submit", (e) => e.preventDefault(), true);
  doc.addEventListener("click", (e) => {
    const t = e.target; if (!t.closest) return;
    if (typing && typing.contains(t)) { if (t.closest("a,summary,label")) e.preventDefault(); return; }
    e.preventDefault();
    if (!main.contains(t) || t === main) { if (t.closest("header#top,footer")) toast("The menu and footer are shared by every page, so they can't be changed here."); select(null); return; }
    if (t.tagName === "IMG") return select(t);
    if (isApp(t)) { toast("Forms and the package calculator can't be edited here."); return select(t.closest("section") || null); }
    const box = textBox(t); if (!box) return select(t);
    select(box, true);
    const r = doc.caretRangeFromPoint?.(e.clientX, e.clientY); if (r) { const s = doc.getSelection(); s.removeAllRanges(); s.addRange(r); }
  });
  doc.addEventListener("input", () => { clearTimeout(typeT); status(); typeT = setTimeout(changed, 600); });
  doc.addEventListener("keydown", (e) => {
    const cmd = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (cmd && k === "z") { e.preventDefault(); if (typing) endText(); e.shiftKey ? step(S.redo, S.undo) : step(S.undo, S.redo); }
    else if (cmd && k === "y") { e.preventDefault(); step(S.redo, S.undo); }
    else if (cmd && k === "s") { e.preventDefault(); $("#publish").click(); }
    else if (typing && k === "escape") select(null);
    else if (typing && k === "enter") { e.preventDefault(); doc.execCommand("insertLineBreak"); }
    else if (typing && k === " " && typing.closest("summary")) { e.preventDefault(); doc.execCommand("insertText", false, " "); }
  });
  doc.addEventListener("paste", (e) => { e.preventDefault(); if (typing) doc.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
  // Drag a photo onto another to swap them, or next to text to move it. Drop a photo file from the computer to add it.
  let from = null;
  const mark = (n) => { main.querySelectorAll("[data-pbdrop]").forEach((x) => x !== n && x.removeAttribute("data-pbdrop")); n?.setAttribute("data-pbdrop", ""); };
  const target = (t) => { if (!t?.closest || !main.contains(t) || t === main || isApp(t)) return null; return t.tagName === "IMG" ? t : t.closest("h1,h2,h3,h4,p,li,figure,ul,ol,details") || t.closest("section"); };
  doc.addEventListener("dragstart", (e) => { from = e.target.tagName === "IMG" && main.contains(e.target) ? e.target : null; if (from) { endText(); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", ""); } else e.preventDefault(); });
  doc.addEventListener("dragover", (e) => { e.preventDefault(); const n = target(e.target); mark(n && n !== from && (from || e.dataTransfer.types.includes("Files")) ? n : null); });
  doc.addEventListener("dragend", () => { mark(null); from = null; });
  doc.addEventListener("drop", async (e) => {
    e.preventDefault(); mark(null);
    const n = target(e.target), files = [...e.dataTransfer.files], photo = from; from = null;
    if (photo && n && n !== photo) {
      if (n.tagName === "IMG") swap(photo, n);
      else { const fig = photo.closest("figure"), what = fig && fig.querySelectorAll("img").length === 1 ? fig : photo; if (what.contains(n)) return; const b = n.getBoundingClientRect(); e.clientY < b.top + b.height / 2 ? n.before(what) : n.after(what); }
      changed(); select(photo);
    } else if (files.length) {
      if (n?.tagName === "IMG") { await putPhoto(n, files[0]); } else { if (n) S.sel = n; await addPhotos(files); }
    }
  });
}
function swap(a, b) {
  const attrs = ["src", "alt", "width", "height", "srcset", "sizes", "data-pbsrc"];
  attrs.forEach((k) => { const x = a.getAttribute(k), y = b.getAttribute(k); y === null ? a.removeAttribute(k) : a.setAttribute(k, y); x === null ? b.removeAttribute(k) : b.setAttribute(k, x); });
}

/* ---------- photos ---------- */
// Shrinks to at most 1600 px and saves as WebP, so big phone photos don't slow the site down.
async function prepare(file) {
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error(`"${file.name}" can't be read. Use a JPG, PNG or WebP photo (iPhone HEIC photos need converting first).`); }
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = el("canvas", { width: w, height: h }); c.getContext("2d").drawImage(bmp, 0, 0, w, h);
  let blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.84)), ext = "webp";
  if (blob.type !== "image/webp") { const alpha = file.type === "image/png"; blob = await new Promise((r) => c.toBlob(r, alpha ? "image/png" : "image/jpeg", 0.85)); ext = alpha ? "png" : "jpg"; }
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "photo";
  const name = `${base}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${ext}`;
  S.images.set(name, { name, blob, url: URL.createObjectURL(blob) });
  return { src: UP + name, w, h };
}
function setPhoto(img, src, w, h) {
  img.removeAttribute("srcset"); img.removeAttribute("sizes"); img.removeAttribute("data-pbsrc");
  const u = show(src); if (u) { img.dataset.pbsrc = src; img.src = u; } else img.setAttribute("src", src);
  if (w && h) { img.setAttribute("width", w); img.setAttribute("height", h); }
}
async function putPhoto(img, file) { try { const p = await prepare(file); setPhoto(img, p.src, p.w, p.h); img.alt = ""; changed(); select(img); toast("Photo replaced. Add a short description of it on the right."); } catch (e) { toast(e.message, 9000); } }
function pickFiles(many) { return new Promise((res) => { const f = $("#file"); f.multiple = many; f.value = ""; f.onchange = () => res([...f.files]); f.click(); }); }
function pickLibrary() {
  return new Promise((res) => {
    const grid = el("div", { className: "lib" }), names = [...[...S.images.keys()].map((n) => UP + n), ...S.library.map((p) => "/" + p)];
    names.forEach((p) => grid.append(el("button", { type: "button", title: p.split("/").pop(), onclick: () => { res(p); d.close(); } }, el("img", { src: show(p) || p, alt: p.split("/").pop(), loading: "lazy" }))));
    const d = dialog("Photos on your website", grid, el("div", { className: "row" }, btn("Cancel", () => d.close(), "btn ghost")));
    d.addEventListener("close", () => res(null), { once: true });
  });
}
const photo = (p, alt = "") => { const i = doc.createElement("img"); setPhoto(i, p.src, p.w, p.h); i.alt = alt; i.setAttribute("loading", "lazy"); i.setAttribute("decoding", "async"); return i; };
async function photos(files) { const out = []; for (const f of files) { try { out.push(photo(await prepare(f))); } catch (e) { toast(e.message, 9000); } } return out; }
const fig = (img, cls) => { const f = doc.createElement("figure"); if (cls) f.className = cls; f.append(img); return f; };
async function addPhotos(files) {
  const list = await photos(files); if (!list.length) return;
  if (list.length === 1) return insert("center", fig(list[0], "pbx-photo"));
  const g = doc.createElement("div"); g.className = "pbx-gallery"; list.forEach((i) => g.append(fig(i))); insert("", g);
}

/* ---------- adding blocks ---------- */
const frag = (html) => doc.createRange().createContextualFragment(html);
const post = () => main.querySelector(".post-body");
function insert(cls, content) {
  endText();
  const p = post(), inPost = p && (!S.sel || p.contains(S.sel)), home = inPost ? p : main;
  let after = S.sel; while (after && after.parentElement !== home) after = after.parentElement;
  const s = doc.createElement(inPost ? "div" : "section"); s.className = ("pbx " + cls).trim();
  if (inPost) s.append(content); else { const w = doc.createElement("div"); w.className = "wrap"; w.append(content); s.append(w); }
  after ? after.after(s) : home.append(s);
  changed(); select(s); s.scrollIntoView({ block: "center" });
}
const slide = (h, p) => `<div class="pbx-slide"><h3>${h}</h3><p>${p}</p></div>`;
const BLOCKS = {
  "Text": () => insert("", frag("<h2>Your heading</h2><p>Write your text here.</p>")),
  "Photo": async () => { const f = await pickFiles(false); addPhotos(f.slice(0, 1)); },
  "Photo and text": async () => { const [i] = await photos((await pickFiles(false)).slice(0, 1)); if (!i) return; const d = frag('<div class="pbx-split"><div><h2>Your heading</h2><p>Write your text here.</p></div></div>'); d.firstChild.prepend(fig(i)); insert("", d); },
  "Photo gallery": async () => { const l = await photos(await pickFiles(true)); if (!l.length) return; const g = doc.createElement("div"); g.className = "pbx-gallery"; l.forEach((i) => g.append(fig(i))); insert("", g); },
  "Text slider": () => insert("", frag(`<div class="pbx-slider text" data-autoplay="6" role="region" aria-label="Highlights"><div class="pbx-track">${slide("First message", "Say something short and useful.")}${slide("Second message", "One idea for each slide.")}${slide("Third message", "Tell people what to do next.")}</div></div>`)),
  "Photo slider": async () => { const l = await photos(await pickFiles(true)); if (!l.length) return; const d = frag('<div class="pbx-slider photo" data-autoplay="5" role="region" aria-label="Photos"><div class="pbx-track"></div></div>'); l.forEach((i) => { const s = doc.createElement("div"); s.className = "pbx-slide"; s.append(i); d.querySelector(".pbx-track").append(s); }); insert("", d); },
  "Scrolling text": () => insert("dark", frag('<div class="pbx-marquee"><p>Write a short message that scrolls across the page</p></div>')),
  "Button": () => insert("center", frag('<a class="pbx-btn" href="/contact">Get a free quote</a>')),
};

/* ---------- side panel ---------- */
function kind(n) {
  if (n.tagName === "IMG") return "Photo";
  if (n.parentElement === main || n.tagName === "SECTION" || n.matches(".pbx")) return "Section";
  if (n.matches(".pbx-slider")) return "Slider"; if (n.matches(".pbx-slide")) return "Slide";
  if (/^H\d$/.test(n.tagName)) return "Heading"; if (n.matches("figure")) return "Photo box";
  if (n.matches("ul,ol")) return "List"; if (n.matches("a")) return "Link"; if (n.matches("p,summary,figcaption,blockquote,span")) return "Text";
  if (n.matches("li,article,details") || (n.parentElement?.children.length > 1 && n.children.length)) return "Item";
  return "";
}
function chain(n) { const out = []; for (; n && n !== main; n = n.parentElement) { const k = kind(n); if (k && (!out.length || out.at(-1)[1] !== k || k === "Item")) out.push([n, k]); if (k === "Section") break; } return out.reverse(); }
const skip = (n, dir) => { let s = dir < 0 ? n.previousElementSibling : n.nextElementSibling; return s && s.matches("nav.crumbs") ? null : s; };
function move(n, dir) { const s = skip(n, dir); if (!s) return; endText(); dir < 0 ? s.before(n) : s.after(n); changed(); n.scrollIntoView({ block: "center" }); panel(); }
function duplicate(n) { endText(); const c = n.cloneNode(true); c.removeAttribute("data-pbsel"); c.removeAttribute("id"); c.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id")); n.after(c); changed(); select(c); }
async function remove(n) {
  if (n.matches("form,#pcBuilder") || n.querySelector("form,#pcBuilder")) if (!await ask("Delete this section?", "It has a form or the package calculator in it, which visitors use to contact you.", "Delete it")) return;
  endText(); n.remove(); changed(); select(null);
}
function field(label, value, oninput, props = {}) {
  const i = Object.assign(props.rows ? document.createElement("textarea") : document.createElement("input"), props, { value, id: "f" + Math.random().toString(36).slice(2) });
  i.oninput = () => { oninput(i.value); clearTimeout(typeT); typeT = setTimeout(changed, 500); };
  return el("div", {}, el("label", { textContent: label, htmlFor: i.id }), i);
}
function choice(label, options, current, onpick) {
  const s = el("select", { id: "f" + Math.random().toString(36).slice(2), onchange: () => { onpick(s.value); changed(); } });
  options.forEach(([v, t]) => s.append(el("option", { value: v, textContent: t, selected: v === current })));
  return el("div", {}, el("label", { textContent: label, htmlFor: s.id }), s);
}
const safeLink = (v) => { v = v.trim(); return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(v) ? v : v ? (/^[\w-]+(\.[\w-]+)+/.test(v) ? "https://" + v : "/" + v) : "#"; };
function format(cmd, val) { doc.execCommand("styleWithCSS", false, false); doc.execCommand(cmd, false, val); changed(); }
const acts = (...b) => el("div", { className: "acts" }, ...b);
const off = (b, d) => { b.disabled = d; return b; };

function panel() {
  const side = $("#side"); side.replaceChildren(); if (!main) return;
  const n = S.sel;
  if (n && main.contains(n)) {
    const c = chain(n), sec = el("section"), k = c.at(-1)?.[1] || "Item";
    const crumbs = el("div", { className: "crumbs", role: "group", ariaLabel: "What is selected" });
    (S.path && S.path.some(([x]) => x === n) && S.path.every(([x]) => main.contains(x)) ? S.path : (S.path = c)).forEach(([x, t]) => { const b = btn(t, () => select(x)); b.setAttribute("aria-pressed", x === n); crumbs.append(b); });
    sec.append(el("h2", { textContent: k }), el("p", { className: "muted", textContent: "Pick how much to change:" }), crumbs);
    const row = n.parentElement && getComputedStyle(n.parentElement).display.match(/flex|grid/) && n.nextElementSibling?.offsetTop === n.offsetTop;
    sec.append(acts(off(btn(row ? "Move left" : "Move up", () => move(n, -1)), !skip(n, -1)), off(btn(row || (n.previousElementSibling && n.previousElementSibling.offsetTop === n.offsetTop) ? "Move right" : "Move down", () => move(n, 1)), !skip(n, 1)),
      btn("Duplicate", () => duplicate(n)), btn("Delete", () => remove(n), "del")));
    side.append(sec);
    if (n.tagName === "IMG") {
      side.append(el("section", {}, el("h2", { textContent: "Change photo" }),
        acts(btn("Upload a new photo", async () => { const [f] = await pickFiles(false); if (f) putPhoto(n, f); }, "wide main"),
          btn("Use one from the website", async () => { const p = await pickLibrary(); if (!p) return; const t = new Image(); t.onload = () => { setPhoto(n, p, t.naturalWidth, t.naturalHeight); changed(); }; t.src = show(p) || p; }, "wide")),
        field("Describe the photo (for Google and blind visitors)", n.alt, (v) => { n.alt = v; }, { maxLength: 200 }),
        el("p", { className: "muted", textContent: "To move it, drag it onto another photo to swap them, or next to some text." })));
    }
    if (typing === n) side.append(el("section", {}, el("h2", { textContent: "Text style" }), el("p", { className: "muted", textContent: "Select some words on the page first." }),
      acts(...[["Bold", "bold"], ["Italic", "italic"]].map(([t, c]) => { const b = btn(t, () => format(c)); b.onmousedown = (e) => e.preventDefault(); return b; }),
        (() => { const b = btn("Add link", () => { const s = doc.getSelection(); if (!s.rangeCount || s.isCollapsed) return toast("Select the words you want to link first."); const r = s.getRangeAt(0).cloneRange();
          const i = el("input", { placeholder: "/pricing or https://…", ariaLabel: "Link address" });
          const d = dialog("Add link", i, el("div", { className: "row" }, btn("Cancel", () => d.close(), "btn ghost"), btn("Add link", () => { d.close(); n.focus(); s.removeAllRanges(); s.addRange(r); format("createLink", safeLink(i.value)); }, "btn"))); i.focus(); }); b.onmousedown = (e) => e.preventDefault(); return b; })(),
        (() => { const b = btn("Remove link", () => format("unlink")); b.onmousedown = (e) => e.preventDefault(); return b; })())));
    const a = n.closest("a"); if (a && main.contains(a)) side.append(el("section", {}, el("h2", { textContent: "Link" }), field("Goes to", a.getAttribute("href") || "", (v) => a.setAttribute("href", safeLink(v)))));
    const slider = n.closest(".pbx-slider") || (n.matches(".pbx") && n.querySelector(".pbx-slider")); if (slider) side.append(sliderPanel(slider));
    const box = n.closest(".pbx");
    if (box) {
      const one = (cls, list) => (v) => { list.forEach((x) => x && box.classList.remove(x)); if (v) box.classList.add(v); };
      const cur = (list) => list.find((x) => x && box.classList.contains(x)) || "";
      const st = el("section", {}, el("h2", { textContent: "Section style" }),
        choice("Background", [["", "White"], ["soft", "Light"], ["dark", "Navy"]], cur(["soft", "dark"]), one("bg", ["soft", "dark"])),
        choice("Position", [["", "Left"], ["center", "Centre"]], cur(["center"]), one("al", ["center"])));
      if (box.querySelector(".pbx-photo")) st.append(choice("Photo size", [["w-s", "Small"], ["w-m", "Medium"], ["", "Large"]], cur(["w-s", "w-m"]), one("w", ["w-s", "w-m"])));
      side.append(st);
    }
  } else side.append(el("section", {}, el("h2", { textContent: "Click anything to change it" }), el("p", { className: "muted", textContent: "Click text to type. Click a photo to replace or move it. Nothing is public until you press Publish." })));
  side.append(el("section", {}, el("h2", { textContent: "Add to the page" }), el("p", { className: "muted", textContent: n ? "It goes below the selected section." : "It goes at the end. Click a section first to choose the place." }), acts(...Object.entries(BLOCKS).map(([t, f]) => btn(t, f)))));
  side.append(el("section", {}, el("h2", { textContent: "Google title and description" }),
    field("Title", S.title, (v) => { S.title = v; }, { maxLength: 120 }), field("Description", S.desc, (v) => { S.desc = v; }, { rows: 4, maxLength: 320 })));
}
function sliderPanel(slider) {
  const track = slider.querySelector(".pbx-track"), list = el("ul", { className: "slides" }), text = slider.classList.contains("text");
  const refresh = () => { changed(); panel(); };
  [...track.children].forEach((s, i) => {
    const up = off(btn("↑", () => { s.previousElementSibling.before(s); refresh(); }), !i), down = off(btn("↓", () => { s.nextElementSibling.after(s); refresh(); }), i === track.children.length - 1), del = off(btn("×", () => { s.remove(); if (!main.contains(S.sel)) S.sel = slider; refresh(); }), track.children.length < 2);
    up.ariaLabel = `Move slide ${i + 1} up`; down.ariaLabel = `Move slide ${i + 1} down`; del.ariaLabel = `Delete slide ${i + 1}`;
    list.append(el("li", {}, btn(`${i + 1}. ${text ? (s.querySelector("h3") || s).textContent.trim().slice(0, 40) || "Empty" : s.querySelector("img")?.alt || "Photo"}`, () => { track.scrollTo({ left: s.offsetLeft - track.offsetLeft }); select(text ? s.querySelector("h3,p") || s : s.querySelector("img"), text); }), up, down, del));
  });
  return el("section", {}, el("h2", { textContent: "Slides" }), list,
    acts(btn("Add slide", async () => {
      if (text) track.append(frag(slide("New message", "Write your text here.")));
      else for (const i of await photos(await pickFiles(true))) { const s = doc.createElement("div"); s.className = "pbx-slide"; s.append(i); track.append(s); }
      refresh(); track.scrollTo({ left: track.scrollWidth });
    }, "wide")),
    choice("Change slides by itself", [["0", "No"], ["4", "Every 4 seconds"], ["5", "Every 5 seconds"], ["6", "Every 6 seconds"], ["8", "Every 8 seconds"], ["10", "Every 10 seconds"]], slider.dataset.autoplay || "0", (v) => { slider.dataset.autoplay = v; }));
}

/* ---------- publish, history, login ---------- */
const b64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(",")[1]); r.onerror = rej; r.readAsDataURL(blob); });
async function publish() {
  endText(); changed(); if (!dirty() || S.busy) return;
  const html = output(), used = [...S.images.values()].filter((i) => html.includes(UP + i.name) && !i.live);
  const bare = [...main.querySelectorAll("img[data-pbsrc]")].filter((i) => !i.alt.trim()).length;
  if (!await ask("Publish this page?", `Your changes to "${label(S.page)}" will be public in about a minute${used.length ? `, with ${used.length} new photo${used.length > 1 ? "s" : ""}` : ""}.${bare ? ` ${bare} photo${bare > 1 ? "s have" : " has"} no description yet; you can add it now or later.` : ""}`, "Publish")) return;
  S.busy = true; status();
  try {
    const images = await Promise.all(used.map(async (i) => ({ name: i.name, data: await b64(i.blob) })));
    const r = await api("/publish", { page: S.page, sha: S.sha, main: html, title: S.title !== S.title0 ? S.title : undefined, description: S.desc !== S.desc0 ? S.desc : undefined, images });
    S.sha = r.sha; S.saved = S.last; S.title0 = S.title; S.desc0 = S.desc;
    used.forEach((i) => { i.live = true; S.library.push(UP.slice(1) + i.name); });
    clearTimeout(draftT); await store("readwrite", (s) => s.delete(S.page));
    toast("Published. The website updates in about a minute.", 8000);
  } catch (e) { toast(e.message, 12000); }
  S.busy = false; status();
}
async function versions() {
  try {
    const { versions: v } = await api("/history?page=" + S.page), ul = el("ul", { className: "vers" });
    v.forEach((x, i) => ul.append(el("li", {}, el("div", {}, el("strong", { textContent: new Date(x.date).toLocaleString() }), el("div", { className: "muted", textContent: x.note })),
      i ? btn("Open", async () => { d.close(); if (dirty() && !await ask("Replace your changes?", "Opening an older version replaces the changes you haven't published.", "Open it")) return; openPage(S.page, x.ref); }, "btn ghost") : el("span", { className: "muted", textContent: "Live now" }))));
    const d = dialog("Older versions of this page", ul, el("div", { className: "row" }, btn("Close", () => d.close(), "btn ghost")));
  } catch (e) { toast(e.message, 9000); }
}
const label = (p) => p === "index.html" ? "Home" : p.replace(/\.html$/, "").replace(/^blog-/, "Blog: ").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/Seo aeo/, "SEO and AEO");
async function start() {
  const { pages, images } = await api("/images"); S.pages = pages; S.library = images;
  pages.sort((a, b) => (b === "index.html") - (a === "index.html") || a.startsWith("blog-") - b.startsWith("blog-") || a.localeCompare(b));
  $("#page").replaceChildren(...pages.map((p) => el("option", { value: p, textContent: label(p) })));
  $("#login").hidden = true; $("#app").hidden = false;
  if (!main) await openPage("index.html");
}
$("#loginForm").onsubmit = async (e) => {
  e.preventDefault(); $("#loginErr").textContent = ""; $("#loginBtn").disabled = true;
  try { S.token = ""; S.token = (await api("/login", { password: $("#pw").value })).token; sessionStorage.setItem("pb_edit", S.token); $("#pw").value = ""; await start(); }
  catch (x) { $("#loginErr").textContent = x.message; }
  $("#loginBtn").disabled = false;
};
$("#page").onchange = (e) => { const p = e.target.value; endText(); if (dirty()) toast("Your changes on the last page are kept as a draft."); setTimeout(() => openPage(p), dirty() ? 600 : 0); };
$("#undo").onclick = () => step(S.undo, S.redo); $("#redo").onclick = () => step(S.redo, S.undo);
$("#publish").onclick = publish; $("#histBtn").onclick = versions;
$("#logout").onclick = () => { sessionStorage.removeItem("pb_edit"); location.reload(); };
[["#desk", false], ["#phone", true]].forEach(([id, ph]) => { $(id).onclick = () => { $("#stage").classList.toggle("phone", ph); $("#desk").setAttribute("aria-pressed", !ph); $("#phone").setAttribute("aria-pressed", ph); }; });
addEventListener("beforeunload", (e) => { if (dirty()) e.preventDefault(); });
if (S.token) start().catch((e) => { $("#loginErr").textContent = e.message; });
})();
