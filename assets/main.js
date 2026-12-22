/* Pixel and Brush – shared site script */
// Visitors arriving on an old ".html" address see the clean one ("/pricing.html" becomes "/pricing").
if (/\.html$/.test(location.pathname) && location.protocol === "https:") history.replaceState(history.state, "", location.pathname.replace(/(index)?\.html$/, "") + location.search + location.hash);
const PHONE = "+16135193706";               // Call now
const PHONE_DISPLAY = "(613) 519-3706";
const WHATSAPP_ID = "16135193706";        // WhatsApp number in international format, digits only (wa.me needs a phone number).
const HANDLE = "(613) 519-3706";
const waURL = t => "https://wa.me/" + WHATSAPP_ID + (t ? "?text=" + encodeURIComponent(t) : "");
const $ = s => document.querySelector(s);

const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

// sticky header state
const hdr = $("#top");
if (hdr) { const f = () => hdr.classList.toggle("scrolled", scrollY > 20); addEventListener("scroll", f, {passive:true}); f(); }

// mobile menu (focus moves into the menu and Tab cycles between the button and the menu while open)
const menuBtn = $("#menuBtn"), links = $("#links");
const menuItems = () => links ? [...links.querySelectorAll("a,button")].filter(el => el.offsetParent !== null) : [];
const setMenu = (open, focusFirst) => {
  if (!menuBtn || !links) return;
  links.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  if (open && focusFirst) menuItems()[0]?.focus();
};
if (menuBtn && links) {
  // the menu ends in one clear action (shown only in the mobile menu)
  if (!links.querySelector(".menu-cta")) {
    const cta = document.createElement("a");
    cta.className = "btn btn-grad menu-cta"; cta.href = "/contact#quote"; cta.textContent = "Get a free quote";
    links.appendChild(cta);
  }
  menuBtn.addEventListener("click", e => setMenu(!links.classList.contains("open"), e.detail === 0));
  menuBtn.addEventListener("keydown", e => {
    if (e.key === "Tab" && !e.shiftKey && links.classList.contains("open")) { e.preventDefault(); menuItems()[0]?.focus(); }
  });
  links.addEventListener("keydown", e => {
    if (e.key !== "Tab" || !links.classList.contains("open")) return;
    const f = menuItems(), first = f[0], last = f[f.length - 1];
    if ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) { e.preventDefault(); menuBtn.focus(); }
  });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("resize", () => { if (innerWidth > 960 && links.classList.contains("open")) setMenu(false); }, {passive:true});
}
// dropdowns (desktop: disclosure button + hover; mobile: accordion)
const dds = [...document.querySelectorAll(".dd")];
const setDD = (d, open) => { d.classList.toggle("open", open); const b = d.querySelector(":scope > button"); if (b) b.setAttribute("aria-expanded", open); };
dds.forEach(d => {
  const b = d.querySelector(":scope > button"); if (!b) return;
  b.addEventListener("click", () => { const o = !d.classList.contains("open"); dds.forEach(x => x !== d && setDD(x, false)); setDD(d, o); d.classList.remove("dismissed"); });
  // close when keyboard focus leaves the menu (desktop only: on mobile it is an in-flow accordion)
  d.addEventListener("focusout", e => { if (innerWidth > 960 && e.relatedTarget && !d.contains(e.relatedTarget)) setDD(d, false); });
  d.addEventListener("mouseleave", () => d.classList.remove("dismissed"));
});
document.addEventListener("click", e => {
  dds.forEach(d => { if (d.classList.contains("open") && !d.contains(e.target)) setDD(d, false); });
  if (links && links.classList.contains("open") && !links.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  // a menu shown only because the pointer rests on it can be dismissed too
  dds.filter(d => d.matches(":hover")).forEach(d => d.classList.add("dismissed"));
  const openDD = dds.find(d => d.classList.contains("open"));
  if (openDD) { setDD(openDD, false); openDD.querySelector(":scope > button")?.focus(); return; }
  if (links && links.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
});

// cursor glow
if (matchMedia("(hover:hover)").matches) document.querySelectorAll(".card").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", (e.clientX - r.left) + "px");
  c.style.setProperty("--my", (e.clientY - r.top) + "px");
}));

