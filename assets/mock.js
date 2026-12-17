/* NEST — interactive mock of the application, built on real outputs (2026-12) */
(() => {
  "use strict";
  const root = document.getElementById("mk"); if (!root) return;
  const M = window.NEST_MOCK || {}, D = window.NEST_DATA || {};
  const I18N = window.NEST_I18N || { lang: "it", on() {} };
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const en = () => I18N.lang === "en";
  const T = (it, e) => (en() ? e : it);
  const nf = (v, d = 1) => (v == null || v === "" || isNaN(v) ? "—" : Number(v).toLocaleString(en() ? "en-GB" : "it-IT", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const pct = (v, d = 1) => nf(v * 100, d) + " %";
  const yes = b => (b ? T("sì", "yes") : T("no", "no"));
  const user = () => T("A. Curatore", "A. Curator");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const BF = (M.bf || []).map(b => ({ ...b, g: { ...b.g, bb: b.g.genus, genus: String(b.g.scientificName || b.g.genus).split(" ")[0] } })), P = D.plot, G = D.gallery, MOD = M.models || {}, GOR = M.gor || { eps: [] };
  const WIN = GOR.eps.filter(e => e.s === "Window"), GT0 = GOR.t0, GDUR = 71300;
  const VERD = { C: ["Contatto", "Contact", "#3f9a4f"], S: ["Sovrapposizione senza contatto", "Overlap, no contact", "#d39a2c"], I: ["Non giudicabile", "Cannot tell", "#9a8f84"], E: ["Contorno sbagliato", "Wrong outline", "#c8553d"] };
  const vName = v => (VERD[v] ? T(VERD[v][0], VERD[v][1]) : "—");

  /* ---------------- state ---------------- */
  const S = {
    mode: "img", proj: { img: "bf", vid: "gor" }, tab: { bf: "canvas", crab: "canvas", gor: "bench", wasp: "bench" },
    bf: 0, lay: { poly: true, lab: true, rul: true, cm: false }, bfDec: {}, scale: {}, lab: -1, ppmDraft: null,
    crab: -1, crabIn: false, gNames: {}, gSel: 0,
    gor: {}, wasp: 0, wpose: "sleap",
    db: { t: "bf", f: [], g: "", sort: null, q: "" },
    model: "cls", metric: "acc", log: []
  };
  const log = (what, it, en_) => S.log.unshift({ t: new Date(), who: user(), what: T(it, en_), raw: what });

  /* ---------------- derived data ---------------- */
  const bfGenus = b => S.bfDec[b.k] || null;
  const bfShown = b => bfGenus(b) || b.top5[0][0];
  const bfPpm = b => S.scale[b.k] ?? b.ppm;
  const bfMeas = b => {
    const p = bfPpm(b); if (!p) return null;
    const w = (b.box[2] - b.box[0]) / 0.5, h = (b.box[3] - b.box[1]) / 0.5;
    return { len: Math.max(w, h) / p, wid: Math.min(w, h) / p };
  };
  const inPoly = (x, y, poly) => { let o = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
  const area = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a / 2); };
  const CR = P ? P.crabs.map((c, i) => {
    const cx = c.p.reduce((s, q) => s + q[0], 0) / c.p.length, cy = c.p.reduce((s, q) => s + q[1], 0) / c.p.length;
    const k = P.srcW / P.w;
    return { i, p: c.p, c: c.c, cx, cy, inside: P.frame ? inPoly(cx, cy, P.frame) : false, area: Math.round(area(c.p) * k * k) };
  }) : [];
  const groups = G ? Array.from({ length: G.k }, (_, g) => G.items.filter(it => it.g === g)) : [];
  const mmss = ms => { const s = ms / 1000, m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0")}`; };

  const WRES = [
    ["intr", "wing", 17.1, 38.6, 0, 0.03125, 0.899, 16.9, 34.4, 0, 0.03125, 0.899],
    ["intr", "ant", 109.0, 100.4, 21, 0.03125, 0.899, 108.8, 104.6, 18, 0.156, 0.642],
    ["intr", "head", 29343, 50955, 0, 0.03125, 0.899, 20053, 61480, 0, 0.03125, 0.899],
    ["intr", "thor", 21104, 42844, 0, 0.03125, 0.899, 14603, 42896, 0, 0.03125, 0.899],
    ["dowel", "wing", 12.7, 20.9, 5, 0.3125, 0.471, 16.6, 22.6, 5, 0.3125, 0.471],
    ["dowel", "ant", 112.0, 108.1, 11, 1, 0.043, 109.5, 109.4, 7, 0.5625, 0.3],
    ["dowel", "head", 20696, 19983, 11, 1, 0.043, 25151, 27321, 11, 1, 0.043],
    ["dowel", "thor", 18512, 17520, 12, 0.844, 0.128, 17327, 17601, 13, 0.6875, 0.214]
  ];
  const wMeas = k => ({ wing: T("Apertura delle ali (°)", "Wing spread (°)"), ant: T("Angolo fra le antenne (°)", "Antenna angle (°)"), head: T("Distanza della testa (px)", "Head distance (px)"), thor: T("Distanza del torace (px)", "Thorax distance (px)") }[k]);
  const wStim = k => (k === "intr" ? T("Intrusa", "Intruder") : T("Bastoncino", "Dowel"));
  const NESTS = [7, 12, 15, 19, 22, 60];
  const WCLIPS = [
    { v: "wasp-traces", t: ["Tracce di SAM 3", "SAM 3 tracks"], d: ["Fondatrice e intrusa sul favo: un contorno per vespa, tracciato su tutto il video.", "Foundress and intruder on the comb: one outline per wasp, tracked through the video."] },
    { v: "wasp-contacts", t: ["Contatti proposti", "Proposed contacts"], d: ["Quando i contorni si avvicinano oltre la soglia, NEST propone un «contatto».", "When the outlines come closer than the threshold, NEST suggests a “contact”."] },
    { v: "wasp-rule", t: ["La regola sul fotogramma", "The rule on the frame"], d: ["La distanza fra i contorni scorre sotto il video: dove scende sotto la linea, c'è contatto.", "The distance between outlines runs under the video: below the line means contact."] },
    { v: "wasp-beforeafter", t: ["Prima e dopo", "Before and after"], d: ["La fondatrice prima e dopo l'intrusione, con le misure ricavate dalle pose.", "The foundress before and after the intrusion, with the measures taken from the poses."] }
  ];

  /* ---------------- icons ---------------- */
  const ic = {
    img: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg>',
    vid: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 5v4M12 5v4M17 5v4"/></svg>',
    db: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    mod: '<svg viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
    usr: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 4h4v16H7zM14 4h4v16h-4z" fill="currentColor" stroke="none"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
    no: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>'
  };

  /* ---------------- shell ---------------- */
  function shell() {
    const m = S.mode;
    return `<div class="mk-top">
      <div class="mk-brand"><img src="icons/logo.png" alt="">NEST</div>
      <div class="mk-seg"><button type="button" data-go="img" class="${m === "img" ? "on" : ""}">${ic.img}<span>${T("Immagini", "Images")}</span></button><button type="button" data-go="vid" class="${m === "vid" ? "on" : ""}">${ic.vid}<span>Video</span></button></div>
      <button type="button" class="mk-tb ${m === "db" ? "on" : ""}" data-go="db">${ic.db}<span>Database</span></button>
      <button type="button" class="mk-tb ${m === "models" ? "on" : ""}" data-go="models">${ic.mod}<span>${T("Modelli", "Models")}</span></button>
      <span class="mk-sp"></span>
      <span class="mk-user">${ic.usr}${esc(user())}</span>
    </div>
    <div class="mk-sub">${sub()}</div>
    <div class="mk-main" data-view="${view()}">${body()}</div>
    <div class="mk-toast" id="mkToast"></div>`;
  }
  const view = () => (S.mode === "img" || S.mode === "vid" ? S.proj[S.mode] + "-" + S.tab[S.proj[S.mode]] : S.mode);

  function sub() {
    if (S.mode === "img" || S.mode === "vid") {
      const pr = S.proj[S.mode];
      const opts = S.mode === "img"
        ? [["bf", T("Farfalle · NHM Londra (GBIF)", "Butterflies · NHM London (GBIF)")], ["crab", T("Granchi di mangrovia · plot", "Mangrove crabs · plot")]]
        : [["gor", T("Shabani · alla finestra", "Shabani · at the window")], ["wasp", T("Polistes fuscatus · vigilanza", "Polistes fuscatus · vigilance")]];
      const tabs = {
        bf: [["canvas", "Canvas"], ["gallery", T("Galleria", "Gallery")], ["table", T("Tabella", "Table")]],
        crab: [["canvas", "Canvas"], ["gallery", T("Galleria", "Gallery")]],
        gor: [["bench", T("Banco", "Bench")]],
        wasp: [["bench", T("Banco", "Bench")], ["results", T("Risultati", "Results")], ["sessions", T("Sessioni", "Sessions")]]
      }[pr];
      return `<label class="mk-proj"><span>${S.mode === "img" ? T("Progetto", "Project") : T("Studio", "Study")}</span><select data-proj>${opts.map(o => `<option value="${o[0]}" ${o[0] === pr ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select></label>
        <nav class="mk-tabs">${tabs.map(t => `<button type="button" data-tab="${t[0]}" class="${S.tab[pr] === t[0] ? "on" : ""}">${t[1]}</button>`).join("")}</nav>`;
    }
    if (S.mode === "db") return `<span class="mk-subt">${T("Un solo database per immagini, video e decisioni", "One database for images, video and decisions")}</span>`;
    return `<span class="mk-subt">${T("Gestione dei modelli · addestrati in NEST o importati", "Model management · trained in NEST or imported")}</span>`;
  }

  function body() {
    switch (view()) {
      case "bf-canvas": return bfCanvas();
      case "bf-gallery": return bfGallery();
      case "bf-table": return bfTable();
      case "crab-canvas": return crabCanvas();
      case "crab-gallery": return crabGallery();
      case "gor-bench": return gorBench();
      case "wasp-bench": return waspBench();
      case "wasp-results": return waspResults();
      case "wasp-sessions": return waspSessions();
      case "db": return dbView();
      case "models": return modelsView();
    }
    return "";
  }

  /* ---------------- butterflies ---------------- */
  function bfSvg(b) {
    const sb = b.labels.filter(l => l.k === "scale_bar").sort((a, c) => c.c - a.c)[0];
    let s = "";
    if (S.lay.poly) s += `<polygon class="sp" data-act="sp" points="${b.poly.map(q => q.join(",")).join(" ")}"/>`;
    b.labels.forEach((l, i) => {
      if (l.k === "label" && S.lay.lab) s += `<rect class="lb ${S.lab === i ? "sel" : ""}" data-li="${i}" x="${l.b[0]}" y="${l.b[1]}" width="${l.b[2] - l.b[0]}" height="${l.b[3] - l.b[1]}" rx="3"/>`;
      if (l.k === "scale_bar" && S.lay.rul && l === sb) s += `<rect class="rl ${S.lab === i ? "sel" : ""}" data-li="${i}" x="${l.b[0]}" y="${l.b[1]}" width="${l.b[2] - l.b[0]}" height="${l.b[3] - l.b[1]}" rx="3"/>`;
    });
    if (S.lay.cm && sb) {
      const ppm = (S.ppmDraft ?? bfPpm(b)) * 0.5, x1 = sb.b[0], x2 = sb.b[2];
      for (let k = 0; k * 10 * ppm < sb.b[3] - sb.b[1]; k++) {
        const y = sb.b[1] + k * 10 * ppm;
        s += `<line class="cm" x1="${x1}" x2="${x2 + 26}" y1="${y}" y2="${y}"/>` + (k ? `<text class="cmt" x="${x2 + 30}" y="${y + 4}">${k} cm</text>` : "");
      }
    }
    return s;
  }

  function bfCard(b, i) {
    const dec = bfGenus(b), shown = bfShown(b), m = bfMeas(b), fixed = S.scale[b.k] != null;
    const agree = shown === b.g.genus;
    const lab = b.labels.map((l, j) => [l, j]).filter(([l]) => l.k === "label");
    return `<div class="mk-card-h"><b>n. ${i + 1}</b><span>${esc(b.g.catalogNumber)}</span><em class="mk-chip">${T("Esemplare singolo", "Single specimen")}</em></div>
    <section class="mk-name"><h5>${T("Nome · proposta del classificatore", "Name · classifier proposal")}</h5>
      <div class="mk-top5">${b.top5.map(([n, p]) => `<button type="button" class="mk-p ${dec === n ? "on" : ""}" data-pick="${esc(n)}"><span>${esc(n)}</span><i style="width:${Math.max(2, p * 100)}%"></i><em>${pct(p, p > 0.995 ? 2 : 1)}</em></button>`).join("")}</div>
      ${dec ? `<div class="mk-dec">${ic.ok}<span><b>${esc(dec)}</b> · ${T("deciso da", "decided by")} ${esc(user())}</span><button type="button" class="mk-link" data-act="undo">${T("Annulla", "Undo")}</button></div>`
        : `<div class="mk-row"><button type="button" class="mk-btn pri" data-act="accept">${ic.ok}${T("Accetta", "Accept")} ${esc(b.top5[0][0])}</button><input class="mk-in" data-act="other" list="mkGenera" placeholder="${T("altro genere…", "other genus…")}"></div>`}
      <div class="mk-cmp"><span>${T("Record del museo", "Museum record")}</span><i>${esc(b.g.species || b.g.scientificName)}</i><em class="mk-chip ${agree ? "ok" : "bad"}">${agree ? T("concorda", "agrees") : T("non concorda", "disagrees")}</em></div>
      ${b.g.bb !== b.g.genus ? `<p class="mk-tip">${T("La tassonomia di riferimento di GBIF mette questa specie nel genere", "GBIF's backbone taxonomy places this species in the genus")} <i>${esc(b.g.bb)}</i>: ${T("lo stesso animale, due nomi. NEST conserva il nome scritto dal museo.", "same animal, two names. NEST keeps the name written by the museum.")}</p>` : ""}
    </section>
    <section class="mk-meas"><h5>${T("Misure", "Measurements")}</h5>
      <div class="mk-kv"><span>${T("Scala dal righello", "Scale from the ruler")}</span><b>${nf(bfPpm(b), 1)} px/mm</b><small>${fixed ? T("corretta da", "corrected by") + " " + esc(user()) : T("periodicità delle tacche", "tick periodicity")}</small></div>
      <div class="mk-kv"><span>${T("Ingombro", "Extent")}</span><b>${m ? nf(m.len, 1) + " × " + nf(m.wid, 1) + " mm" : "—"}</b><small>${T("lato lungo × corto del contorno", "long × short side of the outline")}</small></div>
      <div class="mk-row"><button type="button" class="mk-btn" data-act="cm">${S.lay.cm ? T("Nascondi i segni da 1 cm", "Hide the 1 cm marks") : T("Verifica: segna 1 cm sul righello", "Check: mark 1 cm on the ruler")}</button></div>
      ${S.lay.cm ? `<div class="mk-row mk-fix"><label>px/mm <input class="mk-in num" type="number" min="5" max="80" step="0.5" data-act="ppm" value="${S.ppmDraft ?? bfPpm(b)}"></label><button type="button" class="mk-btn pri" data-act="ppmok">${T("Applica la scala", "Apply scale")}</button>${fixed ? `<button type="button" class="mk-link" data-act="ppmreset">${T("Ripristina", "Reset")}</button>` : ""}</div><p class="mk-tip">${T("I segni rossi devono cadere sui numeri dei centimetri.", "The red marks should fall on the centimetre numbers.")}</p>` : ""}
    </section>
    <section><h5>${T("Cartellini", "Labels")} · ${lab.length} <small>${T("trascrizione grezza (Tesseract)", "raw transcription (Tesseract)")}</small></h5>
      <ul class="mk-labs">${lab.map(([l, j]) => `<li class="${S.lab === j ? "on" : ""}" data-li="${j}"><code>${esc(l.ocr || T("(nessun testo letto)", "(no text read)"))}</code></li>`).join("")}</ul>
    </section>
    <section><h5>Darwin Core <small>${T("dal record pubblicato dal museo; il nome è quello deciso qui", "from the museum's published record; the name is the one decided here")}</small></h5>
      <dl class="mk-dwc">
        <dt>catalogNumber</dt><dd>${esc(b.g.catalogNumber)}</dd>
        <dt>scientificName</dt><dd>${dec ? `<i>${esc(dec)}</i>` : `<span class="mk-miss">${T("da decidere", "to be decided")}</span>`}</dd>
        <dt>recordedBy</dt><dd>${esc(b.g.recordedBy)}</dd>
        <dt>eventDate</dt><dd>${esc(b.g.eventDate)}</dd>
        <dt>locality</dt><dd>${esc(b.g.locality)}</dd>
        <dt>country</dt><dd>${esc(b.g.country)}</dd>
        <dt>institutionCode</dt><dd>NHMUK</dd>
      </dl>
    </section>`;
  }

  function bfCanvas() {
    const b = BF[S.bf]; if (!b) return "";
    return `<div class="mk-cv">
      <div class="mk-tools">
        <span>${T("Livelli", "Layers")}</span>
        ${[["poly", T("Contorno", "Outline"), "g"], ["lab", T("Cartellini", "Labels"), "b"], ["rul", T("Righello", "Ruler"), "m"]].map(([k, n, c]) => `<button type="button" class="mk-lay ${S.lay[k] ? "on" : ""} c-${c}" data-lay="${k}"><i></i>${n}</button>`).join("")}
      </div>
      <div class="mk-stage" id="mkStage">
        <div class="mk-img" style="aspect-ratio:${b.w}/${b.h}"><img src="media/mock/bf/${b.k}.jpg" alt="${esc(b.g.species)}"><svg viewBox="0 0 ${b.w} ${b.h}">${bfSvg(b)}</svg></div>
        <div class="mk-foot"><span class="d g"></span>${T("1 esemplare", "1 specimen")} <span class="d b"></span>${b.labels.filter(l => l.k === "label").length} ${T("cartellini", "labels")} <span class="d m"></span>${T("righello", "ruler")} · ${nf(bfPpm(b), 1)} px/mm</div>
      </div>
      <aside class="mk-card">${bfCard(b, S.bf)}</aside>
      <div class="mk-strip">${BF.map((x, j) => `<button type="button" class="${j === S.bf ? "on" : ""}" data-bf="${j}" title="${esc(x.g.genus)}"><img src="media/mock/bf/${x.k}_c.jpg" alt="" loading="lazy"><i class="${bfGenus(x) ? "ok" : ""}"></i><span>${j + 1}</span></button>`).join("")}</div>
    </div>`;
  }

  function bfGallery() {
    const by = {};
    BF.forEach((b, i) => { const k = bfGenus(b) || b.top5[0][0]; (by[k] = by[k] || []).push(i); });
    const keys = Object.keys(by).sort((a, c) => by[c].length - by[a].length || a.localeCompare(c));
    const open = BF.filter(b => !bfGenus(b)).length;
    return `<div class="mk-gal cards">
      <p class="mk-lead">${T("Ritagli mascherati raggruppati per genere proposto. Si decide su un gruppo intero con un clic; i ritagli già decisi hanno il bordo verde.", "Masked crops grouped by proposed genus. A whole group is decided with one click; crops already decided have a green border.")} <b>${open} ${T("in attesa", "pending")}</b></p>
      ${keys.map(k => { const ids = by[k], pend = ids.filter(i => !bfGenus(BF[i])); const mc = ids.reduce((s, i) => s + (BF[i].top5.find(t => t[0] === k)?.[1] || 0), 0) / ids.length;
        return `<div class="mk-grp"><header><b><i>${esc(k)}</i></b><span>${ids.length} · ${T("conf. media", "mean conf.")} ${pct(mc, 1)}</span>${pend.length ? `<button type="button" class="mk-btn pri sm" data-acceptg="${esc(k)}">${ic.ok}${T("Accetta il gruppo", "Accept group")} (${pend.length})</button>` : `<em class="mk-chip ok">${T("deciso", "decided")}</em>`}</header>
        <div class="mk-crops">${ids.map(i => `<button type="button" class="${bfGenus(BF[i]) ? "ok" : ""}" data-open="${i}"><img src="media/mock/bf/${BF[i].k}_c.jpg" alt="" loading="lazy"><span>n. ${i + 1}</span></button>`).join("")}</div></div>`; }).join("")}
    </div>`;
  }

  function bfTable() {
    return `<div class="mk-tblwrap"><table class="mk-tbl"><thead><tr><th>n.</th><th>catalogNumber</th><th>${T("Proposta", "Proposal")}</th><th>${T("Conf.", "Conf.")}</th><th>${T("Decisione", "Decision")}</th><th>${T("Museo (GBIF)", "Museum (GBIF)")}</th><th>${T("Ingombro mm", "Extent mm")}</th><th>${T("Cartellini", "Labels")}</th><th>locality</th></tr></thead><tbody>
      ${BF.map((b, i) => { const m = bfMeas(b), d = bfGenus(b); return `<tr data-open="${i}"><td>${i + 1}</td><td>${esc(b.g.catalogNumber)}</td><td><i>${esc(b.top5[0][0])}</i></td><td>${pct(b.top5[0][1], 1)}</td><td>${d ? `<i>${esc(d)}</i>` : `<span class="mk-miss">${T("in attesa", "pending")}</span>`}</td><td><i>${esc(b.g.species)}</i></td><td>${m ? nf(m.len, 1) + " × " + nf(m.wid, 1) : "—"}</td><td>${b.labels.filter(l => l.k === "label").length}</td><td>${esc(b.g.locality)}</td></tr>`; }).join("")}
    </tbody></table></div>`;
  }

  /* ---------------- crabs ---------------- */
  function crabCanvas() {
    if (!P) return "";
    const c = CR[S.crab], nin = CR.filter(x => x.inside).length;
    return `<div class="mk-cv crab">
      <div class="mk-tools"><span>${T("Mostra", "Show")}</span>
        <button type="button" class="mk-lay ${!S.crabIn ? "on" : ""} c-g" data-crabin="0"><i></i>${T("Tutti", "All")}</button>
        <button type="button" class="mk-lay ${S.crabIn ? "on" : ""} c-v" data-crabin="1"><i></i>${T("Nel telaio", "In frame")}</button></div>
      <div class="mk-stage" id="mkStage">
        <div class="mk-img" style="aspect-ratio:${P.w}/${P.h}"><img src="media/plot.jpg" alt=""><svg viewBox="0 0 ${P.w} ${P.h}">
          ${P.frame ? `<polygon class="fr" points="${P.frame.map(q => q.join(",")).join(" ")}"/>` : ""}
          ${CR.map(x => (S.crabIn && !x.inside) ? "" : `<polygon class="cr ${x.inside ? "in" : ""} ${S.crab === x.i ? "sel" : ""}" data-crab="${x.i}" points="${x.p.map(q => q.join(",")).join(" ")}"/>`).join("")}
        </svg></div>
        <div class="mk-foot"><span class="d g"></span>${CR.length} ${T("granchi", "crabs")} <span class="d v"></span>${nin} ${T("nel telaio", "in the frame")} · ${T("telaio: apparato, escluso dal conteggio", "frame: apparatus, not counted")}</div>
      </div>
      <aside class="mk-card">
        <div class="mk-card-h"><b>${T("Rilievo di campo", "Field survey")}</b><span>8192 × 5464 px</span></div>
        <section><div class="mk-kpis"><div><b>${CR.length}</b><span>${T("granchi segmentati", "crabs segmented")}</span></div><div><b>${nin}</b><span>${T("dentro il telaio", "inside the frame")}</span></div><div><b class="mk-miss">?</b><span>${T("area: sconosciuta", "area: unknown")}</span></div></div>
          <p class="mk-tip">${T("Non c'è una scala a terra e mancano i dati del drone: l'area è sconosciuta e la densità non si calcola.", "There is no scale on the ground and no drone data: the area is unknown, so no density is computed.")}</p></section>
        <section><h5>${T("Granchio selezionato", "Selected crab")}</h5>${c ? `<div class="mk-kv"><span>n.</span><b>${c.i + 1}</b></div><div class="mk-kv"><span>${T("Confidenza", "Confidence")}</span><b>${pct(c.c, 1)}</b></div><div class="mk-kv"><span>${T("Nel telaio", "In the frame")}</span><b>${yes(c.inside)}</b></div><div class="mk-kv"><span>${T("Area", "Area")}</span><b>${c.area.toLocaleString(en() ? "en-GB" : "it-IT")} px²</b><small>${T("in mm² solo con una scala", "in mm² only with a scale")}</small></div>`
          : `<p class="mk-tip">${T("I dati compaiono con un clic su un contorno.", "Clicking an outline shows its data.")}</p>`}</section>
      </aside>
    </div>`;
  }

  function crabGallery() {
    if (!G) return "";
    const named = groups.reduce((s, g, i) => s + (S.gNames[i] ? g.length : 0), 0), dec = Object.keys(S.gNames).length;
    return `<div class="mk-gal">
      <p class="mk-lead">${G.items.length} ${T("ritagli raggruppati in", "crops grouped into")} ${G.k} ${T("gruppi da", "groups by")} ${esc(G.encoder)}. ${T("Il nome dato a un gruppo vale per tutti i suoi ritagli.", "The name given to a group applies to all of its crops.")} <b>${named} ${T("ritagli nominati con", "crops named with")} ${dec} ${T("decisioni", "decisions")}</b></p>
      ${groups.map((g, i) => `<div class="mk-grp ${S.gSel === i ? "sel" : ""}" data-gsel="${i}"><header><b>${T("Gruppo", "Group")} ${i + 1}</b><span>${g.length} ${T("ritagli", "crops")}</span>${S.gNames[i] ? `<em class="mk-chip ok"><i>${esc(S.gNames[i])}</i></em>` : ""}</header>
        ${S.gSel === i ? `<div class="mk-row"><input class="mk-in" data-gname placeholder="${T("es. Uca annulipes", "e.g. Uca annulipes")}" value="${esc(S.gNames[i] || "")}"><button type="button" class="mk-btn pri sm" data-gassign="${i}">${T("Assegna a tutto il gruppo", "Assign to the whole group")}</button></div>` : ""}
        <div class="mk-crops sm">${g.map(it => `<span><img src="media/crabs/${it.f}" alt="" loading="lazy"></span>`).join("")}</div></div>`).join("")}
    </div>`;
  }

  /* ---------------- gorillas ---------------- */
  function gorBench() {
    const pend = WIN.filter(e => !S.gor[e.n]).length, cand = WIN.filter(e => e.v === "C" && !S.gor[e.n]).length;
    return `<div class="mk-bench">
      <aside class="mk-cast">
        <div class="mk-card-h"><b>Window</b><span>4:28–5:39 · 29,97 fps</span></div>
        <h5>Cast</h5>
        <ul class="mk-castl"><li><i style="background:#ff9f1c"></i>SHA<span>Shabani · <i>Gorilla gorilla gorilla</i></span></li><li><i style="background:#2ec4b6"></i>KIY<span>Kiyomasa · <i>G. g. gorilla</i></span></li><li><i style="background:#9d8df1"></i>M-01<span>${T("dietro il vetro", "behind the glass")}</span></li></ul>
        <h5>${T("Verifica a vista", "Visual check")}</h5>
        <ul class="mk-legend">${Object.keys(VERD).map(k => `<li><i style="background:${VERD[k][2]}"></i>${vName(k)}</li>`).join("")}</ul>
        <p class="mk-tip">${T("La verifica a vista sui fotogrammi è di un assistente IA (10/12/2026) ed è servita a misurare il filtro di profondità; non sostituisce la decisione di una persona.", "The frame-by-frame visual check was made by an AI assistant (10 Dec 2026) to measure the depth filter; it does not replace a person's decision.")}</p>
      </aside>
      <div class="mk-player">
        <div class="mk-vid"><video id="mkGv" muted playsinline preload="none" poster="media/mock/shabani-window.jpg"><source src="media/mock/shabani-window.mp4" type="video/mp4"></video></div>
        <div class="mk-ctrl"><button type="button" class="mk-pp" data-act="gplay">${ic.play}</button><code id="mkGt">4:28.3</code><div class="mk-tl" id="mkTl"><div class="mk-tlbar">${WIN.map(e => `<i class="${S.gor[e.n] || ""}" data-ep="${e.n}" style="left:${(e.a - GT0) / GDUR * 100}%;width:${Math.max(0.6, (e.b - e.a) / GDUR * 100)}%;--c:${VERD[e.v]?.[2] || "#999"}"></i>`).join("")}</div><b id="mkHead"></b></div></div>
      </div>
      <aside class="mk-props">
        <div class="mk-card-h"><b>${T("Proposte di contatto", "Contact proposals")}</b><span>${WIN.length} · ${pend} ${T("in attesa", "pending")}</span></div>
        ${cand ? `<button type="button" class="mk-btn pri sm wide" data-act="gbulk">${ic.ok}${T("Conferma le", "Confirm the")} ${cand} ${T("verificate come contatto", "checked as contact")}</button>` : ""}
        <ul class="mk-epl">${WIN.map(e => `<li class="${S.gor[e.n] || ""}" data-ep="${e.n}"><button type="button" class="mk-epgo" data-ep="${e.n}"><code>${mmss(e.a)}</code><span>${nf((e.b - e.a) / 1000, 1)} s</span><em style="--c:${VERD[e.v]?.[2]}">${vName(e.v)}</em></button>
          <span class="mk-yn"><button type="button" class="${S.gor[e.n] === "ok" ? "on" : ""}" data-gdec="ok" data-n="${e.n}" title="${T("Conferma", "Confirm")}">${ic.ok}</button><button type="button" class="${S.gor[e.n] === "no" ? "on" : ""}" data-gdec="no" data-n="${e.n}" title="${T("Scarta", "Reject")}">${ic.no}</button></span></li>`).join("")}</ul>
      </aside>
    </div>`;
  }

  /* ---------------- wasps ---------------- */
  function waspBench() {
    const c = WCLIPS[S.wasp];
    return `<div class="mk-bench wasp">
      <aside class="mk-cast"><div class="mk-card-h"><b>${T("Clip della sessione", "Session clips")}</b><span>${T("nido 12", "nest 12")}</span></div>
        <ul class="mk-clips">${WCLIPS.map((w, i) => `<li><button type="button" class="${i === S.wasp ? "on" : ""}" data-wclip="${i}"><img src="media/${w.v}.jpg" alt="" loading="lazy"><span>${esc(T(w.t[0], w.t[1]))}</span></button></li>`).join("")}</ul></aside>
      <div class="mk-player"><div class="mk-vid"><video id="mkWv" muted loop playsinline autoplay preload="none" poster="media/${c.v}.jpg"><source src="media/${c.v}.mp4" type="video/mp4"></video></div>
        <p class="mk-cap">${esc(T(c.d[0], c.d[1]))}</p></div>
      <aside class="mk-props"><div class="mk-card-h"><b>${T("Studio", "Study")}</b><span>Legan ${T("e coll.", "et al.")} 2023</span></div>
        <div class="mk-kpis col"><div><b>36</b><span>${T("sessioni da 320 s, importate da una cartella", "320 s sessions, imported from a folder")}</span></div><div><b>6</b><span>${T("fondatrici focali", "focal foundresses")}</span></div><div><b>35</b><span>${T("proposte di contatto sul nido 12 (37 s)", "contact proposals on nest 12 (37 s)")}</span></div><div><b>98 %</b><span>${T("mAP50 dei keypoint del modello di posa addestrato in NEST", "keypoint mAP50 of the pose model trained in NEST")}</span></div></div>
        <button type="button" class="mk-btn sm wide" data-tabgo="results">${T("Vai ai risultati", "Go to results")} →</button></aside>
    </div>`;
  }

  function waspResults() {
    const o = S.wpose === "sleap" ? 2 : 7;
    return `<div class="mk-pad">
      <div class="mk-row"><span class="mk-lbl">${T("Pose", "Poses")}</span><button type="button" class="mk-chipb ${S.wpose === "sleap" ? "on" : ""}" data-wpose="sleap">${T("SLEAP degli autori", "Authors' SLEAP")}</button><button type="button" class="mk-chipb ${S.wpose === "nest" ? "on" : ""}" data-wpose="nest">${T("Modello NEST", "NEST model")}</button></div>
      <div class="mk-tblwrap"><table class="mk-tbl"><thead><tr><th>${T("Stimolo", "Stimulus")}</th><th>${T("Misura", "Measure")}</th><th>${T("Mediana prima", "Median before")}</th><th>${T("Mediana dopo", "Median after")}</th><th></th><th>V</th><th>p</th><th>r</th></tr></thead><tbody>
      ${WRES.map(r => { const a = r[o], b = r[o + 1], p = r[o + 3], big = Math.max(a, b), d = a > 1000 ? 0 : 1; return `<tr class="${p < 0.05 ? "sig" : ""}"><td>${wStim(r[0])}</td><td>${wMeas(r[1])}</td><td>${nf(a, d)}</td><td>${nf(b, d)}</td><td class="mk-ab"><i style="width:${a / big * 100}%"></i><i class="b" style="width:${b / big * 100}%"></i></td><td>${r[o + 2]}</td><td><b>${nf(p, p < 0.1 ? 4 : 3)}</b></td><td>${nf(r[o + 4], 3)}</td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="mk-tip">${T("Wilcoxon appaiato esatto, n = 6 nidi. Con le pose degli autori i valori p coincidono con l'articolo; con quelle del modello NEST l'angolo fra le antenne non si riproduce (2 nidi su 6).", "Exact paired Wilcoxon, n = 6 nests. With the authors' poses the p values match the paper; with the NEST model the antenna angle does not replicate (2 nests out of 6).")}</p>
    </div>`;
  }

  const WSES = [];
  NESTS.forEach(n => ["intr", "dowel"].forEach(st => ["pre", "dur", "post"].forEach(ph => WSES.push({ n, st, ph }))));
  const wPhase = p => ({ pre: T("prima", "before"), dur: T("durante", "during"), post: T("dopo", "after") }[p]);
  const wPoseOk = r => !(r.st === "intr" && r.ph === "dur");
  function waspSessions() {
    return `<div class="mk-pad"><p class="mk-lead">${T("36 sessioni create dai nomi dei file", "36 sessions created from file names")} <code>{stimulus}_{phase}_{nest}_DSC_…</code>. ${T("Durante l'intrusa il tracciamento degli autori manca: NEST lo dichiara.", "During the intrusion the authors' tracking is missing: NEST declares it.")}</p>
      <div class="mk-tblwrap"><table class="mk-tbl"><thead><tr><th>${T("Nido", "Nest")}</th><th>${T("Stimolo", "Stimulus")}</th><th>${T("Fase", "Phase")}</th><th>${T("Durata", "Duration")}</th><th>${T("Pose SLEAP", "SLEAP poses")}</th></tr></thead><tbody>
      ${WSES.map(r => `<tr><td>${r.n}</td><td>${wStim(r.st)}</td><td>${wPhase(r.ph)}</td><td>320 s</td><td>${wPoseOk(r) ? T("sì", "yes") : `<span class="mk-miss">${T("mancanti", "missing")}</span>`}</td></tr>`).join("")}
      </tbody></table></div></div>`;
  }

  /* ---------------- database ---------------- */
  const TABLES = {
    bf: { n: () => T("Esemplari · farfalle", "Specimens · butterflies"), sql: "specimens",
      cols: () => [["n", "n.", 1], ["catalogNumber", "catalogNumber"], ["proposta", T("proposta", "proposal")], ["conf", T("conf. %", "conf. %"), 1], ["decisione", T("decisione", "decision")], ["museo", T("genere museo", "museum genus")], ["specie", T("specie museo", "museum species")], ["accordo", T("accordo", "agreement")], ["lung_mm", T("ingombro mm", "extent mm"), 1], ["scala", "px/mm", 1], ["cartellini", T("cartellini", "labels"), 1], ["recordedBy", "recordedBy"], ["eventDate", "eventDate"], ["locality", "locality"]],
      rows: () => BF.map((b, i) => { const m = bfMeas(b); return { n: i + 1, catalogNumber: b.g.catalogNumber, proposta: b.top5[0][0], conf: +(b.top5[0][1] * 100).toFixed(1), decisione: bfGenus(b) || "—", museo: b.g.genus, specie: b.g.species, accordo: yes(bfShown(b) === b.g.genus), lung_mm: m ? +m.len.toFixed(1) : null, scala: +bfPpm(b).toFixed(1), cartellini: b.labels.filter(l => l.k === "label").length, recordedBy: b.g.recordedBy, eventDate: b.g.eventDate, locality: b.g.locality }; }) },
    crab: { n: () => T("Granchi del plot", "Plot crabs"), sql: "specimens_plot",
      cols: () => [["n", "n.", 1], ["conf", T("conf. %", "conf. %"), 1], ["telaio", T("nel telaio", "in frame")], ["area", T("area px²", "area px²"), 1]],
      rows: () => CR.map(c => ({ n: c.i + 1, conf: +(c.c * 100).toFixed(1), telaio: yes(c.inside), area: c.area })) },
    gal: { n: () => T("Ritagli della galleria", "Gallery crops"), sql: "gallery_crops",
      cols: () => [["file", T("ritaglio", "crop")], ["gruppo", T("gruppo", "group"), 1], ["nome", T("nome", "name")], ["somiglianza", T("somiglianza", "similarity"), 1]],
      rows: () => (G ? G.items.map(it => ({ file: it.f, gruppo: it.g + 1, nome: S.gNames[it.g] || "—", somiglianza: it.s })) : []) },
    eps: { n: () => T("Episodi di contatto · gorilla", "Contact episodes · gorillas"), sql: "lynx_annotation",
      cols: () => [["n", "n.", 1], ["sessione", T("sessione", "session")], ["inizio", T("inizio", "start")], ["durata", T("durata s", "duration s"), 1], ["verifica", T("verifica a vista", "visual check")], ["decisione", T("decisione", "decision")]],
      rows: () => GOR.eps.map(e => ({ n: e.n, sessione: e.s, inizio: mmss(e.a), durata: +((e.b - e.a) / 1000).toFixed(1), verifica: vName(e.v), decisione: S.gor[e.n] ? (S.gor[e.n] === "ok" ? T("confermato", "confirmed") : T("scartato", "rejected")) : "—" })) },
    wses: { n: () => T("Sessioni · vespe", "Sessions · wasps"), sql: "lynx_session",
      cols: () => [["nido", T("nido", "nest"), 1], ["stimolo", T("stimolo", "stimulus")], ["fase", T("fase", "phase")], ["durata", T("durata s", "duration s"), 1], ["pose", T("pose SLEAP", "SLEAP poses")]],
      rows: () => WSES.map(r => ({ nido: r.n, stimolo: wStim(r.st), fase: wPhase(r.ph), durata: 320, pose: wPoseOk(r) ? T("sì", "yes") : T("mancanti", "missing") })) },
    wres: { n: () => T("Risultati · vespe", "Results · wasps"), sql: "posture_results",
      cols: () => [["stimolo", T("stimolo", "stimulus")], ["misura", T("misura", "measure")], ["pose", T("pose", "poses")], ["prima", T("mediana prima", "median before"), 1], ["dopo", T("mediana dopo", "median after"), 1], ["V", "V", 1], ["p", "p", 1], ["r", "r", 1]],
      rows: () => WRES.flatMap(r => [["SLEAP", 2], ["NEST", 7]].map(([s, o]) => ({ stimolo: wStim(r[0]), misura: wMeas(r[1]), pose: s, prima: r[o], dopo: r[o + 1], V: r[o + 2], p: r[o + 3], r: r[o + 4] }))) },
    log: { n: () => T("Registro delle decisioni", "Decision log"), sql: "audit_log",
      cols: () => [["ora", T("ora", "time")], ["autore", T("autore", "author")], ["azione", T("azione", "action")]],
      rows: () => S.log.map(l => ({ ora: l.t.toLocaleTimeString(en() ? "en-GB" : "it-IT"), autore: l.who, azione: l.what })) }
  };
  const PRESETS = () => [
    [T("Farfalle in cui la proposta non concorda con il museo", "Butterflies where the proposal disagrees with the museum"), { t: "bf", f: [["accordo", "=", T("no", "no")]], g: "" }],
    [T("Granchi dentro il telaio", "Crabs inside the frame"), { t: "crab", f: [["telaio", "=", T("sì", "yes")]], g: "" }],
    [T("Episodi per sessione", "Episodes per session"), { t: "eps", f: [], g: "sessione" }],
    [T("Contatti alla finestra", "Contacts at the window"), { t: "eps", f: [["sessione", "=", "Window"], ["verifica", "=", vName("C")]], g: "" }],
    [T("Effetti con p < 0,05", "Effects with p < 0.05"), { t: "wres", f: [["p", "<", "0.05"]], g: "" }]
  ];
  const OPS = ["=", "≠", "∋", ">", "<"];
  function dbRows() {
    const tb = TABLES[S.db.t], cols = tb.cols(); let rows = tb.rows();
    S.db.f.forEach(([c, op, v]) => {
      const num = cols.find(x => x[0] === c)?.[2], vv = String(v).trim().replace(",", ".");
      rows = rows.filter(r => {
        const x = r[c]; if (x == null) return false;
        if (op === "∋") return String(x).toLowerCase().includes(String(v).toLowerCase());
        if (num && vv !== "" && !isNaN(vv)) { const a = +x, b = +vv; return op === "=" ? a === b : op === "≠" ? a !== b : op === ">" ? a > b : a < b; }
        const a = String(x).toLowerCase(), b = String(v).toLowerCase();
        return op === "=" ? a === b : op === "≠" ? a !== b : op === ">" ? a > b : a < b;
      });
    });
    if (S.db.q) { const q = S.db.q.toLowerCase(); rows = rows.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(q))); }
    if (S.db.sort) { const [c, d] = S.db.sort; rows = [...rows].sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * d); }
    return { cols, rows };
  }
  const fmtCell = v => (typeof v === "number" ? (Number.isInteger(v) ? v.toLocaleString(en() ? "en-GB" : "it-IT") : nf(v, v < 1 ? 4 : 1)) : esc(v));
  function dbSql(cols) {
    const w = S.db.f.map(([c, op, v]) => `${c} ${{ "≠": "<>", "∋": "LIKE" }[op] || op} ${op === "∋" ? `'%${v}%'` : isNaN(String(v).replace(",", ".")) || v === "" ? `'${v}'` : String(v).replace(",", ".")}`);
    const g = S.db.g;
    return `SELECT ${g ? `${g}, COUNT(*)` : "*"} FROM ${TABLES[S.db.t].sql}${w.length ? " WHERE " + w.join(" AND ") : ""}${g ? ` GROUP BY ${g}` : ""}${S.db.sort ? ` ORDER BY ${S.db.sort[0]}${S.db.sort[1] < 0 ? " DESC" : ""}` : ""};`;
  }
  function dbView() {
    const { cols, rows } = dbRows(), g = S.db.g;
    let grp = "";
    if (g) {
      const cnt = {}; rows.forEach(r => { const k = r[g] ?? "—"; cnt[k] = (cnt[k] || 0) + 1; });
      const ks = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]), mx = Math.max(1, ...Object.values(cnt));
      grp = `<div class="mk-grpby">${ks.map(k => `<button type="button" data-gfilter="${esc(k)}"><span>${esc(k)}</span><i style="width:${cnt[k] / mx * 100}%"></i><b>${cnt[k]}</b></button>`).join("")}</div>`;
    }
    return `<div class="mk-db">
      <aside class="mk-dbt"><h5>${T("Tabelle", "Tables")}</h5>${Object.keys(TABLES).map(k => `<button type="button" class="${S.db.t === k ? "on" : ""}" data-dbt="${k}"><span>${esc(TABLES[k].n())}</span><b>${TABLES[k].rows().length}</b></button>`).join("")}
        <h5>${T("Domande pronte", "Ready-made questions")}</h5>${PRESETS().map((p, i) => `<button type="button" class="mk-preset" data-preset="${i}">${esc(p[0])}</button>`).join("")}</aside>
      <div class="mk-dbm">
        <div class="mk-qb">
          ${S.db.f.map(([c, op, v], i) => `<div class="mk-row mk-cond"><span class="mk-lbl">${i ? T("e", "and") : T("dove", "where")}</span><select data-fc="${i}">${cols.map(x => `<option value="${x[0]}" ${x[0] === c ? "selected" : ""}>${esc(x[1])}</option>`).join("")}</select><select data-fo="${i}">${OPS.map(o => `<option ${o === op ? "selected" : ""}>${o}</option>`).join("")}</select><input class="mk-in" data-fv="${i}" value="${esc(v)}"><button type="button" class="mk-x" data-frm="${i}">${ic.no}</button></div>`).join("")}
          <div class="mk-row"><button type="button" class="mk-btn sm" data-act="fadd">+ ${T("condizione", "condition")}</button><label class="mk-lbl">${T("raggruppa per", "group by")} <select data-dbg><option value="">—</option>${cols.map(x => `<option value="${x[0]}" ${x[0] === g ? "selected" : ""}>${esc(x[1])}</option>`).join("")}</select></label><input class="mk-in" data-dbq placeholder="${T("cerca…", "search…")}" value="${esc(S.db.q)}"><span class="mk-sp"></span><button type="button" class="mk-btn sm" data-act="csv">${ic.dl}CSV</button>${S.db.t === "bf" ? `<button type="button" class="mk-btn sm" data-act="dwc">${ic.dl}Darwin Core</button>` : ""}</div>
          <code class="mk-sql">${esc(dbSql(cols))}</code>
        </div>
        ${grp}
        <div class="mk-tblwrap"><table class="mk-tbl"><thead><tr>${cols.map(x => `<th data-sort="${x[0]}">${esc(x[1])}${S.db.sort && S.db.sort[0] === x[0] ? (S.db.sort[1] > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead><tbody>
          ${rows.length ? rows.slice(0, 200).map(r => `<tr>${cols.map(x => `<td>${fmtCell(r[x[0]])}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${cols.length}" class="mk-empty">${S.db.t === "log" ? T("Nessuna decisione registrata.", "No decisions recorded.") : T("Nessuna riga.", "No rows.")}</td></tr>`}
        </tbody></table></div>
        <div class="mk-dbf">${rows.length} ${T("righe", "rows")}</div>
      </div>
    </div>`;
  }
  function download(name, text, type = "text/csv") {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const csvCell = v => { const s = String(v ?? ""); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

  /* ---------------- models ---------------- */
  const MODELS = () => [
    { k: "cls", n: T("Generi farfalle europee", "European butterfly genera"), s: T("classificatore · 78 generi · addestrato in NEST", "classifier · 78 genera · trained in NEST") },
    { k: "seg", n: T("Segmentatore farfalle", "Butterfly segmenter"), s: T("segmentazione · 1 classe · addestrato in NEST", "segmentation · 1 class · trained in NEST") },
    { k: "lab", n: T("Rilevatore cartellini", "Label detector"), s: T("rilevatore · cartellino, righello, color checker", "detector · label, ruler, colour checker") },
    { k: "sam", n: "SAM 3", s: T("segmentazione da testo · nessun addestramento", "text-prompted segmentation · no training") }
  ];
  function chart(series, xs, o) {
    const W = 640, H = 230, L = 44, R = 12, Tp = 12, B = 26, lo = o.min, hi = o.max;
    const X = i => L + (W - L - R) * (xs.length > 1 ? i / (xs.length - 1) : 0), Y = v => Tp + (H - Tp - B) * (1 - (v - lo) / (hi - lo));
    let s = `<svg class="mk-chart" viewBox="0 0 ${W} ${H}" data-n="${xs.length}">`;
    for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4; s += `<line class="gr" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${o.fmt(v)}</text>`; }
    [0, Math.floor((xs.length - 1) / 2), xs.length - 1].forEach(i => (s += `<text class="ax" x="${X(i)}" y="${H - 8}" text-anchor="middle">${xs[i]}</text>`));
    series.forEach(se => (s += `<polyline class="ln" style="stroke:${se.c}" points="${se.v.map((v, i) => `${X(i).toFixed(1)},${Y(Math.max(lo, Math.min(hi, v))).toFixed(1)}`).join(" ")}"/>`));
    s += `<line class="hv" x1="0" x2="0" y1="${Tp}" y2="${H - B}" style="opacity:0"/></svg>`;
    return s;
  }
  let chartData = null;
  function modelsView() {
    const mk = MODELS(), cur = S.model;
    return `<div class="mk-mods">
      <aside class="mk-dbt"><h5>${T("Modelli", "Models")}</h5>${mk.map(m => `<button type="button" class="${cur === m.k ? "on" : ""}" data-model="${m.k}"><span>${esc(m.n)}<small>${esc(m.s)}</small></span></button>`).join("")}</aside>
      <div class="mk-modm">${cur === "cls" ? modCls() : cur === "seg" ? modSeg() : cur === "lab" ? modLab() : modSam()}</div>
    </div>`;
  }
  function kpis(list) { return `<div class="mk-kpis">${list.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("")}</div>`; }
  function modCls() {
    const c = MOD.cls; if (!c) return "";
    const cv = c.curves, n = cv.epoch.length, hrs = cv.time[n - 1] / 3600;
    const acc = S.metric === "acc";
    const series = acc ? [{ n: "top-1", c: "#8a5b33", v: cv["metrics/accuracy_top1"] }, { n: "top-5", c: "#3f9a4f", v: cv["metrics/accuracy_top5"] }] : [{ n: T("addestramento", "train"), c: "#8a5b33", v: cv["train/loss"] }, { n: T("validazione", "validation"), c: "#2f7bbf", v: cv["val/loss"] }];
    chartData = { xs: cv.epoch, series, fmt: acc ? v => pct(v, 1) : v => nf(v, 3) };
    const hit1 = BF.filter(b => b.top5[0][0] === b.g.genus).length, hit5 = BF.filter(b => b.top5.some(t => t[0] === b.g.genus)).length;
    const runs = MOD.runs || [], arc = runs.find(r => r.mode === "arcface");
    const runName = r => (r.backend === "embed" ? `DINOv2 ViT-B/14 · ${r.mode === "arcface" ? "ArcFace" : T("prototipi", "prototypes")} · ${r.imgsz} px` : `YOLOv8s-cls · ${r.imgsz} px`);
    return `<div class="mk-mh"><h4>${T("Generi farfalle europee", "European butterfly genera")}</h4><span class="mk-chip ok">${T("in uso", "in use")}</span><small>european_butterfly_genera.pt · ${T("addestrato il", "trained on")} 21/07/2026</small></div>
      ${kpis([[pct(c.final["metrics/accuracy_top1"], 1), T("accuratezza top-1 in validazione", "top-1 validation accuracy")], [pct(c.final["metrics/accuracy_top5"], 1), "top-5"], ["11.780".replace(".", en() ? "," : "."), T("immagini, 78 generi", "images, 78 genera")], [`${n}/${c.epochs}`, T("epoche: arresto anticipato (pazienza 10)", "epochs: early stop (patience 10)")], [nf(hrs, 1) + " h", T("su CPU, 224 px, base YOLOv8s-cls", "on CPU, 224 px, YOLOv8s-cls base")]])}
      <div class="mk-row"><span class="mk-lbl">${T("Curva", "Curve")}</span><button type="button" class="mk-chipb ${acc ? "on" : ""}" data-metric="acc">${T("Accuratezza", "Accuracy")}</button><button type="button" class="mk-chipb ${!acc ? "on" : ""}" data-metric="loss">${T("Perdita", "Loss")}</button><span class="mk-legend2">${series.map(s => `<i style="background:${s.c}"></i>${s.n}`).join("")}</span></div>
      <div class="mk-chartw">${chart(series, cv.epoch, acc ? { min: 0.3, max: 1, fmt: v => Math.round(v * 100) + "%" } : { min: 0, max: Math.ceil(Math.max(...series[0].v, ...series[1].v)), fmt: v => nf(v, 1) })}<div class="mk-tt" id="mkTt"></div></div>
      <h5>${T("Confronto fra metodi sullo stesso insieme", "Methods compared on the same set")}</h5>
      <div class="mk-runs">${runs.map(r => `<div><span>${esc(runName(r))}</span><i style="width:${r.top1 * 100}%"></i><b>${pct(r.top1, 1)}</b></div>`).join("")}</div>
      ${arc ? `<p class="mk-tip">${T("Generi più difficili per DINOv2 + ArcFace (richiamo in validazione):", "Hardest genera for DINOv2 + ArcFace (validation recall):")} ${arc.per_class.slice(0, 5).map(q => `<i>${esc(q[0])}</i> ${pct(q[2], 0)}`).join(", ")}.</p>` : ""}
      <h5>${T("Prova su 17 foto del Natural History Museum", "Test on 17 Natural History Museum photos")} · top-1 ${hit1}/17 · top-5 ${hit5}/17</h5>
      <div class="mk-evals">${BF.map((b, i) => { const ok = b.top5[0][0] === b.g.genus; return `<button type="button" class="${ok ? "ok" : "bad"}" data-openbf="${i}"><img src="media/mock/bf/${b.k}_c.jpg" alt="" loading="lazy"><span><i>${esc(b.g.genus)}</i></span><small>${ok ? "✓" : "→ " + esc(b.top5[0][0])} ${pct(b.top5[0][1], 0)}</small></button>`; }).join("")}</div>`;
  }
  function modSeg() {
    const c = MOD.seg; if (!c) return "";
    const cv = c.curves, n = cv.epoch.length, acc = S.metric === "acc";
    const series = acc ? [{ n: "mAP50-95 " + T("maschera", "mask"), c: "#8a5b33", v: cv["metrics/mAP50-95(M)"] }, { n: "mAP50", c: "#3f9a4f", v: cv["metrics/mAP50(M)"] }] : [{ n: T("addestramento", "train"), c: "#8a5b33", v: cv["train/seg_loss"] }, { n: T("validazione", "validation"), c: "#2f7bbf", v: cv["val/seg_loss"] }];
    chartData = { xs: cv.epoch, series, fmt: acc ? v => nf(v, 3) : v => nf(v, 3) };
    return `<div class="mk-mh"><h4>${T("Segmentatore farfalle", "Butterfly segmenter")}</h4><span class="mk-chip ok">${T("in uso", "in use")}</span><small>butterfly_segmenter.pt · ${T("addestrato il", "trained on")} 14/07/2026</small></div>
      ${kpis([[nf(c.final["metrics/mAP50-95(M)"], 3), "mAP50-95 " + T("maschera", "mask")], [nf(c.final["metrics/precision(M)"], 3), T("precisione", "precision")], [nf(c.final["metrics/recall(M)"], 3), T("richiamo", "recall")], ["577 / 620", T("immagini / istanze", "images / instances")], [`${n} · 640 px`, T("epoche, base YOLOv8n-seg", "epochs, YOLOv8n-seg base")]])}
      <div class="mk-row"><span class="mk-lbl">${T("Curva", "Curve")}</span><button type="button" class="mk-chipb ${acc ? "on" : ""}" data-metric="acc">mAP</button><button type="button" class="mk-chipb ${!acc ? "on" : ""}" data-metric="loss">${T("Perdita", "Loss")}</button><span class="mk-legend2">${series.map(s => `<i style="background:${s.c}"></i>${s.n}`).join("")}</span></div>
      <div class="mk-chartw">${chart(series, cv.epoch, acc ? { min: 0.4, max: 1, fmt: v => nf(v, 2) } : { min: 0, max: 2, fmt: v => nf(v, 1) })}<div class="mk-tt" id="mkTt"></div></div>
      <p class="mk-tip">${T("Primo stadio per i lepidotteri: trova la farfalla e ne traccia il contorno; il classificatore riceve il ritaglio mascherato. Su tutte e 17 le foto del museo il contorno è stato trovato.", "First stage for Lepidoptera: it finds the butterfly and outlines it; the classifier receives the masked crop. On all 17 museum photos the outline was found.")}</p>
      <div class="mk-evals">${BF.map((b, i) => `<button type="button" class="ok" data-openbf="${i}"><img src="media/mock/bf/${b.k}_c.jpg" alt="" loading="lazy"><small>${pct(b.sc, 0)}</small></button>`).join("")}</div>`;
  }
  function modLab() {
    const nl = BF.reduce((s, b) => s + b.labels.filter(l => l.k === "label").length, 0);
    return `<div class="mk-mh"><h4>${T("Rilevatore cartellini", "Label detector")}</h4><span class="mk-chip ok">${T("incluso", "bundled")}</span><small>label_detector.pt</small></div>
      ${kpis([["3", T("classi: cartellino, righello, color checker", "classes: label, ruler, colour checker")], [nl, T("cartellini trovati sulle 17 foto", "labels found on the 17 photos")], ["16/17", T("righelli letti alla scala giusta", "rulers read at the right scale")]])}
      <p class="mk-tip">${T("Quando il rilevatore riconosce un righello, NEST ne misura le tacche e ricava i px/mm. Su una foto (n. 1, Papilio) le tacche sono state lette al doppio: lo si vede segnando 1 cm sul righello, e la persona corregge.", "When the detector recognises a ruler, NEST measures its ticks to get px/mm. On one photo (n. 1, Papilio) the ticks were read at double the spacing: marking 1 cm on the ruler shows it, and the person corrects it.")}</p>
      <button type="button" class="mk-btn" data-openbf="0">${T("Apri il n. 1 nel Canvas", "Open n. 1 in the Canvas")} →</button>`;
  }
  function modSam() {
    return `<div class="mk-mh"><h4>SAM 3</h4><span class="mk-chip">${T("su nodo di calcolo", "on a compute node")}</span><small>Meta · ${T("prompt di testo", "text prompts")}</small></div>
      ${kpis([["gorilla", T("prompt per Shabani e Kiyomasa", "prompt for Shabani and Kiyomasa")], ["wasp", T("prompt per le vespe", "prompt for the wasps")], ["0", T("immagini di addestramento", "training images")]])}
      <p class="mk-tip">${T("Basta indicare a parole che cosa cercare. NEST registra SAM 3 nel gruppo dei modelli come gli altri: ogni contorno è una proposta con fonte e confidenza.", "It is enough to say in words what to look for. NEST registers SAM 3 in the model pool like any other: every outline is a proposal with source and confidence.")}</p>
      <button type="button" class="mk-btn" data-gogor>${T("Vedi i contorni sul video", "See the outlines on the video")} →</button>`;
  }

  /* ---------------- render + events ---------------- */
  let gv = null, raf = 0;
  function render(keepScroll) {
    const sc = keepScroll ? [$(".mk-card")?.scrollTop, $(".mk-gal")?.scrollTop, $(".mk-tblwrap")?.scrollTop, $(".mk-epl")?.scrollTop, $(".mk-modm")?.scrollTop] : [];
    stopGor();
    root.innerHTML = shell() + tourHtml();
    if (keepScroll) [".mk-card", ".mk-gal", ".mk-tblwrap", ".mk-epl", ".mk-modm"].forEach((s, i) => { const el = $(s); if (el && sc[i]) el.scrollTop = sc[i]; });
    const title = document.getElementById("mkTitle");
    if (title) title.textContent = "NEST — " + ({ img: T("Immagini", "Images"), vid: "Video", db: "Database", models: T("Modelli", "Models") }[S.mode]);
    if (view() === "gor-bench") bindGor();
    if (view() === "wasp-bench") { const v = $("#mkWv"); if (v && !reduce) { const p = v.play(); if (p) p.catch(() => {}); } }
    if (S.mode === "models") bindChart();
    placeTour();
  }
  function toast(msg) {
    const el = $("#mkToast"); if (!el) return;
    el.innerHTML = msg; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600);
  }

  function stopGor() { cancelAnimationFrame(raf); if (gv) { gv.pause(); gv = null; } }
  function bindGor() {
    gv = $("#mkGv"); const tl = $("#mkTl"), head = $("#mkHead"), tm = $("#mkGt"), pp = $('[data-act="gplay"]');
    const upd = () => {
      if (!gv) return;
      const t = gv.currentTime || 0, ms = GT0 + t * 1000;
      head.style.left = (t * 1000 / GDUR * 100) + "%"; tm.textContent = mmss(ms);
      $$(".mk-epl li").forEach(li => { const e = WIN.find(x => x.n === +li.dataset.ep); li.classList.toggle("now", ms >= e.a && ms <= e.b); });
      if (!gv.paused) raf = requestAnimationFrame(upd);
    };
    gv.addEventListener("play", () => { pp.innerHTML = ic.pause; cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); });
    gv.addEventListener("pause", () => { pp.innerHTML = ic.play; upd(); });
    gv.addEventListener("seeked", upd);
    tl.addEventListener("pointerdown", e => { const b = tl.getBoundingClientRect(); seekGor(Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * GDUR / 1000, false); });
  }
  function seekGor(sec, play = true) {
    if (!gv) return;
    const go = () => { gv.currentTime = sec; if (play) { const p = gv.play(); if (p) p.catch(() => {}); } };
    if (gv.readyState < 1) { gv.preload = "auto"; gv.load(); gv.addEventListener("loadedmetadata", go, { once: true }); } else go();
  }
  function bindChart() {
    const svg = $(".mk-chart"), tt = $("#mkTt"); if (!svg || !chartData) return;
    const hv = $(".hv", svg), n = chartData.xs.length;
    const move = e => {
      const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 640;
      const i = Math.max(0, Math.min(n - 1, Math.round((x - 44) / (640 - 56) * (n - 1)))), px = 44 + (640 - 56) * i / (n - 1);
      hv.setAttribute("x1", px); hv.setAttribute("x2", px); hv.style.opacity = 1;
      tt.innerHTML = `<b>${T("epoca", "epoch")} ${chartData.xs[i]}</b>` + chartData.series.map(s => `<span><i style="background:${s.c}"></i>${esc(s.n)} ${chartData.fmt(s.v[i])}</span>`).join("");
      tt.style.left = (px / 640 * 100) + "%"; tt.classList.add("on");
    };
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerleave", () => { hv.style.opacity = 0; tt.classList.remove("on"); });
  }

  function decideBf(i, genus, quiet) {
    const b = BF[i]; if (!b || !genus) return;
    const prop = b.top5[0][0];
    S.bfDec[b.k] = genus;
    log("bf", `n. ${i + 1}: nome «${genus}»${genus !== prop ? ` (proposta: ${prop})` : ""}`, `n. ${i + 1}: name “${genus}”${genus !== prop ? ` (proposal: ${prop})` : ""}`);
    if (!quiet) toast(`${ic.ok}<span><b>${esc(genus)}</b> · ${T("registrato da", "recorded by")} ${esc(user())}</span>`);
  }

  root.addEventListener("click", e => {
    const el = e.target.closest("button, [data-li], [data-crab], polygon, tr[data-open], li[data-li], [data-gsel], .mk-tl i[data-ep]");
    if (!el || !root.contains(el)) return;
    const d = el.dataset;
    if (d.go) { S.mode = d.go; render(); return tourStepCheck(); }
    if (d.tab) { S.tab[S.proj[S.mode]] = d.tab; render(); return tourStepCheck(); }
    if (d.tabgo) { S.tab.wasp = d.tabgo; render(); return; }
    if (d.lay) { S.lay[d.lay] = !S.lay[d.lay]; if (d.lay === "cm") S.ppmDraft = null; render(true); return; }
    if (d.bf != null) { S.bf = +d.bf; S.lab = -1; S.ppmDraft = null; render(); return tourStepCheck(); }
    if (d.open != null && S.mode === "img") { S.bf = +d.open; S.lab = -1; S.tab.bf = "canvas"; render(); return; }
    if (d.openbf != null) { S.mode = "img"; S.proj.img = "bf"; S.tab.bf = "canvas"; S.bf = +d.openbf; S.lab = -1; render(); return; }
    if (d.gogor != null) { S.mode = "vid"; S.proj.vid = "gor"; render(); return; }
    if (d.li != null) { S.lab = S.lab === +d.li ? -1 : +d.li; render(true); return; }
    if (d.act === "sp") { S.lab = -1; render(true); return; }
    if (d.pick) { decideBf(S.bf, d.pick); render(true); return tourStepCheck(); }
    if (d.act === "accept") { decideBf(S.bf, BF[S.bf].top5[0][0]); render(true); return tourStepCheck(); }
    if (d.act === "undo") { const b = BF[S.bf]; delete S.bfDec[b.k]; log("bf", `n. ${S.bf + 1}: decisione annullata`, `n. ${S.bf + 1}: decision undone`); render(true); return; }
    if (d.act === "cm") { S.lay.cm = !S.lay.cm; S.ppmDraft = null; render(true); return tourStepCheck(); }
    if (d.act === "ppmok") {
      const b = BF[S.bf], v = +($('[data-act="ppm"]').value || 0); if (!(v > 0)) return;
      const old = bfPpm(b); S.scale[b.k] = v; S.ppmDraft = null;
      log("scale", `n. ${S.bf + 1}: scala ${nf(old, 1)} → ${nf(v, 1)} px/mm`, `n. ${S.bf + 1}: scale ${nf(old, 1)} → ${nf(v, 1)} px/mm`);
      toast(`${ic.ok}<span>${T("Scala corretta", "Scale corrected")}: <b>${nf(v, 1)} px/mm</b></span>`); render(true); return tourStepCheck();
    }
    if (d.act === "ppmreset") { delete S.scale[BF[S.bf].k]; S.ppmDraft = null; render(true); return; }
    if (d.acceptg) { let n = 0; BF.forEach((b, i) => { if (!bfGenus(b) && b.top5[0][0] === d.acceptg) { decideBf(i, d.acceptg, true); n++; } }); toast(`${ic.ok}<span><b>${esc(d.acceptg)}</b> · ${n} ${T("ritagli decisi con un clic", "crops decided with one click")}</span>`); render(true); return tourStepCheck(); }
    if (d.crabin != null) { S.crabIn = d.crabin === "1"; render(true); return; }
    if (d.crab != null) { S.crab = +d.crab; render(true); return; }
    if (d.gsel != null && !e.target.closest("input, button")) { S.gSel = +d.gsel; render(true); return; }
    if (d.gassign != null) {
      const v = ($("[data-gname]").value || "").trim(); if (!v) return;
      const i = +d.gassign; S.gNames[i] = v; log("grp", `${T("Gruppo", "Group")} ${i + 1}: «${v}» → ${groups[i].length} ritagli`, `Group ${i + 1}: “${v}” → ${groups[i].length} crops`);
      toast(`${ic.ok}<span><i>${esc(v)}</i> · ${groups[i].length} ${T("ritagli con una decisione", "crops with one decision")}</span>`);
      const nx = groups.findIndex((g, k) => !S.gNames[k]); if (nx >= 0) S.gSel = nx; render(true); return;
    }
    if (d.act === "gplay") { if (!gv) return; if (gv.paused) { if (gv.readyState < 1) { gv.preload = "auto"; gv.load(); } const p = gv.play(); if (p) p.catch(() => {}); } else gv.pause(); return; }
    if (d.ep != null && (el.classList.contains("mk-epgo") || el.tagName === "I")) { const ep = WIN.find(x => x.n === +d.ep); seekGor((ep.a - GT0) / 1000 + 0.01); return tourStepCheck(); }
    if (d.gdec) {
      const n = +d.n; S.gor[n] = S.gor[n] === d.gdec ? undefined : d.gdec; if (!S.gor[n]) delete S.gor[n];
      else log("ep", `${T("Episodio", "Episode")} ${n}: ${d.gdec === "ok" ? "contatto confermato" : "proposta scartata"}`, `Episode ${n}: ${d.gdec === "ok" ? "contact confirmed" : "proposal rejected"}`);
      const t = gv ? gv.currentTime : 0, playing = gv && !gv.paused; render(true); if (gv && t) { gv.preload = "auto"; seekGor(t, playing); } return tourStepCheck();
    }
    if (d.act === "gbulk") { let n = 0; WIN.forEach(e => { if (e.v === "C" && !S.gor[e.n]) { S.gor[e.n] = "ok"; n++; } }); log("ep", `${n} episodi «contatto» confermati insieme`, `${n} “contact” episodes confirmed together`); toast(`${ic.ok}<span>${n} ${T("episodi confermati con un clic", "episodes confirmed with one click")}</span>`); render(true); return tourStepCheck(); }
    if (d.wclip != null) { S.wasp = +d.wclip; render(); return; }
    if (d.wpose) { S.wpose = d.wpose; render(true); return; }
    if (d.dbt) { S.db = { t: d.dbt, f: [], g: "", sort: null, q: "" }; render(); return; }
    if (d.preset != null) { const p = PRESETS()[+d.preset][1]; S.db = { t: p.t, f: p.f.map(x => [...x]), g: p.g, sort: null, q: "" }; render(); return tourStepCheck(); }
    if (d.act === "fadd") { const c = TABLES[S.db.t].cols()[0][0]; S.db.f.push([c, "=", ""]); render(true); return; }
    if (d.frm != null) { S.db.f.splice(+d.frm, 1); render(true); return; }
    if (d.gfilter != null) { S.db.f.push([S.db.g, "=", d.gfilter]); S.db.g = ""; render(true); return; }
    if (d.sort) { const s = S.db.sort; S.db.sort = s && s[0] === d.sort ? (s[1] > 0 ? [d.sort, -1] : null) : [d.sort, 1]; render(true); return; }
    if (d.act === "csv") { const { cols, rows } = dbRows(); download(`nest_${TABLES[S.db.t].sql}.csv`, [cols.map(c => c[0]).join(","), ...rows.map(r => cols.map(c => csvCell(r[c[0]])).join(","))].join("\n")); toast(`${ic.dl}<span>${rows.length} ${T("righe esportate", "rows exported")}</span>`); return; }
    if (d.act === "dwc") {
      const h = ["occurrenceID", "basisOfRecord", "institutionCode", "catalogNumber", "scientificName", "taxonRank", "identifiedBy", "identificationRemarks", "recordedBy", "eventDate", "locality", "country"];
      const rows = BF.map(b => { const g = bfGenus(b); return ["gbif:" + b.g.gbif, "PreservedSpecimen", "NHMUK", b.g.catalogNumber, g || "", g ? "genus" : "", g ? user() : "", g ? "" : `proposta del modello: ${b.top5[0][0]} (${(b.top5[0][1] * 100).toFixed(1)} %)`, b.g.recordedBy, b.g.eventDate, b.g.locality, b.g.country]; });
      download("occurrence.txt", [h.join("\t"), ...rows.map(r => r.map(v => String(v).replace(/\t|\n/g, " ")).join("\t"))].join("\n"), "text/tab-separated-values");
      toast(`${ic.dl}<span>occurrence.txt · ${T("i nomi non decisi restano vuoti", "undecided names stay empty")}</span>`); return;
    }
    if (d.model) { S.model = d.model; S.metric = "acc"; render(); return tourStepCheck(); }
    if (d.metric) { S.metric = d.metric; render(true); return; }
    if (d.tour === "next") return tourGo(tour.i + 1);
    if (d.tour === "prev") return tourGo(tour.i - 1);
    if (d.tour === "end") return tourEnd();
    if (d.tour === "start") return tourGo(0);
  });
  root.addEventListener("change", e => {
    const el = e.target, d = el.dataset;
    if (d.proj != null) { S.proj[S.mode] = el.value; render(); return tourStepCheck(); }
    if (d.act === "other") { const v = el.value.trim(); if (v) { decideBf(S.bf, v[0].toUpperCase() + v.slice(1)); render(true); tourStepCheck(); } return; }
    if (d.fc != null) { S.db.f[+d.fc][0] = el.value; render(true); return; }
    if (d.fo != null) { S.db.f[+d.fo][1] = el.value; render(true); return; }
    if (d.fv != null) { S.db.f[+d.fv][2] = el.value; render(true); return; }
    if (d.dbg != null) { S.db.g = el.value; render(true); return; }
  });
  root.addEventListener("input", e => {
    const el = e.target, d = el.dataset;
    if (d.act === "ppm") { S.ppmDraft = +el.value || null; const b = BF[S.bf]; const svg = $(".mk-img svg"); if (svg) svg.innerHTML = bfSvg(b); }
    if (d.dbq != null) { S.db.q = el.value; clearTimeout(root._q); root._q = setTimeout(() => { render(true); const q = $("[data-dbq]"); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); }
  });
  root.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.gname != null) { e.preventDefault(); $(`[data-gassign="${S.gSel}"]`)?.click(); } if (e.key === "Enter" && e.target.dataset.act === "ppm") { e.preventDefault(); $('[data-act="ppmok"]')?.click(); } });

  /* ---------------- guided tour ---------------- */
  const iPar = BF.findIndex(b => b.g.genus === "Iphiclides"), iPap = BF.findIndex(b => b.g.genus === "Papilio");
  const STEPS = () => [
    { go() { Object.assign(S, { mode: "img", bf: 0, lab: -1 }); S.proj.img = "bf"; S.tab.bf = "canvas"; S.lay = { poly: true, lab: true, rul: true, cm: false }; }, sel: ".mk-stage",
      t: T("Una farfalla del Natural History Museum di Londra. Il segmentatore di NEST ne ha tracciato il contorno (verde); il rilevatore ha trovato i cartellini (blu) e il righello (rosa). Con un clic su un cartellino se ne legge la trascrizione.", "A butterfly from the Natural History Museum in London. NEST's segmenter traced its outline (green); the detector found the labels (blue) and the ruler (pink). Clicking a label shows its transcription.") },
    { go() { S.bf = 0; }, sel: ".mk-name", done: () => !!S.bfDec[BF[0]?.k],
      t: T("Il classificatore propone un genere con la sua confidenza. Il nome entra nei dati solo dopo un clic su «Accetta».", "The classifier proposes a genus with its confidence. The name enters the data only after a click on “Accept”.") },
    { go() { S.bf = iPar; S.lab = -1; }, sel: ".mk-name", done: () => !!S.bfDec[BF[iPar]?.k],
      t: T("Qui il modello sbaglia con l'82 % di confidenza: propone Euchloe, ma è un podalirio, Iphiclides podalirius. Il genere giusto non è fra le cinque proposte: va scritto «Iphiclides» nel campo e confermato con Invio.", "Here the model is wrong with 82 % confidence: it proposes Euchloe, but this is a scarce swallowtail, Iphiclides podalirius. The right genus is not among the five proposals: “Iphiclides” has to be typed in the field and confirmed with Enter.") },
    { go() { S.bf = iPap; S.lab = -1; S.lay.cm = true; S.ppmDraft = null; }, sel: ".mk-meas", done: () => S.scale[BF[iPap]?.k] != null,
      t: T("Il righello è stato letto al doppio: i segni rossi da 1 cm cadono ogni 2 cm. Il valore giusto è 22,5 px/mm: una volta applicato, l'ingombro si ricalcola e la correzione resta nel registro.", "The ruler was read at double the spacing: the red 1 cm marks fall every 2 cm. The right value is 22.5 px/mm: once applied, the extent is recomputed and the correction stays in the log.") },
    { go() { S.tab.bf = "gallery"; }, sel: ".mk-gal",
      t: T("La galleria raggruppa i ritagli per proposta: con «Accetta il gruppo» si decide un gruppo intero in un clic.", "The gallery groups crops by proposal: “Accept group” decides a whole group with one click.") },
    { go() { S.mode = "img"; S.proj.img = "crab"; S.tab.crab = "canvas"; }, sel: ".mk-stage",
      t: T("Un rilievo di campo in mangrovia: 63 granchi in una foto da 45 megapixel, 26 dentro il telaio. A terra non c'è una scala, quindi l'area è sconosciuta e la densità non si calcola.", "A mangrove field survey: 63 crabs in one 45-megapixel photo, 26 inside the frame. There is no scale on the ground, so the area is unknown and no density is computed.") },
    { go() { S.mode = "vid"; S.proj.vid = "gor"; }, sel: ".mk-props",
      t: T("Shabani e Kiyomasa alla finestra: il modello propone 19 episodi di contatto. Con un clic sull'orario si rivede l'episodio, che poi si conferma o si scarta.", "Shabani and Kiyomasa at the window: the model proposes 19 contact episodes. Clicking a time replays the episode, which is then confirmed or rejected.") },
    { go() { S.mode = "db"; const p = PRESETS()[0][1]; S.db = { t: p.t, f: p.f.map(x => [...x]), g: "", sort: null, q: "" }; }, sel: ".mk-db", at: "br",
      t: T("Tutto finisce in un database: farfalle, granchi, episodi, vespe e il registro delle decisioni. Le righe si possono filtrare, raggruppare ed esportare in CSV o Darwin Core.", "Everything ends up in one database: butterflies, crabs, episodes, wasps and the decision log. Rows can be filtered, grouped and exported to CSV or Darwin Core.") },
    { go() { S.mode = "models"; S.model = "cls"; S.metric = "acc"; }, sel: ".mk-chartw",
      t: T("Il classificatore è stato addestrato in NEST su 11.780 immagini: qui le curve per epoca, il confronto con DINOv2 e la prova sulle 17 foto del museo.", "The classifier was trained in NEST on 11,780 images: here are the per-epoch curves, the comparison with DINOv2 and the test on the 17 museum photos.") },
    { go() {}, sel: ".mk-top",
      t: T("La visita finisce qui; la demo resta esplorabile liberamente. Le decisioni prese sono in Database › Registro delle decisioni.", "The tour ends here; the demo can still be explored freely. The decisions made are in Database › Decision log.") }
  ];
  const tour = { on: false, i: 0, intro: true };
  function tourHtml() {
    if (tour.intro && !tour.on) return `<div class="mk-intro"><div><b>${T("Visita guidata", "Guided tour")}</b><p>${T("Due minuti fra farfalle, granchi, gorilla, database e modelli. In alternativa, la demo si può esplorare liberamente.", "Two minutes through butterflies, crabs, gorillas, database and models. Alternatively, the demo can be explored freely.")}</p><div class="mk-row"><button type="button" class="mk-btn pri" data-tour="start">${T("Inizia", "Start")} →</button><button type="button" class="mk-btn" data-tour="end">${T("Esplorazione libera", "Free exploration")}</button></div></div></div>`;
    if (!tour.on) return "";
    const st = STEPS()[tour.i], n = STEPS().length;
    return `<div class="mk-spot" id="mkSpot"></div><div class="mk-bub" id="mkBub"><small>${tour.i + 1} / ${n}</small><p>${st.t}</p><div class="mk-row">${tour.i ? `<button type="button" class="mk-btn sm" data-tour="prev">←</button>` : ""}<button type="button" class="mk-btn pri sm" data-tour="${tour.i < n - 1 ? "next" : "end"}">${tour.i < n - 1 ? T("Avanti", "Next") + " →" : T("Fine", "Done")}</button><button type="button" class="mk-link" data-tour="end">${T("Esci", "Exit")}</button></div></div>`;
  }
  function tourGo(i) {
    const n = STEPS().length; if (i < 0 || i >= n) return tourEnd();
    tour.on = true; tour.intro = false; tour.i = i; STEPS()[i].go(); render();
    const tb = document.getElementById("mkTourBtn"); if (tb) tb.classList.add("on");
  }
  function tourEnd() { tour.on = false; tour.intro = false; render(true); const tb = document.getElementById("mkTourBtn"); if (tb) tb.classList.remove("on"); }
  function tourStepCheck() {
    if (!tour.on) return;
    const st = STEPS()[tour.i];
    if (st.done && st.done()) { const b = $("#mkBub"); if (b) b.classList.add("done"); }
    placeTour();
  }
  function placeTour() {
    if (!tour.on) return;
    requestAnimationFrame(() => {
      const st = STEPS()[tour.i], tg = $(st.sel), spot = $("#mkSpot"), bub = $("#mkBub"); if (!spot || !bub) return;
      if (st.done && st.done()) bub.classList.add("done");
      const R = root.getBoundingClientRect();
      if (!tg) { spot.style.opacity = 0; return; }
      const sc = tg.closest(".mk-card, .mk-modm");
      if (sc && sc !== tg) { const d = tg.getBoundingClientRect().top - sc.getBoundingClientRect().top - 10; if (d > 0) sc.scrollTop += d; }
      const r = tg.getBoundingClientRect(), pad = 4;
      Object.assign(spot.style, { left: r.left - R.left - pad + "px", top: r.top - R.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px", opacity: 1 });
      const bw = Math.min(330, R.width - 24), bh = bub.offsetHeight;
      let x = r.right - R.left + 14, y = r.top - R.top;
      if (r.width * r.height > 0.3 * R.width * R.height && R.width > 700) {
        x = st.at === "br" ? r.right - R.left - bw - 14 : r.left - R.left + 14; y = st.at === "br" ? r.bottom - R.top - bh - 14 : r.top - R.top + 14;
      }
      else if (x + bw > R.width - 8) x = r.left - R.left - bw - 14;
      if (x < 8) { x = Math.max(8, Math.min(R.width - bw - 8, r.left - R.left + (r.width - bw) / 2)); y = r.bottom - R.top + 12; if (y + bh > R.height - 8) y = Math.max(8, r.top - R.top - bh - 12); }
      y = Math.max(8, Math.min(R.height - bh - 8, y));
      Object.assign(bub.style, { left: x + "px", top: y + "px", width: bw + "px" });
    });
  }
  addEventListener("resize", () => placeTour());
  const tb = document.getElementById("mkTourBtn");
  if (tb) tb.addEventListener("click", () => (tour.on ? tourEnd() : tourGo(0)));

  // genus list for the free-text field
  if (MOD.cls) { const dl = document.createElement("datalist"); dl.id = "mkGenera"; dl.innerHTML = MOD.cls.classes.map(c => `<option value="${esc(c)}">`).join(""); document.body.appendChild(dl); }

  I18N.on(() => render(true));
  render();
})();
