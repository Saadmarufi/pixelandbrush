/* Pixel and Brush site analytics.
   Records page visits, time on page, scroll depth, clicks, Pixi questions and form sends,
   and sends them to the analytics worker (analytics-worker/). Results: /analytics.html.
   It never records what people type into contact forms, and stores no IP address. */
(function(){
"use strict";
// Address of the deployed worker, e.g. "https://pb-analytics.<you>.workers.dev". Empty = tracking off.
var ENDPOINT = "https://pb-analytics.marufi-saad.workers.dev";
if(!ENDPOINT || window.__pbTrack) return;
if(/^\/analytics(\.html)?$/.test(location.pathname)) return;           // don't count the dashboard
try{ if(localStorage.getItem("pb_notrack") === "1") return; }catch(e){}  // the owner's own browser

var IDLE = 30 * 60 * 1000;
function rid(){ return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g,"").slice(0,24); }
function store(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }

var visitor = store("pb_v") || rid(); store("pb_v", visitor);
var last = +store("pb_last") || 0, session = store("pb_s");
if(!session || Date.now() - last > IDLE) session = rid();
store("pb_s", session);
function touch(){ store("pb_last", String(Date.now())); }
touch();

var qs = new URLSearchParams(location.search);
var path = location.pathname + (qs.get("utm_source") ? "" : location.search);
var ctx = {
  ref: document.referrer || "",
  us: qs.get("utm_source"), um: qs.get("utm_medium"), uc: qs.get("utm_campaign"), ut: qs.get("utm_term") || qs.get("utm_content"),
  sc: screen.width + "x" + screen.height, lg: navigator.language
};

var queue = [], timer = null;
function send(beacon){
  if(!queue.length) return;
  var body = JSON.stringify({v: visitor, s: session, c: ctx, e: queue.splice(0, 40)});
  var url = ENDPOINT.replace(/\/$/, "") + "/e";
  if(beacon && navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], {type: "text/plain"}))) return;
  try{ fetch(url, {method: "POST", body: body, keepalive: true, mode: "cors", headers: {"Content-Type": "text/plain"}}).catch(function(){}); }catch(e){}
}
function track(type, data){
  var e = {t: type, ts: Date.now(), p: path};
  for(var k in data) e[k] = data[k];
  queue.push(e); touch();
  clearTimeout(timer); timer = setTimeout(send, 1500);
}
window.__pbTrack = track;

/* page view (or a broken link that landed on the 404 page) */
var notFound = /not found/i.test(document.title) || !!document.querySelector('meta[name="pb-404"]');
track(notFound ? "notfound" : "pageview", {ti: document.title});
send();

/* time on page and how far down people scrolled */
var shown = Date.now(), visible = 0, maxScroll = 0, left = false;
function scrollPct(){
  var h = document.documentElement.scrollHeight - innerHeight;
  var p = h > 0 ? Math.round(scrollY / h * 100) : 100;
  if(p > maxScroll) maxScroll = Math.min(100, p);
}
addEventListener("scroll", scrollPct, {passive: true}); scrollPct();
document.addEventListener("visibilitychange", function(){
  if(document.visibilityState === "hidden"){ visible += Date.now() - shown; leave(); }
  else { shown = Date.now(); left = false; }
});
addEventListener("pagehide", leave);
function leave(){
  if(left) return; left = true;
  if(document.visibilityState !== "hidden") visible += Date.now() - shown;
  track("leave", {sec: Math.round(visible / 1000), sd: maxScroll});
  visible = 0; shown = Date.now();
  send(true);
}

/* clicks on links and buttons */
function labelOf(el){
  var t = (el.getAttribute("aria-label") || el.innerText || el.value || el.title || el.alt || "").replace(/\s+/g, " ").trim();
  if(!t){ var img = el.querySelector("img[alt]"); if(img) t = img.alt; }
  return t.slice(0, 120) || el.tagName.toLowerCase();
}
document.addEventListener("click", function(ev){
  var el = ev.target.closest && ev.target.closest("a,button,summary,[role=button],input[type=submit],input[type=button]");
  if(!el) return;
  var href = el.tagName === "A" ? (el.getAttribute("href") || "") : "";
  var target = href ? (/^(tel:|mailto:|https?:)/.test(href) ? href : new URL(href, location.href).pathname + (href.indexOf("#") > -1 ? href.slice(href.indexOf("#")) : ""))
    : el.tagName === "SUMMARY" ? "faq" : "button";
  var where = el.closest("header,nav,footer,main section[id],main section,aside,form,.pixi-panel");
  var area = where ? (where.id || where.getAttribute("aria-label") || where.tagName.toLowerCase()) : "";
  track("click", {l: labelOf(el) + (area ? " · " + area : ""), g: target});
}, true);

/* form sends (only which form, never what was typed) */
document.addEventListener("submit", function(ev){
  var f = ev.target;
  if(f.closest && f.closest(".pixi-panel")) return;         // Pixi questions are recorded separately
  var search = f.querySelector('input[type=search],input[name=q],input[name=s],input[name=search]');
  if(search && search.value.trim()) track("search", {l: search.value.trim().slice(0, 200)});
  else track("form", {l: f.id || f.getAttribute("name") || f.getAttribute("aria-label") || "form"});
}, true);

/* Pixi chat questions: assets/pixi.js calls window.pbTrack("pixi", question) */
window.pbTrack = function(type, text){ if(type === "pixi" && text) track("pixi", {l: String(text).slice(0, 300)}); };
})();
