/* Pixel and Brush cookie choice.
   Nothing that measures visits runs until the visitor taps "Allow".
   Allow     -> loads Google Analytics and our own visit counter (assets/track.js)
   No thanks -> loads neither, and removes their cookies and ids if they were set before
   "Cookie settings" links (data-cookie-settings) open the choice again. */
(function(){
"use strict";
var GA = "G-BG3BMEM7LQ", KEY = "pb_consent", TRACK = "/assets/track.js?v=20261220";
if(/^\/(admin|analytics)/.test(location.pathname)) return;

function read(){ try{ return JSON.parse(localStorage.getItem(KEY) || "null"); }catch(e){ return null; } }
function save(v){ try{ localStorage.setItem(KEY, JSON.stringify({choice: v, date: new Date().toISOString()})); }catch(e){} }
function load(src){ var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }

var running = false;
function start(){
  if(running) return; running = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  // Visit counts only: no advertising or cross-site personalisation features.
  window.gtag("config", GA, {allow_google_signals: false, allow_ad_personalization_signals: false});
  load("https://www.googletagmanager.com/gtag/js?id=" + GA);
  load(TRACK);
}
function clear(){
  window["ga-disable-" + GA] = true;
  document.cookie.split(";").forEach(function(c){
    var n = c.split("=")[0].trim();
    if(!/^_ga/.test(n)) return;
    var h = location.hostname.replace(/^www\./, "");
    ["", "; domain=" + h, "; domain=." + h].forEach(function(d){ document.cookie = n + "=; Max-Age=0; path=/" + d; });
  });
  try{ ["pb_v", "pb_s", "pb_last"].forEach(function(k){ localStorage.removeItem(k); }); }catch(e){}
}

var CSS = ".pbc{position:fixed;left:24px;bottom:24px;z-index:9998;width:min(420px,calc(100vw - 48px));box-sizing:border-box;background:#fff;color:#0E2533;border:1px solid rgba(14,37,51,.18);border-radius:12px;box-shadow:0 12px 40px rgba(14,37,51,.18);padding:20px;font:400 16px/24px Poppins,system-ui,sans-serif}"
+ ".pbc h2{margin:0 0 6px;font:600 18px/26px Poppins,system-ui,sans-serif;letter-spacing:0;color:#0E2533}.pbc p{margin:0;color:#4B5B67;font-size:15px;line-height:23px}"
+ ".pbc a{color:#0E2533;text-decoration:underline;text-underline-offset:3px}.pbc div{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}"
+ ".pbc button{min-height:44px;border-radius:6px;border:1px solid #0E2533;background:#fff;color:#0E2533;font:600 16px/24px Poppins,system-ui,sans-serif;cursor:pointer}.pbc button:hover{background:#FFF4E0}"
+ ".pbc button:focus-visible,.pbc a:focus-visible{outline:2px solid #B86E00;outline-offset:2px}"
+ "@media (max-width:760px){.pbc{left:12px;bottom:calc(84px + env(safe-area-inset-bottom));width:calc(100vw - 24px);padding:16px}}@media print{.pbc{display:none}}";

function ask(focus){
  if(document.querySelector(".pbc")) return;
  if(!document.getElementById("pbc-css")){ var st = document.createElement("style"); st.id = "pbc-css"; st.textContent = CSS; document.head.appendChild(st); }
  var b = document.createElement("section");
  b.className = "pbc"; b.setAttribute("aria-label", "Cookie choice");
  b.innerHTML = '<h2>Can we count your visit?</h2><p>With your OK, we use Google Analytics and our own counter to see which pages and contact buttons people use. The site works the same either way. <a href="/privacy#cookies">Privacy policy</a></p><div><button type="button" data-c="no">No thanks</button><button type="button" data-c="yes">Allow</button></div>';
  b.addEventListener("click", function(e){
    var c = e.target.getAttribute && e.target.getAttribute("data-c"); if(!c) return;
    var was = running; save(c); b.remove();
    if(c === "yes") start(); else { clear(); if(was) location.reload(); }
  });
  document.body.appendChild(b);
  if(focus) b.querySelector("button").focus();
}

// Contact taps, sent to Google Analytics only after "Allow". In GA4, mark these three as key events.
document.addEventListener("click", function(e){
  if(!running) return;
  var a = e.target.closest && e.target.closest("a[href]"); if(!a) return;
  var h = a.getAttribute("href");
  var n = /^tel:/.test(h) ? "call_click" : /^https:\/\/wa\.me\//.test(h) ? "whatsapp_click" : /^mailto:/.test(h) ? "email_click" : "";
  if(n) window.gtag("event", n, {page_path: location.pathname, transport_type: "beacon"});
});

document.addEventListener("click", function(e){
  var t = e.target.closest && e.target.closest("[data-cookie-settings]");
  if(t){ e.preventDefault(); ask(true); }
});

var saved = read();
if(saved && saved.choice === "yes") start();
else if(saved && saved.choice === "no") clear();
else if(navigator.globalPrivacyControl) clear();      // the browser already says "don't track"
else { clear(); ask(false); }
})();
