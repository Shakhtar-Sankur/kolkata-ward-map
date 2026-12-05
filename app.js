/* Kolkata Ward Map — MapLibre GL + OpenFreeMap vector tiles. */
(() => {
  "use strict";
  const STYLES = {
    light: "https://tiles.openfreemap.org/styles/positron",
    dark: "https://tiles.openfreemap.org/styles/dark",
    detail: "https://tiles.openfreemap.org/styles/liberty",
  };
  const ORDER = ["light", "detail", "dark"];
  const BBOX = [88.22, 22.42, 88.48, 22.65];
  const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI"];
  const BCOL = ["#b5532f","#c9962b","#6f8f5a","#2f5d4a","#3f4f8a","#7c4a6b","#8f3b2e","#2f7a78",
                "#b8862b","#7a7a3a","#a4572a","#50708f","#b4626a","#4f7550","#7a5a3c","#6e2f3f"];
  const PCOL = { Education:"#3f4f8a", Health:"#a8432a", Safety:"#2b1d14", Civic:"#a98236", Market:"#c9962b", Park:"#2f5d4a" };
  // share of a ward's mapped buildings a vehicle cannot get within 30 m of, in per cent
  const FIRE = [0, "#f3ead2", 3, "#efcf9f", 6, "#e3a06b", 10, "#c9663f", 15, "#a03a24", 20, "#6b1d12"];
  const DENS = [0, "#f6ecd6", 10000, "#ecd2a8", 20000, "#dfae78", 40000, "#c9814f", 60000, "#a8532f", 90000, "#6e2a17"];
  // paper-toned basemap: [light, dark] colours for each kind of base layer
  const BASE = {
    background: ["#efe5cf", "#2b221b"], water: ["#b7cbc3", "#2f4f4c"], waterway: ["#9fbab1", "#3f6460"],
    park: ["#d5dbb8", "#34402a"], wood: ["#cfd8b0", "#324029"], residential: ["#ebdfc6", "#30261e"],
    building: ["#e2d3b6", "#3a2e25"], road: ["#fbf6ea", "#4f4136"], casing: ["#dccaa6", "#30261f"],
    rail: ["#b8a284", "#8a7560"], label: ["#6b5340", "#e3d2b8"], halo: ["#f4ecdb", "#2b221b"],
  };
  const $ = (s) => document.querySelector(s);
  const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } },
                  set(k,v){ try { localStorage.setItem(k,v); } catch {} } };

  /* ---------- language ---------- */
  const T = {
    en: {
      brand: "Kolkata Ward Map", sub: "144 wards · 16 boroughs", ph: "Address, place or ward number",
      tWard: "Ward", tNew: "New 209 wards", tAbout: "About & data",
      lead: "Tap the map, search an address, or use <b>Find my ward</b>.",
      leadSub: "Every ward of the Kolkata Municipal Corporation as it stands today: wards 1–144 in 16 boroughs.",
      ward: "Ward", wardsJoka: "Wards · Joka", borough: "Borough", yourPoint: "Your point",
      jokaNote: "Wards 142, 143 and 144 were formed from Joka in 2012. No open map has their separate lines yet, so they are shown here as one area. They were formed after the 2011 Census, so there are no Census figures for them.",
      census: "2011 Census", pop: "people", dens: "per km²", lit: "literacy", sex: "women per 1,000 men",
      censusNote: "Census of India 2011, as cited on each ward's Wikipedia page.",
      rank: (r, n) => `rank ${r} of ${n}`, rankNote: () => "Rank 1 is the highest among the wards with Census figures.",
      nbrs: "Neighbouring wards", nbrsNote: "Wards that share a border with this one. Tap one to open it.",
      places: "Mapped public places", edu: "schools & colleges", health: "hospitals & clinics", parks: "parks",
      placesNote: "As mapped in OpenStreetMap, which is incomplete in Kolkata. Turn on the pin button to see them.",
      fire: "Fire Reach", vengine: "Fire engine", vtender: "Small tender", vbike: "Fire bike",
      fLong: "need a 30–90 m hose", fBeyond: "beyond 90 m of hose", fDrive: "min typical drive", fLanes: "lanes too narrow",
      fWater: "typical distance to water", fGreen: "parks and woods", fWaterA: "of water",
      fOf: (n, k, a, h, sh) => `Based on ${n} buildings (${k} per km²): ${a} of them traced by machine from satellite images where the open map had none. Heights: ${h} mapped, ${sh} satellite estimates.`,
      fThin: "Streets here are thinly mapped for so many buildings, so some hose runs may really be shorter than shown. This ward is not ranked until its lanes are mapped.",
      fRank: (r, n) => `rank ${r} of ${n}`, fRankNote: (n) => `Rank 1 has the largest share of buildings a fire engine cannot get within 30 m of, among the ${n} wards whose streets are mapped well enough to compare.`,
      fSparse: "Few buildings are mapped in this ward, so these figures say little about it yet.",
      f3d: "Open this ward in Mohanagar 3D", fNote: "Measured in Mohanagar on OpenStreetMap (2 December 2026), filled in with machine-traced buildings from Google and Microsoft: every lane's clear width between the walls. Drive times are from the 7 fire stations on the open map, so they are upper limits. For planning only, not a safety certificate.",
      fireOn: (v) => `Fire Reach · ${v}`, fireOff: "Borough colours", flgHead: "Share of buildings it cannot get within 30 m of",
      flgNone: "Grey: streets too thinly mapped to compare",
      fSheet: (v) => `Fire Reach (${v})`, fSheetRow: (a, b, d, l) => `${a} need a 30–90 m hose, ${b} beyond 90 m; typical drive ${d} min; ${l} lanes too narrow`,
      wardsList: "Wards", share: "Share", print: "Print ward sheet", wiki: "Wikipedia",
      copied: "Link copied", locating: "Finding your location…", noLoc: "Location is not available on this device",
      locFail: "Could not get your location", outside: "That place is outside the Kolkata Municipal Corporation area",
      youOutside: "You seem to be outside the Kolkata Municipal Corporation area",
      searching: "Searching…", noRes: "No match in Kolkata", searchDown: "Search is not available right now",
      wardRange: "Wards run from 1 to 144 (1 to 209 in the notified list)", kmc: "Kolkata Municipal Corporation", jokaShown: "Joka (shown with wards 142–144)",
      recL: "Ward record", recR: "Kolkata · কলকাতা", mFull: "Full map", mPanel: "Panel shown", m3d: "3D buildings", mLight: "Light map", mDetail: "Detailed map", mDark: "Dark map",
      placesOn: "Public places on (zoom in to see)", placesOff: "Public places off",
      densOn: "Population density, 2011 Census", densOff: "Borough colours",
      lgLow: "fewer", lgHigh: "more people per km²", lgNone: "Grey: no 2011 figures (Joka, formed 2012)",
      n209: "<b>Notified, not yet in force for elections.</b> The State notified a new map of <b>209 wards</b> on 11 September 2026 (No. 1728/UDMA-15011(22)/57/2026-LS-MA SEC). On 30 November 2026 the Supreme Court said no election notification may issue until the Calcutta High Court decides the challenge to it.",
      q209: "Search a road, canal or railway in the official list", newWard: "New ward",
      none209: (v) => `No boundary in the official list mentions “${v}”. Only the roads that form ward boundaries are listed, not roads inside a ward.`,
      first40: "Showing the first 40. Type more of the name to narrow it down.",
      side: { north: "north", south: "south", east: "east", west: "west" },
      types: { new: "New ward", outside: "Outside the Corporation", ward: "Ward", area: "Area", road: "Street", assembly: "Assembly constituency", loksabha: "Lok Sabha constituency", police: "Police station", place: "Place", coord: "Coordinates" },
      through: { road: "runs through wards", area: "is in wards", assembly: "covers wards", loksabha: "covers wards", police: "serves wards" },
      neighbourhoods: "Neighbourhoods", assembly: "Assembly constituency", loksabha: "Lok Sabha constituency", police: "Police stations",
      bounds: "Boundaries", recent: "Recent", infoNote: "Neighbourhoods, constituencies, police stations and boundaries as given on each ward's Wikipedia page.",
      searchPlaces: "Searching places…", tapWard: "Tap a ward to open it",
      n209short: "In the notified 209-ward list", outsideShort: "Outside the Kolkata Municipal Corporation",
    },
    bn: {
      brand: "কলকাতা ওয়ার্ড ম্যাপ", sub: "১৪৪টি ওয়ার্ড · ১৬টি বরো", ph: "ঠিকানা, জায়গা বা ওয়ার্ড নম্বর",
      tWard: "ওয়ার্ড", tNew: "নতুন ২০৯টি ওয়ার্ড", tAbout: "তথ্যসূত্র",
      lead: "ম্যাপে ট্যাপ করুন, ঠিকানা খুঁজুন, অথবা <b>আমার ওয়ার্ড</b> বোতাম ব্যবহার করুন।",
      leadSub: "কলকাতা পুরসভার বর্তমান সব ওয়ার্ড: ১৬টি বরোয় ১ থেকে ১৪৪ নম্বর ওয়ার্ড।",
      ward: "ওয়ার্ড", wardsJoka: "ওয়ার্ড · জোকা", borough: "বরো", yourPoint: "আপনার অবস্থান",
      jokaNote: "১৪২, ১৪৩ ও ১৪৪ নম্বর ওয়ার্ড ২০১২ সালে জোকা থেকে তৈরি হয়। এদের আলাদা সীমানার কোনও উন্মুক্ত ম্যাপ এখনও নেই, তাই এখানে তিনটিকে একসঙ্গে দেখানো হয়েছে। এগুলি ২০১১ জনগণনার পরে তৈরি, তাই জনগণনার তথ্য নেই।",
      census: "২০১১ জনগণনা", pop: "জন", dens: "প্রতি বর্গকিমি", lit: "সাক্ষরতা", sex: "প্রতি ১,০০০ পুরুষে মহিলা",
      censusNote: "ভারতের জনগণনা ২০১১, প্রতিটি ওয়ার্ডের উইকিপিডিয়া পাতায় উদ্ধৃত।",
      rank: (r, n) => `${n}-এর মধ্যে ${r}`, rankNote: () => "জনগণনার তথ্য আছে এমন ওয়ার্ডগুলির মধ্যে ১ মানে সবচেয়ে বেশি।",
      nbrs: "পাশের ওয়ার্ড", nbrsNote: "যে ওয়ার্ডগুলির সঙ্গে এই ওয়ার্ডের সীমানা মেলে। খুলতে ট্যাপ করুন।",
      places: "ম্যাপে চিহ্নিত জনপরিষেবা", edu: "স্কুল ও কলেজ", health: "হাসপাতাল ও ক্লিনিক", parks: "পার্ক",
      placesNote: "ওপেনস্ট্রিটম্যাপে যা চিহ্নিত আছে; কলকাতায় তা অসম্পূর্ণ। দেখতে পিন বোতাম চালু করুন।",
      fire: "দমকলের নাগাল", vengine: "দমকলের গাড়ি", vtender: "ছোট টেন্ডার", vbike: "ফায়ার বাইক",
      fLong: "৩০–৯০ মিটার হোস লাগবে", fBeyond: "৯০ মিটারের বেশি হোস", fDrive: "মিনিট, সাধারণ সময়", fLanes: "খুব সরু গলি",
      fWater: "জলের সাধারণ দূরত্ব", fGreen: "পার্ক ও বাগান", fWaterA: "জলাশয়",
      fOf: (n, k, a, h, sh) => `${n}টি বাড়ির ভিত্তিতে (প্রতি বর্গকিমিতে ${k}টি): তার মধ্যে ${a}টি উন্মুক্ত মানচিত্রে না থাকায় উপগ্রহচিত্র থেকে যন্ত্রে আঁকা। উচ্চতা: ${h}টি মাপা, ${sh}টি উপগ্রহ থেকে অনুমান।`,
      fThin: "এত বাড়ির তুলনায় এখানে মানচিত্রে রাস্তা কম, তাই কিছু হোসের দূরত্ব আসলে দেখানোর চেয়ে কম হতে পারে। গলিগুলি মানচিত্রে না আসা পর্যন্ত এই ওয়ার্ডের র‍্যাঙ্ক দেওয়া হয়নি।",
      fRank: (r, n) => `${n}টির মধ্যে ${r} নম্বর`, fRankNote: (n) => `রাস্তা যথেষ্ট মানচিত্রে আছে এমন ${n}টি ওয়ার্ডের মধ্যে, ১ নম্বর ওয়ার্ডে সবচেয়ে বেশি অংশের বাড়ির ৩০ মিটারের মধ্যে দমকলের গাড়ি পৌঁছোতে পারে না।`,
      fSparse: "এই ওয়ার্ডে মানচিত্রে খুব কম বাড়ি আছে, তাই এই সংখ্যাগুলি এখনও বেশি কিছু বলে না।",
      f3d: "এই ওয়ার্ড মহানগর ৩ডি-তে খুলুন", fNote: "মহানগর-এ OpenStreetMap (২ ডিসেম্বর ২০২৬) ও Google ও Microsoft-এর যন্ত্রে আঁকা বাড়ি থেকে মাপা: দেওয়ালের মাঝে প্রতিটি গলির ফাঁকা চওড়া। পৌঁছোনোর সময় উন্মুক্ত মানচিত্রের ৭টি দমকল কেন্দ্র থেকে, তাই সর্বোচ্চ সীমা। শুধু পরিকল্পনার জন্য, নিরাপত্তা শংসাপত্র নয়।",
      fireOn: (v) => `দমকলের নাগাল · ${v}`, fireOff: "বরো অনুযায়ী রং", flgHead: "যে অংশের বাড়ির ৩০ মিটারের মধ্যে গাড়ি পৌঁছোয় না",
      flgNone: "ধূসর: তুলনার জন্য রাস্তা যথেষ্ট মানচিত্রে নেই",
      fSheet: (v) => `দমকলের নাগাল (${v})`, fSheetRow: (a, b, d, l) => `${a}টি বাড়িতে ৩০–৯০ মিটার হোস, ${b}টিতে ৯০ মিটারের বেশি; সাধারণ সময় ${d} মিনিট; ${l}টি খুব সরু গলি`,
      wardsList: "ওয়ার্ড", share: "শেয়ার", print: "ওয়ার্ড শিট প্রিন্ট", wiki: "উইকিপিডিয়া",
      copied: "লিংক কপি হয়েছে", locating: "আপনার অবস্থান খোঁজা হচ্ছে…", noLoc: "এই ডিভাইসে অবস্থান পাওয়া যাচ্ছে না",
      locFail: "অবস্থান পাওয়া গেল না", outside: "জায়গাটি কলকাতা পুরসভা এলাকার বাইরে",
      youOutside: "আপনি সম্ভবত কলকাতা পুরসভা এলাকার বাইরে আছেন",
      searching: "খোঁজা হচ্ছে…", noRes: "কলকাতায় কিছু পাওয়া গেল না", searchDown: "এখন খোঁজা যাচ্ছে না",
      wardRange: "ওয়ার্ড নম্বর ১ থেকে ১৪৪ (বিজ্ঞাপিত তালিকায় ১ থেকে ২০৯)", kmc: "কলকাতা পুরসভা", jokaShown: "জোকা (১৪২–১৪৪ একসঙ্গে)",
      recL: "ওয়ার্ড পরিচয়", recR: "কলকাতা · Kolkata", mFull: "পুরো ম্যাপ", mPanel: "প্যানেল দেখানো হচ্ছে", m3d: "থ্রিডি বাড়ি", mLight: "হালকা ম্যাপ", mDetail: "বিস্তারিত ম্যাপ", mDark: "গাঢ় ম্যাপ",
      placesOn: "জনপরিষেবা দেখানো হচ্ছে (জুম করুন)", placesOff: "জনপরিষেবা বন্ধ",
      densOn: "জনঘনত্ব, ২০১১ জনগণনা", densOff: "বরো অনুযায়ী রং",
      lgLow: "কম", lgHigh: "বেশি জন প্রতি বর্গকিমি", lgNone: "ধূসর: ২০১১-র তথ্য নেই (জোকা, ২০১২-তে তৈরি)",
      n209: "<b>বিজ্ঞপ্তি জারি হয়েছে, তবে নির্বাচনের জন্য এখনও কার্যকর নয়।</b> রাজ্য সরকার ১১ সেপ্টেম্বর ২০২৬ তারিখে <b>২০৯টি ওয়ার্ডের</b> নতুন মানচিত্রের বিজ্ঞপ্তি জারি করেছে (নং 1728/UDMA-15011(22)/57/2026-LS-MA SEC)। ৩০ নভেম্বর ২০২৬ সুপ্রিম কোর্ট জানিয়েছে, এ নিয়ে মামলায় কলকাতা হাইকোর্টের সিদ্ধান্তের আগে নির্বাচনের বিজ্ঞপ্তি জারি করা যাবে না।",
      q209: "সরকারি তালিকায় রাস্তা, খাল বা রেললাইন খুঁজুন", newWard: "নতুন ওয়ার্ড",
      none209: (v) => `সরকারি তালিকায় “${v}” কোনও সীমানায় নেই। শুধু যে রাস্তাগুলি ওয়ার্ডের সীমানা, সেগুলিই তালিকায় আছে।`,
      first40: "প্রথম ৪০টি দেখানো হচ্ছে। আরও লিখে খোঁজ ছোট করুন।",
      side: { north: "উত্তর", south: "দক্ষিণ", east: "পূর্ব", west: "পশ্চিম" },
      types: { new: "নতুন ওয়ার্ড", outside: "পুরসভার বাইরে", ward: "ওয়ার্ড", area: "এলাকা", road: "রাস্তা", assembly: "বিধানসভা কেন্দ্র", loksabha: "লোকসভা কেন্দ্র", police: "থানা", place: "জায়গা", coord: "স্থানাঙ্ক" },
      through: { road: "এই ওয়ার্ডগুলির মধ্য দিয়ে গেছে", area: "এই ওয়ার্ডগুলিতে", assembly: "অন্তর্ভুক্ত ওয়ার্ড", loksabha: "অন্তর্ভুক্ত ওয়ার্ড", police: "যে ওয়ার্ডগুলিতে পরিষেবা দেয়" },
      neighbourhoods: "পাড়া ও এলাকা", assembly: "বিধানসভা কেন্দ্র", loksabha: "লোকসভা কেন্দ্র", police: "থানা",
      bounds: "সীমানা", recent: "সাম্প্রতিক", infoNote: "পাড়া, নির্বাচনী কেন্দ্র, থানা ও সীমানা: প্রতিটি ওয়ার্ডের উইকিপিডিয়া পাতা অনুযায়ী।",
      searchPlaces: "জায়গা খোঁজা হচ্ছে…", tapWard: "খুলতে একটি ওয়ার্ডে ট্যাপ করুন",
      n209short: "বিজ্ঞাপিত ২০৯ ওয়ার্ডের তালিকায়", outsideShort: "কলকাতা পুরসভা এলাকার বাইরে",
    },
  };
  let lang = store.get("kwm-lang") || ((navigator.language || "").startsWith("bn") ? "bn" : "en");
  const t = (k) => T[lang][k];
  const BD = "০১২৩৪৫৬৭৮৯";
  const num = (x) => (lang === "bn" ? String(x).replace(/\d/g, (d) => BD[d]) : String(x));
  const fmt = (x) => num(Number(x).toLocaleString("en-IN"));

  function bengaliFont() {
    if (lang !== "bn" || document.getElementById("bnfont")) return;
    const l = document.createElement("link"); l.id = "bnfont"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap";
    document.head.appendChild(l);
  }
  function applyLang() {
    document.documentElement.lang = lang; bengaliFont();
    document.querySelectorAll("[data-t]").forEach((el) => (el.innerHTML = t(el.dataset.t)));
    document.querySelectorAll("[data-tp]").forEach((el) => (el.placeholder = t(el.dataset.tp)));
    document.querySelectorAll("[data-lang]").forEach((el) => (el.hidden = el.dataset.lang !== lang));
    $("#lang").textContent = lang === "bn" ? "EN" : "বাংলা";
    $("#lang").setAttribute("aria-label", lang === "bn" ? "Switch to English" : "বাংলায় দেখুন");
    if (map.getLayer("kwm-labels")) map.setLayoutProperty("kwm-labels", "text-field", labelExpr());
    renderCard(selected != null ? data.wards.features.find((f) => f.id === selected) : null);
    if ($("#q209").value) render209($("#q209").value);
    renderLegend();
    if (typeof syncModes === "function") syncModes();
  }

  /* ---------- state & map ---------- */
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = store.get("kwm-theme") || "light";  // the paper map is the default; dark only when chosen
  let tilted = false, showPlaces = false, showDensity = false, showFire = false, selected = null, hovered = null;
  const VEHS = ["engine", "tender", "bike"];
  let veh = VEHS.includes(store.get("kwm-veh")) ? store.get("kwm-veh") : "engine";
  const MOHANAGAR = "https://shakhtar-sankur.github.io/Mohanagar/";
  const data = {};
  document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";

  const map = new maplibregl.Map({
    container: "map", style: STYLES[theme], bounds: [[88.242, 22.433], [88.459, 22.633]],
    fitBoundsOptions: { padding: innerWidth > 760 ? { left: 410, right: 70, top: 80, bottom: 30 } : { left: 10, right: 60, top: 140, bottom: 140 } }, maxBounds: [[87.9, 22.2], [88.8, 22.9]], maxPitch: 70,
    preserveDrawingBuffer: true,
    attributionControl: { compact: true, customAttribution:
      'Wards: <a href="https://github.com/datameet/Municipal_Spatial_Data" target="_blank">DataMeet</a> (CC BY-SA)' },
  });
  window.kwmMap = map;
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
  map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");

  const load = (f) => fetch("data/" + f).then((r) => r.json());
  // the map needs only the ward shapes to draw; everything else loads alongside
  const core = Promise.all(["wards144.geojson","boroughs.geojson","labels.geojson","city.geojson"].map(load))
    .then(([w,b,l,c]) => { Object.assign(data, { wards:w, boroughs:b, labels:l, city:c }); derive(w); });

  // ranks by Census figure, and neighbours: wards that share at least two boundary points
  const ranks = {}, nbrs = {};
  function derive(w) {
    for (const k of ["pop", "density", "literacy"]) {
      const has = w.features.filter((f) => f.properties[k] != null && f.properties[k] !== "");
      has.sort((a, b) => b.properties[k] - a.properties[k]);
      ranks[k] = { n: has.length, of: new Map(has.map((f, i) => [f.id, i + 1])) };
    }
    const own = new Map(), key = (c) => c[0].toFixed(4) + "," + c[1].toFixed(4);
    w.features.forEach((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
      .forEach((p) => p.forEach((r) => r.forEach((c) => { const k = key(c); if (!own.has(k)) own.set(k, new Set()); own.get(k).add(f.id); }))));
    const shared = {};
    for (const s of own.values()) if (s.size > 1) for (const a of s) for (const b of s) if (a !== b) {
      shared[a] = shared[a] || new Map(); shared[a].set(b, (shared[a].get(b) || 0) + 1); }
    for (const a in shared) nbrs[a] = [...shared[a]].filter(([, n]) => n >= 2).map(([b]) => b).sort((x, y) => x - y);
  }
  const extra = Promise.all(["places.geojson","schedule209.json","search.json","wardinfo.json","firereach.json"].map(load))
    .then(([p,s,x,i,fr]) => { Object.assign(data, { places:p, s209:s, search:x, info:i, fire:fr });
      core.then(() => { for (const f of data.wards.features) { const r = fr.wards[String(f.properties.ward)];
        if (r && r.buildings >= fr.meta.min_buildings_for_rank && !r.streets_thin) for (const v of VEHS) if (r[v]) f.properties["fire_" + v] = Math.round((r[v][0] + r[v][1]) / r.buildings * 1000) / 10; }
        if (map.getSource("wards")) map.getSource("wards").setData(data.wards); });
      if (map.getSource("places")) map.getSource("places").setData(p);
      if (selected != null) renderCard(data.wards.features.find((f) => f.id === selected)); });
  const ready = Promise.all([core, extra]);

  const labelExpr = () => (lang === "bn" ? ["get", "label_bn"] : ["get", "label"]);
  // first label layer that sits above every road and building layer (the dark style has a water label near the bottom)
  function firstSymbol() { const L = map.getStyle().layers; let last = -1; L.forEach((l, i) => { if (l.type !== "symbol") last = i; });
    return (L.slice(last + 1).find((l) => l.type === "symbol") || {}).id; }
  function boroughColor() { const m = ["match", ["get", "borough"]]; ROMAN.forEach((r, i) => m.push(r, BCOL[i])); m.push("#888"); return m; }
  const densColor = () => ["case", ["has", "density"], ["interpolate", ["linear"], ["get", "density"], ...DENS], "#cccccc"];
  const fireColor = () => ["case", ["has", "fire_" + veh], ["interpolate", ["linear"], ["get", "fire_" + veh], ...FIRE], "#cccccc"];
  function fillColor() { return showFire ? fireColor() : showDensity ? densColor() : boroughColor(); }
  function fillOpacity(dark) {
    const ch = showDensity || showFire, base = ch ? .62 : (dark ? .17 : .11);
    return ["case", ["boolean", ["feature-state", "sel"], false], ch ? .8 : (dark ? .45 : .38),
                    ["boolean", ["feature-state", "multi"], false], ch ? .8 : (dark ? .40 : .34),
                    ["boolean", ["feature-state", "hover"], false], ch ? .74 : (dark ? .30 : .26), base];
  }

  function paintBase(dark) {
    if (theme === "detail") return;
    const k = dark ? 1 : 0, set = (id, prop, v) => { try { map.setPaintProperty(id, prop, v); } catch {} };
    for (const l of map.getStyle().layers) {
      const sl = l["source-layer"] || "", id = l.id;
      if (l.type === "background") set(id, "background-color", BASE.background[k]);
      else if (l.type === "fill" && sl === "water") set(id, "fill-color", BASE.water[k]);
      else if (l.type === "fill" && sl === "park") set(id, "fill-color", BASE.park[k]);
      else if (l.type === "fill" && sl === "landcover") set(id, "fill-color", BASE.wood[k]);
      else if (l.type === "fill" && sl === "landuse") set(id, "fill-color", BASE.residential[k]);
      else if (l.type === "fill" && sl === "building") set(id, "fill-color", BASE.building[k]);
      else if (l.type === "line" && sl === "waterway") set(id, "line-color", BASE.waterway[k]);
      else if (l.type === "line" && sl === "transportation")
        set(id, "line-color", /rail/.test(id) ? BASE.rail[k] : /casing/.test(id) ? BASE.casing[k] : BASE.road[k]);
      else if (l.type === "symbol") { set(id, "text-color", BASE.label[k]); set(id, "text-halo-color", BASE.halo[k]); }
    }
  }
  function addLayers() {
    const dark = theme === "dark";
    paintBase(dark);
    const before = firstSymbol();
    for (const l of map.getStyle().layers) if (l["source-layer"] === "boundary") map.setLayoutProperty(l.id, "visibility", "none");
    const src = (id, d, extra = {}) => { if (!map.getSource(id)) map.addSource(id, { type: "geojson", data: d, ...extra }); };
    src("wards", data.wards, { promoteId: "ward" });
    src("boroughs", data.boroughs); src("labels", data.labels); src("places", data.places || { type: "FeatureCollection", features: [] }); src("city", data.city);

    map.addLayer({ id: "kwm-city", type: "line", source: "city",
      paint: { "line-color": dark ? "#d6b066" : "#a98236", "line-width": 3.5, "line-opacity": .7, "line-blur": .6 } }, before);
    map.addLayer({ id: "kwm-ward-fill", type: "fill", source: "wards",
      paint: { "fill-color": fillColor(), "fill-opacity": fillOpacity(dark) } }, before);
    const wl = { "line-color": dark ? "#f2e7d3" : "#5a4330", "line-opacity": .7,
                 "line-width": ["interpolate", ["linear"], ["zoom"], 11, .4, 15, 1.4] };
    map.addLayer({ id: "kwm-ward-line", type: "line", source: "wards", filter: ["!=", ["get", "joka"], true], paint: wl }, before);
    map.addLayer({ id: "kwm-joka-line", type: "line", source: "wards", filter: ["==", ["get", "joka"], true],
      paint: { ...wl, "line-opacity": .8, "line-dasharray": [2, 1.5] } }, before);
    map.addLayer({ id: "kwm-borough-line", type: "line", source: "boroughs",
      paint: { "line-color": dark ? "#8cc4a5" : "#1f4a3a", "line-opacity": .85,
               "line-width": ["interpolate", ["linear"], ["zoom"], 11, 1.2, 15, 3] } }, before);
    map.addLayer({ id: "kwm-ward-sel", type: "line", source: "wards",
      paint: { "line-color": dark ? "#e0805b" : "#a8432a",
               "line-width": ["case", ["boolean", ["feature-state", "sel"], false], 4, ["boolean", ["feature-state", "multi"], false], 2.5, 0] } }, before);
    if (!map.getLayer("building-3d")) {
      map.addLayer({ id: "kwm-3d", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building", minzoom: 13,
        layout: { visibility: tilted ? "visible" : "none" },
        paint: { "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 9],
                   0, dark ? "#6e5944" : "#ebdfc8", 20, dark ? "#a3876a" : "#dac6a2", 60, dark ? "#d9bd94" : "#bf9d72"],
                 "fill-extrusion-height": ["coalesce", ["get", "render_height"], 9],
                 "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": .92,
                 "fill-extrusion-vertical-gradient": true } }, before);
    }
    // afternoon sun from the south-west, and a hazy sky at the horizon when the map is tilted
    try { map.setLight({ anchor: "map", position: [1.4, 210, 40], color: dark ? "#ffe6c4" : "#ffffff", intensity: dark ? .5 : .35 }); } catch {}
    try { map.setSky({ "sky-color": dark ? "#1b1611" : "#c9dde3", "horizon-color": dark ? "#5b4737" : "#f4ecdc",
                       "fog-color": dark ? "#2b221b" : "#efe6d4", "sky-horizon-blend": .6, "horizon-fog-blend": .6,
                       "fog-ground-blend": .5, "atmosphere-blend": 0 }); } catch {}
    map.addLayer({ id: "kwm-places", type: "circle", source: "places", minzoom: 12,
      layout: { visibility: showPlaces ? "visible" : "none" },
      paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 12, 3, 16, 7],
               "circle-color": ["match", ["get", "cat"], ...Object.entries(PCOL).flat(), "#777"],
               "circle-stroke-color": dark ? "#16100b" : "#fcf7ec", "circle-stroke-width": 1.5 } });
    map.addLayer({ id: "kwm-labels", type: "symbol", source: "labels",
      layout: { "text-field": labelExpr(), "text-font": ["Noto Sans Bold"],
                "text-size": ["interpolate", ["linear"], ["zoom"], 11, 10, 13, 13, 16, 18], "text-padding": 1 },
      paint: { "text-color": dark ? "#f2e7d3" : "#2b1d14", "text-halo-color": dark ? "#16100b" : "#f8f1e1", "text-halo-width": 1.8 } });
    if (selected != null) map.setFeatureState({ source: "wards", id: selected }, { sel: true });
    multi.forEach((id) => map.setFeatureState({ source: "wards", id }, { multi: true }));
    set3D(tilted, false);
  }
  map.on("style.load", () => core.then(addLayers));

  /* ---------- geometry ---------- */
  function inRing(pt, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const inPoly = (pt, c) => inRing(pt, c[0]) && !c.slice(1).some((h) => inRing(pt, h));
  function wardAt(ll) {
    const pt = [ll.lng ?? ll[0], ll.lat ?? ll[1]];
    return data.wards.features.find((f) => f.geometry.type === "Polygon" ? inPoly(pt, f.geometry.coordinates) : f.geometry.coordinates.some((c) => inPoly(pt, c)));
  }
  function bboxOf(f) {
    let b = [180, 90, -180, -90];
    const walk = (c) => (typeof c[0] === "number" ? (b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[0]), Math.max(b[3], c[1])]) : c.forEach(walk));
    walk(f.geometry.coordinates);
    return [[b[0], b[1]], [b[2], b[3]]];
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- selection & card ---------- */
  let marker = null, lastPoint = null, multi = [];
  function clearMulti() { multi.forEach((id) => map.setFeatureState({ source: "wards", id }, { multi: false })); multi = []; }
  function selectMany(it) {
    if (selected != null) map.setFeatureState({ source: "wards", id: selected }, { sel: false });
    selected = null; clearMulti();
    multi = it.wards.slice();
    multi.forEach((id) => map.setFeatureState({ source: "wards", id }, { multi: true }));
    const fs = data.wards.features.filter((f) => multi.includes(f.id));
    let b = [180, 90, -180, -90];
    fs.forEach((f) => { const x = bboxOf(f); b = [Math.min(b[0], x[0][0]), Math.min(b[1], x[0][1]), Math.max(b[2], x[1][0]), Math.max(b[3], x[1][1])]; });
    const pad = innerWidth > 760 ? { left: 420, right: 70, top: 90, bottom: 40 } : { left: 30, right: 30, top: 130, bottom: innerHeight * .48 };
    map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad, maxZoom: 15.5, duration: 900 });
    if (marker) { marker.remove(); marker = null; }
    const lab = (id) => num(id === 142 ? "142–144" : id);
    $("#ward-card").className = "";
    $("#ward-card").innerHTML = `<p class="kicker">${esc(t("types")[it.type])}</p><h2 class="big">${esc(it.title)}</h2>
      <p class="small">${esc(t("through")[it.type] || "")}:</p>
      <div class="wardchips">${multi.map((id) => `<button class="wchip" data-w="${id}">${lab(id)}</button>`).join("")}</div>
      <p class="muted small">${t("tapWard")}</p>`;
    $("#ward-card").querySelectorAll(".wchip").forEach((b) => (b.onclick = () => select(data.wards.features.find((f) => f.id === +b.dataset.w))));
    showTab("ward");
    if (innerWidth <= 760) { $("#panel").classList.remove("min"); syncTools(); }
  }
  function select(f, opts = {}) {
    clearMulti();
    if (selected != null) map.setFeatureState({ source: "wards", id: selected }, { sel: false });
    selected = f ? f.id : null;
    if (selected != null) map.setFeatureState({ source: "wards", id: selected }, { sel: true });
    lastPoint = opts.point || null;
    renderCard(f);
    if (f && opts.fly !== false) {
      const full = document.body.classList.contains("fullmap");
      const pad = full ? { left: 60, right: 70, top: 90, bottom: 40 } : innerWidth > 760 ? { left: 420, right: 70, top: 90, bottom: 40 } : { left: 30, right: 30, top: 130, bottom: innerHeight * .48 };
      map.fitBounds(bboxOf(f), { padding: pad, maxZoom: 15.5, duration: 900, pitch: tilted ? 55 : 0 });
    }
    if (marker) { marker.remove(); marker = null; }
    if (opts.point) marker = new maplibregl.Marker({ color: "#a8432a" }).setLngLat(opts.point).addTo(map);
    history.replaceState(null, "", f ? `#ward=${f.properties.ward}` : location.pathname);
    if (f && document.body.classList.contains("fullmap")) toast(`${t("ward")} ${num(f.properties.label)} · ${t("borough")} ${f.properties.borough}`);
    showTab("ward");
    if (innerWidth <= 760) { $("#panel").classList.remove("min"); syncTools(); }
  }

  function renderCard(f) {
    const el = $("#ward-card");
    if (!f) { el.className = "empty"; el.innerHTML = `<p class="lead">${t("lead")}</p><p class="muted">${t("leadSub")}</p>`; return; }
    const p = f.properties, col = BCOL[ROMAN.indexOf(p.borough)];
    const inWard = data.places ? data.places.features.filter((x) => x.properties.ward === p.ward) : [];
    const count = (c) => inWard.filter((x) => x.properties.cat === c).length;
    const bw = data.wards.features.filter((x) => x.properties.borough === p.borough).map((x) => num(x.properties.label));
    const wiki = (n) => `https://en.wikipedia.org/wiki/Ward_No._${n},_Kolkata_Municipal_Corporation`;
    const rk = (k) => ranks[k] && ranks[k].of.has(f.id) ? `<em class="rank">${t("rank")(num(ranks[k].of.get(f.id)), num(ranks[k].n))}</em>` : "";
    const nb = (nbrs[f.id] || []).map((id) => data.wards.features.find((x) => x.id === id)).filter(Boolean);
    const nbHtml = nb.length ? `
      <h3>${t("nbrs")}</h3>
      <div class="chips">${nb.map((x) => `<button class="chip nb" data-id="${x.id}"><i style="background:${BCOL[ROMAN.indexOf(x.properties.borough)]}"></i>${t("ward")} ${num(x.properties.joka ? "142–144" : x.properties.ward)}</button>`).join("")}</div>
      <p class="muted small">${t("nbrsNote")}</p>` : "";
    const cen = p.pop ? `
      <h3>${t("census")}</h3>
      <div class="stats">
        <div class="stat"><b>${fmt(p.pop)}</b><span>${t("pop")}</span>${rk("pop")}</div>
        <div class="stat"><b>${fmt(p.density)}</b><span>${t("pop")} ${t("dens")}</span>${rk("density")}</div>
        <div class="stat"><b>${p.literacy ? num(p.literacy) + "%" : "—"}</b><span>${t("lit")}</span>${rk("literacy")}</div>
      </div>
      ${ranks.pop ? `<p class="muted small">${t("rankNote")(num(ranks.pop.n))}</p>` : ""}
      ${p.sexratio ? `<p class="small">${num(p.sexratio)} ${t("sex")}</p>` : ""}
      <p class="muted small">${t("censusNote")}</p>` : "";
    el.className = "";
    el.innerHTML = `
      <p class="wardno"><b>${num(p.joka ? "142–144" : p.ward)}</b><span>${p.joka ? t("wardsJoka") : t("ward")}</span></p>
      <div class="chips">
        <span class="chip"><i style="background:${col}"></i>${t("borough")} ${p.borough}</span>
        <span class="chip">${num(p.area_km2)} km²</span>
        ${lastPoint ? `<span class="chip">${t("yourPoint")}: ${lastPoint[1].toFixed(5)}, ${lastPoint[0].toFixed(5)}</span>` : ""}
      </div>
      ${p.joka ? `<div class="notice">${t("jokaNote")}</div>` : ""}
      ${civic(p)}
      ${cen}
      ${fireHtml(p)}
      ${nbHtml}
      <h3>${t("places")}</h3>
      <div class="stats">
        <div class="stat"><b>${num(count("Education"))}</b><span>${t("edu")}</span></div>
        <div class="stat"><b>${num(count("Health"))}</b><span>${t("health")}</span></div>
        <div class="stat"><b>${num(count("Park"))}</b><span>${t("parks")}</span></div>
      </div>
      <p class="muted small">${t("placesNote")}</p>
      <h3>${t("borough")} ${p.borough}</h3>
      <p class="small">${t("wardsList")} ${bw.join(", ")}</p>
      <div class="row">
        <button class="btn primary" id="share">${t("share")}</button>
        <button class="btn" id="print">${t("print")}</button>
        ${p.joka ? [142, 143, 144].map((n) => `<a class="btn" target="_blank" rel="noopener" href="${wiki(n)}">${t("wiki")} ${num(n)}</a>`).join("")
                 : `<a class="btn" target="_blank" rel="noopener" href="${wiki(p.ward)}">${t("wiki")}</a>`}
      </div>`;
    $("#share").onclick = share;
    $("#print").onclick = () => printSheet(f);
    el.querySelectorAll(".nb").forEach((b) => (b.onclick = () => select(data.wards.features.find((x) => x.id === +b.dataset.id))));
    el.querySelectorAll(".veh button").forEach((b) => (b.onclick = () => setVeh(b.dataset.v)));
  }

  /* ---------- Fire Reach, from Mohanagar ---------- */
  function fireHtml(p) {
    const r = data.fire && data.fire.wards[String(p.ward)];
    if (!r || !r[veh]) return "";
    const [long, beyond, drive, lanes] = r[veh], meta = data.fire.meta;
    const share = r.buildings ? Math.round((long + beyond) / r.buildings * 1000) / 10 : 0;
    const rank = veh === "engine" && r.rank ? `<em class="rank">${t("fRank")(num(r.rank), num(meta.ranked))}</em>` : "";
    return `
      <h3>${t("fire")}</h3>
      <div class="seg veh" role="group" aria-label="${t("fire")}">${VEHS.map((v) => `<button data-v="${v}" aria-pressed="${v === veh}">${t("v" + v)}</button>`).join("")}</div>
      <div class="firebar" title="${num(share)}%"><i class="g" style="width:${100 - share}%"></i><i class="a" style="width:${r.buildings ? long / r.buildings * 100 : 0}%"></i><i class="r" style="width:${r.buildings ? beyond / r.buildings * 100 : 0}%"></i></div>
      <div class="stats">
        <div class="stat amber"><b>${fmt(long)}</b><span>${t("fLong")}</span>${rank}</div>
        <div class="stat red"><b>${fmt(beyond)}</b><span>${t("fBeyond")}</span></div>
        <div class="stat"><b>${fmt(lanes)}</b><span>${t("fLanes")}</span></div>
      </div>
      <div class="stats">
        <div class="stat"><b>${num(drive)}</b><span>${t("fDrive")}</span></div>
        <div class="stat blue"><b>${r.water_m != null ? fmt(r.water_m) + " m" : "—"}</b><span>${t("fWater")}</span></div>
        <div class="stat green"><b>${num(r.green_ha)} ha</b><span>${t("fGreen")}<br>${num(r.water_ha)} ha ${t("fWaterA")}</span></div>
      </div>
      <p class="small">${t("fOf")(fmt(r.buildings), fmt(r.per_km2), fmt(r.machine || 0), fmt(r.heights), fmt(r.sat_heights || 0))}</p>
      ${r.streets_thin ? `<div class="notice">${t("fThin")}</div>` : r.buildings < meta.min_buildings_for_rank ? `<div class="notice">${t("fSparse")}</div>` : ""}
      ${veh === "engine" && r.rank ? `<p class="muted small">${t("fRankNote")(num(meta.ranked))}</p>` : ""}
      <a class="btn primary three" target="_blank" rel="noopener" href="${MOHANAGAR}#ward=${p.ward}">${t("f3d")} →</a>
      <p class="muted small">${t("fNote")}</p>`;
  }
  function setVeh(v) {
    veh = v; store.set("kwm-veh", v);
    if (selected != null) renderCard(data.wards.features.find((f) => f.id === selected));
    if (showFire && map.getLayer("kwm-ward-fill")) map.setPaintProperty("kwm-ward-fill", "fill-color", fillColor());
    renderLegend();
  }

  function civic(p) {
    const ids = p.joka ? ["142", "143", "144"] : [String(p.ward)];
    const infos = data.info ? ids.map((i) => data.info[i]).filter(Boolean) : [];
    if (!infos.length) return "";
    const uniq = (k) => [...new Set(infos.map((x) => x[k]).filter(Boolean))].join("; ");
    const row = (k) => uniq(k) ? `<div class="kv"><span>${t(k)}</span><b>${esc(uniq(k))}</b></div>` : "";
    return `<div class="civic">${row("neighbourhoods")}${row("assembly")}${row("loksabha")}${row("police")}</div>
      ${!p.joka && uniq("bounds") ? `<details class="bounds"><summary>${t("bounds")}</summary><p class="small">${esc(uniq("bounds"))}</p></details>` : ""}
      <p class="muted small">${t("infoNote")}</p>`;
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); toast(t("copied")); }
    } catch { /* cancelled */ }
  }
  function toast(s) { const el = $("#toast"); el.textContent = s; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2400); }

  /* ---------- printable ward sheet ---------- */
  function printSheet(f) {
    const p = f.properties;
    const w = window.open("", "_blank");  // opened inside the click, so pop-up blockers allow it
    if (!w) return toast("Allow pop-ups to print");
    w.document.write("<p style='font:16px system-ui;padding:24px'>Preparing the ward sheet…</p>");
    const shoot = () => {
      const img = map.getCanvas().toDataURL("image/png");
      w.document.open();
      const rows = [
        [t("borough"), p.borough], ["Area", `${p.area_km2} km²`],
        ...(() => { const ids = p.joka ? ["142", "143", "144"] : [String(p.ward)], inf = data.info ? ids.map((i) => data.info[i]).filter(Boolean) : [];
          const u = (k) => [...new Set(inf.map((x) => x[k]).filter(Boolean))].join("; ");
          return ["neighbourhoods", "assembly", "loksabha", "police"].filter((k) => u(k)).map((k) => [t(k), u(k)]); })(),
        ...(p.pop ? [[`${t("census")}: ${t("pop")}`, Number(p.pop).toLocaleString("en-IN")],
                     [`${t("pop")} ${t("dens")}`, Number(p.density).toLocaleString("en-IN")],
                     [t("lit"), p.literacy ? p.literacy + "%" : "—"]] : []),
        ...(() => { const r = data.fire && data.fire.wards[String(p.ward)]; if (!r || !r[veh]) return [];
          const [a, b, d, l] = r[veh];
          return [[t("fSheet")(t("v" + veh)), t("fSheetRow")(Number(a).toLocaleString("en-IN"), Number(b).toLocaleString("en-IN"), d, l)],
                  [t("fWater"), r.water_m != null ? r.water_m + " m" : "—"]]; })(),
      ];
      w.document.write(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Ward ${esc(p.label)} · Kolkata Ward Map</title>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,500&family=Tiro+Bangla&display=swap">
        <style>@page{size:A4;margin:14mm}body{font:11.5pt/1.45 system-ui,"Noto Sans Bengali",sans-serif;color:#2b1d14;margin:0}
        .bar{height:5px;background:linear-gradient(90deg,#a8432a 0 60%,#a98236 60% 72%,#1f4a3a 72%);margin-bottom:8px}
        .k{display:flex;justify-content:space-between;font-size:8.5pt;letter-spacing:.16em;text-transform:uppercase;color:#7a6350}.k b{color:#a8432a}
        h1{font:600 40pt/1 Fraunces,"Tiro Bangla",Georgia,serif;color:#a8432a;margin:6px 0 0}h1 small{font:italic 500 15pt Fraunces,Georgia,serif;color:#7a6350}
        img{width:100%;border:1px solid #dcc8a5;border-radius:6px;margin:10px 0}
        table{border-collapse:collapse;width:100%}td{border-bottom:1px dotted #cdb894;padding:6px 4px;vertical-align:top}td:first-child{color:#7a6350;width:40%}
        .f{font-size:8.5pt;color:#7a6350;margin-top:12px;border-top:1px solid #dcc8a5;padding-top:6px}</style></head><body>
        <div class="bar"></div><div class="k"><span>${esc(t("recL"))}</span><b>${esc(t("recR"))}</b></div>
        <h1>${esc(num(p.label))} <small>${esc(t("ward"))} · ${esc(t("kmc"))}</small></h1>
        <img src="${img}" alt="Map of ward ${esc(p.label)}">
        <table>${rows.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>
        ${p.joka ? `<p>${esc(t("jokaNote"))}</p>` : ""}
        <p class="f">${esc(location.origin + location.pathname)}#ward=${p.ward} · Printed ${new Date().toLocaleDateString("en-IN")}.
        Independent public map, not an official Corporation document. Wards: DataMeet (CC BY-SA 2.5 IN). Map © OpenStreetMap contributors, OpenFreeMap.</p>
        <script>window.onload=()=>(document.fonts ? document.fonts.ready : Promise.resolve()).then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);
      w.document.close();
    };
    map.once("idle", shoot);
    map.triggerRepaint();
  }

  /* ---------- map interaction ---------- */
  const tip = document.createElement("div"); tip.id = "hovertip"; tip.hidden = true; document.body.appendChild(tip);
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  map.on("mousemove", "kwm-ward-fill", (e) => {
    const id = e.features[0].id;
    if (canHover) {
      const p = e.features[0].properties, inf = data.info && data.info[String(p.ward)];
      const hood = inf && inf.neighbourhoods ? inf.neighbourhoods.split(/[,;(]/)[0].trim() : "";
      tip.innerHTML = `<b>${t("ward")} ${num(p.joka ? "142–144" : p.ward)}</b> · ${t("borough")} ${p.borough}${hood ? `<span>${esc(hood)}</span>` : ""}`;
      const r = map.getCanvas().getBoundingClientRect();
      tip.style.left = Math.min(r.left + e.point.x + 14, innerWidth - 240) + "px"; tip.style.top = (r.top + e.point.y + 16) + "px";
      tip.hidden = false;
    }
    if (hovered !== id) {
      if (hovered != null) map.setFeatureState({ source: "wards", id: hovered }, { hover: false });
      hovered = id; map.setFeatureState({ source: "wards", id }, { hover: true });
    }
    map.getCanvas().style.cursor = "pointer";
  });
  map.on("movestart", () => (tip.hidden = true));
  map.on("mouseleave", "kwm-ward-fill", () => {
    tip.hidden = true;
    if (hovered != null) map.setFeatureState({ source: "wards", id: hovered }, { hover: false });
    hovered = null; map.getCanvas().style.cursor = "";
  });
  map.on("click", (e) => {
    const pl = showPlaces && map.getLayer("kwm-places") ? map.queryRenderedFeatures(e.point, { layers: ["kwm-places"] }) : [];
    if (pl.length) {
      const p = pl[0].properties;
      new maplibregl.Popup({ closeButton: false }).setLngLat(e.lngLat)
        .setHTML(`<b>${esc(p.name || p.kind.replace("_", " "))}</b><br><span style="opacity:.7">${esc(p.cat)} · ${t("ward")} ${num(p.ward >= 142 ? "142–144" : p.ward)}</span>`).addTo(map);
      return;
    }
    const f = wardAt(e.lngLat);
    if (f) select(f, { fly: false });
  });

  /* ---------- tools ---------- */
  function set3D(on, animate = true) {
    tilted = on;
    $("#tilt").setAttribute("aria-pressed", on);
    for (const id of ["kwm-3d", "building-3d"]) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    if (animate) { map.easeTo({ pitch: on ? 55 : 0, bearing: on ? -17 : 0, zoom: on ? Math.max(map.getZoom(), 15) : map.getZoom(), duration: 900 }); toast(t("m3d")); }
  }
  $("#tilt").onclick = () => set3D(!tilted);
  // the same ward in Mohanagar, the 3D city: its buildings, lanes and Fire Reach
  $("#to3d").onclick = () => { const f = selected != null && data.wards.features.find((x) => x.id === selected);
    window.open(MOHANAGAR + (f ? `#ward=${f.properties.ward}` : ""), "_blank", "noopener"); };
  const MODE_ICON = {"light": "<svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>", "detail": "<svg viewBox=\"0 0 24 24\"><path d=\"M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z\"/><path d=\"M9 4v14M15 6v14\"/></svg>", "dark": "<svg viewBox=\"0 0 24 24\"><path d=\"M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z\"/></svg>"};
  function syncModes() {
    $("#theme").innerHTML = MODE_ICON[theme];
    $("#theme").title = t({ light: "mLight", detail: "mDetail", dark: "mDark" }[theme]);
    document.querySelectorAll("#modes button").forEach((b) => b.setAttribute("aria-checked", b.dataset.mode === theme));
  }
  function setMode(mode) {
    closeModes();
    if (mode === theme) return;
    theme = mode;
    store.set("kwm-theme", theme);
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
    map.setStyle(STYLES[theme], { diff: false });
    syncModes();
    toast(t({ light: "mLight", detail: "mDetail", dark: "mDark" }[theme]));
  }
  function closeModes() { $("#modes").hidden = true; $("#theme").setAttribute("aria-expanded", "false"); }
  $("#theme").onclick = (e) => {
    e.stopPropagation();
    const menu = $("#modes"), open = menu.hidden;
    if (open) { menu.style.top = $("#theme").offsetTop + "px"; menu.hidden = false; $("#theme").setAttribute("aria-expanded", "true");
      (menu.querySelector('[aria-checked="true"]') || menu.querySelector("button")).focus(); }
    else closeModes();
  };
  document.querySelectorAll("#modes button").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); setMode(b.dataset.mode); }));
  document.addEventListener("click", (e) => { if (!$("#modes").hidden && !e.target.closest("#modes")) closeModes(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modes").hidden) { closeModes(); $("#theme").focus(); } });
  syncModes();
  $("#layers").onclick = () => {
    showPlaces = !showPlaces;
    $("#layers").setAttribute("aria-pressed", showPlaces);
    if (map.getLayer("kwm-places")) map.setLayoutProperty("kwm-places", "visibility", showPlaces ? "visible" : "none");
    toast(showPlaces ? t("placesOn") : t("placesOff"));
  };
  $("#fireview").onclick = () => {
    showFire = !showFire; if (showFire) { showDensity = false; $("#density").setAttribute("aria-pressed", false); }
    $("#fireview").setAttribute("aria-pressed", showFire);
    if (map.getLayer("kwm-ward-fill")) {
      map.setPaintProperty("kwm-ward-fill", "fill-color", fillColor());
      map.setPaintProperty("kwm-ward-fill", "fill-opacity", fillOpacity(theme === "dark"));
    }
    renderLegend();
    toast(showFire ? t("fireOn")(t("v" + veh)) : t("fireOff"));
  };
  $("#density").onclick = () => {
    showDensity = !showDensity; if (showDensity) { showFire = false; $("#fireview").setAttribute("aria-pressed", false); }
    $("#density").setAttribute("aria-pressed", showDensity);
    if (map.getLayer("kwm-ward-fill")) {
      map.setPaintProperty("kwm-ward-fill", "fill-color", fillColor());
      map.setPaintProperty("kwm-ward-fill", "fill-opacity", fillOpacity(theme === "dark"));
    }
    renderLegend();
    toast(showDensity ? t("densOn") : t("densOff"));
  };
  function renderLegend() {
    const el = $("#legend");
    el.hidden = !showDensity && !showFire;
    if (showFire) {
      el.innerHTML = `<b>${t("fireOn")(t("v" + veh))}</b><div class="small">${t("flgHead")}</div><div class="ramp">${FIRE.filter((_, i) => i % 2 === 1).map((c) => `<i style="background:${c}"></i>`).join("")}</div>
        <div class="ends"><span>${num("0%")}</span><span>${num("20%+")}</span></div><div class="ends"><span>${t("flgNone")}</span></div>`;
      return;
    }
    if (!showDensity) return;
    const stops = DENS.filter((_, i) => i % 2 === 1);
    el.innerHTML = `<b>${t("densOn")}</b><div class="ramp">${stops.map((c) => `<i style="background:${c}"></i>`).join("")}</div>
      <div class="ends"><span>${t("lgLow")}</span><span>${num("90,000+")} ${t("lgHigh")}</span></div><div class="ends"><span>${t("lgNone")}</span></div>`;
  }
  $("#lang").onclick = () => { lang = lang === "bn" ? "en" : "bn"; store.set("kwm-lang", lang); applyLang(); };
  $("#locate").onclick = () => {
    if (!navigator.geolocation) return toast(t("noLoc"));
    toast(t("locating"));
    navigator.geolocation.getCurrentPosition((pos) => {
      const pt = [pos.coords.longitude, pos.coords.latitude];
      const f = wardAt(pt);
      if (f) select(f, { point: pt }); else { toast(t("youOutside")); map.flyTo({ center: pt, zoom: 13 }); }
    }, () => toast(t("locFail")), { enableHighAccuracy: true, timeout: 12000 });
  };

  /* ---------- search: one ranked list from the local index (instant) and places (online) ---------- */
  const q = $("#q"), list = $("#suggest");
  let items = [], active = -1, timer, seq = 0, pendingPick = false, lastLocal = [], placesBusy = false;
  const BN = /[ঀ-৿]/;
  const normQ = (v) => v.toLowerCase().replace(/[০-৯]/g, (d) => BD.indexOf(d)).replace(/[^a-z0-9ঀ-৿ .,-]+/g, " ").replace(/\s+/g, " ").trim();
  const tri = (s) => { const g = new Set(), x = `  ${s} `; for (let i = 0; i < x.length - 2; i++) g.add(x.slice(i, i + 3)); return g; };
  function sim(a, b) { const A = tri(a), B = tri(b); let n = 0; A.forEach((g) => B.has(g) && n++); return (2 * n) / (A.size + B.size); }

  // Bengali script → Latin sounds, then one phonetic key for both scripts (বালিগঞ্জ ≈ Ballygunge)
  const BV = { "অ": "a", "আ": "a", "ই": "i", "ঈ": "i", "উ": "u", "ঊ": "u", "ঋ": "ri", "এ": "e", "ঐ": "oi", "ও": "o", "ঔ": "ou" };
  const BS = { "া": "a", "ি": "i", "ী": "i", "ু": "u", "ূ": "u", "ৃ": "ri", "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou" };
  const BC = { "ক": "k", "খ": "kh", "গ": "g", "ঘ": "gh", "ঙ": "ng", "চ": "ch", "ছ": "chh", "জ": "j", "ঝ": "jh", "ঞ": "n", "ট": "t", "ঠ": "th", "ড": "d", "ঢ": "dh", "ণ": "n",
    "ত": "t", "থ": "th", "দ": "d", "ধ": "dh", "ন": "n", "প": "p", "ফ": "ph", "ব": "b", "ভ": "bh", "ম": "m", "য": "j", "র": "r", "ল": "l", "শ": "sh", "ষ": "sh", "স": "s", "হ": "h",
    "\u09DC": "r", "\u09DD": "rh", "\u09DF": "y", "ৎ": "t", "ং": "ng", "ঃ": "h", "ঁ": "n" };
  function translit(str) {
    let out = "";
    // ড় ঢ় য় can arrive as one character or as letter + nukta; read both the same way
    const cs = [...str.normalize("NFC").replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD").replace(/\u09AF\u09BC/g, "\u09DF")];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], nx = cs[i + 1];
      if (BV[c]) out += BV[c];
      else if (BS[c]) out += BS[c];
      else if (cs[i - 1] === "্" && (c === "য" || c === "ব")) { /* ya-phala, ba-phala: no sound of their own */ }
      else if (BC[c]) { out += BC[c];
        const consonant = !"ংঃঁৎ".includes(c);
        const wordEnd = !nx || /[\s,.-]/.test(nx);
        if (consonant && nx !== "্" && !BS[nx] && !wordEnd) out += "o"; }
      else if (c === "্") { /* no vowel */ }
      else out += c;
    }
    return out;
  }
  function phon(s) {
    s = (BN.test(s) ? translit(s) : s).toLowerCase();
    s = s.replace(/ph/g, "f").replace(/[vw]/g, "b").replace(/q/g, "k").replace(/x/g, "ks").replace(/z/g, "j")
      .replace(/c(?=[eiy])/g, "s").replace(/ch+/g, "c").replace(/c/g, "k").replace(/sh/g, "s")
      .replace(/([bdgjkpt])h/g, "$1").replace(/ge\b/g, "j").replace(/[^a-z ]/g, "")
      .replace(/[aeiouy]+/g, "a").replace(/(.)\1+/g, "$1");
    return s.trim();
  }
  const INTENT = [
    [/\b(police|thana|ps|police station)\b|থানা/g, "police", 30],
    [/\b(assembly|vidhan ?sabha|constituency|ac)\b|বিধানসভা/g, "assembly", 25],
    [/\b(lok ?sabha|parliament)\b|লোকসভা/g, "loksabha", 25],
    [/\b(road|rd|street|st|lane|sarani|avenue)\b/g, "road", 8],
  ];
  const BOOST = { area: 7, assembly: 5, loksabha: 5, road: 3, police: 2 };
  function localSearch(v) {
    let qq = normQ(v), want = null, wantBoost = 0;
    for (const [re, type, bo] of INTENT) if (qq.match(re)) { want = type; wantBoost = bo; if (type !== "road") qq = qq.replace(re, " ").replace(/\s+/g, " ").trim(); break; }
    if (qq.length < 2) return [];
    const bengali = BN.test(qq), toks = qq.split(" "), pq = phon(qq), out = [];
    for (const e of data.search) {
      const [name, type, wards] = e, n = name.toLowerCase(); let sc = 0;
      if (!bengali) {
        if (n === qq) sc = 100; else if (n.startsWith(qq)) sc = 86; else if (n.includes(qq)) sc = 66;
        else if (toks.every((tk) => n.includes(tk))) sc = 56;
      }
      if (!sc && qq.length >= 3 && pq.length >= 3) {
        e.p = e.p || phon(n);
        if (e.p.length < 3) continue;
        e.k = e.k ?? e.p.replace(/a/g, "");
        const pk = pq.replace(/a/g, "");
        if (e.p === pq) sc = 82;
        else if (pk.length >= 3 && e.k === pk) sc = 78;
        else { const words = e.p.split(" "), k = pq.split(" ").length; let best = sim(pq, e.p);
          for (let i = 0; i + k <= words.length; i++) best = Math.max(best, sim(pq, words.slice(i, i + k).join(" ")));
          if (!bengali) best = Math.max(best, sim(qq, n));
          if (best > .58) sc = 25 + best * 55; }
      }
      if (!sc) continue;
      sc += BOOST[type] - Math.min(5, n.length / 12) + (type === want ? wantBoost : 0);
      out.push({ sc, title: name, type, wards, sub: `${t("types")[type]} · ${t("ward")} ${wards.slice(0, 10).map((w) => num(w === 142 ? "142–144" : w)).join(", ")}${wards.length > 10 ? ` … (${num(wards.length)})` : ""}` });
    }
    return out.sort((a, b) => b.sc - a.sc).slice(0, 7);
  }
  function quick(v) {
    const raw = v.trim().replace(/[০-৯]/g, (d) => BD.indexOf(d)).replace(/^(ward|ওয়ার্ড)\s*(no\.?)?\s*/i, "");
    if (/^\d{1,3}$/.test(raw)) {
      const n = +raw, out = [];
      if (n >= 1 && n <= 144) out.push({ sc: 100, title: `${t("ward")} ${num(n)}`, sub: n >= 142 ? t("jokaShown") : t("kmc"), ward: n >= 142 ? 142 : n, type: "ward" });
      if (n >= 1 && n <= 209) out.push({ sc: 90, title: `${t("newWard")} ${num(n)}`, sub: t("n209short"), new209: n, type: "new" });
      return out.length ? out : [{ title: t("wardRange") }];
    }
    if (/^7\d{5}$/.test(raw)) return "pin";
    const m = raw.match(/^\s*(-?\d{1,3}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*$/);
    if (m) { let a = +m[1], b = +m[2]; if (a > 80) [a, b] = [b, a];
      return [{ sc: 100, title: `${a.toFixed(5)}, ${b.toFixed(5)}`, sub: t("types").coord, pt: [b, a], type: "coord" }]; }
    return null;
  }
  function render(arr, busy) {
    items = arr.filter((x) => x.ward || x.pt || x.wards || x.new209); active = -1;
    list.innerHTML = arr.map((it) => {
      if (it.head) return `<li class="head" aria-disabled="true">${esc(it.head)}</li>`;
      const i = items.indexOf(it);
      return `<li role="option" ${i < 0 ? 'aria-disabled="true"' : `data-i="${i}"`}><span class="ti t-${it.type || "x"}"></span>${esc(it.title)}<small>${esc(it.sub || "")}</small></li>`;
    }).join("") + (busy ? `<li class="head" aria-disabled="true">${esc(t("searchPlaces"))}</li>` : "");
    list.hidden = !arr.length && !busy;
    if (pendingPick && !busy && items.length) { pendingPick = false; pick(items[0]); }
  }
  function remember(it) {
    try { const r = JSON.parse(store.get("kwm-recent") || "[]").filter((x) => x.title !== it.title);
      r.unshift({ title: it.title, sub: it.sub, ward: it.ward, pt: it.pt, wards: it.wards, type: it.type, new209: it.new209, outside: it.outside });
      store.set("kwm-recent", JSON.stringify(r.slice(0, 6))); } catch {}
  }
  function showRecent() {
    let r = []; try { r = JSON.parse(store.get("kwm-recent") || "[]"); } catch {}
    if (r.length && !q.value.trim()) render([{ head: t("recent") }, ...r]);
  }
  function pick(it) {
    seq++; clearTimeout(timer); pendingPick = false; placesBusy = false;
    list.hidden = true; q.blur(); remember(it);
    if (it.new209) { showTab("new"); $("#q209").value = String(it.new209); render209(String(it.new209)); $("#panel").classList.remove("min"); syncTools(); return; }
    if (it.ward) { const f = data.wards.features.find((x) => x.properties.ward === it.ward); if (f) select(f); return; }
    if (it.wards) { if (it.wards.length === 1) { select(data.wards.features.find((f) => f.id === it.wards[0])); return; } selectMany(it); return; }
    const f = wardAt(it.pt);
    if (f) select(f, { point: it.pt });
    else { toast(`${it.title}: ${t("outside")}`); if (marker) marker.remove(); marker = new maplibregl.Marker({ color: "#888" }).setLngLat(it.pt).addTo(map); map.flyTo({ center: it.pt, zoom: 14 }); }
  }
  list.addEventListener("mousedown", (e) => { const li = e.target.closest("li[data-i]"); if (li) { e.preventDefault(); pick(items[+li.dataset.i]); } });
  function placeScore(name, qq) {
    const n = name.toLowerCase();
    const toks = qq.split(" ").filter(Boolean);
    return n === qq ? 97 : n.startsWith(qq) ? 84 : n.includes(qq) ? 72 : toks.length > 1 && toks.every((w) => n.includes(w)) ? 70 : sim(qq, n) > .5 ? 60 : 48;
  }
  const KEY_PLACES = /^(hospital|clinic|university|college|school|station|halt|bus_station|ferry_terminal|stadium|museum|police|townhall|courthouse|place_of_worship|attraction|park)$/;
  const MINOR_PLACES = /^(taxi|parking|fuel|atm|toilets|vending_machine|bench|waste_basket|shelter)$/;
  async function places(v, pin) {
    const my = ++seq; placesBusy = true;
    const qq = normQ(v);
    try {
      const u = `https://photon.komoot.io/api/?q=${encodeURIComponent(v)}&limit=8&lang=en&lat=22.55&lon=88.36&bbox=88.1,22.3,88.6,22.8`;
      const get = async () => { const res = await fetch(u); if (!res.ok) throw new Error(res.status); return res.json(); };
      const r = await get().catch(() => new Promise((ok) => setTimeout(ok, 700)).then(() => { if (my !== seq) throw new Error("stale"); return get(); }));
      if (my !== seq) return;
      const seen = new Set(lastLocal.map((x) => x.title.toLowerCase()));
      const res = [];
      for (const f of r.features) {
        const pr = f.properties, c = f.geometry.coordinates, w = wardAt(c), name = pr.name || pr.street || v;
        if (seen.has(name.toLowerCase())) continue; seen.add(name.toLowerCase());
        const where = [pr.street && pr.name !== pr.street ? pr.street : "", pr.district || pr.locality || pr.city].filter(Boolean).join(" · ");
        if (pin && pr.postcode && !qq.startsWith(String(pr.postcode))) continue;
        const code = pr.postcode || (/^7\d{5}$/.test(name) ? name : qq.slice(0, 6));
        const imp = KEY_PLACES.test(pr.osm_value || "") ? 8 : MINOR_PLACES.test(pr.osm_value || "") ? -10 : 0;
        res.push(w ? { sc: pin ? 90 : placeScore(name, qq) + imp, pt: c, type: "place", title: pin ? (name === code ? `PIN ${code}` : `PIN ${code} · ${name}`) : name, sub: [where, `${t("ward")} ${num(w.properties.label)}`].filter(Boolean).join(" · ") }
                   : { sc: placeScore(name, qq) + imp - 25, pt: c, type: "outside", outside: true, title: name, sub: [where, t("outsideShort")].filter(Boolean).join(" · ") });
      }
      placesBusy = false;
      const all = [...lastLocal, ...res].sort((a, b) => b.sc - a.sc).slice(0, 10);
      render(all.length ? all : [{ title: t("noRes") }]);
    } catch { if (my === seq) { placesBusy = false; render(lastLocal.length ? lastLocal : [{ title: t("searchDown") }]); } }
  }
  function runSearch(v) {
    const qk = quick(v);
    if (qk === "pin") { lastLocal = []; render([], true); clearTimeout(timer); timer = setTimeout(() => places(v.trim() + " Kolkata", true), 150); return; }
    if (qk) { seq++; clearTimeout(timer); placesBusy = false; return render(qk); }
    lastLocal = localSearch(v);
    const online = v.trim().length >= 3;
    render(lastLocal, online);
    if (online) { clearTimeout(timer); timer = setTimeout(() => places(v.trim()), 200); }
  }
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); if (!items.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      list.querySelectorAll("li[data-i]").forEach((li) => li.setAttribute("aria-selected", +li.dataset.i === active));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0) return pick(items[active]);
      const strong = items.length && (items[0].sc || 0) >= 80;
      if (strong || (items.length && !placesBusy)) pick(items[0]);
      else if (q.value.trim().length >= 2) { pendingPick = true; if (!placesBusy) ready.then(() => runSearch(q.value)); }
    } else if (e.key === "Escape") list.hidden = true;
  });
  q.addEventListener("input", () => { pendingPick = false; const v = q.value; if (!v.trim()) { seq++; placesBusy = false; render([]); showRecent(); return; } ready.then(() => runSearch(v)); });
  q.addEventListener("focus", () => ready.then(showRecent));
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) list.hidden = true; });

  /* ---------- 209-ward schedule ---------- */
  const q209 = $("#q209"), r209 = $("#r209");
  const SIDES = ["north", "south", "east", "west"];
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  function hl(text, needle) {
    if (!needle) return esc(text);
    const re = new RegExp(needle.split(" ").map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^a-z0-9]+"), "i");
    const m = text.match(re);
    return m ? esc(text.slice(0, m.index)) + "<mark>" + esc(m[0]) + "</mark>" + esc(text.slice(m.index + m[0].length)) : esc(text);
  }
  function render209(v) {
    const n = norm(v.replace(/[০-৯]/g, (d) => BD.indexOf(d)));
    if (!n) { r209.innerHTML = ""; return; }
    const isNum = /^\d{1,3}$/.test(n);
    const hits = Object.entries(data.s209).filter(([w, s]) => isNum ? w === n : SIDES.some((k) => s[k] && norm(s[k]).includes(n))).slice(0, 40);
    r209.innerHTML = hits.length ? hits.map(([w, s]) => `
      <div class="res"><h4>${t("newWard")} ${num(w)}</h4><dl>${SIDES.map((k) => `<dt>${t("side")[k]}</dt><dd>${hl(s[k] || "—", isNum ? "" : n)}</dd>`).join("")}</dl></div>`).join("")
      + (hits.length === 40 ? `<p class="muted small">${t("first40")}</p>` : "")
      : `<p class="muted">${esc(t("none209")(v))}</p>`;
  }
  q209.addEventListener("input", () => ready.then(() => render209(q209.value)));

  /* ---------- tabs & panel ---------- */
  function showTab(name) {
    document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === name));
    document.querySelectorAll(".tab").forEach((s) => (s.hidden = s.id !== "tab-" + name));
  }
  document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => { showTab(b.dataset.tab); $("#panel").classList.remove("min"); syncTools(); }));
  $("#grip").onclick = () => { $("#panel").classList.toggle("min"); syncTools(); };
  function syncTools() { document.body.classList.toggle("panel-min", $("#panel").classList.contains("min")); }
  function setFull(on) {
    document.body.classList.toggle("fullmap", on);
    $("#full").setAttribute("aria-pressed", on);
    $("#full").title = (on ? t("mPanel") : t("mFull")) + " (F)";
    if (!on && innerWidth <= 760) { $("#panel").classList.remove("min"); syncTools(); }
  }
  $("#full").onclick = () => { setFull(!document.body.classList.contains("fullmap")); toast(document.body.classList.contains("fullmap") ? t("mFull") : t("mPanel")); };
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea, select")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "f" || e.key === "F") { e.preventDefault(); $("#full").click(); }
    else if (e.key === "Escape" && document.body.classList.contains("fullmap")) setFull(false);
  });
  if (innerWidth > 760) { $("#panel").classList.remove("min"); syncTools(); }

  /* ---------- start ---------- */
  core.then(() => {
    applyLang();
    const m = location.hash.match(/ward=(\d+)/);
    if (m) {
      const n = +m[1], f = data.wards.features.find((x) => x.properties.ward === (n >= 142 && n <= 144 ? 142 : n));
      if (f) (map.loaded() ? select(f) : map.once("idle", () => select(f)));
    }
  });
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
