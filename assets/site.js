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
    "nav.what": "What it does", "nav.demo": "Try it", "nav.video": "Video", "nav.rules": "Principles", "nav.services": "Services", "nav.team": "Who we are", "nav.cta": "Beta access",
    "hero.hud": "SAM 3 · one outline per individual · KIY / SHA", "hero.hud2": "outlines computed by NEST",
    "hero.eyebrow": "Biodiversity data from photos and video",
    "hero.h1a": "From images", "hero.h1b": "<em>to data.</em>",
    "hero.lead": "NEST is a program for getting data out of museum drawers, herbarium sheets, field surveys and animal videos. It finds specimens, reads labels and follows animals in footage; results are checked and corrected in the same program. It runs locally, even without internet.",
    "hero.rot": "Works with:", "hero.cta1": "Interactive demo", "hero.cta2": "Videos",
    "mq.1": "insect drawers", "mq.10": "deer", "mq.2": "herbarium sheets", "mq.7": "zoo gorillas", "mq.3": "handwritten labels", "mq.11": "wolves and foxes", "mq.4": "mangrove plots", "mq.12": "elephants and zebras", "mq.5": "drone images", "mq.13": "birds", "mq.6": "Polistes nests", "mq.14": "wild boar", "mq.15": "shells", "mq.8": "camera traps", "mq.16": "bears", "mq.17": "mice in arenas", "mq.18": "skulls and skeletons", "mq.19": "fish in aquaria", "mq.9": "paintings",
    "mat.eyebrow": "Collections, field, behaviour",
    "mat.h2": "Areas <em>of use</em>",
    "mat.lead": "NEST analyses photos and videos with recognition models and collects the results in a single database. Every result can be checked and corrected, and the author of each decision is recorded.",
    "mat.c1k": "COLLECTIONS", "mat.c1t": "Museum specimens",
    "mat.c1p": "A drawer or a herbarium sheet yields one record per specimen: crop, catalogue number, transcribed labels, Darwin Core fields and determination history.",
    "mat.c2k": "FIELD", "mat.c2t": "Field surveys",
    "mat.c2p": "Plot and drone photos, even very large ones. Names are assigned to whole groups of similar crops, giving plot × taxon tables with densities. Empty plots are kept separate from unsurveyed ones.",
    "mat.c3k": "BEHAVIOUR", "mat.c3t": "Behaviour video",
    "mat.c3p": "Videos from arenas, nests, zoos and camera traps. NEST follows the animals, estimates their pose and proposes bouts for the ethogram; conditions are then compared with statistical tests. Every row of the analysis links back to the frames.",
    "herb.eyebrow": "Try it 1 · Collections",
    "herb.h2": "A herbarium sheet,<br><em>from photo to GBIF record</em>",
    "herb.lead": "The sheet is from the GJO herbarium in Graz and was processed with NEST. The outline, boxes, ruler and transcription are what the program produced, mistakes included. They can be corrected at step five.",
    "demo.live": "real data",
    "plot.eyebrow": "Try it 2 · Field",
    "plot.h2": "Sixty-three crabs<br><em>in a single photo</em>",
    "plot.lead": "This is a photo of a mangrove plot, 8192 × 5464 pixels. NEST processes it at full resolution, split into overlapping tiles, then merges the results: a crab sitting across two tiles is counted only once. Hovering over the photo brings up a loupe.",
    "plot.tag": "tiled detection", "plot.run": "Run again",
    "plot.k1": "crabs segmented", "plot.k2": "full-resolution tiles", "plot.k3": "inside the plot, i.e. inside the frame on the ground",
    "plot.side": "There is no scale reference in this photo, so NEST writes “area unknown” and does not compute a density. With a reference on the ground, or the drone's altitude, focal length and sensor, the area can be worked out.",
    "gal.eyebrow": "Gallery",
    "gal.h3": "93 crops <em>in 7 groups</em>",
    "gal.note": "These are real crops from the project, grouped by similarity with DINOv2 and the same spherical k-means used by NEST. The name given to a group applies to every crop in it.",
    "gal.s1": "crops determined", "gal.s2": "decisions", "gal.s3": "crops per decision",
    "gal.ph": "e.g. Brachyura sp. 1", "gal.go": "Assign to the whole group",
    "beh.eyebrow": "Video · Behaviour",
    "beh.h2": "From video <em>to statistics</em>",
    "beh.lead": "Tracks, poses and ethogram sit in the same view. SAM 3 follows the animals' outlines through the whole video and the tracks are assigned to individuals. Behaviours are defined by rules on distances and angles, from which NEST derives the bouts to check.",
    "beh.t1": "Following outlines", "beh.t1s": "Shabani and Kiyomasa at the window: one outline each and, underneath, the ethogram filling in.",
    "beh.t2": "Joining tracks", "beh.t2s": "When the tracker loses a wasp and finds it again, it gives it a new name. Here all the foundress's fragments are joined with a single decision.",
    "beh.t3": "Finding contacts", "beh.t3s": "Foundress and intruder on the comb, with the cells found by SAM 3. If the two outlines come closer than a set threshold, NEST suggests a “contact”.",
    "beh.t4": "Checking the rule", "beh.t4s": "The distance between the two wasps runs under the video. Where it drops below the line, the foundress is on the intruder.",
    "beh.t5": "Bee in an arena", "beh.t5s": "A single bee filmed from above. The line is the path of the last few seconds.",
    "beh.t6": "Beetle", "beh.t6s": "A fungus beetle feeding: the outline includes the legs as well.",
    "beh.t7": "Reef fish", "beh.t7s": "Banner fish overlapping and turning, each with its own track.",
    "beh.t8": "Elephants", "beh.t8s": "A herd crossing the road. The outlines stay separate even when one animal walks in front of another.",
    "beh.t9": "Wild boar", "beh.t9s": "Adults and young on a lawn between houses: nineteen tracks in the same shot.",
    "beh.t10": "Sage-grouse", "beh.t10s": "A displaying male: the outline follows the inflating chest and the tail feathers.",
    "beh.t11": "Protists", "beh.t11s": "Vorticella under the microscope, one track per cell.",
    "dep.l": "colour", "dep.r": "depth · Depth Anything V2", "dep.far": "far", "dep.near": "near",
    "dep.p1": "Hands touching", "dep.p2": "Outlines overlapping",
    "dep.eyebrow": "Depth",
    "dep.h2": "Telling a contact <em>from an overlap</em>",
    "dep.lead": "In a video two animals can look like they are touching when one is actually in front of the other. For every suggested contact, NEST estimates the depth along the border they share. The handle on the image reveals the estimate.",
    "dep.m1": "Precision of “contact”", "dep.m1v": "0.67 → 0.90", "dep.m2": "Recall", "dep.m2v": "1.00 → 0.79",
    "dep.note": "85 episodes from zoo footage of gorillas. A single rater judged them, looking at three frames per episode: it was an AI assistant used during development, not a primatologist. Grey bar: without depth; green: with depth.",
    "rep.eyebrow": "Check · Legan, Vogt & Sheehan 2023",
    "rep.h2": "Replicating the analyses<br><em>of a published paper</em>",
    "rep.lead": "In the study, six Polistes fuscatus foundresses are filmed for 320 seconds before and after being shown a dead conspecific and, on another day, a bare dowel. The NEST analysis starts from the 36 raw videos, with poses imported from SLEAP, comb cells proposed by SAM 3 and the exact paired Wilcoxon test, and recovers the published result.",
    "rep.vid": "The same foundress before and after the intruder. Before, she stays still with her wings folded; after, she keeps them spread for most of the five minutes.",
    "rep.c1": "Intruder", "rep.c2": "Bare dowel", "rep.p1": "Authors' poses (SLEAP)", "rep.p2": "Poses from the model trained in NEST",
    "rep.l1": "median before", "rep.l2": "median after", "rep.l3": "n = 6 nests · exact paired Wilcoxon",
    "rep.note": "NEST reports the values without drawing conclusions. The tests are not corrected for multiple comparisons: the results page says so too.",
    "app.eyebrow": "The application", "app.h2": "Interactive <em>demo</em>",
    "app.lead": "This is a cut-down version of the application, with four real cases. It can be explored freely or through the guided tour: accepting a name, correcting a scale, confirming a contact, searching the database, seeing how the models were trained.",
    "app.tour": "Guided tour",
    "app.note": "Real data, produced by NEST's models: 17 butterflies from the Natural History Museum in London (photos CC BY 4.0, records on GBIF), a mangrove crab survey, Shabani and Kiyomasa (video CC BY 3.0), the wasps of Legan et al. 2023 (CC BY 4.0). Decisions made in the demo stay in this page.",
    "rules.eyebrow": "Principles", "rules.h2": "Development <em>rules</em>",
    "r1.t": "Speed", "r1.p": "A whole group of similar crops is named at once, or a queue ordered by uncertainty is approved, without opening items one by one.",
    "r2.t": "Reliability", "r2.p": "Boxes, transcriptions, names and bouts come with the model's source and confidence. They enter the data when someone accepts them, and the log records who did.",
    "r3.t": "Caution", "r3.p": "A gap in a track, a bout cut off by the end of a clip, a photo without GPS, an unsurveyed plot: NEST marks them as missing and does not fill them with estimates.",
    "r4.t": "Privacy", "r4.p": "Models, training and storage stay on the computer in use if the user so wishes, including language models, which run through Ollama. Cloud and remote computation are off unless explicitly enabled.",
    "r5.t": "Reproducibility", "r5.p": "Results are exported as Darwin Core Archive, Camtrap DP, BORIS, NWB or YOLO/COCO datasets. They open in GBIF, R, BORIS or DANDI without having to write a converter.",
    "cmp.eyebrow": "Computation and models", "cmp.h2": "Where the models <em>run</em>",
    "cmp.lead": "NEST runs on an ordinary laptop, without a GPU. Heavier jobs, such as training models or segmenting videos, can be handed to a more powerful external computer: the results then come back into the program.",
    "cmp.n0": "Laptop", "cmp.n0s": "interface, data, decisions", "cmp.go": "photos and videos", "cmp.back": "results", "cmp.n1": "External computing", "cmp.n1s": "optional, for heavy jobs",
    "std.eyebrow": "In and out", "std.h2": "Formats it <em>reads and writes</em>",
    "std.1": "collections and surveys, with annotated media", "std.2": "camera traps, empty clips included", "std.3": "annotation projects, both ways", "std.4": "trajectories and behavioural intervals", "std.5": "datasets for detection, segmentation, pose", "std.6": "exports and imports of existing databases", "std.7": "poses imported and compared with NEST's own",
    "art.eyebrow": "Outside biology", "art.h2": "It works <em>on paintings too</em>",
    "art.lead": "SAM 3 is told in words what to look for, for example “tree”, “person” or “basket”. The video shows a nineteenth-century painting processed in the same Canvas used for insects and labels. It can be useful to art museums, archives and ethnographic collections.",
    "svc.eyebrow": "Services", "svc.h2": "Ways <em>of working together</em>",
    "svc.a.tag": "SELF-SERVICE", "svc.a.t": "Run in-house", "svc.a.p": "Museum or lab staff work with NEST on their own, after it has been set up for the collection and an initial training.",
    "svc.a.1": "Installation and initial training", "svc.a.2": "Project setup: prefixes, Darwin Core fields, workflows", "svc.a.3": "Detectors and classifiers trained on the collection's own specimens", "svc.a.4": "A GPU compute node, if needed", "svc.a.5": "Support and updates",
    "svc.b.tag": "FULL SERVICE", "svc.b.t": "Run by the NEST team", "svc.b.p": "The NEST team handles the whole process, from the photographs to the data delivery.",
    "svc.b.1": "Preliminary assessment of the collection or material", "svc.b.2": "On-site acquisition", "svc.b.3": "Processing and verification of the data", "svc.b.4": "Delivery as a Darwin Core Archive, ready for GBIF", "svc.b.5": "Ongoing support",
    "team.h2": "Who we are",
    "team.desc": "Former fellow at La Specola Museum, Florence",
    "beta.eyebrow": "Beta programme", "beta.h2": "Beta <em>access</em>",
    "beta.lead": "The beta is open to a small group of museums and labs. An email address is enough to request a demo on one's own material and access to the program.",
    "beta.ph": "Email address", "beta.go": "Request access",
    "faq.eyebrow": "Frequently asked questions",
    "faq.q1": "What material can be processed?", "faq.a1": "Insect drawers, herbarium sheets, single specimens with their labels, plot and drone photos, videos from labs, nests, zoos and camera traps. With SAM 3, paintings and objects can be processed too: it is enough to say in words what to look for.",
    "faq.q2": "Is an internet connection needed?", "faq.a2": "No. Models, training and storage are local, including language models, which run through Ollama. Cloud models, project sharing and remote computation are optional.",
    "faq.q3": "Is a GPU needed?", "faq.a3": "No. The interface runs on Windows, macOS and Linux with 8 GB of RAM, ideally 16. A GPU helps with training, SAM 3 and local language models; a remote compute node or Kaggle can be used instead.",
    "faq.q4": "Does the AI decide on its own?", "faq.a4": "No. The model makes a suggestion, with its source and confidence, which a person then accepts or corrects. Every decision stays in a log that cannot be erased. The text read from the label is always kept too, next to the interpreted fields.",
    "faq.q5": "Can existing data be imported?", "faq.a5": "Yes. For collections: CSV, XLSX, Darwin Core Archive, Specify and Symbiota exports, Access and SQLite databases mapped onto Darwin Core. For video: BORIS projects, DeepLabCut and SLEAP poses, tracks from other tools.",
    "faq.q6": "Can several people work together?", "faq.a6": "Yes. A project can be shared and edited by several people. The activity log records every changed field and allows a single change to be undone. Photos and databases stay on each person's computer.",
    "faq.q7": "Is it available yet?", "faq.a7": "Not for everyone. NEST is under development and already used on real material, but the installers have not yet been tested end to end on a clean machine. For now it is distributed to beta groups that are followed in person.",
    "foot.p": "Neural Extraction for Specimens Tagging. Biodiversity data from photos and video.",
    "foot.credits": "Sources of images and video",
    "cr.1": "Gorillas: videos by Something About Gorillas (“The Shabani Group”), Wikimedia Commons, CC BY 3.0. Outlines, poses and depth computed by NEST.",
    "cr.2": "Wasps: videos and SLEAP tracking by Legan, Vogt and Sheehan (2023), <i>Ecology and Evolution</i> 13: e10436, Zenodo 6582229, CC BY 4.0.",
    "cr.6": "Other animals: bee, video by Andrea Cerofolini; from Wikimedia Commons, <a href=\"https://commons.wikimedia.org/wiki/File:Blue_fungus_beetle_(Cypherotylus_californicus).webm\" target=\"_blank\" rel=\"noopener\">beetle</a>: Katja Schulz, <a href=\"https://creativecommons.org/licenses/by/2.0/\" target=\"_blank\" rel=\"noopener\">CC BY 2.0</a>; <a href=\"https://commons.wikimedia.org/wiki/File:Tropical_Fish_Banner_Fish_on_Coral_Reef.webm\" target=\"_blank\" rel=\"noopener\">fish</a>: underwatercam, <a href=\"https://creativecommons.org/licenses/by/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY 3.0</a>; <a href=\"https://commons.wikimedia.org/wiki/File:A_herd_of_elephant_of_Hoollongapar_Gibbon_Sanctuary,_Jorhat_-_Assam.webm\" target=\"_blank\" rel=\"noopener\">elephants</a>: কুমুদ ঘোষ, <a href=\"https://creativecommons.org/licenses/by/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY 4.0</a>; <a href=\"https://commons.wikimedia.org/wiki/File:Wild_boars_in_Berlin-Spandau_01.webm\" target=\"_blank\" rel=\"noopener\">wild boar</a>: Leonhard Lenz, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a> (same licence for the clip); <a href=\"https://commons.wikimedia.org/wiki/File:Sage_Grouse_in_Lek_(16711544364).webm\" target=\"_blank\" rel=\"noopener\">sage-grouse</a>: BLM Oregon &amp; Washington, public domain; <a href=\"https://commons.wikimedia.org/wiki/File:%D0%A1%D1%83%D0%B2%D0%BE%D0%B9%D0%BA%D0%B8.webm\" target=\"_blank\" rel=\"noopener\">Vorticella</a>: Alexander Klepnev, <a href=\"https://creativecommons.org/licenses/by/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY 4.0</a>. Videos trimmed and resized; outlines computed by NEST with SAM 3, with errors on elephants and Vorticella corrected by hand.",
    "cr.3": "Herbarium: <i>Quercus pubescens</i>, GJO 0099640, Universalmuseum Joanneum, Graz; <a href=\"https://www.gbif.org/occurrence/2560349919\" target=\"_blank\" rel=\"noopener\">GBIF 2560349919</a>, CC BY 4.0.",
    "cr.4": "Crabs: photographs from a mangrove survey used to develop the field workflow.",
    "cr.5": "Painting: Francesco Gioli, “Peasant women in Tuscany”, public domain.",
    "foot.tag": "For collections, field surveys and behaviour videos.",
    "ck.t": "Analytics cookies", "ck.p": "With consent, the site uses Microsoft Clarity to collect anonymous data on how pages are used. Without consent it works just the same.", "ck.y": "Accept", "ck.n": "Decline"
  };

  // strings used only by scripts
  const X = {
    it: {
      title: "NEST · Dati di biodiversità da foto e video",
      rot: ["gorilla", "granchi di mangrovia", "cervi e caprioli", "vespe Polistes", "fogli d'erbario", "lupi e volpi", "cassette entomologiche", "elefanti e zebre", "cartellini scritti a mano", "uccelli", "fototrappole", "crani e scheletri", "dipinti"],
      steps: [
        ["Rilevamento", "Esemplare, cartellino e righello, trovati insieme da due modelli YOLO."],
        ["Misura", "Il righello fissa la scala della foto."],
        ["Collegamento", "Il cartellino si collega all'esemplare in base alla posizione."],
        ["Lettura", "Trascrizione grezza del cartellino, conservata così com'è."],
        ["Decisione", "Le proposte si accettano o si correggono, campo per campo."],
        ["Esportazione", "Una riga Darwin Core Archive, pronta per GBIF."]
      ],
      stDone: "fatto", stNow: "ora",
      det: "Rilevamenti", specimen: "esemplare", label: "cartellino", ruler: "righello", conf: "confidenza",
      detNote: "Il contorno dell'esemplare viene dalla segmentazione; per i fogli d'erbario si può addestrare un rilevatore dedicato in Gestione modelli.",
      scaleT: "Scala", scaleV: "px/mm dal righello",
      scaleNote: "Con la scala, lunghezza e larghezza dell'esemplare si calcolano in millimetri. Se il righello non c'è, la misura risulta mancante.",
      linkT: "Attribuzione", linkM: "metodo: geometria (esemplare singolo)",
      linkNote: "Contano contenimento, sovrapposizione e vicinanza, più QR e codici a barre quando ci sono. I casi ambigui restano non collegati. I collegamenti fatti a mano non vengono mai cambiati.",
      readT: "Tesseract · testo grezzo",
      readNote: "Sui cartellini fitti d'erbario Tesseract sbaglia spesso: un esempio sono il numero di catalogo e il raccoglitore. Per questo il testo grezzo resta accanto ai campi, che vanno controllati da una persona.",
      decT: "Proposte dal testo letto", decAll: "Accetta le restanti", accept: "Accetta", fix: "Correggi", missing: "non letto", declare: "Dichiara mancante",
      decNote: "In questa demo le proposte sono estratte dalla trascrizione qui sopra; in NEST lo fa un modello linguistico locale. Le correzioni seguono il record GBIF 2560349919.",
      decided: "deciso", accepted: "accettato", declaredMissing: "dichiarato mancante", who: "A. Curatore",
      left: n => n === 0 ? "Record completo: tutti i campi hanno una decisione." : `${n} ${n === 1 ? "campo da decidere" : "campi da decidere"}`,
      expT: "occurrence.txt · Darwin Core Archive", pending: "da decidere", toExport: "Esportazione →",
      expNote: "Nel record c'è anche il testo originale del cartellino. La storia delle determinazioni è in identifiedBy e dateIdentified.",
      tipCrab: "granchio", group: "Gruppo", crops: "ritagli", sim: "somiglianza al centro del gruppo",
      pick: "Nessun gruppo selezionato", sel: (g, n) => `<b>Gruppo ${g}</b> · ${n} ritagli`,
      beh: [
        ["SAM 3 · Bench · sessione «Window»", "Un contorno per animale, ognuno con il suo nome (KIY, SHA, M-01). Sotto, la riga dell'etogramma «Social play» si riempie mentre il video scorre."],
        ["SAM 3 · identità", "Ogni colore è un frammento di traccia: il tracciatore ha perso la vespa e l'ha ritrovata con un nome nuovo. Qui vengono assegnati tutti allo stesso individuo."],
        ["Interazioni", "Celle del favo proposte da SAM 3 (C1–C16), tracce della fondatrice e dell'intrusa. La distanza fra i due contorni viene misurata nel tempo."],
        ["Costruttore di misure", "In alto, la distanza fra le due vespe in lunghezze del corpo; sotto, la stessa distanza nei cinque minuti con la soglia della regola. I tratti verdi diventano proposte «CON»."],
        ["SAM 3 · parola «bee»", "Contorno e percorso dell'ape, a velocità doppia."],
        ["SAM 3 · parola «beetle»", "Cypherotylus californicus su un fungo, in Arizona."],
        ["SAM 3 · parola «fish»", "Pesci bandiera su una barriera corallina. Anche la telecamera si muove."],
        ["SAM 3 · parola «elephant»", "Elefanti asiatici vicino al santuario di Hoollongapar, in Assam."],
        ["SAM 3 · parola «wild boar»", "Un gruppo di cinghiali a Berlino-Spandau."],
        ["SAM 3 · parola «bird»", "Centrocercus urophasianus in un'arena di parata, in Oregon."],
        ["SAM 3 · parole «bell-shaped cell»", "Vorticelle in contrasto interferenziale, obiettivo 20×."]
      ],
      measures: [["Apertura delle ali", "°"], ["Angolo fra le antenne", "°"], ["Distanza percorsa dalla testa", "px"], ["Distanza percorsa dal torace", "px"]],
      sent: "Richiesta inviata. La risposta arriverà via email.", fail: "Invio non riuscito. È possibile riprovare più tardi.", sending: "Invio…"
    },
    en: {
      title: "NEST · Biodiversity data from photos and video",
      rot: ["gorillas", "mangrove crabs", "deer", "Polistes wasps", "herbarium sheets", "wolves and foxes", "insect drawers", "elephants and zebras", "handwritten labels", "birds", "camera traps", "skulls and skeletons", "paintings"],
      steps: [
        ["Detection", "Specimen, label and ruler, found together by two YOLO models."],
        ["Measurement", "The ruler sets the scale of the photograph."],
        ["Linking", "The label is linked to the specimen by its position."],
        ["Reading", "Raw transcription of the label, kept exactly as read."],
        ["Decision", "Proposals are accepted or corrected, field by field."],
        ["Export", "One Darwin Core Archive row, ready for GBIF."]
      ],
      stDone: "done", stNow: "now",
      det: "Detections", specimen: "specimen", label: "label", ruler: "ruler", conf: "confidence",
      detNote: "The specimen outline comes from segmentation; for herbarium sheets a dedicated detector can be trained in Model management.",
      scaleT: "Scale", scaleV: "px/mm from the ruler",
      scaleNote: "With the scale, specimen length and width are computed in millimetres. If there is no ruler, the measurement is marked as missing.",
      linkT: "Attribution", linkM: "method: geometry (single specimen)",
      linkNote: "It looks at containment, overlap and proximity, plus QR and barcodes when present. Ambiguous cases are left unlinked. Links made by hand are never changed.",
      readT: "Tesseract · raw text",
      readNote: "Tesseract often misreads dense herbarium labels: the catalogue number and the collector are examples. That is why the raw text stays next to the fields, which need checking by a person.",
      decT: "Proposals from the text read", decAll: "Accept the rest", accept: "Accept", fix: "Correct", missing: "not read", declare: "Declare missing",
      decNote: "In this demo the proposals are extracted from the transcription above; in NEST a local language model does it. Corrections follow GBIF record 2560349919.",
      decided: "decided", accepted: "accepted", declaredMissing: "declared missing", who: "A. Curator",
      left: n => n === 0 ? "Record complete: every field has a decision." : `${n} ${n === 1 ? "field to decide" : "fields to decide"}`,
      expT: "occurrence.txt · Darwin Core Archive", pending: "undecided", toExport: "Export →",
      expNote: "The record also includes the original label text. The determination history is in identifiedBy and dateIdentified.",
      tipCrab: "crab", group: "Group", crops: "crops", sim: "similarity to the group centre",
      pick: "No group selected", sel: (g, n) => `<b>Group ${g}</b> · ${n} crops`,
      beh: [
        ["SAM 3 · Bench · session “Window”", "One outline per animal, each with its own name (KIY, SHA, M-01). Underneath, the “Social play” row of the ethogram fills in as the video plays."],
        ["SAM 3 · identity", "Each colour is a track fragment: the tracker lost the wasp and found it again under a new name. Here they are all assigned to the same individual."],
        ["Interactions", "Comb cells proposed by SAM 3 (C1–C16), traces of the foundress and the intruder. The distance between the two outlines is measured over time."],
        ["Measure builder", "At the top, the distance between the two wasps in body lengths; below, the same distance over five minutes with the rule's threshold. The green stretches become “CON” proposals."],
        ["SAM 3 · word “bee”", "Outline and path of the bee, at double speed."],
        ["SAM 3 · word “beetle”", "Cypherotylus californicus on a mushroom, in Arizona."],
        ["SAM 3 · word “fish”", "Banner fish on a coral reef. The camera moves too."],
        ["SAM 3 · word “elephant”", "Asian elephants near the Hoollongapar sanctuary, in Assam."],
        ["SAM 3 · word “wild boar”", "A group of wild boar in Berlin-Spandau."],
        ["SAM 3 · word “bird”", "Centrocercus urophasianus on a lek, in Oregon."],
        ["SAM 3 · words “bell-shaped cell”", "Vorticella in differential interference contrast, 20× objective."]
      ],
      measures: [["Wing angle", "°"], ["Antennal angle", "°"], ["Head distance travelled", "px"], ["Thorax distance travelled", "px"]],
      sent: "Request sent. A reply will arrive by email.", fail: "Sending failed. Please try again later.", sending: "Sending…"
    }
  };

  let lang = "it";
  const onLang = [];
  window.NEST_I18N = { get lang() { return lang; }, on: f => onLang.push(f) };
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