// scroll reveal – only for elements that start below the fold
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); e.target.classList.remove("pre"); io.unobserve(e.target); }
  }), {threshold:.12});
  document.querySelectorAll(".reveal").forEach((el, i) => {
    if (el.getBoundingClientRect().top > innerHeight) {
      el.classList.add("pre"); el.style.transitionDelay = ((i % 4) * 80) + "ms"; io.observe(el);
    }
  });
}

// AEO typing demo
const typed = $("#typed");
if (typed) {
  const answer = typed.dataset.text || "";
  if (reduce || !("IntersectionObserver" in window)) typed.textContent = answer;
  else new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect(); let i = 0;
    const tick = () => { typed.textContent = answer.slice(0, ++i); if (i < answer.length) setTimeout(tick, 26); }; tick();
  }).observe(typed);
}

// wide tables that scroll sideways can be scrolled from the keyboard
const markScrollers = () => document.querySelectorAll(".post-body table").forEach(t => {
  if (t.scrollWidth > t.clientWidth + 1) t.setAttribute("tabindex", "0"); else t.removeAttribute("tabindex");
});
markScrollers(); addEventListener("resize", markScrollers, {passive:true});

// copy buttons
document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => {
  const val = btn.dataset.copy, label = btn.textContent;
  const done = () => { btn.textContent = "Copied"; setTimeout(() => btn.textContent = label, 1800); };
  const sel = () => { const t = btn.parentElement.querySelector("strong"); if (!t) return;
    const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  try { navigator.clipboard.writeText(val).then(done, sel); } catch (e) { sel(); }
}));

// WhatsApp enquiry form
const form = $("#waForm");
if (form) form.addEventListener("submit", e => {
  e.preventDefault();
  const note = $("#note"), nameEl = $("#name");
  const name = nameEl.value.trim();
  if (!name) {
    note.textContent = "Please add your name so we know who we're talking to.";
    nameEl.setAttribute("aria-invalid", "true");
    nameEl.addEventListener("input", () => nameEl.removeAttribute("aria-invalid"), {once:true});
    nameEl.focus(); return;
  }
  nameEl.removeAttribute("aria-invalid");
  const svcs = [...form.querySelectorAll(".svc-pick input:checked")].map(i => i.value);
  const biz = ($("#biz") || {}).value?.trim() || "";
  const msg = ($("#msg") || {}).value?.trim() || "";
  const text = `Hi Pixel and Brush! I'm ${name}${biz ? " from " + biz : ""}.\nInterested in: ${svcs.join(", ") || "not sure yet"}.${msg ? "\n\n" + msg : ""}`;
  const a = document.createElement("a"); a.href = waURL(text); a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
  note.textContent = `WhatsApp should open with your message ready. If it doesn't, WhatsApp or call us at ${PHONE_DISPLAY}, or email sm@pixelandbrush.com.`;
});

// blog index: topic filter + search
const blogItems = [...document.querySelectorAll(".blog-list [data-cat]")];
if (blogItems.length) {
  const chipsF = [...document.querySelectorAll(".chip-f")], q = $("#blogQ"), empty = $("#blogEmpty"), live = $("#blogCount");
  let cat = "all";
  const apply = () => {
    const term = (q && q.value || "").trim().toLowerCase();
    let shown = 0;
    blogItems.forEach(el => {
      const ok = (cat === "all" || el.dataset.cat === cat) && (!term || el.textContent.toLowerCase().includes(term));
      el.hidden = !ok; if (ok) { shown++; el.classList.remove("pre"); el.classList.add("in"); }
    });
    if (empty) empty.hidden = shown > 0;
    const g = document.querySelector(".post-grid-3"); if (g) g.classList.toggle("is-filtered", cat !== "all" || !!term);
    if (live) live.textContent = shown + (shown === 1 ? " article" : " articles") + " shown";
  };
  chipsF.forEach(c => c.addEventListener("click", () => {
    cat = c.dataset.filter; chipsF.forEach(x => x.setAttribute("aria-pressed", x === c)); apply();
  }));
  if (q) q.addEventListener("input", apply);
}

