/* Pixel and Brush – homepage package builder.
   Customers pick a website, maintenance and artwork, watch their
   "website readiness" grow, keep notes in a notepad, then download the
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

/* every option: once = one-time CAD, month = monthly CAD, pts = readiness points */
const OPT = {
  site: {
    none:   {label:"Existing website", once:0, month:0, pts:0},
    one:    {label:"One-page website", once:199, month:0, pts:35, note:"hand-coded HTML, CSS & JavaScript"},
    static: {label:"Static website, up to 7 pages", once:299, month:0, pts:35, note:"hand-coded HTML, CSS & JavaScript"},
    wp:     {label:"WordPress website", once:0, month:150, pts:60, note:"no setup fee, 12-month minimum"},
    woo:    {label:"WooCommerce store", once:0, month:199, pts:60, note:"no setup fee, 12-month minimum"}
  },
  care: {
    none:  {label:"No maintenance for now", once:0, month:0, pts:0},
    care:  {label:"Hosting & care", once:0, month:99, pts:25},
    quote: {label:"Maintenance for my current website", once:0, month:0, pts:25}
  },
  extra: {
    mascot: {label:"Mascot or character", pts:10},
    icons:  {label:"Icon set", pts:10},
    scene:  {label:"Scene, diagram or pattern", pts:10},
    logo:   {label:"Logo & branding", pts:10}
  }
};
const LEVELS = [
  [0,  "Blank canvas", "Pick a website, or choose a plan for the one you have."],
  [10, "First strokes", "Good start. Maintenance keeps a website safe and current."],
  [35, "Taking shape", "Add maintenance or artwork to finish the picture."],
  [60, "Looking good", "A website that is looked after. Artwork makes it yours."],
  [90, "Masterpiece", "A cared-for website with artwork nobody else has."]
];

function state(){
  const site = ($('input[name="pcSite"]:checked') || {}).value || "none";
  const managed = site === "wp" || site === "woo";
  const off = {none: managed, care: managed || site === "none", quote: site !== "none"};
  $$('input[name="pcCare"]').forEach(i => { i.disabled = off[i.value]; });
  if($('input[name="pcCare"]:checked').disabled || managed) $('input[name="pcCare"][value="none"]').checked = true;
  $("#pcCareNote").hidden = !managed;
  const care = ($('input[name="pcCare"]:checked') || {}).value || "none";
  const extras = $$('input[name="pcExtra"]:checked').map(i => i.value);
  return {site, care, extras};
}
function totals(s){
  const site = OPT.site[s.site], care = OPT.care[s.care];
  const once = site.once;
  const month = site.month + care.month;
  let pts = site.pts + care.pts + s.extras.length * 10;
  pts = Math.min(100, pts);
  return {once, month, year: once + month * 12, pts};
}
function lines(s, t){
  const out = [];
  const site = OPT.site[s.site];
  if(s.site !== "none") out.push(`${site.label}: ${site.once ? money(site.once) + " one-time" : money(site.month) + "/month"}${site.note ? " (" + site.note + ")" : ""}`);
  if(s.care !== "none") out.push(`${OPT.care[s.care].label}: ${s.care === "quote" ? "custom quote" : money(OPT.care[s.care].month) + "/month"}`);
  s.extras.forEach(e => out.push(`${OPT.extra[e].label}: ${e === "logo" && s.site !== "none" ? "logo free with your website" : "custom quote"}`));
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
    `Website readiness: ${t.pts}/100`,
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
