/* Pixi – the Pixel and Brush website assistant.
   Answers customer questions from the website's own content (assets/pixi-knowledge.json).
   If PIXI_AI_ENDPOINT is set (the Cloudflare Worker in /pixi-worker), questions go to the
   AI agent first, and the built-in knowledge base is the instant fallback. */
(() => {
"use strict";

// Set this to your deployed worker URL, e.g. "https://pixi.<your-subdomain>.workers.dev/chat".
// Leave empty to answer from the website knowledge base only.
const PIXI_AI_ENDPOINT = "";

const KB_URL = "assets/pixi-knowledge.json?v=20261130";
const WA = "https://wa.me/16135193706";
const MAX_HISTORY = 12;

let kb = null, open = false, busy = false;
const history = []; // {role:"user"|"assistant", content}

/* ---------- styles ---------- */
const css = document.createElement("link");
css.rel = "stylesheet"; css.href = "assets/pixi.css?v=20261207";
document.head.appendChild(css);

/* ---------- markup ---------- */
const root = document.createElement("div");
root.className = "pixi";
root.innerHTML = `
<button class="pixi-launch" type="button" aria-expanded="false" aria-controls="pixi-panel" aria-label="Ask Pixi, chat assistant">
  <span class="pixi-face" aria-hidden="true"><i></i><i></i></span>
  <span class="pixi-launch-text">Ask Pixi</span>
</button>
<div class="pixi-panel" id="pixi-panel" role="dialog" aria-modal="false" aria-labelledby="pixi-title" hidden>
  <div class="pixi-head">
    <span class="pixi-face" aria-hidden="true"><i></i><i></i></span>
    <div><p class="pixi-title" id="pixi-title">Pixi</p><p>Pixel and Brush assistant</p></div>
    <button class="pixi-close" type="button" aria-label="Close chat">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>
  <div class="pixi-log" role="log" aria-live="polite" aria-relevant="additions"></div>
  <div class="pixi-chips" role="group" aria-label="Suggested questions"></div>
  <form class="pixi-form" autocomplete="off">
    <label class="pixi-sr" for="pixi-input">Type your question</label>
    <input id="pixi-input" name="q" maxlength="500" placeholder="Ask about prices, services, hours…" required>
    <button type="submit" aria-label="Send">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
    </button>
  </form>
  <p class="pixi-note">Pixi answers from our website and can make mistakes. For a quote, <a href="${WA}" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
</div>`;
document.body.appendChild(root);

const $ = s => root.querySelector(s);
const launch = $(".pixi-launch"), panel = $(".pixi-panel"), log = $(".pixi-log"),
      form = $(".pixi-form"), input = $("#pixi-input"), chips = $(".pixi-chips");

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Our page links never show ".html": "pricing.html" and "https://pixelandbrush.com/pricing.html" become clean URLs.
const cleanUrl = u => u.replace(/^(https:\/\/pixelandbrush\.com\/|\/)?([a-z0-9-]+)\.html(?=[#?]|$)/i, (m, base, page) => (base || "/") + (page === "index" ? "" : page));
// Minimal, safe formatting: escape everything, then allow **bold**, links to our own site/WhatsApp/tel/mailto, and line breaks.
function format(text){
  let h = esc(text);
  h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/\[([^\]]+)\]\(((?:https:\/\/(?:pixelandbrush\.com|wa\.me)\/|tel:|mailto:|\/(?!\/)|[a-z0-9-]+\.html)[^)\s]*)\)/gi,
    (m, label, url) => `<a href="${cleanUrl(url)}"${/^https:\/\/wa\.me/.test(url) ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`);
  return h.replace(/\n/g, "<br>");
}

function addMsg(role, text, link){
  const el = document.createElement("div");
  el.className = "pixi-msg pixi-" + role;
  el.innerHTML = format(text) + (link ? `<a class="pixi-more" href="${esc(link.href)}">${esc(link.label)} →</a>` : "");
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function typing(on){
  let t = $(".pixi-typing");
  if(on && !t){ t = document.createElement("div"); t.className = "pixi-msg pixi-assistant pixi-typing"; t.innerHTML = '<span></span><span></span><span></span><span class="pixi-sr">Pixi is typing</span>'; log.appendChild(t); log.scrollTop = log.scrollHeight; }
  if(!on && t) t.remove();
}

function setChips(list){
  chips.innerHTML = list.map(c => `<button type="button">${esc(c)}</button>`).join("");
}

/* ---------- local knowledge matcher ---------- */
const STOP = new Set("a an and are as at be by can could do does for from have how i if in is it its me my of on or our please should so tell that the their them there this to us we what when where which who will with would you your yours about any get".split(" "));
const SYN = {cost:"price", costs:"price", pricing:"price", prices:"price", much:"price", fee:"price", fees:"price", charge:"price", cheap:"price", rate:"price", rates:"price", budget:"price",
  site:"website", sites:"website", websites:"website", webpage:"website", web:"website",
  shop:"store", ecommerce:"store", "e-commerce":"store", stores:"store", woo:"woocommerce", wp:"wordpress",
  rank:"seo", ranking:"seo", google:"seo", search:"seo", ai:"aeo", chatgpt:"aeo", gemini:"aeo", perplexity:"aeo",
  logos:"logo", branding:"brand", insta:"instagram", reels:"social", posts:"social",
  open:"hours", opening:"hours", time:"hours", phone:"contact", call:"contact", email:"contact", whatsapp:"contact",
  long:"timeline", weeks:"timeline", fast:"timeline", quickly:"timeline", take:"timeline"};
const norm = w => { w = w.toLowerCase().replace(/[^a-z0-9\-éè]/g, ""); if(SYN[w]) return SYN[w]; if(w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1); return SYN[w] || w; };
const tokens = s => String(s).split(/[\s/,.?!:;()'"]+/).map(norm).filter(w => w && !STOP.has(w));

let index = [];
function buildIndex(){
  index = kb.entries.map(e => {
    const qt = new Set(tokens(e.q)), kt = new Set((e.k || []).map(norm)), at = new Set(tokens(e.a));
    return {e, qt, kt, at};
  });
}
function localAnswer(question){
  const t = tokens(question);
  if(!t.length || !index.length) return null;
  let best = null, bestScore = 0;
  for(const it of index){
    let s = 0;
    for(const w of t){ if(it.qt.has(w)) s += 3; if(it.kt.has(w)) s += 2.5; else if(it.at.has(w)) s += 0.6; }
    s = s / Math.sqrt(t.length + it.qt.size * 0.5);
    if(s > bestScore){ bestScore = s; best = it.e; }
  }
  return bestScore >= 1.6 ? best : null;
}

const GREET = /^(hi|hello|hey|salam|salaam|bonjour|good (morning|afternoon|evening))\b/i;
const THANKS = /\b(thanks|thank you|merci|appreciate)\b/i;
const HUMAN = /\b(human|person|agent|real|someone|talk to|speak to|representative|owner)\b/i;

function linkFor(e){
  if(!e || !e.link) return null;
  const labels = {"pricing":"See pricing","contact":"Contact us","web-design":"Web design","seo-aeo":"SEO & AEO","social-media-content":"Social media content","logo-branding":"Logo & branding","illustration":"Illustration","website-maintenance":"Maintenance plans","service-areas":"Areas we serve","web-design-toronto":"Web design Toronto","web-design-montreal":"Web design Montreal","web-design-ontario":"Web design Ontario","about":"About us","blog":"Read the blog","website-planner":"Plan your website","#services":"Our services"};
  // Links in the knowledge base are page names without ".html" ("pricing", "#services").
  const href = "/" + e.link;
  return {href, label: labels[e.link] || "Learn more"};
}

function localReply(q){
  if(GREET.test(q.trim()) && q.trim().split(/\s+/).length <= 4) return {text:"Hi! I'm Pixi 👋 I can answer questions about Pixel and Brush: our services, prices, hours and how we work. What would you like to know?"};
  if(THANKS.test(q) && q.trim().split(/\s+/).length <= 6) return {text:"You're welcome! Anything else I can help with?"};
  if(HUMAN.test(q)) return {text:`Of course. You can reach the Pixel and Brush team directly:\n**Call:** [(613) 519-3706](tel:+16135193706)\n**WhatsApp:** [message us](${WA})\n**Email:** [sm@pixelandbrush.com](mailto:sm@pixelandbrush.com)\nWe're open Monday to Friday, 8 am to 6 pm.`};
  const hit = localAnswer(q);
  if(hit) return {text: hit.a, link: linkFor(hit)};
  return {text:`I'm not sure about that one. The team can help directly: [message us on WhatsApp](${WA}) or call [(613) 519-3706](tel:+16135193706), Monday to Friday, 8 am to 6 pm.`};
}

/* ---------- AI agent (optional) ---------- */
async function aiReply(){
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 25000);
  try{
    const r = await fetch(PIXI_AI_ENDPOINT, {method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({messages: history.slice(-MAX_HISTORY), page: location.pathname}), signal: ctl.signal});
    if(!r.ok) throw new Error("status " + r.status);
    const data = await r.json();
    if(!data || typeof data.reply !== "string" || !data.reply.trim()) throw new Error("empty");
    return {text: data.reply.trim()};
  } finally { clearTimeout(timer); }
}

/* ---------- conversation ---------- */
async function ask(q){
  q = q.trim().slice(0, 500);
  if(!q || busy) return;
  busy = true; input.value = "";
  if(chips.contains(document.activeElement)) input.focus();   // keep focus in the chat when a chip is removed
  chips.innerHTML = "";
  addMsg("user", q);
  if(window.pbTrack) window.pbTrack("pixi", q);
  history.push({role:"user", content:q});
  typing(true);
  let reply;
  try{
    if(PIXI_AI_ENDPOINT) reply = await aiReply();
  }catch(e){ reply = null; }
  if(!reply){
    await new Promise(r => setTimeout(r, 350));
    reply = localReply(q);
  }
  typing(false);
  addMsg("assistant", reply.text, reply.link);
  history.push({role:"assistant", content: reply.text});
  setChips(["Prices", "Talk to a person"]);
  busy = false;
  input.focus();
}

async function loadKb(){
  if(kb) return;
  try{ const r = await fetch(KB_URL); kb = await r.json(); buildIndex(); }
  catch(e){ kb = {entries:[]}; }
}

// On phones the panel is a bottom sheet: make it a real modal (rest of the page inert) and
// return focus to whatever opened it (the launcher, or the "Ask Pixi" button in the contact dock).
const sheet = matchMedia("(max-width:560px)");
let opener = null;
const setInert = on => { for(const el of document.body.children) if(el !== root && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) el.inert = on; };
function toggle(force, from){
  const was = open;
  open = force === undefined ? !open : force;
  if(open && !was) opener = from || (document.activeElement !== document.body ? document.activeElement : null);
  panel.hidden = !open;
  launch.setAttribute("aria-expanded", String(open));
  root.classList.toggle("is-open", open);
  const modal = open && sheet.matches;
  panel.setAttribute("aria-modal", String(modal));
  setInert(modal);
  if(open){
    loadKb();
    if(!log.children.length){
      addMsg("assistant", "Hi, I'm **Pixi**, the Pixel and Brush assistant. Ask me about websites, illustration, maintenance plans, prices or how to get started.");
      setChips(["How much is a website?", "What services do you offer?", "Your hours?", "Talk to a person"]);
    }
    setTimeout(() => input.focus(), 50);
  } else if(was){
    const back = opener && opener.isConnected && opener.offsetParent !== null ? opener : launch;
    (back.offsetParent !== null ? back : launch).focus();
    opener = null;
  }
}
window.PixiOpen = from => toggle(true, from);
// keep Tab inside the bottom sheet while it is modal
panel.addEventListener("keydown", e => {
  if(e.key !== "Tab" || panel.getAttribute("aria-modal") !== "true") return;
  const f = [...panel.querySelectorAll("button,input,a[href]")].filter(el => el.offsetParent !== null && !el.disabled);
  const first = f[0], last = f[f.length - 1];
  if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
});
sheet.addEventListener?.("change", () => { if(open){ const m = sheet.matches; panel.setAttribute("aria-modal", String(m)); setInert(m); } });

launch.addEventListener("click", () => toggle());
$(".pixi-close").addEventListener("click", () => toggle(false));
// Escape closes Pixi only when focus is inside it, so it does not also close the site menus
document.addEventListener("keydown", e => { if(e.key === "Escape" && open && root.contains(document.activeElement)){ e.stopPropagation(); toggle(false); } }, true);
form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });
chips.addEventListener("click", e => {
  const b = e.target.closest("button"); if(!b) return;
  const map = {"Prices":"How much does a website cost?", "Your hours?":"What are your business hours?", "Talk to a person":"I want to talk to a person"};
  ask(map[b.textContent] || b.textContent);
});
})();
