/* NEST — landing page interactions (2026-12) */
(() => {
  "use strict";
  const D = window.NEST_DATA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* =========================================================
     i18n
     ========================================================= */
  const EN = {
    "nav.what": "What it does", "nav.demo": "Try it", "nav.video": "Video", "nav.rules": "Principles", "nav.services": "Services", "nav.team": "Team", "nav.cta": "Join the beta",
    "hero.hud": "SAM 3 · one outline per individual · KIY / SHA", "hero.hud2": "outlines computed by NEST",
    "hero.eyebrow": "Biodiversity data from photos and video",
    "hero.h1a": "From pixels", "hero.h1b": "<em>to data.</em>",
    "hero.lead": "NEST turns museum drawers, herbarium sheets, field surveys and behaviour videos into verified scientific data. Models propose, people decide. All on your own computer, even offline.",
    "hero.rot": "Right now it is looking at:", "hero.cta1": "Try it below", "hero.cta2": "Watch the videos",
    "hero.s1": "crabs segmented in a single 45-megapixel field photograph",
    "hero.s2": "raw wasp videos, all the way to the result of a published paper",
    "hero.s3n": "0.67 → 0.90", "hero.s3": "precision of “contact” between gorillas once depth is added",
    "hero.s4": "families of standard formats in and out, from Darwin Core to NWB",
    "mq.1": "insect drawers", "mq.2": "herbarium sheets", "mq.3": "handwritten labels", "mq.4": "mangrove plots", "mq.5": "drone images", "mq.6": "Polistes nests", "mq.7": "zoo gorillas", "mq.8": "camera traps", "mq.9": "paintings",
    "mat.eyebrow": "Three kinds of material, one data model",
    "mat.h2": "Images and video arrive faster<br>than anyone can <em>transcribe them.</em>",
    "mat.lead": "Collections, surveys and behavioural studies share one problem: models reduce the work, but their output only becomes data once someone has checked it. NEST makes that check fast, traceable and shared.",
    "mat.c1k": "COLLECTIONS", "mat.c1t": "Museum specimens",
    "mat.c1p": "Drawers, herbarium sheets and single specimens become one record per specimen: crop, catalogue number, linked and transcribed labels, Darwin Core fields, determination history.",
    "mat.c2k": "FIELD", "mat.c2t": "Field surveys",
    "mat.c2p": "Plot and drone photographs: tiled detection on huge images, names given to whole groups, plot × taxon tables with densities. An empty plot is not an unsurveyed plot.",
    "mat.c3k": "BEHAVIOUR", "mat.c3t": "Behaviour video",
    "mat.c3p": "Arenas, nests, zoos and camera traps: tracks, poses, scene elements, ethogram, interactions and statistical comparisons between conditions. Every row of an analysis links back to its frames.",
    "herb.eyebrow": "Try it 1 · Collections",
    "herb.h2": "From a herbarium sheet<br>to a <em>record ready for GBIF.</em>",
    "herb.lead": "A real sheet from the GJO herbarium in Graz, processed by NEST. Walk through the six steps: the outline, the boxes, the ruler and the raw transcription are the ones the application produced. Here, the decision is yours.",
    "demo.live": "real data",
    "plot.eyebrow": "Try it 2 · Field",
    "plot.h2": "Sixty-three crabs.<br><em>One photograph. None counted twice.</em>",
    "plot.lead": "An 8192 × 5464 pixel photograph of a mangrove plot. NEST processes it at full resolution in overlapping tiles and merges the results in two passes, so an animal sitting across two tiles stays one. Hover over the photograph for the loupe.",
    "plot.tag": "tiled detection", "plot.run": "Run again",
    "plot.k1": "crabs segmented", "plot.k2": "full-resolution tiles", "plot.k3": "inside the plot, i.e. inside the frame on the ground",
    "plot.side": "This photograph carries no scale: NEST says so (“area unknown”) instead of computing a density. With a ground reference or drone metadata, the area follows from altitude, focal length and sensor width.",
    "gal.eyebrow": "Gallery",
    "gal.h3": "93 crops, 7 groups. <em>Decide on groups.</em>",
    "gal.note": "Real crops from the project, grouped by visual similarity with DINOv2 and the same spherical k-means NEST uses. Select a group and name it: every member gets the determination at once.",
    "gal.s1": "crops determined", "gal.s2": "decisions", "gal.s3": "crops per decision",
    "gal.ph": "e.g. Brachyura sp. 1", "gal.go": "Assign to the whole group",
    "beh.eyebrow": "Video · Behaviour",
    "beh.h2": "From raw video<br>to a <em>statistical comparison.</em>",
    "beh.lead": "Sessions, tracks, poses and ethogram in one view. SAM 3 follows outlines through the whole video, a person assigns fragments to individuals, geometric rules turn distances and angles into behaviour proposals.",
    "beh.t1": "Outlines that follow the animals", "beh.t1s": "Shabani and Kiyomasa at the window: one outline per individual, the ethogram filling in underneath.",
    "beh.t2": "Fragments that become individuals", "beh.t2s": "The tracker loses the wasps and finds them again under new names. A single decision merges the fragments into the foundress.",
    "beh.t3": "Contacts that become proposals", "beh.t3s": "Foundress and intruder on the comb, with cells mapped by SAM 3. When the outlines come closer than a threshold, a “contact” proposal is born.",
    "beh.t4": "The rule is checked on the frame", "beh.t4s": "The measure runs under the video; where the curve drops below the line, the foundress is on the intruder.",
    "dep.l": "colour", "dep.r": "depth · Depth Anything V2", "dep.far": "far", "dep.near": "near",
    "dep.p1": "Hands touching", "dep.p2": "Outlines overlapping",
    "dep.eyebrow": "Contact or overlap?",
    "dep.h2": "Two outlines that touch <em>in the image</em> do not necessarily touch.",
    "dep.lead": "One may be in front of the other. NEST checks every contact proposal against a monocular depth estimate along the shared border. Drag the handle across the frame.",
    "dep.m1": "Precision of “contact”", "dep.m1v": "0.67 → 0.90", "dep.m2": "Recall", "dep.m2v": "1.00 → 0.79",
    "dep.note": "85 episodes from zoo footage of gorillas, rated from three frames each by a single rater (an AI assistant used during development, not a primatologist). Grey bar: without depth; green: with depth.",
    "rep.eyebrow": "Test bench · Legan, Vogt & Sheehan 2023",
    "rep.h2": "We redid a published paper,<br><em>starting from the raw videos.</em>",
    "rep.lead": "Six Polistes fuscatus foundresses filmed for 320 s before and after the presentation of a dead conspecific, and on another day of a bare dowel. 36 videos imported in one step, poses imported from SLEAP, comb cells proposed by SAM 3, exact paired Wilcoxon test. The published result holds.",
    "rep.vid": "Same foundress, before and after the intruder: first wings folded and still, then wings spread for most of the five minutes.",
    "rep.c1": "Intruder", "rep.c2": "Bare dowel", "rep.p1": "Authors' poses (SLEAP)", "rep.p2": "Poses from the model trained in NEST",
    "rep.l1": "median before", "rep.l2": "median after", "rep.l3": "n = 6 nests · exact paired Wilcoxon",
    "rep.note": "The interface reports values and draws no conclusions: tests are not corrected for multiple comparisons, and the results page says so.",
    "app.eyebrow": "The application", "app.h2": "One program.<br><em>Images and video, one database.</em>",
    "rules.eyebrow": "Five rules", "rules.h2": "They apply to every button <em>in the application.</em>",
    "r1.t": "Decisions are made on groups", "r1.p": "Name a cluster of similar crops or approve a queue ordered by uncertainty, instead of handling items one at a time.",
    "r2.t": "Models propose, people decide", "r2.p": "Every box, transcription, name or bout is a proposal with its source and confidence. It becomes data when a person accepts it; the decision stays in the log with its author.",
    "r3.t": "Missing information is declared", "r3.p": "Track gaps, bouts cut by the end of a clip, photos without GPS, unsurveyed plots: recorded as missing, never filled with estimates.",
    "r4.t": "Local by default", "r4.p": "Inference, training and storage run on your computer; language models run locally through Ollama. Cloud and remote computation are on only if you choose.",
    "r5.t": "Standards at the boundary", "r5.p": "Results leave as Darwin Core Archive, Camtrap DP, BORIS, NWB or YOLO/COCO datasets, and open in GBIF, R, BORIS or DANDI without hand-written converters.",
    "cmp.eyebrow": "Computation and models", "cmp.h2": "Light on a laptop.<br><em>Powerful when it matters.</em>",
    "cmp.lead": "The interface runs on an ordinary computer, without a GPU. Training, SAM 3, pose and depth can go to a GPU workstation, to Kaggle or into an offline package, always through the same job contract.",
    "cmp.f1": "<b>Queued training</b> of detectors, segmenters, pose models and classifiers, compared side by side.",
    "cmp.f2": "<b>A few examples are enough</b>: prototype or ArcFace classifier on frozen embeddings, with an “unknown” class.",
    "cmp.f3": "<b>Datasets from GBIF</b> with each image's licence: the most restrictive one is carried to the dataset and the model.",
    "cmp.f4": "<b>Ready-made models</b>: SAM 3, MegaDetector, DeepFaune, SuperAnimal, Depth Anything V2, each with its provenance.",
    "cmp.n0": "Your computer", "cmp.n0s": "interface · data · decisions", "cmp.n1": "Local", "cmp.n1s": "the machine's own CPU or GPU",
    "cmp.n2": "Compute node", "cmp.n2s": "GPU workstation over SSH · SAM 3 on a 320 s video ≈ 20 min on an RTX 5090",
    "cmp.n3s": "a borrowed GPU, when you have none", "cmp.n4": "Offline package", "cmp.n4s": "carried to wherever the GPU is, and back",
    "std.eyebrow": "In and out", "std.h2": "It speaks <em>the language of other tools.</em>",
    "std.1": "collections and surveys, with annotated media", "std.2": "camera traps, empty clips included", "std.3": "annotation projects, both ways", "std.4": "trajectories and behavioural intervals", "std.5": "datasets for detection, segmentation, pose", "std.6": "exports and imports of existing databases", "std.7": "poses imported and compared with NEST's own",
    "art.eyebrow": "Beyond biology", "art.h2": "A painting, too, <em>is a collection of objects.</em>",
    "art.lead": "With SAM 3 you just write what to look for: “tree”, “person”, “basket”. The same Canvas that separates insects from labels segments figures and objects in a nineteenth-century painting, for art museums, archives and ethnographic collections.",
    "svc.eyebrow": "How we work", "svc.h2": "On your own, <em>or with us beside you.</em>",
    "svc.a.tag": "SELF-SERVICE", "svc.a.t": "Your team, our software", "svc.a.p": "Museum or lab staff use NEST on their own; we prepare it on your collection.",
    "svc.a.1": "Installation and initial training", "svc.a.2": "Project setup: prefixes, Darwin Core fields, workflows", "svc.a.3": "Detectors and classifiers trained on your specimens", "svc.a.4": "A GPU compute node, if needed", "svc.a.5": "Support and updates",
    "svc.b.tag": "FULL SERVICE", "svc.b.t": "We come to you", "svc.b.p": "The NEST team handles the whole process, from photography to data delivery.",
    "svc.b.1": "Preliminary assessment of the collection or material", "svc.b.2": "On-site acquisition", "svc.b.3": "Processing and verification of the data", "svc.b.4": "Delivery as a Darwin Core Archive, ready for GBIF", "svc.b.5": "Ongoing support",
    "team.eyebrow": "The team", "team.h2": "Museums are not dusty storerooms.<br><em>They are data waiting.</em>",
    "team.desc": "Former researcher at La Specola Museum, Florence",
    "beta.eyebrow": "Beta programme", "beta.h2": "Bring your collection, your survey, <em>your videos.</em>",
    "beta.lead": "We work with a small group of museums and labs. Leave us an address: we will write to you for a demo on your own material and for beta access.",
    "beta.ph": "Your email", "beta.go": "Request access",
    "faq.eyebrow": "Frequently asked questions",
    "faq.q1": "What material can I process?", "faq.a1": "Insect drawers, herbarium sheets, single specimens with their labels, plot and drone photographs, videos from labs, nests, zoos and camera traps. Non-biological collections too, such as paintings and objects, with SAM 3's text-prompted segmentation.",
    "faq.q2": "Do I need an internet connection?", "faq.a2": "No. Inference, training and storage are local, and language models run on the computer through Ollama. Cloud models, project sharing and remote computation are optional and switched on explicitly.",
    "faq.q3": "Do I need a GPU?", "faq.a3": "No: the interface runs on Windows, macOS and Linux with 8 GB of RAM (16 recommended). A GPU helps with training, SAM 3 and local language models, and can be replaced by a remote compute node or Kaggle.",
    "faq.q4": "Does the AI decide for me?", "faq.a4": "No. Every model output is a proposal with its source and confidence; it becomes data only when a person accepts or corrects it, and the decision is kept in an append-only log. The verbatim label text is always kept next to the interpreted fields.",
    "faq.q5": "Can I import the data I already have?", "faq.a5": "Yes: CSV, XLSX, Darwin Core Archive, Specify and Symbiota exports, Access and SQLite relational databases mapped onto Darwin Core; for video, BORIS projects, DeepLabCut and SLEAP poses, tracks from other tools.",
    "faq.q6": "Can several people work together?", "faq.a6": "Yes. Projects can be shared and co-edited, with a field-by-field activity log from which a single change can be reverted. Photographs and databases stay on each person's machine.",
    "faq.q7": "Is it available yet?", "faq.a7": "NEST is under active development and we use it on real material. The installers have not yet been validated end to end on a clean machine, so for now we work with beta groups that we follow in person.",
    "foot.p": "Neural Extraction for Specimens Tagging. Biodiversity data from photos and video, verified by people.",
    "foot.credits": "Sources of images and video",
    "cr.1": "Gorillas: videos by Something About Gorillas (“The Shabani Group”), Wikimedia Commons, CC BY 3.0. Outlines, poses and depth computed by NEST.",
    "cr.2": "Wasps: videos and SLEAP tracking by Legan, Vogt and Sheehan (2023), <i>Ecology and Evolution</i> 13: e10436, Zenodo 6582229, CC BY 4.0.",
    "cr.3": "Herbarium: <i>Quercus pubescens</i>, GJO 0099640, Universalmuseum Joanneum, Graz; <a href=\"https://www.gbif.org/occurrence/2560349919\" target=\"_blank\" rel=\"noopener\">GBIF 2560349919</a>, CC BY 4.0.",
    "cr.4": "Crabs: photographs from a mangrove survey used to develop the field workflow.",
    "cr.5": "Painting: Francesco Gioli, “Peasant women in Tuscany”, public domain.",
    "foot.tag": "Making every collection a heritage open to the world.",
    "ck.t": "Analytics cookies", "ck.p": "With your consent we use Microsoft Clarity to understand how the site is used. Anonymous data; you can decline and lose nothing.", "ck.y": "Accept", "ck.n": "Decline"
  };

  // strings used only by scripts
  const X = {
    it: {
      title: "NEST — Dai pixel ai dati di biodiversità",
      rot: ["gorilla", "granchi di mangrovia", "vespe Polistes", "fogli d'erbario", "cassette entomologiche", "cartellini scritti a mano", "fototrappole", "dipinti"],
      steps: [
        ["Rileva", "Esemplare, cartellino e righello, trovati insieme da due modelli YOLO."],
        ["Misura", "Il righello fissa la scala della foto."],
        ["Collega", "Il cartellino va all'esemplare per geometria, non per supposizione."],
        ["Leggi", "Trascrizione grezza del cartellino, conservata così com'è."],
        ["Decidi", "Le proposte diventano dati solo con una decisione."],
        ["Esporta", "Una riga Darwin Core Archive, pronta per GBIF."]
      ],
      stDone: "fatto", stNow: "ora",
      det: "Rilevamenti", specimen: "esemplare", label: "cartellino", ruler: "righello", conf: "confidenza",
      detNote: "Il contorno dell'esemplare viene dalla segmentazione; per i fogli d'erbario si può addestrare un rilevatore dedicato in Gestione modelli.",
      scaleT: "Scala", scaleV: "px/mm dal righello",
      scaleNote: "Con la scala nota, lunghezza e larghezza dell'esemplare si calcolano in millimetri. Senza righello, la misura resta dichiarata come mancante.",
      linkT: "Attribuzione", linkM: "metodo: geometria (esemplare singolo)",
      linkNote: "Contenimento, sovrapposizione, vicinanza; QR e codici a barre quando ci sono. I casi ambigui restano non collegati, invece di essere indovinati. Un collegamento fatto a mano non viene mai cambiato.",
      readT: "Tesseract · testo grezzo",
      readNote: "Sui cartellini fitti d'erbario Tesseract sbaglia spesso: guarda il numero di catalogo e il raccoglitore. Per questo il testo grezzo resta accanto ai campi, e una persona decide.",
      decT: "Proposte dal testo letto", decAll: "Accetta le restanti", accept: "Accetta", fix: "Correggi", missing: "non letto", declare: "Dichiara mancante",
      decNote: "In questa demo le proposte sono estratte dalla trascrizione qui sopra; in NEST lo fa un modello linguistico locale. Le correzioni seguono il record GBIF 2560349919.",
      decided: "deciso", accepted: "accettato", declaredMissing: "dichiarato mancante", who: "A. Curatore",
      left: n => n === 0 ? "Record completo: tutti i campi hanno una decisione." : `${n} ${n === 1 ? "campo da decidere" : "campi da decidere"}`,
      expT: "occurrence.txt · Darwin Core Archive", pending: "da decidere", toExport: "Vai all'esportazione →",
      expNote: "Il testo verbatim viaggia con il record; la storia delle determinazioni esce come identifiedBy e dateIdentified.",
      tipCrab: "granchio", group: "Gruppo", crops: "ritagli", sim: "somiglianza al centro del gruppo",
      pick: "Seleziona un gruppo ↑", sel: (g, n) => `<b>Gruppo ${g}</b> · ${n} ritagli`,
      beh: [
        ["SAM 3 · Bench · sessione «Window»", "Un contorno per animale, ognuno con il suo nome (KIY, SHA, M-01). Sotto, la riga dell'etogramma «Social play» si riempie mentre il video scorre."],
        ["SAM 3 · identità", "Ogni colore è un frammento di traccia: il tracciatore perde la vespa e la ritrova con un nome nuovo. Una decisione della persona li riunisce in un individuo."],
        ["Interazioni", "Celle del favo proposte da SAM 3 (C1–C16), tracce della fondatrice e dell'intrusa. La distanza fra i due contorni diventa una misura nel tempo."],
        ["Costruttore di misure", "In alto, la distanza fra le due vespe in lunghezze del corpo; sotto, la stessa distanza nei cinque minuti con la soglia della regola. I tratti verdi diventano proposte «CON»."]
      ],
      measures: [["Apertura delle ali", "°"], ["Angolo fra le antenne", "°"], ["Distanza percorsa dalla testa", "px"], ["Distanza percorsa dal torace", "px"]],
      shots: [
        ["Bench · video", "NEST · Video · Bench", "Sessione «Window» del gruppo di Shabani: contorni SAM 3, scheletri stimati, proposte di contatto da accettare o rifiutare, controllo con la profondità."],
        ["Canvas · erbario", "NEST · Immagine · Canvas", "Foglio d'erbario di Quercus pubescens: contorno dell'esemplare (verde), cartellino (blu) collegato all'esemplare, righello (magenta) che dà 29,0 px/mm."],
        ["Canvas · plot", "NEST · Immagine · Canvas", "Plot di campo: il quadrato segue la cornice a terra; 63 granchi segmentati, 26 dentro il plot. Area sconosciuta perché la foto non ha scala, e l'interfaccia lo dice."],
        ["Galleria", "NEST · Immagine · Galleria", "93 ritagli non determinati raggruppati in sette gruppi per somiglianza: un nome scientifico determina tutto il gruppo."],
        ["Bench · gorilla", "NEST · Video · Bench", "Tre gorilla con contorni SAM 3 e scheletri; a destra l'etogramma, 19 proposte del modello in attesa e il controllo del contatto."],
        ["Misure", "NEST · Video · Bench", "Nido 12 durante l'intrusa: celle proposte da SAM 3, tracce delle due vespe e il costruttore di misure con la distanza centro-centro."],
        ["Risultati", "NEST · Video · Risultati", "«Postura fra le condizioni»: le quattro misure prima e dopo l'intrusa, una linea per nido, con il test appaiato sotto ogni grafico."]
      ],
      sent: "Grazie! Ti scriviamo presto.", fail: "Invio non riuscito. Riprova più tardi.", sending: "Invio…"
    },
    en: {
      title: "NEST — From pixels to biodiversity data",
      rot: ["gorillas", "mangrove crabs", "Polistes wasps", "herbarium sheets", "insect drawers", "handwritten labels", "camera traps", "paintings"],
      steps: [
        ["Detect", "Specimen, label and ruler, found together by two YOLO models."],
        ["Measure", "The ruler sets the scale of the photograph."],
        ["Link", "The label goes to the specimen by geometry, not by guesswork."],
        ["Read", "Raw transcription of the label, kept exactly as read."],
        ["Decide", "Proposals become data only through a decision."],
        ["Export", "One Darwin Core Archive row, ready for GBIF."]
      ],
      stDone: "done", stNow: "now",
      det: "Detections", specimen: "specimen", label: "label", ruler: "ruler", conf: "confidence",
      detNote: "The specimen outline comes from segmentation; for herbarium sheets a dedicated detector can be trained in Model management.",
      scaleT: "Scale", scaleV: "px/mm from the ruler",
      scaleNote: "With a known scale, specimen length and width are computed in millimetres. Without a ruler, the measurement is declared missing.",
      linkT: "Attribution", linkM: "method: geometry (single specimen)",
      linkNote: "Containment, overlap, proximity; QR and barcodes when present. Ambiguous cases are left unlinked rather than guessed. A link made by hand is never changed.",
      readT: "Tesseract · raw text",
      readNote: "Tesseract often misreads dense herbarium labels: look at the catalogue number and the collector. That is why the raw text stays next to the fields, and a person decides.",
      decT: "Proposals from the text read", decAll: "Accept the rest", accept: "Accept", fix: "Correct", missing: "not read", declare: "Declare missing",
      decNote: "In this demo the proposals are extracted from the transcription above; in NEST a local language model does it. Corrections follow GBIF record 2560349919.",
      decided: "decided", accepted: "accepted", declaredMissing: "declared missing", who: "A. Curator",
      left: n => n === 0 ? "Record complete: every field has a decision." : `${n} ${n === 1 ? "field to decide" : "fields to decide"}`,
      expT: "occurrence.txt · Darwin Core Archive", pending: "undecided", toExport: "Go to export →",
      expNote: "The verbatim text travels with the record; the determination history leaves as identifiedBy and dateIdentified.",
      tipCrab: "crab", group: "Group", crops: "crops", sim: "similarity to the group centre",
      pick: "Select a group ↑", sel: (g, n) => `<b>Group ${g}</b> · ${n} crops`,
      beh: [
        ["SAM 3 · Bench · session “Window”", "One outline per animal, each with its own name (KIY, SHA, M-01). Underneath, the “Social play” row of the ethogram fills in as the video plays."],
        ["SAM 3 · identity", "Each colour is a track fragment: the tracker loses the wasp and finds it again under a new name. One decision by a person merges them into an individual."],
        ["Interactions", "Comb cells proposed by SAM 3 (C1–C16), traces of the foundress and the intruder. The distance between the two outlines becomes a measure over time."],
        ["Measure builder", "At the top, the distance between the two wasps in body lengths; below, the same distance over five minutes with the rule's threshold. The green stretches become “CON” proposals."]
      ],
      measures: [["Wing angle", "°"], ["Antennal angle", "°"], ["Head distance travelled", "px"], ["Thorax distance travelled", "px"]],
      shots: [
        ["Bench · video", "NEST · Video · Bench", "Session “Window” of the Shabani group: SAM 3 outlines, estimated skeletons, contact proposals to accept or reject, depth check."],
        ["Canvas · herbarium", "NEST · Image · Canvas", "Herbarium sheet of Quercus pubescens: specimen outline (green), label (blue) linked to the specimen, ruler (magenta) giving 29.0 px/mm."],
        ["Canvas · plot", "NEST · Image · Canvas", "Field plot: the quadrat follows the frame on the ground; 63 crabs segmented, 26 inside the plot. Area unknown because the photo has no scale, and the interface says so."],
        ["Gallery", "NEST · Image · Gallery", "93 undetermined crops grouped into seven groups by similarity: one scientific name determines the whole group."],
        ["Bench · gorillas", "NEST · Video · Bench", "Three gorillas with SAM 3 outlines and skeletons; on the right the ethogram, 19 model proposals awaiting a verdict and the contact check."],
        ["Measures", "NEST · Video · Bench", "Nest 12 during the intruder presentation: cells proposed by SAM 3, traces of both wasps and the measure builder with a centre-to-centre distance."],
        ["Results", "NEST · Video · Results", "“Posture across conditions”: the four measures before and after the intruder, one line per nest, with the paired test under each plot."]
      ],
      sent: "Thank you! We will write to you soon.", fail: "Sending failed. Please try again later.", sending: "Sending…"
    }
  };

  let lang = "it";
  const onLang = [];
  const t = k => X[lang][k];
  const num = (v, d = 0) => Number(v).toLocaleString(lang === "it" ? "it-IT" : "en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });

  function applyLang(l) {
    lang = l === "en" ? "en" : "it";
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => {
      if (el.dataset.it === undefined) el.dataset.it = el.textContent;
      el.textContent = lang === "en" ? (EN[el.dataset.i18n] ?? el.dataset.it) : el.dataset.it;
    });
    $$("[data-i18n-html]").forEach(el => {
      if (el.dataset.itHtml === undefined) el.dataset.itHtml = el.innerHTML;
      el.innerHTML = lang === "en" ? (EN[el.dataset.i18nHtml] ?? el.dataset.itHtml) : el.dataset.itHtml;
    });
    $$("[data-i18n-ph]").forEach(el => {
      if (el.dataset.itPh === undefined) el.dataset.itPh = el.placeholder;
      el.placeholder = lang === "en" ? (EN[el.dataset.i18nPh] ?? el.dataset.itPh) : el.dataset.itPh;
    });
    $$(".lang button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
    document.title = t("title");
    try { localStorage.setItem("nest_lang", lang); } catch (e) { /* private mode */ }
    onLang.forEach(f => f());
  }
  $$(".lang button").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.lang)));

  /* =========================================================
     Generic: reveal, counters, autoplay video, nav
     ========================================================= */
  const io = (el, fn, opts = { threshold: 0.2 }) => {
    const o = new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, e)), opts);
    o.observe(el);
    return o;
  };
  const once = (el, fn, threshold = 0.25) => {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); fn(); } }), { threshold });
    o.observe(el);
  };

  const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rvObs.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".rv").forEach(el => rvObs.observe(el));

  $$("[data-count]").forEach(el => once(el, () => {
    const end = +el.dataset.count, t0 = performance.now(), dur = reduce ? 1 : 1600;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.5));

  if (!reduce) {
    $$("video[data-auto]").forEach(v => io(v, vis => {
      if (vis) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
    }, { threshold: 0.15 }));
  }

  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const burger = $("#burger"), links = $("#navLinks");
  burger.addEventListener("click", () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

  $$(".rule").forEach(r => r.addEventListener("pointermove", e => {
    const b = r.getBoundingClientRect();
    r.style.setProperty("--mx", (e.clientX - b.left) + "px"); r.style.setProperty("--my", (e.clientY - b.top) + "px");
  }));

  /* =========================================================
     Hero word rotator
     ========================================================= */
  (() => {
    const el = $("#rotWord"); if (!el) return;
    let i = 0, gen = 0;
    async function loop(g) {
      while (g === gen) {
        const words = t("rot"), w = words[i % words.length];
        for (let k = 1; k <= w.length && g === gen; k++) { el.textContent = w.slice(0, k); await sleep(55); }
        await sleep(1900);
        for (let k = w.length; k >= 0 && g === gen; k--) { el.textContent = w.slice(0, k); await sleep(28); }
        await sleep(250); i++;
      }
    }
    onLang.push(() => { gen++; i = 0; if (reduce) el.textContent = t("rot")[0]; else loop(gen); });
  })();

  /* =========================================================
     Demo 1 — herbarium
     ========================================================= */
  (() => {
    const H = D.herbarium; const svg = $("#herbSvg"); if (!H || !svg) return;
    const lab = H.labels.find(l => l.cls === "label") || H.labels[0];
    const rul = H.labels.find(l => l.cls === "scale_bar");
    const poly = H.specimen.poly;
    const pts = poly.map(p => p.join(",")).join(" ");
    let per = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; per += Math.hypot(a[0] - b[0], a[1] - b[1]); }
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    const lb = lab.bbox, rb = rul.bbox, lcx = lb.x + lb.width / 2, lcy = lb.y;
    const corner = (b, c) => { const s = 22, x2 = b.x + b.width, y2 = b.y + b.height;
      return `<path d="M${b.x},${b.y + s}V${b.y}H${b.x + s}M${x2 - s},${b.y}H${x2}V${b.y + s}M${x2},${y2 - s}V${y2}H${x2 - s}M${b.x + s},${y2}H${b.x}V${y2 - s}" stroke="${c}" stroke-width="6" fill="none"/>`; };
    svg.innerHTML = `
      <polygon id="hPoly" class="draw" points="${pts}" fill="rgba(95,224,168,0)" stroke="#5fe0a8" stroke-width="4" stroke-linejoin="round" style="--len:${Math.ceil(per)};transition:fill .8s"/>
      <g id="hBoxes" class="ov">
        <rect x="${lb.x}" y="${lb.y}" width="${lb.width}" height="${lb.height}" fill="rgba(92,200,236,.08)" stroke="#5cc8ec" stroke-width="3"/>${corner(lb, "#5cc8ec")}
        <rect x="${rb.x}" y="${rb.y}" width="${rb.width}" height="${rb.height}" fill="rgba(228,95,210,.10)" stroke="#e45fd2" stroke-width="3"/>${corner(rb, "#e45fd2")}
      </g>
      <g id="hScale" class="ov">
        ${Array.from({ length: 13 }, (_, k) => `<line x1="${rb.x + rb.width}" x2="${rb.x + rb.width + (k % 5 ? 10 : 22)}" y1="${rb.y + k * rb.height / 12}" y2="${rb.y + k * rb.height / 12}" stroke="#e45fd2" stroke-width="3"/>`).join("")}
        <rect x="${rb.x - 150}" y="${rb.y - 52}" rx="10" width="190" height="42" fill="#e45fd2"/>
        <text class="svg-tag" x="${rb.x - 55}" y="${rb.y - 24}" text-anchor="middle" fill="#160c15">${num(rul.ppm, 1)} px/mm</text>
      </g>
      <g id="hLink" class="ov">
        <path id="hLinkPath" d="M${lcx},${lcy} C${lcx},${lcy - 160} ${cx + 60},${cy + 220} ${cx},${cy}" fill="none" stroke="#f2d04b" stroke-width="4" stroke-dasharray="14 10"/>
        <circle cx="${lcx}" cy="${lcy}" r="9" fill="#f2d04b"/><circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="#f2d04b" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="5" fill="#f2d04b"/>
      </g>
      <rect id="hRead" class="ov" x="${lb.x - 6}" y="${lb.y - 6}" width="${lb.width + 12}" height="${lb.height + 12}" rx="8" fill="none" stroke="#5fe0a8" stroke-width="5">
        <animate attributeName="stroke-opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite"/></rect>`;

    // decisions on the record
    const F = [
      { k: "catalogNumber", p: "0099610", fix: "0099640" },
      { k: "scientificName", p: "Quercus pubescens" },
      { k: "recordedBy", p: "Kurt ZERN(G", fix: "Kurt Zernig" },
      { k: "recordNumber", p: "12282" },
      { k: "eventDate", p: "244092019", fix: "2019-09-24" },
      { k: "locality", p: "Insel Krk" },
      { k: "country", p: null, fix: "Croatia" },
      { k: "institutionCode", p: "GJO" }
    ];
    const state = {}; const audit = [];
    let step = -1, maxStep = -1, auto = true, typing = 0;
    const stepsEl = $("#herbSteps"), panel = $("#herbPanel");

    function renderSteps() {
      stepsEl.innerHTML = t("steps").map((s, i) => `
        <button class="step ${i === step ? "on" : ""} ${i < step || (i <= maxStep && i !== step) ? "done" : ""}" data-s="${i}">
          <span class="n">${i < step ? "✓" : i + 1}</span><span><b>${s[0]}</b><small>${s[1]}</small></span>
          <span class="st">${i === step ? t("stNow") : i <= maxStep ? t("stDone") : ""}</span></button>`).join("");
      $$(".step", stepsEl).forEach(b => b.addEventListener("click", () => { auto = false; go(+b.dataset.s); }));
    }
    const value = f => { const s = state[f.k]; if (!s) return f.p; return s.v; };
    function fieldRow(f) {
      const s = state[f.k];
      let val;
      if (s && s.changed) val = `<s>${esc(f.p ?? t("missing"))}</s><span class="new">${esc(s.v)}</span>`;
      else if (s && s.v === null) val = `<span class="missing">${t("declaredMissing")}</span>`;
      else val = f.p === null ? `<span class="missing">${t("missing")}</span>` : esc(f.p);
      const acts = f.p === null
        ? `<button data-a="miss">${t("declare")}</button><button data-a="fix">✎ ${t("fix")}</button>`
        : `<button data-a="ok">✓ ${t("accept")}</button>${f.fix ? `<button data-a="fix">✎ ${t("fix")}</button>` : ""}`;
      return `<div class="field ${s ? "ok" : ""}" data-k="${f.k}"><code>${f.k}</code><span class="val">${val}</span>
        <span class="acts">${acts}</span><span class="who">✓ ${t("who")}</span></div>`;
    }
    function decide(f, how) {
      const now = new Date(), hh = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
      if (how === "fix") { state[f.k] = { v: f.fix, changed: true }; audit.push(`${hh} · <b>${t("who")}</b> · ${f.k}: ${esc(f.p ?? "∅")} → ${esc(f.fix)}`); }
      else if (how === "miss") { state[f.k] = { v: null }; audit.push(`${hh} · <b>${t("who")}</b> · ${f.k}: ${t("declaredMissing")}`); }
      else { state[f.k] = { v: f.p }; audit.push(`${hh} · <b>${t("who")}</b> · ${f.k}: ${t("accepted")}`); }
    }
    function renderPanel() {
      clearTimeout(typing);
      const S = t("steps");
      if (step < 0) { panel.innerHTML = ""; return; }
      if (step === 0) {
        const sp = D.herbarium.specimen.bbox;
        panel.innerHTML = `<h4>${t("det")}<span>YOLO × 2</span></h4>
          <div class="fields">
            <div class="field ok"><code style="color:var(--mint)">● ${t("specimen")}</code><span class="val">${Math.round(sp.width)} × ${Math.round(sp.height)} px</span><span class="val">${t("conf")} ${num(0.76, 2)}</span></div>
            <div class="field ok"><code>● ${t("label")}</code><span class="val">${lb.width} × ${lb.height} px</span><span class="val">${t("conf")} ${num(lab.conf, 2)}</span></div>
            <div class="field ok"><code style="color:var(--mag)">● ${t("ruler")}</code><span class="val">${rb.width} × ${rb.height} px</span><span class="val">${t("conf")} ${num(rul.conf, 2)}</span></div>
          </div><p class="note">${t("detNote")}</p>`;
      } else if (step === 1) {
        panel.innerHTML = `<h4>${t("scaleT")}<span>scale_bar</span></h4>
          <div style="font-family:var(--serif);font-size:64px;line-height:1;color:var(--mag)">${num(rul.ppm, 1)} <span style="font-size:22px;color:var(--mute)">${t("scaleV")}</span></div>
          <p class="note">${t("scaleNote")}</p>`;
      } else if (step === 2) {
        panel.innerHTML = `<h4>${t("linkT")}<span>${t("conf")} ${num(0.95, 2)}</span></h4>
          <div class="fields"><div class="field ok"><code>${t("label")}</code><span class="val" style="color:var(--yel)">→ ${t("specimen")} #0001</span><span class="val">${t("linkM")}</span></div></div>
          <p class="note">${t("linkNote")}</p>`;
      } else if (step === 3) {
        panel.innerHTML = `<h4>${t("readT")}<span>verbatim</span></h4><div class="ocr" id="ocr"></div><p class="note">${t("readNote")}</p>`;
        const txt = lab.ocr || "", out = $("#ocr");
        if (reduce) { out.textContent = txt; return; }
        let i = 0;
        const type = () => { i = Math.min(txt.length, i + 3); out.innerHTML = esc(txt.slice(0, i)) + '<span class="caret"></span>'; if (i < txt.length) typing = setTimeout(type, 16); };
        type();
      } else if (step === 4) {
        const left = F.filter(f => !state[f.k]).length;
        panel.innerHTML = `<h4>${t("decT")}<span>${t("left")(left)}</span></h4>
          <div class="fields">${F.map(fieldRow).join("")}</div>
          <div class="panel-foot"><button class="chip ${left ? "" : "on"}" id="toExp">${t("toExport")}</button></div>
          <div class="audit">${audit.map(a => `<div>${a}</div>`).join("")}</div>
          <p class="note">${t("decNote")}</p>`;
        $$(".field", panel).forEach(row => {
          const f = F.find(x => x.k === row.dataset.k);
          $$("button", row).forEach(b => b.addEventListener("click", () => { decide(f, b.dataset.a); renderPanel(); }));
        });
        $("#toExp").addEventListener("click", () => go(5));
        const au = $(".audit", panel); au.scrollTop = au.scrollHeight;
      } else if (step === 5) {
        const rows = F.map(f => {
          const s = state[f.k];
          const v = s ? (s.v === null ? "" : s.v) : (f.p ?? "");
          return `<tr class="${s ? "" : "flag"}"><td>${f.k}</td><td>${esc(v)}</td><td>${s ? "" : "⚑ " + t("pending")}</td></tr>`;
        }).join("");
        const verb = (lab.ocr || "").replace(/\s+/g, " ").slice(0, 64) + "…";
        panel.innerHTML = `<h4>${t("expT")}<span>DwC-A</span></h4>
          <div class="dwc"><table>${rows}<tr><td>verbatimLabel</td><td>${esc(verb)}</td><td></td></tr><tr><td>basisOfRecord</td><td>PreservedSpecimen</td><td></td></tr></table></div>
          <p class="note">${S[5][1]} ${t("expNote")}</p>`;
      }
    }
    function visuals() {
      const s = step;
      $("#hPoly").classList.toggle("on", s >= 0);
      $("#hPoly").style.fill = s >= 0 ? "rgba(95,224,168,.13)" : "rgba(95,224,168,0)";
      $("#hBoxes").classList.toggle("on", s >= 0);
      $("#hScale").classList.toggle("on", s >= 1);
      $("#hLink").classList.toggle("on", s >= 2);
      $("#hRead").classList.toggle("on", s === 3);
    }
    function go(s) {
      if (s === 0 && step !== 0) { const sc = $("#herbScan"); sc.classList.remove("go"); void sc.offsetWidth; sc.classList.add("go"); }
      step = s; maxStep = Math.max(maxStep, s);
      renderSteps(); renderPanel(); visuals();
    }
    async function autoplay() {
      const waits = [2600, 2400, 2600, 5200];
      for (let s = 0; s < 4 && auto; s++) { go(s); await sleep(reduce ? 300 : waits[s]); }
      if (auto) go(4);
    }
    onLang.push(() => { renderSteps(); if (step >= 0) renderPanel(); });
    renderSteps();
    once($("#herbStage"), autoplay, 0.45);
  })();

  /* =========================================================
     Demo 2 — field plot (tiles + loupe) and gallery
     ========================================================= */
  (() => {
    const P = D.plot, svg = $("#plotSvg"), stage = $("#plotStage"); if (!P || !svg) return;
    svg.setAttribute("viewBox", `0 0 ${P.w} ${P.h}`);
    const T = 1280 * P.w / P.srcW, S = T * 0.8;
    const xs = [], ys = [];
    for (let x = 0; ; x += S) { if (x + T >= P.w) { xs.push(P.w - T); break; } xs.push(x); }
    for (let y = 0; ; y += S) { if (y + T >= P.h) { ys.push(P.h - T); break; } ys.push(y); }
    const tiles = []; ys.forEach(y => xs.forEach(x => tiles.push({ x, y })));
    const crabs = P.crabs.map(c => {
      const cx = c.p.reduce((s, q) => s + q[0], 0) / c.p.length, cy = c.p.reduce((s, q) => s + q[1], 0) / c.p.length;
      return { ...c, cx, cy };
    });
    const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    crabs.forEach(c => (c.inPlot = P.frame ? inPoly(c.cx, c.cy, P.frame) : false));
    svg.innerHTML = (P.frame ? `<polygon class="frame" points="${P.frame.map(q => q.join(",")).join(" ")}"/>` : "") + tiles.map((tl, i) => `<rect class="tile" data-i="${i}" x="${tl.x}" y="${tl.y}" width="${T}" height="${T}" rx="6"/>`).join("") +
      crabs.map((c, i) => `<polygon data-i="${i}" points="${c.p.map(q => q.join(",")).join(" ")}"/>`).join("");
    const tileEls = $$(".tile", svg), polyEls = $$("polygon:not(.frame)", svg);
    const cc = $("#crabCount"), tc = $("#tileCount"), ic = $("#inCount"), bar = $("#tileBar");
    let running = 0;
    async function run() {
      const id = ++running;
      polyEls.forEach(p => p.classList.remove("on")); cc.textContent = 0; tc.textContent = 0; ic.textContent = 0; bar.style.width = 0;
      const seen = new Set(); let n = 0, nin = 0;
      for (let i = 0; i < tiles.length; i++) {
        if (id !== running) return;
        const tl = tiles[i]; tileEls[i].classList.add("on");
        crabs.forEach((c, j) => {
          if (!seen.has(j) && c.cx >= tl.x && c.cx < tl.x + T && c.cy >= tl.y && c.cy < tl.y + T) { seen.add(j); n++; if (c.inPlot) nin++; polyEls[j].classList.add("on"); polyEls[j].classList.toggle("in", c.inPlot); }
        });
        cc.textContent = n; ic.textContent = nin; tc.textContent = i + 1; bar.style.width = ((i + 1) / tiles.length * 100) + "%";
        await sleep(reduce ? 0 : 150);
        tileEls[i].classList.remove("on");
      }
    }
    $("#plotRun").addEventListener("click", run);
    once(stage, run, 0.4);

    const tip = $("#plotTip");
    polyEls.forEach((p, i) => {
      p.addEventListener("pointerenter", () => { tip.textContent = `${t("tipCrab")} #${i + 1} · ${t("conf")} ${num(crabs[i].c, 2)}`; tip.style.opacity = 1; });
      p.addEventListener("pointerleave", () => { tip.style.opacity = 0; });
    });
    const loupe = $("#loupe"), Z = 3;
    const img = $("img", stage);
    const ready = () => { loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`; if (finePointer) loupe.classList.add("ready"); };
    if (img.complete) ready(); else img.addEventListener("load", ready);
    stage.addEventListener("pointermove", e => {
      const b = stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      loupe.style.left = x + "px"; loupe.style.top = y + "px";
      loupe.style.backgroundSize = `${b.width * Z}px ${b.height * Z}px`;
      loupe.style.backgroundPosition = `${-(x * Z - 95)}px ${-(y * Z - 95)}px`;
      tip.style.left = (x + 18) + "px"; tip.style.top = (y + 18) + "px";
    });

    // ---------- gallery ----------
    const G = D.gallery, box = $("#groups"); if (!G || !box) return;
    const groups = Array.from({ length: G.k }, (_, g) => G.items.filter(it => it.g === g));
    const names = {}; let sel = -1, decisions = 0;
    box.innerHTML = groups.map((items, g) => `
      <button class="group" data-g="${g}"><header><span class="gh"></span><em></em></header>
      <div class="tiles">${items.map(it => `<img src="media/crabs/${it.f}" alt="" loading="lazy" data-s="${it.s}">`).join("")}</div></button>`).join("");
    const cards = $$(".group", box);
    const namer = $("#namer"), what = $("#namerWhat"), input = $("#namerInput");
    function paint() {
      cards.forEach((c, g) => {
        $(".gh", c).textContent = `${t("group")} ${g + 1} · ${groups[g].length} ${t("crops")}`;
        $("em", c).textContent = names[g] || "";
        c.classList.toggle("named", !!names[g]); c.classList.toggle("sel", g === sel);
        $$("img", c).forEach(im => { im.title = `${t("sim")}: ${num(+im.dataset.s, 2)}`; });
      });
      what.innerHTML = sel < 0 ? t("pick") : t("sel")(sel + 1, groups[sel].length);
      namer.setAttribute("aria-disabled", sel < 0);
      const named = Object.keys(names).reduce((s, g) => s + groups[g].length, 0);
      $("#gNamed").textContent = named; $("#gDec").textContent = decisions;
      $("#gRatio").textContent = decisions ? num(named / decisions, 1) : "—";
    }
    cards.forEach((c, g) => c.addEventListener("click", () => { sel = g; input.value = names[g] || ""; paint(); input.focus({ preventScroll: true }); }));
    function assign() {
      const v = input.value.trim(); if (sel < 0 || !v) { input.focus(); return; }
      names[sel] = v; decisions++;
      const imgs = $$("img", cards[sel]);
      imgs.forEach((im, i) => { im.style.transition = "none"; im.animate([{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.25)", filter: "brightness(1.6)" }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 500, delay: i * 18, easing: "ease-out" }); });
      const next = groups.findIndex((_, g) => !names[g]);
      sel = next; input.value = "";
      paint();
    }
    $("#namerGo").addEventListener("click", assign);
    input.addEventListener("keydown", e => { if (e.key === "Enter") assign(); });
    onLang.push(paint);
  })();

  /* =========================================================
     Behaviour tabs
     ========================================================= */
  (() => {
    const tabs = $$(".beh-tab"), vids = $$("#behStage video"), cap = $("#behCap"); if (!vids.length) return;
    let cur = 0, visible = false;
    function setCap() { const c = t("beh")[cur]; $("b", cap).textContent = c[0]; $("span", cap).textContent = c[1]; }
    function show(i, play = true) {
      vids[cur].pause(); cur = i;
      tabs.forEach((b, k) => b.classList.toggle("on", k === i));
      vids.forEach((v, k) => v.classList.toggle("on", k === i));
      $$(".prog").forEach(p => (p.style.width = 0));
      setCap();
      const v = vids[i]; v.currentTime = 0;
      if (play && visible && !reduce) { const p = v.play(); if (p) p.catch(() => {}); }
    }
    vids.forEach((v, k) => {
      v.addEventListener("timeupdate", () => { if (k === cur && v.duration) $(".prog", tabs[k]).style.width = (v.currentTime / v.duration * 100) + "%"; });
      v.addEventListener("ended", () => show((k + 1) % vids.length));
    });
    tabs.forEach((b, i) => b.addEventListener("click", () => show(i)));
    io($("#behStage"), vis => { visible = vis; if (vis) { if (!reduce) { const p = vids[cur].play(); if (p) p.catch(() => {}); } } else vids[cur].pause(); }, { threshold: 0.3 });
    if (reduce) vids.forEach(v => (v.controls = true));
    onLang.push(setCap);
  })();

  /* =========================================================
     Depth compare
     ========================================================= */
  (() => {
    const cmp = $("#compare"); if (!cmp) return;
    const set = x => { x = Math.max(0, Math.min(100, x)); cmp.style.setProperty("--x", x + "%"); cmp.setAttribute("aria-valuenow", Math.round(x)); };
    let drag = false;
    const pos = e => { const b = cmp.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); };
    cmp.addEventListener("pointerdown", e => { drag = true; cmp.setPointerCapture(e.pointerId); pos(e); });
    cmp.addEventListener("pointermove", e => { if (drag || e.pointerType === "mouse") pos(e); });
    cmp.addEventListener("pointerup", () => (drag = false));
    cmp.addEventListener("keydown", e => {
      const cur = parseFloat(cmp.style.getPropertyValue("--x")) || 50;
      if (e.key === "ArrowLeft") set(cur - 5); if (e.key === "ArrowRight") set(cur + 5);
    });
    once(cmp, async () => {
      if (reduce) return;
      for (const x of [50, 18, 82, 50]) { cmp.style.transition = "none"; const from = parseFloat(cmp.style.getPropertyValue("--x")) || 50;
        const t0 = performance.now(); await new Promise(res => { const f = now => { const p = Math.min(1, (now - t0) / 700), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; set(from + (x - from) * e); p < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); }
    }, 0.5);
    $$("#pairs .chip").forEach(b => b.addEventListener("click", () => {
      $$("#pairs .chip").forEach(c => c.classList.toggle("on", c === b));
      $("#cmpRgb").src = `media/depth-${b.dataset.pair}-rgb.jpg`; $("#cmpMap").src = `media/depth-${b.dataset.pair}-map.jpg`;
    }));
    once($("#metric"), () => $$("#metric i").forEach(i => (i.style.width = i.dataset.w + "%")), 0.5);
  })();

  /* =========================================================
     Replication of Legan et al. 2023
     ========================================================= */
  (() => {
    const rows = $("#repRows"); if (!rows) return;
    // [median before, median after, exact p] — docs/REPLICA_LEGAN2023.md §4 and §4.1
    const R = {
      sleap: { intr: [[17.1, 38.6, 0.03125], [109.0, 100.4, 0.03125], [29343, 50955, 0.03125], [21104, 42844, 0.03125]],
               dowel: [[12.7, 20.9, 0.3125], [112.0, 108.1, 1], [20696, 19983, 1], [18512, 17520, 0.844]] },
      nest: { intr: [[16.9, 34.4, 0.03125], [108.8, 104.6, 0.156], [20053, 61480, 0.03125], [14603, 42896, 0.03125]],
              dowel: [[16.6, 22.6, 0.3125], [109.5, 109.4, 0.5625], [25151, 27321, 1], [17327, 17601, 0.6875]] }
    };
    let pose = "sleap", cond = "intr";
    const dom = [0, 1, 2, 3].map(m => {
      const v = []; ["sleap", "nest"].forEach(p => ["intr", "dowel"].forEach(c => v.push(R[p][c][m][0], R[p][c][m][1])));
      const lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * 0.1; return [lo - pad, hi + pad];
    });
    rows.innerHTML = [0, 1, 2, 3].map(m => `<div class="rrow" data-m="${m}"><div class="name"></div>
      <div class="track"><span class="seg"></span><span class="dot b"></span><span class="dot a"></span><span class="v b"></span><span class="v a"></span></div>
      <div class="pbadge"></div></div>`).join("");
    function draw() {
      $$(".rrow", rows).forEach((r, m) => {
        const [b, a, p] = R[pose][cond][m], [lo, hi] = dom[m], X = v => (v - lo) / (hi - lo) * 100;
        const [nm, unit] = t("measures")[m];
        $(".name", r).innerHTML = `${nm}<small>${unit}</small>`;
        const xb = X(b), xa = X(a), seg = $(".seg", r);
        seg.style.left = Math.min(xb, xa) + "%"; seg.style.width = Math.abs(xa - xb) + "%"; seg.classList.toggle("down", xa < xb);
        $(".dot.b", r).style.left = xb + "%"; $(".dot.a", r).style.left = xa + "%";
        const d = unit === "°" ? 1 : 0;
        $(".v.b", r).style.left = xb + "%"; $(".v.b", r).textContent = num(b, d);
        $(".v.a", r).style.left = xa + "%"; $(".v.a", r).textContent = num(a, d);
        const pb = $(".pbadge", r); pb.textContent = "p = " + num(p, p < 0.1 ? 3 : 2); pb.classList.toggle("sig", p < 0.05);
      });
    }
    $$("#repCond .chip").forEach(b => b.addEventListener("click", () => { cond = b.dataset.cond; $$("#repCond .chip").forEach(c => c.classList.toggle("on", c === b)); draw(); }));
    $$("#repPose .chip").forEach(b => b.addEventListener("click", () => { pose = b.dataset.pose; $$("#repPose .chip").forEach(c => c.classList.toggle("on", c === b)); draw(); }));
    onLang.push(draw);
  })();

  /* =========================================================
     App showcase
     ========================================================= */
  (() => {
    const body = $("#winBody"), strip = $("#shots"); if (!body) return;
    const layers = [...body.children];
    const thumbs = ["media/app-bench.jpg", "media/shot-01-canvas-herbarium.jpg", "media/shot-02-canvas-field-plot.jpg", "media/shot-03-gallery-crabs.jpg", "media/shot-04-bench-gorillas.jpg", "media/shot-05-measures-polistes.jpg", "media/shot-06-results-polistes.jpg"];
    let cur = 0, timer = 0, visible = false, hover = false;
    strip.innerHTML = thumbs.map((s, i) => `<button class="shot ${i ? "" : "on"}" data-i="${i}"><img src="${s}" alt="" loading="lazy"><span></span></button>`).join("");
    const btns = $$(".shot", strip);
    function label() { const S = t("shots"); btns.forEach((b, i) => ($("span", b).textContent = S[i][0])); $("#winTitle").textContent = S[cur][1]; $("#shotCap").textContent = S[cur][2]; }
    function show(i) {
      cur = i; layers.forEach((l, k) => l.classList.toggle("on", k === i)); btns.forEach((b, k) => b.classList.toggle("on", k === i)); label();
      const v = layers[0]; if (i === 0 && visible && !reduce) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
      clearTimeout(timer); if (!reduce) timer = setTimeout(() => { if (visible && !hover) show((cur + 1) % layers.length); else show(cur); }, i === 0 ? 14000 : 6500);
    }
    btns.forEach((b, i) => b.addEventListener("click", () => show(i)));
    body.addEventListener("pointerenter", () => (hover = true)); body.addEventListener("pointerleave", () => (hover = false));
    io(body, vis => { visible = vis; if (vis && cur === 0 && !reduce) { const p = layers[0].play(); if (p) p.catch(() => {}); } else if (!vis) layers[0].pause(); }, { threshold: 0.3 });
    onLang.push(label);
    show(0);
  })();

  /* =========================================================
     Compute diagram connectors
     ========================================================= */
  (() => {
    const box = $("#cdiag"), svg = $("#cdiagSvg"), main = $("#cnMain"); if (!box) return;
    const ns = $$("[data-n]", box);
    function draw() {
      const b = box.getBoundingClientRect(), m = main.getBoundingClientRect();
      const narrow = innerWidth <= 960;
      svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
      const sx = narrow ? m.left + m.width / 2 - b.left : m.right - b.left, sy = narrow ? m.bottom - b.top : m.top + m.height / 2 - b.top;
      svg.innerHTML = ns.map((n, i) => {
        const r = n.getBoundingClientRect(), ex = narrow ? r.left + r.width / 2 - b.left : r.left - b.left, ey = narrow ? r.top - b.top : r.top + r.height / 2 - b.top;
        const d = narrow ? `M${sx},${sy} C${sx},${(sy + ey) / 2} ${ex},${(sy + ey) / 2} ${ex},${ey}` : `M${sx},${sy} C${(sx + ex) / 2},${sy} ${(sx + ex) / 2},${ey} ${ex},${ey}`;
        return `<path d="${d}"/><circle r="3.5" fill="#b2cc86"><animateMotion dur="${2.2 + i * 0.35}s" repeatCount="indefinite" path="${d}"/></circle>`;
      }).join("");
    }
    new ResizeObserver(draw).observe(box); addEventListener("resize", draw);
    onLang.push(() => requestAnimationFrame(draw));
  })();

  /* =========================================================
     Beta form (EmailJS) and cookie consent (Clarity)
     ========================================================= */
  (() => {
    const form = $("#betaForm"), msg = $("#formMsg"); if (!form) return;
    form.addEventListener("submit", e => {
      e.preventDefault();
      msg.className = "form-msg"; msg.textContent = t("sending");
      if (!window.emailjs) { msg.className = "form-msg err"; msg.textContent = t("fail"); return; }
      try { emailjs.init({ publicKey: "naafauub4EK_7kPXB" }); } catch (err) { /* already initialised */ }
      emailjs.sendForm("service_mmorfpp", "template_ijphujc", form).then(() => {
        msg.className = "form-msg ok"; msg.textContent = t("sent"); form.reset();
        if (typeof window.clarity === "function") window.clarity("event", "newsletter_signup");
      }, () => { msg.className = "form-msg err"; msg.textContent = t("fail"); });
    });
  })();
  (() => {
    const KEY = "nest_cookie_consent", banner = $("#cookie");
    const load = () => {
      (function (c, l, a, r, i, tt, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        tt = l.createElement(r); tt.async = 1; tt.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(tt, y);
      })(window, document, "clarity", "script", "uapk5afb76");
    };
    let v = null; try { v = localStorage.getItem(KEY); } catch (e) { /* */ }
    if (v === "true") load(); else if (v !== "false") setTimeout(() => banner.classList.add("show"), 1500);
    $("#ckYes").addEventListener("click", () => { try { localStorage.setItem(KEY, "true"); } catch (e) { /* */ } banner.classList.remove("show"); load(); });
    $("#ckNo").addEventListener("click", () => { try { localStorage.setItem(KEY, "false"); } catch (e) { /* */ } banner.classList.remove("show"); });
  })();

  /* =========================================================
     Start
     ========================================================= */
  let start = "it";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    const saved = localStorage.getItem("nest_lang");
    start = q || saved || ((navigator.language || "it").toLowerCase().startsWith("it") ? "it" : "en");
  } catch (e) { /* */ }
  applyLang(start);
})();
