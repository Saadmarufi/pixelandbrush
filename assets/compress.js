/* Pixel and Brush – free file compressor.
   Shrinks JPG, PNG, WebP and PDF files inside the visitor's browser.
   Files are never uploaded. Libraries are loaded only when a tool is used. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const V = "assets/vendor/";
const base = n => n.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "file";
const kb = b => b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
const pct = (a, b) => Math.round((1 - b / a) * 100);
const tick = () => new Promise(r => setTimeout(r, 0));

/* ---------- tabs ---------- */
const tabs = $$('[role="tab"]');
function show(id, focus){
  tabs.forEach(t => {
    const on = t.dataset.tab === id;
    t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
    $("#" + t.getAttribute("aria-controls")).hidden = !on;
    if(on && focus) t.focus();
  });
  history.replaceState(null, "", "#" + id);
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => show(t.dataset.tab));
  t.addEventListener("keydown", e => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if(d){ e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true); }
  });
});
const start = location.hash.slice(1);
if(tabs.some(t => t.dataset.tab === start)) show(start);

/* ---------- shared helpers ---------- */
function zone(panel, onFiles){
  const z = $(".cv-drop", panel), input = $("input[type=file]", panel);
  input.addEventListener("change", () => { if(input.files.length) onFiles([...input.files]); input.value = ""; });
  ["dragenter", "dragover"].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.remove("is-over"); }));
  z.addEventListener("drop", e => { if(e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]); });
}
function status(panel, msg, bad){ const s = $(".cv-status", panel); s.textContent = msg; s.classList.toggle("is-bad", !!bad); }
function dl(blob, name){
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function busy(btn, label, fn){
  const old = btn.textContent; btn.disabled = true; btn.textContent = label;
  try{ await fn(); } finally { btn.disabled = false; btn.textContent = old; }
}
function loadScript(src){
  return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
}
async function bitmap(file){
  try{ return await createImageBitmap(file, {imageOrientation: "from-image"}); }
  catch(e){
    const url = URL.createObjectURL(file);
    try{ const im = new Image(); im.src = url; await im.decode(); return im; } finally { URL.revokeObjectURL(url); }
  }
}
const W = b => b.width || b.naturalWidth, H = b => b.height || b.naturalHeight;
const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
function resultCard(out, {name, before, blob, url, thumb}){
  const saved = blob.size < before;
  const fig = document.createElement("figure");
  fig.innerHTML = `<img alt="" src="${thumb || url}"><figcaption><b></b><span class="cz-sizes">${kb(before)} → ${kb(saved ? blob.size : before)}</span><span class="cz-pill ${saved ? "" : "is-same"}">${saved ? "−" + pct(before, blob.size) + "%" : "Already small"}</span></figcaption><a class="hm-btn" download href="${url}">Download</a>`;
  $("b", fig).textContent = name; $("a", fig).download = name;
  out.appendChild(fig);
}

/* ---------- 1. Images: JPG, PNG, WebP ---------- */
{
  const panel = $("#p-img"), out = $(".cv-out", panel), go = $(".cv-go", panel), ul = $(".cv-list", panel);
  const isImg = f => /^image\/(jpeg|png|webp)$/.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name);
  const list = [];
  let upng = false, made = [];
  const levels = {light: {q: .85, png: 0}, balanced: {q: .72, png: 256}, strong: {q: .55, png: 96}};
  function clearOut(){ made.forEach(m => URL.revokeObjectURL(m.url)); made = []; out.innerHTML = ""; }
  function draw(){
    ul.innerHTML = "";
    list.forEach((it, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<img alt="" src="${it.url}"><span><b></b><small>${kb(it.file.size)}</small></span><button type="button" class="cv-mini" aria-label="Remove">✕</button>`;
      $("b", li).textContent = it.file.name; $("button", li).setAttribute("aria-label", "Remove " + it.file.name);
      $("button", li).addEventListener("click", () => { URL.revokeObjectURL(it.url); list.splice(i, 1); draw(); });
      ul.appendChild(li);
    });
    go.disabled = !list.length;
    const total = list.reduce((s, it) => s + it.file.size, 0);
    $(".cv-count", panel).textContent = list.length ? `${list.length} image${list.length > 1 ? "s" : ""} · ${kb(total)} in total` : "";
  }
  zone(panel, files => {
    const ok = files.filter(isImg);
    ok.forEach(f => list.push({file: f, url: URL.createObjectURL(f)}));
    status(panel, ok.length < files.length ? "Some files were skipped: only JPG, PNG and WebP images work here. Use the PDF tab for PDFs." : "", ok.length < files.length);
    clearOut(); draw();
  });
  $(".cv-clear", panel).addEventListener("click", () => { list.forEach(it => URL.revokeObjectURL(it.url)); list.length = 0; clearOut(); draw(); status(panel, ""); });
  draw();

  async function shrink(file, lv, maxW){
    const bm = await bitmap(file);
    const k = maxW ? Math.min(1, maxW / Math.max(W(bm), H(bm))) : 1;
    const w = Math.max(1, Math.round(W(bm) * k)), h = Math.max(1, Math.round(H(bm) * k));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", {willReadFrequently: true});
    const isPng = file.type === "image/png" || /\.png$/i.test(file.name);
    const isWebp = file.type === "image/webp" || /\.webp$/i.test(file.name);
    if(!isPng && !isWebp){ x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); }
    x.imageSmoothingQuality = "high"; x.drawImage(bm, 0, 0, w, h);
    if(bm.close) bm.close();
    if(isPng){
      if(!upng){ await loadScript(V + "upng.js"); upng = true; }
      const px = x.getImageData(0, 0, w, h).data;
      const buf = window.UPNG.encode([px.buffer], w, h, lv.png);
      return {blob: new Blob([buf], {type: "image/png"}), ext: "png"};
    }
    if(isWebp){
      const b = await toBlob(c, "image/webp", lv.q);
      if(b && b.type === "image/webp") return {blob: b, ext: "webp"};
    }
    return {blob: await toBlob(c, "image/jpeg", lv.q), ext: "jpg"};
  }

  go.addEventListener("click", () => busy(go, "Compressing…", async () => {
    clearOut();
    const lv = levels[$("#imgLevel").value], maxW = +$("#imgMax").value;
    let before = 0, after = 0, fails = 0;
    for(let i = 0; i < list.length; i++){
      const f = list[i].file;
      status(panel, `Compressing ${i + 1} of ${list.length}…`); await tick();
      try{
        let {blob, ext} = await shrink(f, lv, maxW);
        let name = `${base(f.name)}-compressed.${ext}`;
        if(!blob || (blob.size >= f.size && !maxW)){ blob = f; name = f.name; }
        const url = URL.createObjectURL(blob);
        made.push({blob, name, url});
        resultCard(out, {name, before: f.size, blob, url});
        before += f.size; after += Math.min(blob.size, f.size);
      }catch(e){ fails++; }
    }
    if(made.length > 1){
      const all = document.createElement("button"); all.type = "button"; all.className = "hm-btn blue cv-all"; all.textContent = `Download all ${made.length} images`;
      all.addEventListener("click", async () => { for(const m of made){ dl(m.blob, m.name); await new Promise(r => setTimeout(r, 350)); } });
      out.prepend(all);
    }
    if(!made.length){ status(panel, "Sorry, these images couldn't be read. They may be damaged.", true); return; }
    const saved = before - after;
    status(panel, (saved > 0 ? `Done: saved ${kb(saved)} (${pct(before, after)}% smaller).` : "Done: these images were already well compressed. Try Strong, or a smaller maximum size.") + (fails ? ` ${fails} file${fails > 1 ? "s" : ""} couldn't be read.` : ""), !!fails);
  }));
}