// one consolidated contact dock on phones/tablets (replaces the floating Call, WhatsApp and Pixi buttons ≤960px)
(() => {
  const dock = document.createElement("nav");
  dock.className = "dock"; dock.setAttribute("aria-label", "Quick contact");
  dock.innerHTML =
    '<a class="dock-btn" href="tel:' + PHONE + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Call</a>' +
    '<a class="dock-btn dock-primary" href="' + waURL() + '" target="_blank" rel="noopener"><svg class="wa-ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#wa"/></svg>WhatsApp</a>' +
    '<button class="dock-btn" type="button" data-open-pixi><span class="pixi-face" aria-hidden="true"><i></i><i></i></span>Ask Pixi</button>';
  document.body.appendChild(dock);
  document.body.classList.add("has-dock");
  dock.querySelector("[data-open-pixi]").addEventListener("click", e => {
    if (window.PixiOpen) window.PixiOpen(e.currentTarget);
    else { const l = document.querySelector(".pixi-launch"); if (l) l.click(); else location.href = "/contact"; }
  });
  // a page without the #wa symbol still gets a WhatsApp glyph
  if (!document.getElementById("wa")) dock.querySelector(".wa-ic").outerHTML = "";
  const hero = document.querySelector(".hero, .hm-hero, .phero, .post-head");
  if (!hero || !("IntersectionObserver" in window)) { dock.classList.add("show"); return; }
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) { dock.classList.add("show"); o.disconnect(); }
  }).observe(hero);
})();

// ---------- sliders and scrolling text added with the website editor (/admin/edit) ----------
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".pbx-slider").forEach(s => {
  const track = s.querySelector(".pbx-track"), n = track ? track.children.length : 0;
  if (n < 2) return;
  const ctl = document.createElement("div"); ctl.className = "pbx-ctl";
  ctl.innerHTML = '<button type="button" aria-label="Previous slide">&#8592;</button><span></span><button type="button" aria-label="Next slide">&#8594;</button>';
  const [prev, next] = ctl.querySelectorAll("button"), num = ctl.querySelector("span");
  const at = () => Math.round(track.scrollLeft / track.clientWidth);
  const show = () => { num.textContent = (at() + 1) + " / " + n; };
  const go = i => track.scrollTo({left: ((i + n) % n) * track.clientWidth, behavior: calm ? "auto" : "smooth"});
  prev.onclick = () => { stop(); go(at() - 1); }; next.onclick = () => { stop(); go(at() + 1); };
  track.addEventListener("scroll", show, {passive: true}); show();
  s.appendChild(ctl);
  const secs = Number(s.dataset.autoplay) || 0;
  let playing = secs > 0 && !calm, hold = false, pause;
  const label = () => { pause.textContent = playing ? "Pause" : "Play"; };
  function stop(){ playing = false; if (pause) label(); }
  if (playing) {
    pause = document.createElement("button"); pause.type = "button"; pause.style.padding = "0 16px";
    pause.onclick = () => { playing = !playing; label(); }; label(); ctl.appendChild(pause);
    s.addEventListener("mouseenter", () => hold = true); s.addEventListener("mouseleave", () => hold = false);
    s.addEventListener("focusin", () => hold = true); s.addEventListener("focusout", () => hold = false);
    track.addEventListener("touchstart", stop, {passive: true});
    setInterval(() => { if (playing && !hold && !document.hidden) go(at() + 1); }, Math.max(3, secs) * 1000);
  }
});
document.querySelectorAll(".pbx-marquee").forEach(m => {
  const p = m.querySelector("p"); if (!p) return;
  if (calm) { m.style.whiteSpace = "normal"; return; }
  const w = p.offsetWidth; if (!w) return;
  for (let i = 0; i < Math.ceil(m.clientWidth / w); i++) { const c = p.cloneNode(true); c.setAttribute("aria-hidden", "true"); m.appendChild(c); }
  m.style.setProperty("--pbx-t", Math.max(8, w / 70) + "s"); m.classList.add("go");
  m.addEventListener("click", () => m.classList.toggle("stop"));
});
