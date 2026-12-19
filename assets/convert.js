/* Pixel and Brush – free file converter.
   PDF to JPG, JPG to PDF and JPG to GIF, all inside the visitor's browser.
   Files are never uploaded. Libraries are loaded only when a tool is used. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const V = "assets/vendor/";
const base = n => n.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "file";
const kb = b => b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";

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

/* ---------- shared drop zones ---------- */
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
const isImg = f => /^image\/(jpeg|png|webp|gif|bmp)$/.test(f.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name);
async function bitmap(file){
  try{ return await createImageBitmap(file, {imageOrientation: "from-image"}); }
  catch(e){
    const url = URL.createObjectURL(file);
    try{ const im = new Image(); im.src = url; await im.decode(); return im; } finally { URL.revokeObjectURL(url); }
  }
}
const W = b => b.width || b.naturalWidth, H = b => b.height || b.naturalHeight;

/* ---------- image list (JPG to PDF, JPG to GIF) ---------- */
function imageList(panel){
  const list = [];
  const ul = $(".cv-list", panel), go = $(".cv-go", panel);
  function draw(){
    ul.innerHTML = "";
    list.forEach((it, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<img alt="" src="${it.url}"><span><b></b><small>${kb(it.file.size)}</small></span>
        <button type="button" class="cv-mini" data-a="up" aria-label="Move up" ${i ? "" : "disabled"}>↑</button>
        <button type="button" class="cv-mini" data-a="down" aria-label="Move down" ${i < list.length - 1 ? "" : "disabled"}>↓</button>
        <button type="button" class="cv-mini" data-a="x" aria-label="Remove">✕</button>`;
      $("b", li).textContent = it.file.name;
      li.addEventListener("click", e => {
        const a = e.target.dataset && e.target.dataset.a; if(!a) return;
        if(a === "x"){ URL.revokeObjectURL(it.url); list.splice(i, 1); }
        if(a === "up") [list[i - 1], list[i]] = [list[i], list[i - 1]];
        if(a === "down") [list[i + 1], list[i]] = [list[i], list[i + 1]];
        draw();
      });
      ul.appendChild(li);
    });
    go.disabled = !list.length;
    $(".cv-count", panel).textContent = list.length ? `${list.length} image${list.length > 1 ? "s" : ""} ready` : "";
  }
  zone(panel, files => {
    const ok = files.filter(isImg);
    ok.forEach(f => list.push({file: f, url: URL.createObjectURL(f)}));
    status(panel, ok.length < files.length ? "Some files were skipped: only JPG, PNG, WebP, GIF and BMP images work here." : "", ok.length < files.length);
    draw();
  });
  $(".cv-clear", panel).addEventListener("click", () => { list.forEach(it => URL.revokeObjectURL(it.url)); list.length = 0; draw(); status(panel, ""); });
  draw();
  return list;
}
async function busy(btn, label, fn){
  const old = btn.textContent; btn.disabled = true; btn.textContent = label;
  try{ await fn(); } finally { btn.disabled = false; btn.textContent = old; }
}

/* ---------- 1. PDF to JPG ---------- */
{
  const panel = $("#p-pdf2jpg"), out = $(".cv-out", panel), go = $(".cv-go", panel);
  let pdfFile = null, lib = null;
  zone(panel, files => {
    const f = files.find(f => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    if(!f){ status(panel, "Please choose a PDF file.", true); return; }
    pdfFile = f; go.disabled = false; out.innerHTML = "";
    $(".cv-count", panel).textContent = `${f.name} · ${kb(f.size)}`;
    status(panel, "");
  });
  $(".cv-clear", panel).addEventListener("click", () => { pdfFile = null; go.disabled = true; out.innerHTML = ""; $(".cv-count", panel).textContent = ""; status(panel, ""); });
  go.disabled = true;
  go.addEventListener("click", () => busy(go, "Converting…", async () => {
    out.innerHTML = "";
    try{
      if(!lib){ lib = await import("./vendor/pdf.min.mjs"); lib.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.min.mjs", import.meta.url).href; }
      const scale = +$("#pdfScale").value, q = +$("#pdfQ").value;
      const doc = await lib.getDocument({data: await pdfFile.arrayBuffer()}).promise;
      const n = doc.numPages, made = [];
      for(let p = 1; p <= n; p++){
        status(panel, `Page ${p} of ${n}…`);
        const page = await doc.getPage(p), vp = page.getViewport({scale});
        const c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
        await page.render({canvasContext: x, viewport: vp}).promise;
        const blob = await new Promise(r => c.toBlob(r, "image/jpeg", q));
        const name = `${base(pdfFile.name)}-page-${p}.jpg`; made.push([blob, name]);
        const card = document.createElement("figure"); const url = URL.createObjectURL(blob);
        card.innerHTML = `<img alt="Page ${p}" src="${url}"><figcaption>Page ${p} · ${kb(blob.size)}</figcaption><a class="hm-btn" download="${name}" href="${url}">Download</a>`;
        out.appendChild(card); page.cleanup();
      }
      if(n > 1){
        const all = document.createElement("button"); all.type = "button"; all.className = "hm-btn blue cv-all"; all.textContent = `Download all ${n} pages`;
        all.addEventListener("click", async () => { for(const [b, nm] of made){ dl(b, nm); await new Promise(r => setTimeout(r, 350)); } });
        out.prepend(all);
      }
      status(panel, `Done: ${n} page${n > 1 ? "s" : ""} converted to JPG.`);
    }catch(e){
      status(panel, /password/i.test(e && e.name + e.message) ? "This PDF is password-protected. Remove the password and try again." : "Sorry, this PDF couldn't be read. It may be damaged.", true);
    }
  }));
}

/* ---------- 2. JPG to PDF ---------- */
{
  const panel = $("#p-jpg2pdf"), go = $(".cv-go", panel);
  const list = imageList(panel);
  go.addEventListener("click", () => busy(go, "Making your PDF…", async () => {
    try{
      if(!window.jspdf) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = V + "jspdf.umd.min.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      const {jsPDF} = window.jspdf;
      const size = $("#pdfPage").value, margin = size === "fit" ? 0 : 36;
      let doc = null;
      for(let i = 0; i < list.length; i++){
        status(panel, `Adding image ${i + 1} of ${list.length}…`);
        const bm = await bitmap(list[i].file);
        const c = document.createElement("canvas"); c.width = W(bm); c.height = H(bm);
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0);
        const data = c.toDataURL("image/jpeg", 0.92);
        const land = c.width > c.height;
        let pw, ph;
        if(size === "fit"){ pw = c.width * 0.75; ph = c.height * 0.75; }
        else { const d = size === "a4" ? [595.28, 841.89] : [612, 792]; [pw, ph] = land ? [d[1], d[0]] : d; }
        const opts = {orientation: pw > ph ? "landscape" : "portrait", unit: "pt", format: [pw, ph]};
        if(!doc) doc = new jsPDF(opts); else doc.addPage([pw, ph], opts.orientation);
        const k = Math.min((pw - 2 * margin) / c.width, (ph - 2 * margin) / c.height);
        const w = c.width * k, h = c.height * k;
        doc.addImage(data, "JPEG", (pw - w) / 2, (ph - h) / 2, w, h, undefined, "FAST");
      }
      dl(doc.output("blob"), (list.length === 1 ? base(list[0].file.name) : "images") + ".pdf");
      status(panel, `Done: your PDF with ${list.length} page${list.length > 1 ? "s" : ""} is downloading.`);
    }catch(e){ status(panel, "Sorry, something went wrong making the PDF. Try fewer or smaller images.", true); }
  }));
}

/* ---------- 3. JPG to GIF ---------- */
{
  const panel = $("#p-jpg2gif"), go = $(".cv-go", panel), out = $(".cv-out", panel);
  const list = imageList(panel);
  let gif = null;
  go.addEventListener("click", () => busy(go, "Making your GIF…", async () => {
    out.innerHTML = "";
    try{
      if(!gif) gif = await import("./vendor/gifenc.esm.js");
      const {GIFEncoder, quantize, applyPalette} = gif;
      const maxW = +$("#gifW").value, delay = +$("#gifDelay").value;
      const bms = []; for(const it of list) bms.push(await bitmap(it.file));
      const first = bms[0], k = Math.min(1, maxW / W(first));
      const cw = Math.round(W(first) * k), ch = Math.round(H(first) * k);
      const c = document.createElement("canvas"); c.width = cw; c.height = ch;
      const x = c.getContext("2d", {willReadFrequently: true});
      const enc = GIFEncoder();
      for(let i = 0; i < bms.length; i++){
        status(panel, `Frame ${i + 1} of ${bms.length}…`);
        await new Promise(r => setTimeout(r, 0));
        const b = bms[i], s = Math.min(cw / W(b), ch / H(b)), w = W(b) * s, h = H(b) * s;
        x.fillStyle = "#fff"; x.fillRect(0, 0, cw, ch); x.drawImage(b, (cw - w) / 2, (ch - h) / 2, w, h);
        const px = x.getImageData(0, 0, cw, ch).data;
        const pal = quantize(px, 256), idx = applyPalette(px, pal);
        enc.writeFrame(idx, cw, ch, {palette: pal, delay, repeat: 0});
      }
      enc.finish();
      const blob = new Blob([enc.bytes()], {type: "image/gif"}), url = URL.createObjectURL(blob);
      const name = (list.length === 1 ? base(list[0].file.name) : "animation") + ".gif";
      out.innerHTML = `<figure class="cv-gif"><img alt="Your GIF" src="${url}"><figcaption>${cw} × ${ch} · ${kb(blob.size)}</figcaption><a class="hm-btn blue" download="${name}" href="${url}">Download GIF</a></figure>`;
      status(panel, list.length > 1 ? `Done: animated GIF with ${list.length} frames.` : "Done: your GIF is ready.");
    }catch(e){ status(panel, "Sorry, something went wrong making the GIF. Try fewer or smaller images.", true); }
  }));
}