/* ---------- 2. PDF ---------- */
{
  const panel = $("#p-pdf"), out = $(".cv-out", panel), go = $(".cv-go", panel);
  let pdfFile = null, lib = null, lastUrl = null;
  const levels = {light: {s: 2, q: .75}, balanced: {s: 1.5, q: .62}, strong: {s: 1.1, q: .5}};
  function clearOut(){ if(lastUrl) URL.revokeObjectURL(lastUrl); lastUrl = null; out.innerHTML = ""; }
  zone(panel, files => {
    const f = files.find(f => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    if(!f){ status(panel, "Please choose a PDF file. Use the JPG & PNG tab for images.", true); return; }
    pdfFile = f; go.disabled = false; clearOut();
    $(".cv-count", panel).textContent = `${f.name} · ${kb(f.size)}`;
    status(panel, "");
  });
  $(".cv-clear", panel).addEventListener("click", () => { pdfFile = null; go.disabled = true; clearOut(); $(".cv-count", panel).textContent = ""; status(panel, ""); });
  go.disabled = true;
  go.addEventListener("click", () => busy(go, "Compressing…", async () => {
    clearOut();
    try{
      if(!lib){ lib = await import("./vendor/pdf.min.mjs"); lib.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.min.mjs", import.meta.url).href; }
      if(!window.jspdf) await loadScript(V + "jspdf.umd.min.js");
      const {jsPDF} = window.jspdf;
      const lv = levels[$("#pdfLevel").value];
      const src = await lib.getDocument({data: await pdfFile.arrayBuffer()}).promise;
      const n = src.numPages;
      let doc = null, thumb = null;
      for(let p = 1; p <= n; p++){
        status(panel, `Page ${p} of ${n}…`); await tick();
        const page = await src.getPage(p), vp1 = page.getViewport({scale: 1});
        // keep very large pages to a sane pixel count
        const scale = Math.min(lv.s, 3000 / Math.max(vp1.width, vp1.height)), vp = page.getViewport({scale});
        const c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
        await page.render({canvasContext: x, viewport: vp}).promise;
        const data = c.toDataURL("image/jpeg", lv.q);
        if(p === 1) thumb = data;
        const pw = vp1.width, ph = vp1.height, o = pw > ph ? "landscape" : "portrait";
        if(!doc) doc = new jsPDF({orientation: o, unit: "pt", format: [pw, ph], compress: true}); else doc.addPage([pw, ph], o);
        doc.addImage(data, "JPEG", 0, 0, pw, ph, undefined, "FAST");
        page.cleanup(); c.width = c.height = 0;
      }
      const blob = doc.output("blob");
      if(blob.size >= pdfFile.size){
        status(panel, `This PDF is already well compressed (${kb(pdfFile.size)}). Try Strong, or keep your original.`, true);
        return;
      }
      const name = `${base(pdfFile.name)}-compressed.pdf`;
      lastUrl = URL.createObjectURL(blob);
      resultCard(out, {name, before: pdfFile.size, blob, url: lastUrl, thumb});
      status(panel, `Done: ${n} page${n > 1 ? "s" : ""}, ${kb(pdfFile.size - blob.size)} saved (${pct(pdfFile.size, blob.size)}% smaller).`);
    }catch(e){
      status(panel, /password/i.test(e && e.name + e.message) ? "This PDF is password-protected. Remove the password and try again." : "Sorry, this PDF couldn't be compressed. It may be damaged or too large for this device.", true);
    }
  }));
}
