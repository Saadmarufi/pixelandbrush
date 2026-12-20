/* Pixel and Brush – homepage package builder.
   Customers pick a website, care and Google options, watch their
   "visibility score" grow, keep notes in a notepad, then download the
   notes or send them to us (emailed through formsubmit.co, like the planner). */
(() => {
const root = document.getElementById("pcBuilder"); if(!root) return;
const EMAIL = "sm@pixelandbrush.com";
const CC = "marufi.saad@gmail.com";
const FORM_URL = "https://formsubmit.co/ajax/" + EMAIL;
const WA_ID = "16135193706";
const STORE = "pb-package-notes-v1";
const $ = s => root.querySelector(s);
const $$ = s => [...root.querySelectorAll(s)];
const money = n => "$" + n.toLocaleString("en-CA");

/* every option: once = one-time CAD, month = monthly CAD, pts = visibility points */
const OPT = {
  site: {
    none:   {label:"No website yet", once:0, month:0, pts:0},
    one:    {label:"One-page website", once:199, month:0, pts:20, note:"hand-coded HTML, CSS & JavaScript"},
    static: {label:"Static website, up to 7 pages", once:299, month:0, pts:30, note:"hand-coded HTML, CSS & JavaScript"},
    wp:     {label:"WordPress website", once:0, month:150, pts:35, note:"no setup fee, 12-month minimum"},
    woo:    {label:"WooCommerce store", once:0, month:199, pts:35, note:"no setup fee, 12-month minimum"}
  },
  care: {label:"Hosting & care", once:0, month:99, pts:10},
  seo: {
    none:  {label:"No SEO for now", once:0, month:0, pts:0},
    local: {label:"Local SEO Starter", once:0, month:99, pts:30, note:"3-month minimum"},
    aeo:   {label:"SEO + AEO", once:0, month:149, pts:45, note:"from, 3-month minimum"}
  },
  extra: {
    logo:   {label:"Logo & branding", pts:10},
    social: {label:"Social media content", pts:10},
    gbp:    {label:"Google Business Profile setup", pts:10}
  }
};
const LEVELS = [
  [0,  "Invisible", "Customers can't find you yet. Pick a website to start."],
  [20, "On the map", "You have a home online. Now help Google find it."],
  [45, "Getting found", "Nice. Google can see you. Add SEO to climb the results."],
  [70, "Local favourite", "You'll show up when Ottawa searches for what you do."],
  [90, "Search superstar", "Google, Maps and AI assistants all know your name."]
];

function state(){
  const site = ($('input[name="pcSite"]:checked') || {}).value || "none";
  const seo = ($('input[name="pcSeo"]:checked') || {}).value || "none";
  const oneTime = site === "one" || site === "static";
  const careBox = $("#pcCare");
  careBox.disabled = !oneTime;
  if(!oneTime) careBox.checked = false;
  $("#pcCareWrap").classList.toggle("is-off", !oneTime);
  const care = careBox.checked;
  const extras = $$('input[name="pcExtra"]:checked').map(i => i.value);
  return {site, seo, care, extras};
}
function totals(s){
  const site = OPT.site[s.site], seo = OPT.seo[s.seo];
  const once = site.once;
  const month = site.month + seo.month + (s.care ? OPT.care.month : 0);
  let pts = site.pts + seo.pts + (s.care ? OPT.care.pts : 0) + s.extras.length * 10;
  pts = Math.min(100, pts);
  return {once, month, year: once + month * 12, pts};
}
function lines(s, t){
  const out = [];
  const site = OPT.site[s.site];
  if(s.site !== "none") out.push(`${site.label}: ${site.once ? money(site.once) + " one-time" : money(site.month) + "/month"}${site.note ? " (" + site.note + ")" : ""}`);
  if(s.care) out.push(`${OPT.care.label}: ${money(OPT.care.month)}/month`);
  if(s.seo !== "none"){ const o = OPT.seo[s.seo]; out.push(`${o.label}: ${money(o.month)}/month (${o.note})`); }
  s.extras.forEach(e => out.push(`${OPT.extra[e].label}: custom quote`));
  return out;
}
let lastLevel = -1;
function render(){
  const s = state(), t = totals(s);
  $$(".pc-opt").forEach(l => l.classList.toggle("is-on", l.querySelector("input").checked));
  $("#pcOnce").textContent = money(t.once);
  $("#pcMonth").textContent = money(t.month);
  $("#pcYear").textContent = money(t.year);
  const lvl = LEVELS.reduce((a, l, i) => t.pts >= l[0] ? i : a, 0);
  $("#pcBar").style.width = t.pts + "%";
  $("#pcScore").textContent = t.pts;
  $("#pcLevel").textContent = LEVELS[lvl][1];
  $("#pcTip").textContent = LEVELS[lvl][2];
  if(lvl > lastLevel && lastLevel !== -1){
    const m = $("#pcMeter"); m.classList.remove("pc-pop"); void m.offsetWidth; m.classList.add("pc-pop");
  }
  lastLevel = lvl;
  const l = lines(s, t);
  $("#pcPicked").innerHTML = l.length
    ? l.map(x => `<li>${x.replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</li>`).join("")
    : `<li class="pc-empty">Nothing picked yet. Tap options on the left.</li>`;
  $("#pcPadTotals").textContent = l.length
    ? `Today ${money(t.once)} · Monthly ${money(t.month)} · First year ${money(t.year)}`
    : "";
}
function noteText(){
  const s = state(), t = totals(s), l = lines(s, t);
  const d = new Date().toLocaleDateString("en-CA", {year:"numeric", month:"long", day:"numeric"});
  return [
    "MY PIXEL AND BRUSH PACKAGE",
    d, "",
    ...(l.length ? l.map(x => "- " + x) : ["- Nothing picked yet"]), "",
    `Pay today: ${money(t.once)}`,
    `Monthly: ${money(t.month)}`,
    `First-year total: ${money(t.year)}`,
    `Visibility score: ${t.pts}/100`,
    "", "MY NOTES", ($("#pcNotes").value.trim() || "(no notes)"), "",
    "Prices in CAD, before tax. Custom design and later changes are quoted separately.",
    "Pixel and Brush · (613) 519-3706 · sm@pixelandbrush.com · pixelandbrush.com"
  ].join("\n");
}

/* notes are kept only in this browser */
try{ const v = localStorage.getItem(STORE); if(v) $("#pcNotes").value = v; }catch(e){}
$("#pcNotes").addEventListener("input", () => { try{ localStorage.setItem(STORE, $("#pcNotes").value); }catch(e){} });

root.addEventListener("change", render);
render();

$("#pcDownload").addEventListener("click", () => {
  const blob = new Blob([noteText()], {type:"text/plain;charset=utf-8"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "pixel-and-brush-package.txt";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});

const sendBox = $("#pcSendBox");
$("#pcOpenSend").addEventListener("click", () => {
  sendBox.hidden = false; $("#pcOpenSend").setAttribute("aria-expanded", "true");
  $("#pcBiz").focus();
});
$("#pcSendForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, msg = $("#pcMsg");
  const fields = ["pcBiz","pcAbout","pcEmail","pcPhone"].map(id => $("#" + id));
  let bad = null;
  fields.forEach(el => {
    let ok = el.value.trim().length > 1;
    if(el.id === "pcEmail") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
    if(el.id === "pcPhone") ok = el.value.replace(/\D/g, "").length >= 10;
    el.setAttribute("aria-invalid", ok ? "false" : "true");
    if(!ok && !bad) bad = el;
  });
  if(bad){ msg.textContent = "Please fill in all four fields (a valid email and a 10-digit phone number)."; bad.focus(); return; }
  const btn = $("#pcSendBtn"), label = btn.textContent;
  btn.disabled = true; btn.textContent = "Sending…"; msg.textContent = "";
  const s = state(), t = totals(s);
  const fd = new FormData();
  fd.append("_subject", `Package builder: ${$("#pcBiz").value.trim()}`);
  fd.append("_cc", CC); fd.append("_captcha", "false"); fd.append("_template", "table");
  fd.append("_replyto", $("#pcEmail").value.trim());
  fd.append("Business name", $("#pcBiz").value.trim());
  fd.append("What the business does", $("#pcAbout").value.trim());
  fd.append("Email", $("#pcEmail").value.trim());
  fd.append("Phone", $("#pcPhone").value.trim());
  fd.append("Package", lines(s, t).join(" | ") || "Nothing picked");
  fd.append("Pay today", money(t.once)); fd.append("Monthly", money(t.month)); fd.append("First year", money(t.year));
  fd.append("Notes", $("#pcNotes").value.trim() || "(no notes)");
  let ok = false;
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 20000);
  try{
    const res = await fetch(FORM_URL, {method:"POST", body:fd, headers:{Accept:"application/json"}, signal:ctl.signal});
    const j = await res.json().catch(() => ({}));
    ok = res.ok && String(j.success) === "true";
  }catch(err){ ok = false; } finally { clearTimeout(timer); }
  btn.disabled = false; btn.textContent = label;
  const wa = `https://wa.me/${WA_ID}?text=${encodeURIComponent(noteText() + "\n\nBusiness: " + $("#pcBiz").value.trim() + "\nPhone: " + $("#pcPhone").value.trim())}`;
  if(ok){
    f.reset();
    msg.innerHTML = `Sent! We'll reply within one business day. In a hurry? <a href="${wa}" target="_blank" rel="noopener">Send it on WhatsApp too</a>.`;
  }else{
    msg.innerHTML = `We couldn't send it just now. <a href="${wa}" target="_blank" rel="noopener">Send it on WhatsApp</a> or email <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
  }
});
})();
