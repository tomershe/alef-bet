/* Alef-Bet v2 (2026-12-24): full overhaul.
   12 worlds, all letters + finals, 220+ words, sentences, typing from
   picture/Greek, build-a-word/sentence, read-aloud with speech recognition
   (+record fallback), adaptive mastery, fast-track rocket test-outs,
   combo/daily mission/badges/stickers. Progress format stays compatible:
   localStorage "alef-bet-<girl>" {nodes, streak, unlockAll, boost, v2}. */
(function () {
"use strict";
var VERSION = "alef-bet-v2-speechvariants-2026-12-25";
var C = window.AB_CONTENT || { letters: [], vowels: [], words: [], sentences: [], phrases: {} };
var SP = window.AB_SPEECH || null;

/* ---------------- helpers ---------------- */
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function shuffle(a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function sample(a, n) { return shuffle(a).slice(0, n); }
function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function stripNikud(s) { return String(s || "").replace(/[\u0591-\u05C7]/g, ""); }
var FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
function foldFinals(s) { return String(s || "").split("").map(function (c) { return FINALS[c] || c; }).join(""); }
function normHe(s) { return foldFinals(stripNikud(s)).replace(/[^\u05D0-\u05EA ]/g, "").replace(/\s+/g, " ").trim(); }

/* ---------------- content indexes ---------------- */
var letterById = {}, wordById = {}, sentById = {};
C.letters.forEach(function (l) { letterById[l.id] = l; });
C.words.forEach(function (w) { wordById[w.id] = w; });
C.sentences.forEach(function (s) { sentById[s.id] = s; });
var lettersSorted = C.letters.slice().sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
function wordsByLevel(maxLevel, picOnly) {
  return C.words.filter(function (w) { return w.level <= maxLevel && (!picOnly || (w.pic && w.emoji)); });
}
function taughtPlainSet(worldN) {
  var set = {};
  lettersUpTo(worldN).forEach(function (l) { set[foldFinals(l.plain)] = true; });
  return set;
}
var MARK_VOWEL = { "\u05B8": "kamatz", "\u05B7": "patach", "\u05B4": "hiriq",
  "\u05B6": "segol", "\u05B5": "tsere", "\u05B9": "holam", "\u05BB": "qubutz",
  "\u05B0": "sheva", "\u05B2": "hataf", "\u05B1": "hataf", "\u05B3": "hataf" };
function taughtVowelSet(worldN) {
  var set = {};
  WORLDS.forEach(function (w) { if (w.n <= worldN) w.vowels.forEach(function (v) { set[v] = true; }); });
  if (set.shuruk) set.qubutz = true;
  return set;
}
function wordPoolFor(w, picOnly) {
  var pool = wordsByLevel(w.wordLevel, picOnly);
  if (w.n <= 8) {
    var taught = taughtPlainSet(w.n), vowels = taughtVowelSet(w.n);
    var byLetters = pool.filter(function (word) {
      return foldFinals(word.plain).replace(/ /g, "").split("").every(function (ch) { return taught[ch]; });
    });
    var decodable = byLetters.filter(function (word) {
      return word.he.split("").every(function (ch) {
        var v = MARK_VOWEL[ch];
        return !v || vowels[v];
      });
    });
    if (decodable.length >= 4) pool = decodable;
    else if (byLetters.length >= 4) pool = byLetters;
    else pool = byLetters.length ? byLetters : decodable;
  }
  return pool;
}
function sentsByLevel(maxLevel) { return C.sentences.filter(function (s) { return s.level <= maxLevel; }); }

/* Syllable builder: consonant + vowel sound */
var VOWEL_SOUND = { kamatz: "a", patach: "a", hiriq: "i", segol: "e", tsere: "e", holam: "o", shuruk: "u", qubutz: "u", sheva: "" };
var VOWEL_MARK = { kamatz: "\u05B8", patach: "\u05B7", hiriq: "\u05B4", segol: "\u05B6", tsere: "\u05B5", holam: "\u05B9", qubutz: "\u05BB", sheva: "\u05B0" };
function syllableText(letter, vowelId) {
  var base = letter.ch || letter.plain;
  if (vowelId === "holam") return base + "\u05B9";           // בוֹ style (mark on letter)
  if (vowelId === "shuruk") return base + "וּ";              // בוּ
  return base + (VOWEL_MARK[vowelId] || "");
}
function syllableSound(letter, vowelId) {
  var base = String(letter.sound || "").split("/")[0].trim();
  if (base === "silent") base = "";
  return base + (VOWEL_SOUND[vowelId] || "");
}

/* ---------------- worlds / curriculum ---------------- */
/* Node ids for worlds 1-5 reuse the old w{n}-<kind> ids so saved stars carry over. */
var NODE_KINDS = [
  { kind: "learn", label: "Μαθαίνω", emoji: "👂" },
  { kind: "listen", label: "Ακούω", emoji: "🎧" },
  { kind: "picture", label: "Εικόνες", emoji: "🖼️" },
  { kind: "build", label: "Χτίζω", emoji: "🧩" },
  { kind: "write", label: "Γράφω", emoji: "⌨️" },
  { kind: "speak", label: "Μιλάω", emoji: "🎤" }
];
var OLD_KIND_IDS = ["listen", "play", "read", "story", "treasure"];
var WORLDS = [
  { n: 1, name: "Το νησί των γραμμάτων", emoji: "🏝️", color: "#ff7a1a", letters: ["alef", "bet", "mem", "lamed", "tav"], vowels: ["kamatz"], wordLevel: 1 },
  { n: 2, name: "Το δάσος", emoji: "🌳", color: "#22c55e", letters: ["shin", "nun", "nun_sofit", "resh", "mem_sofit"], vowels: ["hiriq", "patach"], wordLevel: 1 },
  { n: 3, name: "Το βουνό", emoji: "⛰️", color: "#8d6e63", letters: ["dalet", "yod", "he", "vet"], vowels: ["segol", "hiriq"], wordLevel: 2 },
  { n: 4, name: "Η θάλασσα", emoji: "🌊", color: "#1e88e5", letters: ["vav", "ayin", "samech"], vowels: ["holam", "shuruk", "kamatz"], wordLevel: 2 },
  { n: 5, name: "Ο κήπος", emoji: "🌻", color: "#f9a825", letters: ["kaf", "pe", "gimel"], vowels: ["tsere", "qubutz"], wordLevel: 2 },
  { n: 6, name: "Τα αστέρια", emoji: "⭐", color: "#7c4dff", letters: ["zayin", "het", "tet"], vowels: ["kamatz", "hiriq", "holam"], wordLevel: 2 },
  { n: 7, name: "Το κάστρο", emoji: "🏰", color: "#d81b60", letters: ["tzadi", "qof", "tzadi_sofit"], vowels: ["patach", "tsere", "qubutz"], wordLevel: 3 },
  { n: 8, name: "Τα τελικά γράμματα", emoji: "🏁", color: "#00897b", letters: ["kaf_sofit", "pe_sofit", "khaf", "fe", "sin"], vowels: ["kamatz", "hiriq", "segol"], wordLevel: 3 },
  { n: 9, name: "Η πόλη των λέξεων", emoji: "🏙️", color: "#fb8c00", letters: [], vowels: [], wordLevel: 2, wordsOnly: true },
  { n: 10, name: "Το παζάρι", emoji: "🎪", color: "#e53935", letters: [], vowels: [], wordLevel: 3, wordsOnly: true },
  { n: 11, name: "Οι πρώτες προτάσεις", emoji: "📖", color: "#3949ab", letters: [], vowels: [], wordLevel: 3, sentLevel: 1 },
  { n: 12, name: "Το ουράνιο τόξο", emoji: "🌈", color: "#8e24aa", letters: [], vowels: [], wordLevel: 4, sentLevel: 3 }
];
var NODES = [];
WORLDS.forEach(function (w) {
  w.nodes = NODE_KINDS.map(function (k, i) {
    var id = (w.n <= 5 && i < 5) ? ("w" + w.n + "-" + OLD_KIND_IDS[i]) : ("u" + w.n + "-" + (i + 1));
    var node = { id: id, world: w.n, kind: k.kind, label: k.label, emoji: k.emoji, idx: i };
    NODES.push(node);
    return node;
  });
});
function worldByN(n) { return WORLDS[n - 1]; }
function lettersUpTo(worldN) {
  var out = [];
  WORLDS.forEach(function (w) { if (w.n <= worldN) out = out.concat(w.letters); });
  return out.map(function (id) { return letterById[id]; }).filter(Boolean);
}

/* ---------------- profiles & progress ---------------- */
var PROFILES = {
  rin: { name: "Ριν", hello: "Γεια σου Ριν! 🦫", mascot: "🦫" },
  liv: { name: "Λιβ", hello: "Γεια σου Λιβ! 🦉", mascot: "🦉" }
};
var profileId = null, progress = null;
var STICKERS = ["🍓","🍦","🦋","🐢","🦄","🚀","🎈","🍩","🐙","🌟","🍉","🦁","🎨","⚽","🍰","🐬","🦉","🦫","🌈","🏆","🍇","🐳","🎸","🍕","🦖","🌸","🚂","🍯","🦩","🎁"];
var BADGES = [
  { id: "first", emoji: "🌱", name: "Πρώτο βήμα", test: function (v) { return v.totalCorrect >= 1; } },
  { id: "c50", emoji: "💪", name: "50 σωστά", test: function (v) { return v.totalCorrect >= 50; } },
  { id: "c150", emoji: "🦸", name: "150 σωστά", test: function (v) { return v.totalCorrect >= 150; } },
  { id: "c400", emoji: "👑", name: "300 σωστά", test: function (v) { return v.totalCorrect >= 300; } },
  { id: "combo4", emoji: "🔥", name: "Κόμπο 4", test: function (v) { return v.bestCombo >= 4; } },
  { id: "combo8", emoji: "🌋", name: "Κόμπο 6", test: function (v) { return v.bestCombo >= 6; } },
  { id: "perfect", emoji: "💎", name: "Τέλειο παιχνίδι", test: function (v) { return v.perfects >= 1; } },
  { id: "writer", emoji: "⌨️", name: "Γράφω μόνη μου", test: function (v) { return v.typed >= 10; } },
  { id: "speaker", emoji: "🎤", name: "Μιλάω εβραϊκά", test: function (v) { return v.spoken >= 10; } },
  { id: "rocket", emoji: "🚀", name: "Πύραυλος", test: function (v) { return v.rockets >= 1; } },
  { id: "mission3", emoji: "🎁", name: "3 αποστολές", test: function (v) { return v.missions >= 3; } },
  { id: "world6", emoji: "⭐", name: "Κόσμος αστεριών", test: function (v, nodes) { return worldDone(6, nodes); } },
  { id: "allLetters", emoji: "🔤", name: "Όλα τα γράμματα", test: function (v, nodes) { return worldDone(8, nodes); } },
  { id: "sentences", emoji: "📖", name: "Προτάσεις", test: function (v, nodes) { return worldDone(11, nodes); } },
  { id: "rainbow", emoji: "🌈", name: "Ουράνιο τόξο", test: function (v, nodes) { return worldDone(12, nodes); } },
  { id: "world3", emoji: "⛰️", name: "Κόσμος βουνού", test: function (v, nodes) { return worldDone(3, nodes); } },
  { id: "world10", emoji: "🎪", name: "Το παζάρι", test: function (v, nodes) { return worldDone(10, nodes); } },
  { id: "mission10", emoji: "🌻", name: "10 αποστολές", test: function (v) { return v.missions >= 10; } },
  { id: "stickers15", emoji: "✨", name: "15 αυτοκόλλητα", test: function (v) { return v.stickers.length >= 15; } }
];
function worldDone(n, nodes) {
  return worldByN(n).nodes.every(function (nd) { return (nodes || progress.nodes)[nd.id]; });
}
function emptyV2() {
  return { mastery: {}, bonusStars: 0, badges: [], stickers: [], bestCombo: 0,
    totalCorrect: 0, perfects: 0, typed: 0, spoken: 0, rockets: 0, missions: 0,
    daily: { date: "", correct: 0, chestOpened: false }, lessonsDone: 0, cooldownUntil: 0, sound: true,
    lastStickerDate: "", worldStickers: [], daysPlayed: 0, lastPlayedDate: "", rocketPassed: [] };
}
function numOr(x, dflt) { var n = Number(x); return isFinite(n) ? n : (dflt || 0); }
function arrOr(x) { return Array.isArray(x) ? x : []; }
function objOr(x) { return (x && typeof x === "object" && !Array.isArray(x)) ? x : {}; }
function loadProgress(id) {
  var p = { nodes: {}, streak: { count: 0, lastDate: "" }, unlockAll: false };
  var raw = null;
  try {
    raw = localStorage.getItem("alef-bet-" + id);
    if (raw) {
      var d = JSON.parse(raw);
      if (d && typeof d === "object" && !Array.isArray(d)) p = d;
      else throw new Error("bad save shape");
    }
  } catch (e) {
    /* Never wipe an unreadable save: keep the raw bytes under a backup key. */
    if (raw) { try { localStorage.setItem("alef-bet-" + id + "-raw-backup", raw); } catch (e2) {} }
    p = { nodes: {}, streak: { count: 0, lastDate: "" }, unlockAll: false };
  }
  /* Normalize every field: old/corrupt shapes must never break rendering. */
  var nodes = {};
  Object.keys(objOr(p.nodes)).forEach(function (k) {
    var n = Math.round(numOr(p.nodes[k], 0));
    if (n > 0) nodes[k] = Math.min(3, n);
  });
  p.nodes = nodes;
  var st = objOr(p.streak);
  p.streak = { count: Math.max(0, Math.round(numOr(st.count, 0))),
    lastDate: typeof st.lastDate === "string" ? st.lastDate : "" };
  p.unlockAll = !!p.unlockAll;
  /* migrate boost v1 -> v2 (keep boost object untouched for compatibility) */
  var v = emptyV2();
  var src = p.v2 ? objOr(p.v2) : null;
  if (src) { Object.keys(v).forEach(function (k) { if (src[k] !== undefined) v[k] = src[k]; }); }
  else if (p.boost) {
    var b = objOr(p.boost);
    v.bonusStars = b.bonusStars; v.badges = b.badges; v.stickers = b.stickers;
    v.bestCombo = b.bestCombo; v.totalCorrect = b.totalCorrect;
    v.perfects = b.perfects; v.lessonsDone = b.lessonsDone;
    if (b.daily) v.daily = b.daily;
    if (b.mastery) v.mastery = b.mastery;
  }
  v.mastery = objOr(v.mastery);
  /* boost v1 mastery entries are {ok,bad}; v2 uses {c,w,last} */
  Object.keys(v.mastery).forEach(function (k) {
    var m = objOr(v.mastery[k]);
    v.mastery[k] = { c: Math.max(0, numOr(m.c !== undefined ? m.c : m.ok, 0)),
      w: Math.max(0, numOr(m.w !== undefined ? m.w : m.bad, 0)),
      last: typeof m.last === "string" ? m.last : "" };
  });
  /* אָב/אֵם were replaced by אַבָּא/אִמָּא (25 Dec 2026): fold any
     mastery recorded under the old word ids into the new ones. */
  Object.keys(v.mastery).forEach(function (k) {
    var m2 = k.replace(/:av$/, ":aba").replace(/:em$/, ":ima");
    if (m2 === k) return;
    var from = v.mastery[k], to = v.mastery[m2] || { c: 0, w: 0, last: "" };
    to.c += from.c; to.w += from.w;
    if (from.last > to.last) to.last = from.last;
    v.mastery[m2] = to; delete v.mastery[k];
  });
  v.badges = arrOr(v.badges); v.stickers = arrOr(v.stickers);
  v.worldStickers = arrOr(v.worldStickers); v.rocketPassed = arrOr(v.rocketPassed);
  ["bonusStars","bestCombo","totalCorrect","perfects","typed","spoken","rockets",
   "missions","lessonsDone","cooldownUntil","daysPlayed"].forEach(function (k) {
    v[k] = Math.max(0, numOr(v[k], 0));
  });
  v.sound = v.sound !== false;
  var dy = objOr(v.daily);
  v.daily = (dy.date === todayKey())
    ? { date: dy.date, correct: Math.max(0, numOr(dy.correct, 0)), chestOpened: !!dy.chestOpened }
    : { date: todayKey(), correct: 0, chestOpened: false };
  p.v2 = v;
  return p;
}
function save() {
  if (!profileId) return;
  try { localStorage.setItem("alef-bet-" + profileId, JSON.stringify(progress)); } catch (e) {}
}
function nodeStars() { return Object.keys(progress.nodes).reduce(function (s, k) { return s + (progress.nodes[k] || 0); }, 0); }
function totalStars() { return nodeStars() + (progress.v2.bonusStars || 0); }
function visibleStreak() {
  var last = progress.streak.lastDate;
  if (!last) return 0;
  if (last === todayKey()) return progress.streak.count || 0;
  var y = new Date(); y.setDate(y.getDate() - 1);
  return last === todayKey(y) ? (progress.streak.count || 0) : 0;
}
function bumpStreak() {
  var today = todayKey();
  if (progress.v2.lastPlayedDate !== today) {
    progress.v2.lastPlayedDate = today;
    progress.v2.daysPlayed = (progress.v2.daysPlayed || 0) + 1;
  }
  if (progress.streak.lastDate === today) return;
  var y = new Date(); y.setDate(y.getDate() - 1);
  progress.streak.count = progress.streak.lastDate === todayKey(y) ? (progress.streak.count || 0) + 1 : 1;
  progress.streak.lastDate = today;
}
function currentNode() {
  var oldDone = NODES.filter(function (n) { return /^w\d-/.test(n.id); })
    .every(function (n) { return progress.nodes[n.id]; });
  for (var i = 0; i < NODES.length; i++) {
    if (progress.nodes[NODES[i].id]) continue;
    if (oldDone && /^u[1-5]-6$/.test(NODES[i].id)) continue;
    return NODES[i];
  }
  return null;
}
function nodeState(node) {
  if (progress.nodes[node.id]) return "done";
  if (/^u[1-5]-6$/.test(node.id)) {
    var oldDone = NODES.filter(function (n) { return /^w\d-/.test(n.id); })
      .every(function (n) { return progress.nodes[n.id]; });
    if (oldDone) return "open";
  }
  var cur = currentNode();
  if (cur && cur.id === node.id) return "current";
  if (progress.unlockAll) return "open";
  return "locked";
}

/* ---------------- audio: clips + device TTS + sfx ---------------- */
var audioEl = null, clipCache = {}, soundOn = true;
var heVoice = null;
function pickHeVoice() {
  try {
    var vs = speechSynthesis.getVoices() || [];
    heVoice = vs.filter(function (v) { return /^he/i.test(v.lang); })[0] || null;
  } catch (e) { heVoice = null; }
}
if (typeof speechSynthesis !== "undefined") {
  pickHeVoice();
  try { speechSynthesis.onvoiceschanged = pickHeVoice; } catch (e) {}
}
function speakTTS(text, slow) {
  if (!soundOn || typeof speechSynthesis === "undefined") return false;
  try {
    speechSynthesis.cancel();
    /* Keep the nikud: unpointed שר is read "sar" (minister) by device
       TTS, שָׁר is "shar"; a bare מ for מִ is a letter name, not "mi".
       Stripping the points was making the fallback voice misread
       most isolated words/syllables. */
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "he-IL"; if (heVoice) u.voice = heVoice;
    u.rate = slow ? 0.72 : 0.85; u.pitch = 1.08;
    speechSynthesis.speak(u);
    return true;
  } catch (e) { return false; }
}
/* speak(id, text): pre-generated voice clips packed as base64 in lazy
   audio-pack-*.js chunks (GitHub connector pushes UTF-8 only, so clips
   travel as text). Falls back to device TTS until a chunk loads / if absent. */
var packLoaded = {}, packLoading = {}, blobCache = {};
function packFor(id) {
  if (!id) return null;
  if (/^(L_|V_|S_)/.test(id)) return "L";
  if (/^W_/.test(id)) return id[2] < "n" ? "W1" : "W2";
  if (/^T_/.test(id)) return "T";
  return null;
}
function loadPack(name) {
  if (!name || packLoaded[name] || packLoading[name]) return;
  packLoading[name] = true;
  var sc = document.createElement("script");
  sc.src = "audio-pack-" + name + ".js?v=5";
  sc.onload = function () { packLoaded[name] = true; };
  sc.onerror = function () { packLoading[name] = false; };
  document.head.appendChild(sc);
}
function speak(id, text, slow) {
  if (!soundOn) return;
  var b64 = id && window.AB_AUDIO && window.AB_AUDIO[id];
  if (b64) {
    try {
      if (!blobCache[id]) {
        var bin = atob(b64), bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        blobCache[id] = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
      }
      if (!audioEl) audioEl = new Audio();
      audioEl.pause();
      audioEl.src = blobCache[id];
      audioEl.playbackRate = slow ? 0.85 : 1;
      var p = audioEl.play();
      if (p && p.catch) p.catch(function () { speakTTS(text, slow); });
      return;
    } catch (e) { /* fall through to TTS */ }
  }
  loadPack(packFor(id));
  speakTTS(text, slow);
}
/* Preload packs staggered after the profile pick (first tap), not on
   page load: parsing ~4MB of base64 before first tap froze iPhones.
   But every pack must arrive before its first hear-tap, or that tap
   falls back to device TTS, which misreads isolated pointed words.
   Letter pack also loads on a timer for the chooser-idle case. */
var packsPreloaded = false;
function preloadPacks() {
  if (packsPreloaded) return;
  packsPreloaded = true;
  loadPack("L");
  setTimeout(function () { loadPack("W1"); }, 800);
  setTimeout(function () { loadPack("W2"); }, 1600);
  setTimeout(function () { loadPack("T"); }, 2400);
}
setTimeout(function () { loadPack("L"); }, 4000);
function sfx(name, opts) {
  if (!soundOn) return;
  var map = { pop: "pop", good: "correct", great: "combo", try: "wrong",
    fanfare: "fanfare", chest: "chest" };
  try { if (window.AB_SFX) window.AB_SFX.play(map[name] || name, opts); } catch (e) {}
}
function syncMute() {
  try { if (window.AB_SFX) window.AB_SFX.setMuted(!soundOn); } catch (e) {}
}
/* ---------------- mastery / adaptive ---------------- */
function mastery(id) {
  var m = progress.v2.mastery[id];
  if (!m) return 0;
  var tot = (m.c || 0) + (m.w || 0);
  if (!tot) return 0;
  var base = (m.c || 0) / tot * Math.min(1, tot / 5);
  if (m.last) {
    var days = (Date.now() - new Date(m.last + "T12:00:00").getTime()) / 86400000;
    if (days > 1) base *= Math.pow(0.5, (days - 1) / 7);
  }
  return base;
}
function recordAnswer(id, ok) {
  if (!id) return;
  var m = progress.v2.mastery[id] || { c: 0, w: 0 };
  if (ok) m.c = (m.c || 0) + 1; else m.w = (m.w || 0) + 1;
  m.last = todayKey();
  progress.v2.mastery[id] = m;
}
/* Weighted pick: unmastered + recently missed come up more; mastered rarely. */
function adaptiveSample(items, n, idFn) {
  var pool = items.map(function (it) {
    var m = mastery(idFn(it));
    return { it: it, w: 0.25 + (1 - m) * 2 + Math.random() * 0.6 };
  }).sort(function (a, b) { return b.w - a.w; });
  return pool.slice(0, Math.min(n, pool.length)).map(function (x) { return x.it; });
}

/* ---------------- rewards ---------------- */
var PRAISE_EL = ["Μπράβο!", "Τέλεια!", "Υπέροχα!", "Σούπερ!", "Έτσι μπράβο!", "Φανταστικά!", "Είσαι αστέρι! ⭐", "Ουάου!"];
var TRY_EL = ["Σχεδόν! Δοκίμασε ξανά 💪", "Κοντά είσαι! Άλλη μία!", "Μπορείς! Ξανά! 🌈"];
function toast(msg, ms) {
  var t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(t._timer);
  t._timer = setTimeout(function () { t.hidden = true; }, ms || 2600);
}
function mascotReact(kind, bubbleText) {
  var m = $("mascot");
  m.classList.remove("celebrate", "sad"); void m.offsetWidth;
  if (kind) m.classList.add(kind);
  if (bubbleText) {
    var b = $("mascot-bubble");
    b.textContent = bubbleText; b.hidden = false;
    clearTimeout(b._timer);
    b._timer = setTimeout(function () { b.hidden = true; }, 2200);
  }
}
function confettiBurst(n) {
  var cv = $("confetti-canvas"), ctx = cv.getContext("2d");
  cv.width = innerWidth; cv.height = innerHeight;
  var colors = ["#ff4d8d", "#ffc400", "#00b8a9", "#7c4dff", "#42a5f5", "#ff7a1a", "#22c55e"];
  var parts = [];
  for (var i = 0; i < (n || 130); i++) {
    parts.push({ x: Math.random() * cv.width, y: -30 - Math.random() * cv.height * 0.35,
      vx: (Math.random() - 0.5) * 3.4, vy: 2.6 + Math.random() * 3.6,
      s: 7 + Math.random() * 9, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      c: pick(colors), shape: Math.random() < 0.3 ? "⭐" : null });
  }
  var start = performance.now();
  (function frame(now) {
    var t = (now - start) / 1000;
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(function (p) {
      p.x += p.vx + Math.sin(t * 4 + p.r) * 1.4; p.y += p.vy; p.r += p.vr;
      if (p.shape) { ctx.font = p.s * 1.7 + "px serif"; ctx.fillText(p.shape, p.x, p.y); }
      else {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); ctx.restore();
      }
    });
    if (t < 3.2) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  })(start);
}
function awardBadgesAndStickers() {
  var v = progress.v2, got = [];
  BADGES.forEach(function (b) {
    if (v.badges.indexOf(b.id) === -1 && b.test(v, progress.nodes)) {
      v.badges.push(b.id); v.bonusStars += 3; got.push(b.emoji + " " + b.name);
    }
  });
  return got;
}
function awardSticker() {
  var v = progress.v2;
  if (v.lastStickerDate === todayKey()) return null;
  var fresh = STICKERS.filter(function (s) { return v.stickers.indexOf(s) === -1; });
  if (!fresh.length) return null;
  var s = pick(fresh); v.stickers.push(s); v.lastStickerDate = todayKey(); return s;
}
function dailyMissionCheck() {
  var v = progress.v2;
  if (v.daily.date !== todayKey()) v.daily = { date: todayKey(), correct: 0, chestOpened: false };
  if (v.daily.correct >= 10 && !v.daily.chestOpened) {
    v.daily.chestOpened = true; v.missions += 1; v.bonusStars += 5;
    var st = awardSticker();
    sfx("chest"); confettiBurst(90);
    toast("🎁 Αποστολή ημέρας! +5⭐" + (st ? " και αυτοκόλλητο " + st : ""), 3400);
  }
}

/* ---------------- rendering: shell ---------------- */
function renderHeader() {
  $("who").textContent = PROFILES[profileId].mascot + " " + PROFILES[profileId].name;
  $("star-total").textContent = totalStars();
  $("streak-count").textContent = visibleStreak();
  $("hello").textContent = PROFILES[profileId].hello;
  $("mascot").textContent = PROFILES[profileId].mascot;
  $("unlock-all").checked = !!progress.unlockAll;
  $("sound-on").checked = soundOn;
  var v = progress.v2, d = v.daily;
  var dots = "";
  for (var i = 0; i < 10; i++) dots += i < Math.min(10, d.correct) ? "🟢" : "⚪";
  $("daily-mission").innerHTML = "";
  var dm = el("div", null, d.chestOpened ? "🎁 Η αποστολή της ημέρας έγινε! Μπράβο!" : "🎯 Αποστολή ημέρας: 10 σωστά");
  var dd = el("div", "mission-dots", dots);
  $("daily-mission").appendChild(dm); $("daily-mission").appendChild(dd);
  var dadInfo = $("dad-info");
  if (!dadInfo) {
    dadInfo = el("div"); dadInfo.id = "dad-info";
    dadInfo.style.cssText = "flex-basis:100%;font-size:15px;font-weight:700";
    $("dad-panel").appendChild(dadInfo);
  }
  var mastered = lettersSorted.filter(function (l) { return mastery("L:" + l.id) > 0.4; }).length;
  var nodesDone = NODES.filter(function (n) { return progress.nodes[n.id]; }).length;
  var weakest = lettersSorted.slice().sort(function (a, b) {
    return mastery("L:" + a.id) - mastery("L:" + b.id);
  }).slice(0, 3).map(function (l) { return l.ch; }).join(" ");
  dadInfo.textContent = "Για τον μπαμπά: γράμματα " + mastered + "/" + lettersSorted.length +
    " · μαθήματα " + nodesDone + "/" + NODES.length + " · εξάσκηση: " + weakest;
  var cur = currentNode();
  $("play-next").textContent = cur ? "▶️ Παίξε! " + cur.emoji : "🏆 Τα έκανες όλα!";
}
function renderMap() {
  var wrap = $("worlds"); wrap.innerHTML = "";
  WORLDS.forEach(function (w) {
    var sec = el("section", "world");
    var banner = el("div", "world-banner");
    banner.style.background = "linear-gradient(120deg," + w.color + "," + w.color + "cc)";
    banner.appendChild(el("span", "world-emoji", w.emoji));
    var nameBox = el("div");
    nameBox.appendChild(el("div", "world-name", w.n + ". " + w.name));
    var letters = w.letters.map(function (id) { return letterById[id] ? letterById[id].ch : ""; }).join(" ");
    if (letters) nameBox.appendChild(el("div", "world-letters he", letters));
    banner.appendChild(nameBox);
    var done = w.nodes.filter(function (nd) { return progress.nodes[nd.id]; }).length;
    banner.appendChild(el("span", "world-progress", done + "/" + w.nodes.length + (done === w.nodes.length ? " 🏆" : "")));
    sec.appendChild(banner);
    /* rocket test-out: shown when world not done and previous world done/unlocked */
    var prevDone = w.n === 1 || worldDone(w.n - 1) || progress.unlockAll ||
      (w.n === 6 && NODES.filter(function (n) { return /^w\d-/.test(n.id); })
        .every(function (n) { return progress.nodes[n.id]; }));
    var rocketReady = w.n >= 2 && prevDone && (done >= 1 || progress.unlockAll);
    if (done < w.nodes.length && rocketReady) {
      var cooling = progress.v2.lessonsDone < progress.v2.cooldownUntil;
      var rocket = el("button", "rocket-btn",
        cooling ? "🚀 Ο πύραυλος ξεκουράζεται… παίξε λίγο ακόμα" : "🚀 Πύραυλος! Ξέρω ήδη αυτόν τον κόσμο");
      rocket.type = "button";
      if (cooling) rocket.style.opacity = "0.55";
      rocket.addEventListener("click", function () {
        if (cooling) { toast("🚀 Μετά από λίγο παιχνίδι ακόμα!"); return; }
        startRocket(w);
      });
      sec.appendChild(rocket);
    }
    var path = el("div", "path");
    w.nodes.forEach(function (node, i) {
      var state = nodeState(node);
      var row = el("div", "node-row " + (i % 2 === 0 ? "left" : "right"));
      var btn = el("button", "node " + state);
      btn.type = "button";
      btn.style.borderColor = state === "locked" ? "" : w.color;
      if (state === "current") btn.appendChild(el("span", "start-flag", "ΞΕΚΙΝΑ!"));
      btn.appendChild(el("span", "node-emoji", state === "locked" ? "🔒" : node.emoji));
      btn.appendChild(el("span", "node-label", node.label));
      if (state === "done") btn.appendChild(el("span", "node-stars", "⭐".repeat(progress.nodes[node.id] || 0)));
      btn.setAttribute("aria-label", node.label + " " + state);
      btn.addEventListener("click", function () {
        if (state === "locked") { toast("🔒 Πρώτα τελείωσε το προηγούμενο!"); sfx("locked"); return; }
        startNode(node);
      });
      row.appendChild(btn); path.appendChild(row);
    });
    sec.appendChild(path);
    wrap.appendChild(sec);
  });
}
function renderLetters() {
  var grid = $("letter-grid"); grid.innerHTML = "";
  lettersSorted.forEach(function (l) {
    var learned = mastery("L:" + l.id) > 0.4;
    var card = el("button", "letter-card" + (l.isFinal ? " final" : "") + (learned ? " learned" : ""));
    card.type = "button";
    card.appendChild(el("span", "ch", l.ch));
    card.appendChild(el("span", "nm", l.name_el || ""));
    card.addEventListener("click", function () { sfx("pop"); speak("L_" + l.id, l.name_he); });
    grid.appendChild(card);
  });
  var vg = $("vowel-grid"); vg.innerHTML = "";
  (C.vowels || []).forEach(function (v) {
    var card = el("button", "letter-card");
    card.type = "button";
    card.appendChild(el("span", "ch", v.display));
    card.appendChild(el("span", "nm", v.name_el || v.id));
    card.addEventListener("click", function () { sfx("pop"); speak("V_" + v.id, v.name_he); });
    vg.appendChild(card);
  });
}
function renderAlbum() {
  var bg = $("badges"); bg.innerHTML = "";
  BADGES.forEach(function (b) {
    var got = progress.v2.badges.indexOf(b.id) !== -1;
    var d = el("div", "badge" + (got ? " got" : ""));
    d.appendChild(el("span", "b-emoji", got ? b.emoji : "❓"));
    d.appendChild(el("span", "b-name", b.name));
    bg.appendChild(d);
  });
  var sg = $("stickers"); sg.innerHTML = "";
  WORLDS.forEach(function (w) {
    var gotW = (progress.v2.worldStickers || []).indexOf(w.n) !== -1;
    var d = el("div", "sticker" + (gotW ? " got" : ""), gotW ? w.emoji : "❔");
    d.title = w.name;
    if (gotW) d.style.border = "4px solid #ffc400";
    sg.appendChild(d);
  });
  STICKERS.forEach(function (s) {
    var got = progress.v2.stickers.indexOf(s) !== -1;
    sg.appendChild(el("div", "sticker" + (got ? " got" : ""), got ? s : "❔"));
  });
}
function renderAll() { renderHeader(); renderMap(); renderLetters(); renderAlbum(); }

/* ---------------- exercise generation ---------------- */
/* Exercise: {type, title, ...} types:
   learn, listenChoose, picChoose, readChoose, typePic, typeGreek,
   buildWord, buildSentence, speakWord, speakSentence, listenSentence */
function worldLetters(w) { return w.letters.map(function (id) { return letterById[id]; }).filter(Boolean); }
function syllablePool(w) {
  var letters = w.letters.length ? lettersUpTo(w.n) : lettersUpTo(Math.min(w.n, 8));
  var vowels = w.vowels.length ? w.vowels : ["kamatz", "hiriq", "holam"];
  var pool = [];
  letters.forEach(function (l) {
    if (l.isFinal) return;
    vowels.forEach(function (v) {
      pool.push({ id: "S:" + l.id + "-" + v, text: syllableText(l, v),
        sound: syllableSound(l, v), clip: "S_" + l.id + "_" + ({patach:"kamatz",tsere:"segol",qubutz:"shuruk"}[v] || v), letter: l });
    });
  });
  return pool;
}
function exListenChoose(w) {
  var pool = syllablePool(w);
  var target = adaptiveSample(pool, 1, function (x) { return x.id; })[0];
  var seen = {}; seen[target.sound] = true;
  var seenGlyph = {}; seenGlyph[target.text] = true;
  var distract = shuffle(pool).filter(function (x) {
    if (seen[x.sound] || seenGlyph[x.text]) return false;
    seen[x.sound] = true; seenGlyph[x.text] = true; return true;
  }).slice(0, 3);
  return { type: "listenChoose", title: "🎧 Άκου και διάλεξε", target: target,
    choices: shuffle([target].concat(distract)), masteryId: target.id,
    hear: function () { speak(target.clip, target.text); } };
}
function exLetterChoose(w) {
  var letters = w.letters.length ? worldLetters(w) : lettersUpTo(8);
  var target = adaptiveSample(letters, 1, function (l) { return "L:" + l.id; })[0];
  var distract = sample(lettersUpTo(w.n).filter(function (l) { return l.id !== target.id; }), 3);
  var pairIds = ["bet", "vet", "kaf", "khaf", "pe", "fe", "shin", "sin"];
  return { type: "letterChoose", title: "👂 Ποιο γράμμα ακούς;", target: target,
    choices: shuffle([target].concat(distract)), masteryId: "L:" + target.id,
    hear: function () {
      if (pairIds.indexOf(target.id) !== -1) speak("S_" + target.id + "_kamatz", syllableText(target, "kamatz"));
      else speak("L_" + target.id, target.name_he);
    } };
}
function exPicChoose(w) {
  var pool = wordPoolFor(w, true);
  var target = adaptiveSample(pool, 1, function (x) { return "W:" + x.id; })[0];
  var distract = sample(pool.filter(function (x) { return x.id !== target.id && x.emoji !== target.emoji && x.plain !== target.plain; }), 3);
  return { type: "picChoose", title: "🖼️ Διάβασε και διάλεξε την εικόνα", target: target,
    choices: shuffle([target].concat(distract)), masteryId: "W:" + target.id,
    hear: function () { speak("W_" + target.id, target.he); } };
}
function exReadChoose(w) {
  var pool = wordPoolFor(w, true);
  var target = adaptiveSample(pool, 1, function (x) { return "W:" + x.id; })[0];
  var distract = sample(pool.filter(function (x) { return x.id !== target.id && x.plain !== target.plain; }), 3);
  return { type: "readChoose", title: "📖 Ποια λέξη είναι;", target: target,
    choices: shuffle([target].concat(distract)), masteryId: "W:" + target.id,
    hear: function () { speak("W_" + target.id, target.he); } };
}
function exTypePic(w) {
  var pool = wordPoolFor(w, true).filter(function (x) { return x.plain.length <= 6 && x.plain.indexOf(" ") === -1; });
  var target = adaptiveSample(pool, 1, function (x) { return "W:" + x.id; })[0];
  return { type: "type", title: "⌨️ Γράψε τη λέξη", target: target, prompt: "pic",
    masteryId: "W:" + target.id, hear: function () { speak("W_" + target.id, target.he); } };
}
function exTypeGreek(w) {
  var pool = wordPoolFor(w, false).filter(function (x) { return x.plain.length <= 6 && x.el && x.plain.indexOf(" ") === -1; });
  var target = adaptiveSample(pool, 1, function (x) { return "W:" + x.id; })[0];
  return { type: "type", title: "🇬🇷➡️🇮🇱 Γράψε στα εβραϊκά", target: target, prompt: "greek",
    masteryId: "W:" + target.id, hear: function () { speak("W_" + target.id, target.he); } };
}
function exBuildWord(w) {
  var pool = wordPoolFor(w, true).filter(function (x) { return x.plain.length >= 2 && x.plain.length <= 5; });
  var target = adaptiveSample(pool, 1, function (x) { return "W:" + x.id; })[0];
  return { type: "buildWord", title: "🧩 Φτιάξε τη λέξη", target: target,
    masteryId: "W:" + target.id, hear: function () { speak("W_" + target.id, target.he); } };
}
function exSpeakWord(w) {
  var pool = wordPoolFor(w, true);
  var target = adaptiveSample(pool, 1, function (x) { return "W:" + x.id; })[0];
  return { type: "speak", title: "🎤 Διάβασε δυνατά!", target: target, sentence: false,
    masteryId: "W:" + target.id, hear: function () { speak("W_" + target.id, target.he, true); } };
}
function exSpeakSentence(w) {
  var pool = sentsByLevel(w.sentLevel || 1);
  var target = adaptiveSample(pool, 1, function (x) { return "T:" + x.id; })[0];
  return { type: "speak", title: "🎤 Διάβασε την πρόταση!", target: target, sentence: true,
    masteryId: "T:" + target.id, hear: function () { speak("T_" + target.id, target.he, true); } };
}
function exBuildSentence(w) {
  var pool = sentsByLevel(w.sentLevel || 1);
  var target = adaptiveSample(pool, 1, function (x) { return "T:" + x.id; })[0];
  return { type: "buildSentence", title: "🧩 Φτιάξε την πρόταση", target: target,
    masteryId: "T:" + target.id, hear: function () { speak("T_" + target.id, target.he); } };
}
function exSentPic(w) {
  var pool = sentsByLevel(w.sentLevel || 1).filter(function (s) { return s.emoji; });
  var target = adaptiveSample(pool, 1, function (x) { return "T:" + x.id; })[0];
  var distract = sample(pool.filter(function (x) { return x.id !== target.id && x.emoji !== target.emoji && x.plain !== target.plain; }), 3);
  return { type: "sentPic", title: "📖 Διάβασε και διάλεξε", target: target,
    choices: shuffle([target].concat(distract)), masteryId: "T:" + target.id,
    hear: function () { speak("T_" + target.id, target.he); } };
}
function buildSession(node) {
  var w = worldByN(node.world);
  var gens;
  if (w.sentLevel) {
    gens = {
      learn: [exSentPic, exPicChoose, exSpeakSentence],
      listen: [exListenChoose, exSentPic, exReadChoose],
      picture: [exSentPic, exPicChoose, exBuildSentence],
      build: [exBuildSentence, exBuildWord, exSentPic],
      write: [exTypePic, exTypeGreek, exBuildSentence],
      speak: [exSpeakSentence, exSpeakWord, exSentPic]
    }[node.kind];
  } else if (w.wordsOnly) {
    gens = {
      learn: [exPicChoose, exReadChoose, exSpeakWord],
      listen: [exListenChoose, exReadChoose, exLetterChoose],
      picture: [exPicChoose, exReadChoose, exTypePic],
      build: [exBuildWord, exPicChoose, exTypeGreek],
      write: [exTypePic, exTypeGreek, exBuildWord],
      speak: [exSpeakWord, exPicChoose, exReadChoose]
    }[node.kind];
  } else {
    gens = {
      learn: [exLetterChoose, exListenChoose, exPicChoose],
      listen: [exListenChoose, exLetterChoose, exListenChoose],
      picture: [exPicChoose, exReadChoose, exListenChoose],
      build: [exBuildWord, exListenChoose, exPicChoose],
      write: [exTypePic, exBuildWord, exTypeGreek],
      speak: [exSpeakWord, exListenChoose, exPicChoose]
    }[node.kind];
  }
  if (w.n < 3) gens = gens.map(function (g) { return g === exTypeGreek ? exTypePic : g; });
  var count = 8, exercises = [], guard = 0, seenTargets = {};
  if (node.kind === "learn" && w.letters.length) {
    exercises.push({ type: "learn", title: "👂 Γνώρισε τα γράμματα", world: w });
    count = 7;
  }
  var pattern = [0, 0, 1, 0, 2, 0, 1, 0];
  while (exercises.length < count && guard++ < 80) {
    var gen = gens[pattern[exercises.length % pattern.length] % gens.length];
    var ex = gen(w);
    if (!ex || !ex.target) continue;
    var key = ex.type + ":" + ex.masteryId;
    if (seenTargets[key] && guard < 50) continue;
    seenTargets[key] = true;
    exercises.push(ex);
  }
  return exercises;
}
function buildRocketSession(w) {
  /* 10 stratified questions incl. production (build/type) and speaking */
  var gens = w.sentLevel
    ? [exSentPic, exBuildSentence, exSpeakSentence, exTypeGreek, exSentPic,
       exBuildSentence, exSpeakWord, exTypePic, exReadChoose, exBuildWord]
    : w.wordsOnly
    ? [exPicChoose, exTypePic, exBuildWord, exSpeakWord, exReadChoose,
       exTypeGreek, exPicChoose, exBuildWord, exSpeakWord, exTypePic]
    : [exLetterChoose, exListenChoose, exPicChoose, exBuildWord, exTypePic,
       exSpeakWord, exListenChoose, exLetterChoose, exBuildWord, exPicChoose];
  var out = [], guard = 0, seen = {};
  while (out.length < 10 && guard++ < 90) {
    var ex = gens[out.length % gens.length](w);
    if (!ex || !ex.target) continue;
    var key = ex.type + ":" + ex.masteryId;
    if (seen[key] && guard < 60) continue;
    seen[key] = true;
    out.push(ex);
  }
  return out;
}

/* ---------------- game engine ---------------- */
var game = null, gameGen = 0;
function startNode(node) {
  gameGen++;
  var session;
  try { session = buildSession(node); } catch (e) { session = []; }
  if (!session || !session.length) { toast("😅 נסי שוב בעוד רגע!"); return; }
  game = { node: node, world: worldByN(node.world), exercises: session,
    planned: session.length, mistakes: 0, replay: !!progress.nodes[node.id],
    i: 0, correct: 0, firstTry: 0, combo: 0, bestCombo: 0, stars: 0, missed: [],
    retry: false, rocket: false, answered: false, timer: 0 };
  openGame(node.emoji + " " + node.label);
  try { renderExercise(); } catch (e) { closeGame(); toast("😅 נסי שוב בעוד רגע!"); }
}
function startRocket(w) {
  gameGen++;
  var rocketSession = buildRocketSession(w);
  game = { node: null, world: w, exercises: rocketSession,
    planned: rocketSession.length, mistakes: 0,
    replay: (progress.v2.rocketPassed || []).indexOf(w.n) !== -1,
    i: 0, correct: 0, firstTry: 0, combo: 0, bestCombo: 0, stars: 0, missed: [],
    retry: false, rocket: true, answered: false, timer: 0 };
  sfx("rocketLaunch");
  openGame("🚀 Πύραυλος — " + w.name);
  toast("🚀 10 ερωτήσεις! 8 σωστές = περνάς τον κόσμο!", 3200);
  try { renderExercise(); } catch (e) { closeGame(); toast("😅 נסי שוב בעוד רגע!"); }
}
function openGame(title) {
  $("shell").hidden = true; $("chooser").hidden = true; $("game").hidden = false;
  $("game-title").textContent = title;
  window.scrollTo(0, 0);
}
function closeGame() {
  teardownSpeak();
  gameGen++;
  if (game && game.timer) clearTimeout(game.timer);
  stopListening(); stopRecording();
  $("game").hidden = true; $("shell").hidden = false;
  game = null; renderAll();
  var cur = currentNode();
  if (cur) {
    var btn = document.querySelector(".node.current");
    if (btn && btn.scrollIntoView) { try { btn.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} }
  }
}
function updateGameBar() {
  var total = game.exercises.length;
  $("game-progress-fill").style.width = Math.round(game.i / total * 100) + "%";
  $("game-stars").textContent = game.stars;
  var chip = $("combo-chip");
  if (game.combo >= 2) { chip.hidden = false; $("combo-count").textContent = game.combo; }
  else chip.hidden = true;
}
function feedback(ok, html) {
  var f = $("game-feedback");
  f.hidden = false;
  f.className = ok ? "good" : "try";
  f.id = "game-feedback";
  f.innerHTML = html;
}
function hideFeedback() { $("game-feedback").hidden = true; }
function flyStar(fromEl) {
  try {
    var r = fromEl.getBoundingClientRect(), t = $("game-stars").getBoundingClientRect();
    var s = el("div", "star-fly", "⭐");
    s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + "px";
    document.body.appendChild(s);
    requestAnimationFrame(function () {
      s.style.left = t.left + "px"; s.style.top = t.top + "px";
      s.style.transform = "scale(.5) rotate(160deg)"; s.style.opacity = "0.4";
    });
    setTimeout(function () { s.remove(); }, 850);
  } catch (e) {}
}
/* Central answer handler. firstTry = correct without a previous mistake on this exercise. */
function answer(ex, ok, firstTry, anchorEl, correctHtml) {
  if (!game) return;
  if (game.answered) return;
  if (ok) game.answered = true;
  if (!ok) game.mistakes++;
  recordAnswer(ex.masteryId, ok);
  if (ok) {
    game.correct++;
    progress.v2.totalCorrect++;
    progress.v2.daily.correct++;
    if (firstTry && !game.retry) {
      game.firstTry++;
      game.combo++;
      game.bestCombo = Math.max(game.bestCombo, game.combo);
      var bonus = game.combo === 2 ? 1 : game.combo === 4 ? 1 : game.combo === 6 ? 2 : 0;
      game.stars += 1 + bonus;
      if (bonus && !game.replay) progress.v2.bonusStars += bonus;
    } else { if (!game.retry) game.combo = 0; game.stars += 1; }
    sfx(game.combo >= 4 ? "great" : "good");
    if (anchorEl) flyStar(anchorEl);
    feedback(true, pick(PRAISE_EL) + (game.combo >= 3 ? " 🔥x" + game.combo : "") +
      (correctHtml ? "<br>" + correctHtml : ""));
    dailyMissionCheck();
    save(); updateGameBar();
    game.timer = setTimeout(nextExercise, 1250);
  } else {
    game.combo = 0;
    if (game.missed.indexOf(ex) === -1 && !game.retry && !game.rocket) game.missed.push(ex);
    sfx("try"); updateGameBar(); save();
  }
}
function nextExercise() {
  if (!game) return;
  hideFeedback();
  game.i++;
  /* fast-track: a flawless run finishes early with bonus */
  var scoredDone = game.exercises.slice(0, game.i).filter(function (e) { return e.type !== "learn"; }).length;
  if (!game.rocket && !game.retry && scoredDone >= 6 && game.mistakes === 0 && game.i < game.exercises.length) {
    game.stars += 2; if (!game.replay) progress.v2.bonusStars += 2;
    toast("⚡ Τέλειο σερί! +2⭐ μπόνους!", 2800);
    return finishGame();
  }
  if (game.i >= game.exercises.length) {
    if (!game.rocket && !game.retry && game.missed.length) {
      game.retry = true;
      game.exercises = game.missed.slice(0, 3).map(function (ex) {
        if (ex.choices) ex.choices = shuffle(ex.choices);
        return ex;
      });
      game.i = 0;
      toast("🔁 Άλλη μία φορά αυτά που ήταν δύσκολα!", 2600);
      return renderExercise();
    }
    return finishGame();
  }
  renderExercise();
}
function finishGame() {
  var v = progress.v2, extra = [], title, starsEarned;
  v.lessonsDone++;
  v.bestCombo = Math.max(v.bestCombo, game.bestCombo);
  bumpStreak();
  if (game.rocket) {
    var passed = game.firstTry >= 8;
    if (passed) {
      var per = 2;
      var partial = game.world.n === 3 || game.world.n === 8;
      game.world.nodes.forEach(function (nd, idx) {
        if (partial && idx !== 1 && idx !== 2 && idx !== 3) return;
        progress.nodes[nd.id] = Math.max(progress.nodes[nd.id] || 0, per);
      });
      if (!game.replay) {
        v.rockets++; v.bonusStars += 3;
        v.rocketPassed = v.rocketPassed || [];
        if (v.rocketPassed.indexOf(game.world.n) === -1) v.rocketPassed.push(game.world.n);
      }
      title = "🚀 Πέρασες τον κόσμο!";
      starsEarned = per;
      extra.push(game.replay ? "Μπράβο, το πέρασες ξανά! 🚀" :
        partial ? "Πέρασες τα μισά! Τα υπόλοιπα σε περιμένουν 🌈 +3⭐" : "Όλος ο κόσμος " + game.world.emoji + " είναι δικός σου! +3⭐");
      sfx("rocketPass"); confettiBurst(170);
    } else {
      v.cooldownUntil = v.lessonsDone + 2;
      title = "💪 Καλή προσπάθεια!";
      starsEarned = 0;
      extra.push("Ο πύραυλος θα ξαναπετάξει μετά από λίγο παιχνίδι. Συνέχισε! 🌈");
      sfx("rocketFail");
    }
  } else {
    var ratio = game.planned ? game.firstTry / game.planned : 0;
    starsEarned = ratio >= 0.7 ? 3 : ratio >= 0.45 ? 2 : 1;
    var prev = progress.nodes[game.node.id] || 0;
    progress.nodes[game.node.id] = Math.max(prev, starsEarned);
    if (game.mistakes === 0 && game.firstTry >= 5) { v.perfects++; }
    title = pick(["Μπράβο! 🎉", "Τέλεια! 🌟", "Υπέροχα! 🎊"]);
    if (starsEarned === 3) extra.push("Τρία αστέρια! 💎");
    var st = (starsEarned === 3 && !game.replay) ? awardSticker() : null;
    if (st) { extra.push("Νέο αυτοκόλλητο: " + st); setTimeout(function () { sfx("sticker"); }, 650); }
    sfx(starsEarned === 3 ? "celebrate" : "fanfare"); confettiBurst(starsEarned === 3 ? 170 : 110);
  }
  if (!game.rocket && worldDone(game.world.n) &&
      (v.worldStickers || []).indexOf(game.world.n) === -1) {
    v.worldStickers = v.worldStickers || [];
    v.worldStickers.push(game.world.n);
    v.bonusStars += 5;
    extra.push("🏆 Κόσμος ολοκληρώθηκε! " + game.world.emoji + " +5⭐");
  }
  var newBadges = awardBadgesAndStickers();
  newBadges.forEach(function (b) { extra.push("Μετάλλιο: " + b); });
  if (newBadges.length) setTimeout(function () { sfx("badge"); }, 1100);
  save();
  $("celebrate-mascot").textContent = PROFILES[profileId].mascot;
  $("celebrate-title").textContent = title;
  $("celebrate-stars").textContent = starsEarned ? "⭐".repeat(starsEarned) + "☆".repeat(3 - starsEarned) : "🌈";
  $("celebrate-extra").textContent = extra.join(" · ");
  $("celebrate").hidden = false;
  mascotReact("celebrate", pick(PRAISE_EL));
}

/* ---------------- exercise renderers ---------------- */
function hearButton(ex, label) {
  var b = el("button", "hear-btn", label || "🔊 Άκου");
  b.type = "button";
  b.addEventListener("click", function () {
    b.classList.add("playing");
    setTimeout(function () { b.classList.remove("playing"); }, 900);
    ex.hear();
  });
  return b;
}
function choiceGrid(ex, renderChoice, isCorrect) {
  var grid = el("div", "choices" + (ex.choices.length <= 2 ? " one-col" : ""));
  var mistakes = 0, locked = false;
  ex.choices.forEach(function (ch) {
    var btn = el("button", "choice");
    btn.type = "button";
    renderChoice(btn, ch);
    btn.addEventListener("click", function () {
      if (locked || btn.classList.contains("wrong")) return;
      if (isCorrect(ch)) {
        locked = true;
        btn.classList.add("correct");
        grid.querySelectorAll(".choice").forEach(function (x) { if (x !== btn) x.classList.add("dim"); });
        answer(ex, true, mistakes === 0, btn);
      } else {
        mistakes++;
        btn.classList.add("wrong");
        answer(ex, false, false);
        feedback(false, pick(TRY_EL));
        var gen = gameGen;
        setTimeout(function () { if (gen === gameGen) ex.hear(); }, 450);
      }
    });
    grid.appendChild(btn);
  });
  return grid;
}
function renderExercise() {
  teardownSpeak();
  gameGen++;
  stopListening(); stopRecording();
  var ex = game.exercises[game.i];
  game.answered = false;
  $("game-title").textContent = ex.title + "  ·  " + (game.i + 1) + "/" + game.exercises.length;
  var body = $("game-body"); body.innerHTML = "";
  hideFeedback(); updateGameBar();
  var t = ex.target;
  if (ex.type === "learn") {
    var grid = el("div", "learn-grid");
    var tapped = {};
    worldLetters(ex.world).forEach(function (l) {
      var card = el("button", "learn-card");
      card.type = "button";
      card.appendChild(el("span", "ch", l.ch));
      var exWord = l.example && wordById[l.example];
      card.appendChild(el("span", "ex", exWord ? exWord.emoji : "✨"));
      card.appendChild(el("span", "nm", l.name_el || ""));
      card.addEventListener("click", function () {
        if (card.classList.contains("tapped")) { speak("L_" + l.id, l.name_he); return; }
        sfx("pop"); speak("L_" + l.id, l.name_he);
        card.classList.add("tapped"); tapped[l.id] = true;
        if (Object.keys(tapped).length >= worldLetters(ex.world).length) {
          save();
          var gen = gameGen;
          setTimeout(function () { if (gen === gameGen) answer(ex, true, true, card); }, 700);
        }
      });
      grid.appendChild(card);
    });
    body.appendChild(el("p", "prompt-sub", "Πάτα όλα τα γράμματα! 👆"));
    body.appendChild(grid);
  }
  else if (ex.type === "listenChoose") {
    body.appendChild(el("div", "prompt-emoji", "👂"));
    body.appendChild(hearButton(ex));
    body.appendChild(choiceGrid(ex, function (btn, ch) {
      btn.appendChild(el("span", "c-he", ch.text));
    }, function (ch) { return ch.sound === t.sound; }));
    var genH = gameGen;
    setTimeout(function () { if (genH === gameGen) ex.hear(); }, 350);
  }
  else if (ex.type === "letterChoose") {
    body.appendChild(el("div", "prompt-emoji", "🔤"));
    body.appendChild(hearButton(ex));
    body.appendChild(choiceGrid(ex, function (btn, ch) {
      btn.appendChild(el("span", "c-he", ch.ch));
    }, function (ch) { return ch.id === t.id; }));
    var genH = gameGen;
    setTimeout(function () { if (genH === gameGen) ex.hear(); }, 350);
  }
  else if (ex.type === "picChoose") {
    body.appendChild(el("div", "prompt-word he", t.he));
    body.appendChild(hearButton(ex, "🔊 Άκου τη λέξη"));
    body.appendChild(choiceGrid(ex, function (btn, ch) {
      btn.appendChild(el("span", "c-emoji", ch.emoji));
      if (game.world.n < 3) btn.appendChild(el("span", "c-el", ch.el || ""));
    }, function (ch) { return ch.id === t.id; }));
  }
  else if (ex.type === "readChoose") {
    body.appendChild(el("div", "prompt-emoji", t.emoji));
    body.appendChild(el("p", "prompt-sub", t.el || ""));
    body.appendChild(choiceGrid(ex, function (btn, ch) {
      btn.appendChild(el("span", "c-he", ch.he));
    }, function (ch) { return ch.id === t.id; }));
  }
  else if (ex.type === "sentPic") {
    body.appendChild(el("div", "prompt-word sentence he", t.he));
    body.appendChild(hearButton(ex, "🔊 Άκου την πρόταση"));
    body.appendChild(choiceGrid(ex, function (btn, ch) {
      btn.appendChild(el("span", "c-emoji", ch.emoji));
    }, function (ch) { return ch.id === t.id; }));
  }
  else if (ex.type === "type") renderType(ex, body);
  else if (ex.type === "buildWord") renderBuildWord(ex, body);
  else if (ex.type === "buildSentence") renderBuildSentence(ex, body);
  else if (ex.type === "speak") renderSpeak(ex, body);
}
/* --- typing with on-screen Hebrew keyboard --- */
var KB_ROWS = ["אבגדהוזחט", "יכלמנסעפצ", "קרשתךםןףץ"];
function renderType(ex, body) {
  var t = ex.target, typed = "", mistakes = 0, hints = 0;
  if (ex.prompt === "pic") {
    body.appendChild(el("div", "prompt-emoji", t.emoji));
    body.appendChild(el("p", "prompt-sub", t.el || ""));
  } else {
    body.appendChild(el("div", "prompt-greek", (t.emoji ? t.emoji + " " : "") + (t.el || "")));
  }
  var disp = el("div", "type-display");
  body.appendChild(disp);
  function draw() {
    disp.innerHTML = "";
    if (!typed) disp.appendChild(el("span", "placeholder", "Γράψε εδώ… ✏️"));
    else disp.textContent = typed;
  }
  draw();
  var kb = el("div", "keyboard");
  KB_ROWS.forEach(function (row) {
    var r = el("div", "kb-row");
    row.split("").forEach(function (ch) {
      var k = el("button", "key", ch); k.type = "button";
      k.addEventListener("click", function () { sfx("key", { step: typed.length }); typed += ch; draw(); });
      r.appendChild(k);
    });
    kb.appendChild(r);
  });
  var r4 = el("div", "kb-row");
  var hint = el("button", "key wide hintkey", "💡 Βοήθεια"); hint.type = "button";
  hint.addEventListener("click", function () {
    hints++;
    ex.hear();
    var plain = t.plain;
    var reveal = Math.min(Math.max(0, plain.length - 1), Math.max(0, hints - 1));
    typed = plain.slice(0, reveal); draw();
    toast("💡 " + plain.slice(0, reveal) + "…", 1600);
  });
  var back = el("button", "key wide", "⌫"); back.type = "button";
  back.addEventListener("click", function () { typed = typed.slice(0, -1); draw(); });
  var check = el("button", "key wide check", "✔ Έλεγχος"); check.type = "button";
  check.addEventListener("click", function () {
    var res = SP ? SP.matchTyped(typed, t.plain)
      : { ok: normHe(typed) === normHe(t.plain), close: false };
    if (res.ok) {
      if (game && game.answered) return;
      progress.v2.typed++;
      answer(ex, true, mistakes === 0 && hints <= 1, check,
        "<span class='he'>" + t.he + "</span> = " + (t.el || ""));
    } else {
      mistakes++;
      answer(ex, false, false);
      feedback(false, res.close ? "Πολύ κοντά! Ένα γράμμα ακόμα 💪" : pick(TRY_EL));
      disp.classList.remove("wrong"); void disp.offsetWidth;
      disp.style.animation = "shake .45s ease-in-out";
      setTimeout(function () { disp.style.animation = ""; }, 500);
      if (mistakes >= 2) { var genT = gameGen; setTimeout(function () { if (genT === gameGen) ex.hear(); }, 400); }
    }
  });
  r4.appendChild(hint); r4.appendChild(back); r4.appendChild(check);
  kb.appendChild(r4);
  body.appendChild(kb);
}
/* --- build a word from letter tiles --- */
function renderBuildWord(ex, body) {
  var t = ex.target, mistakes = 0;
  body.appendChild(el("div", "prompt-emoji", t.emoji));
  body.appendChild(el("p", "prompt-sub", t.el || ""));
  body.appendChild(hearButton(ex, "🔊 Άκου τη λέξη"));
  var strip = el("div", "answer-strip");
  var tilesBox = el("div", "tiles");
  var letters = t.plain.split("");
  var chosen = [];
  function checkDone() {
    if (chosen.length !== letters.length) return;
    if (normHe(chosen.map(function (x) { return x.ch; }).join("")) === normHe(t.plain)) {
      answer(ex, true, mistakes === 0, strip, "<span class='he'>" + t.he + "</span>");
    } else {
      mistakes++;
      answer(ex, false, false);
      feedback(false, pick(TRY_EL));
      setTimeout(function () {
        chosen = []; strip.innerHTML = "";
        tilesBox.querySelectorAll(".tile").forEach(function (x) { x.classList.remove("used"); });
      }, 800);
    }
  }
  shuffle(letters.map(function (ch, i) { return { ch: ch, i: i }; })).forEach(function (item) {
    var tile = el("button", "tile", item.ch); tile.type = "button";
    tile.addEventListener("click", function () {
      if (tile.classList.contains("used")) return;
      sfx("tile", { step: chosen.length });
      tile.classList.add("used");
      var entry = { ch: item.ch };
      chosen.push(entry);
      var placed = el("button", "tile", item.ch); placed.type = "button";
      placed.addEventListener("click", function () {
        var idx = chosen.indexOf(entry);
        if (idx !== -1) chosen.splice(idx, 1);
        placed.remove(); tile.classList.remove("used");
      });
      strip.appendChild(placed);
      checkDone();
    });
    tilesBox.appendChild(tile);
  });
  body.appendChild(strip);
  body.appendChild(tilesBox);
}
/* --- build a sentence from word tiles --- */
function renderBuildSentence(ex, body) {
  var t = ex.target, mistakes = 0;
  body.appendChild(el("div", "prompt-emoji", t.emoji || "📖"));
  body.appendChild(el("p", "prompt-sub", t.el || ""));
  body.appendChild(hearButton(ex, "🔊 Άκου την πρόταση"));
  var wordsPlain = t.plain.split(/\s+/).filter(Boolean);
  var wordsNikud = t.he.split(/\s+/).filter(Boolean);
  var strip = el("div", "answer-strip");
  var tilesBox = el("div", "tiles");
  var chosen = [];
  function checkDone() {
    if (chosen.length !== wordsPlain.length) return;
    if (normHe(chosen.map(function (x) { return x.w; }).join(" ")) === normHe(t.plain)) {
      answer(ex, true, mistakes === 0, strip, "<span class='he'>" + t.he + "</span>");
    } else {
      mistakes++;
      answer(ex, false, false);
      feedback(false, pick(TRY_EL));
      setTimeout(function () {
        chosen = []; strip.innerHTML = "";
        tilesBox.querySelectorAll(".tile").forEach(function (x) { x.classList.remove("used"); });
      }, 900);
    }
  }
  shuffle(wordsPlain.map(function (w, i) { return { w: w, nikud: wordsNikud[i] || w, i: i }; }))
    .forEach(function (item) {
      var tile = el("button", "tile word-tile", item.nikud); tile.type = "button";
      tile.addEventListener("click", function () {
        if (tile.classList.contains("used")) return;
        sfx("tile", { step: chosen.length }); speak(null, item.nikud);
        tile.classList.add("used");
        var entry = { w: item.w };
        chosen.push(entry);
        var placed = el("button", "tile word-tile", item.nikud); placed.type = "button";
        placed.addEventListener("click", function () {
          var idx = chosen.indexOf(entry);
          if (idx !== -1) chosen.splice(idx, 1);
          placed.remove(); tile.classList.remove("used");
        });
        strip.appendChild(placed);
        checkDone();
      });
      tilesBox.appendChild(tile);
    });
  body.appendChild(strip);
  body.appendChild(tilesBox);
}

/* --- read aloud: speech recognition + record fallback ---
   iOS Safari exposes webkitSpeechRecognition but it is unreliable
   (Siri/dictation dependent; may never fire a final result, or any
   event at all). So: hard 7s timeout, interim results accepted,
   every error/end path lands on a clear Greek message, and after a
   timeout / hard error / 2 failures the mic becomes record-and-
   compare for the rest of the session. The UI can never hang. */
var listenCtl = null, recorder = null, recStream = null, recChunks = [], recUrl = null;
function stopListening() { if (listenCtl) { try { if (listenCtl.abort) listenCtl.abort(); else listenCtl.stop(); } catch (e) {} listenCtl = null; } }
function stopRecording() {
  if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch (e) {} }
  if (recStream) { recStream.getTracks().forEach(function (tr) { tr.stop(); }); recStream = null; }
  recorder = null;
}
/* Session-level speech state: once recognition proves broken on this
   device, don't make the child wait through it again next exercise. */
var speechFailCount = 0, speechRecordMode = false, speakTeardown = null;
function teardownSpeak() {
  if (speakTeardown) { var f = speakTeardown; speakTeardown = null; try { f(); } catch (e) {} }
}
function renderSpeak(ex, body) {
  var t = ex.target, mistakes = 0, gen = gameGen;
  var dead = false, done = false;
  var listening = false, attempt = 0, listenTimer = null, graceTimer = null;
  var recording = false, gettingMic = false, myRecorder = null, myStream = null;
  var chunks = [], chosenMime = "", blobUrl = null, playAudio = null;
  var recTimer = null, countTimer = null;

  body.appendChild(el("div", "prompt-emoji", t.emoji || "🎤"));
  body.appendChild(el("div", "prompt-word he" + (ex.sentence ? " sentence" : ""), t.he));
  body.appendChild(el("p", "prompt-sub", t.el || ""));
  var hearRow = el("div", "action-row");
  hearRow.appendChild(hearButton(ex, "🔊 Άκουσέ το πρώτα"));
  body.appendChild(hearRow);
  var heard = el("div", "heard-box");
  var mic = el("button", "mic-btn", "🎤"); mic.type = "button";
  mic.setAttribute("aria-label", "Μίλα");
  var micLabel = el("p", "prompt-sub", "Πάτα και διάβασε δυνατά!");
  body.appendChild(mic); body.appendChild(micLabel); body.appendChild(heard);
  var fallbackRow = el("div", "action-row");
  body.appendChild(fallbackRow);

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function setHeard(msg, heText, warn) {
    heard.innerHTML = "";
    heard.className = "heard-box" + (warn ? " warn" : "");
    if (msg) heard.appendChild(document.createTextNode(msg));
    if (heText) {
      var sp = el("span", "he", heText);
      heard.appendChild(sp);
    }
  }
  function recordLabel() { micLabel.textContent = "Πάτα το μικρόφωνο για να ηχογραφήσεις τη φωνή σου! 🎧"; }
  function idleLabel() {
    if (speechRecordMode) recordLabel();
    else micLabel.textContent = "Πάτα και διάβασε δυνατά!";
  }
  function showFallback() {
    if (fallbackRow.children.length) return;
    var selfBtn = el("button", "action-btn secondary", "✔ Το διάβασα σωστά");
    selfBtn.type = "button";
    selfBtn.addEventListener("click", function () {
      if (done || (game && game.answered)) return;
      if (!game.rocket) mistakes++;
      succeed("");
    });
    fallbackRow.appendChild(selfBtn);
  }
  /* Switch the mic to record-and-compare (rest of session) + self-check. */
  function enterRecordMode(msg) {
    speechRecordMode = true;
    mic.classList.add("record-mode");
    mic.classList.remove("listening");
    if (msg) setHeard(msg, "", true);
    recordLabel();
    showFallback();
  }
  /* hard = recognition is unusable here (timeout/permission/service/
     language/no mic): record mode now. Soft failures get one retry. */
  function noteFailure(hard, msg) {
    speechFailCount++;
    if (hard || speechFailCount >= 2) enterRecordMode(msg);
    else {
      setHeard(msg, "", true);
      micLabel.textContent = "Πάτα το μικρόφωνο και δοκίμασε ξανά! 🎤";
    }
  }
  function clearListenTimers() {
    if (listenTimer) { clearTimeout(listenTimer); listenTimer = null; }
    if (graceTimer) { clearTimeout(graceTimer); graceTimer = null; }
  }
  function stopAttempt() {
    attempt++; listening = false; clearListenTimers();
    mic.classList.remove("listening");
    stopListening();
  }
  function succeed(heardText) {
    if (dead || gen !== gameGen || done) return;
    if (game && game.answered) return;
    done = true;
    stopAttempt();
    if (recording) stopRec();
    mic.textContent = "🎤";
    micLabel.textContent = "Μπράβο! 🎉";
    progress.v2.spoken++;
    answer(ex, true, mistakes === 0, mic,
      heardText ? "Άκουσα: <span class='he'>" + esc(heardText) + "</span> ✔" : "");
  }
  function fail(heardText) {
    if (dead || gen !== gameGen || done) return;
    if (game && game.answered) return;
    mistakes++;
    answer(ex, false, false);
    feedback(false, (heardText ? "Άκουσα: <span class='he'>" + esc(heardText) + "</span><br>" : "") +
      "Δοκίμασε ξανά, αργά και καθαρά 🎤");
    idleLabel();
    if (mistakes >= 2) showFallback();
  }
  function judge(alts) {
    var r = SP.matchSpoken((alts && alts[0]) || "", t.plain, alts || []);
    if (r.ok) succeed(r.heard);
    else fail(r.heard);
  }

  var supported = !!(SP && SP.speechSupported());
  if (!supported || speechRecordMode) {
    enterRecordMode("");
    micLabel.textContent = "Ηχογράφησε τη φωνή σου και άκουσέ την! 🎧";
  }

  /* ---------- speech recognition attempt ---------- */
  function startRecognition() {
    if (listening) return; /* double-tap while listening: ignore, no double count */
    listening = true;
    var my = ++attempt, settled = false, ctl = null;
    /* Union of every alternative heard this attempt, interim and
       final. iOS dictation rewrites a correct interim into a
       contextual phrase (שר -> שר בממשלה, מי -> אם), so judging only
       the latest transcript loses the right answer the recognizer
       already had. Judge the union instead; once any interim has
       matched, a later non-matching expansion cannot take it back. */
    var seenAlts = [], seenSet = {}, everMatched = false;
    function remember(res) {
      var alts = (res && res.alternatives) ||
        (res && res.transcript ? [res.transcript] : []);
      for (var i = 0; i < alts.length; i++) {
        var a = alts[i];
        if (!a || typeof a !== "string" || seenSet[a]) continue;
        /* Cap the union, but never drop a transcript that matches:
           it may be the one correct reading among many rewrites. */
        if (seenAlts.length >= 30 &&
            !SP.matchSpoken(a, t.plain).ok) continue;
        seenSet[a] = true;
        seenAlts.push(a);
      }
    }
    function unionMatches() {
      return seenAlts.length > 0 &&
        SP.matchSpoken(seenAlts[0], t.plain, seenAlts).ok;
    }
    function alive() { return !dead && !done && gen === gameGen && my === attempt && !settled; }
    function finish() {
      settled = true; listening = false; clearListenTimers();
      mic.classList.remove("listening");
    }
    /* Immediate visible state, synchronously in the tap handler. */
    mic.classList.add("listening");
    micLabel.textContent = "Ακούω… μίλα τώρα! 👂";
    setHeard("", "", false);
    /* Hard timeout: iOS may fire nothing at all. Never hang. */
    listenTimer = setTimeout(function () {
      if (!alive()) return;
      finish();
      if (ctl) { try { ctl.abort(); } catch (e) {} }
      if (listenCtl === ctl) listenCtl = null;
      /* A correct interim heard just before the deadline still counts:
         judge the union instead of discarding it into the timeout. */
      if (everMatched || unionMatches()) { judge(seenAlts); return; }
      noteFailure(true, "⏰ Δεν άκουσα απάντηση. Κανένα πρόβλημα — ηχογράφησε τη φωνή σου! 🎧");
      toast("⏰ Δεν άκουσα απάντηση — ηχογράφησε τη φωνή σου! 🎧", 3200);
    }, 7000);
    function heardSomething() {
      if (alive()) micLabel.textContent = "Σε ακούω! 🎤 Μίλα τώρα!";
    }
    function noSpeech() {
      noteFailure(false, "👂 Δεν άκουσα τίποτα. Πιο δυνατά και κοντά στο μικρόφωνο!");
    }
    ctl = SP.startListening({
      lang: "he-IL",
      interimResults: true,
      onAudioStart: heardSomething,
      onSoundStart: heardSomething,
      onSpeechStart: heardSomething,
      onInterim: function (res) {
        if (!alive() || !res) return;
        remember(res);
        var r = SP.matchSpoken(seenAlts[0] || "", t.plain, seenAlts);
        var shown = res.transcript || r.heard || "";
        if (shown) setHeard("Άκουσα: ", shown, false);
        micLabel.textContent = "Σε ακούω! 🎤";
        if (r.ok) {
          everMatched = true;
          /* Strong interim match: short grace for a final, then accept
             (iOS often never sends the final). The grace is NOT
             cancelled by a later non-matching interim: iOS expanding
             שר into a phrase must not undo the match it already gave. */
          if (!graceTimer) {
            graceTimer = setTimeout(function () {
              graceTimer = null;
              if (!alive()) return;
              finish();
              if (ctl) { try { ctl.abort(); } catch (e) {} }
              if (listenCtl === ctl) listenCtl = null;
              judge(seenAlts);
            }, 900);
          }
        }
      },
      onResult: function (res) {
        if (!alive()) return;
        remember(res);
        finish();
        judge(seenAlts);
      },
      onNoMatch: function () {
        if (!alive()) return;
        finish();
        if (everMatched) judge(seenAlts);
        else noSpeech();
      },
      onError: function (err) {
        if (!alive()) return;
        finish();
        /* An interim already matched: the answer counts even if the
           recognizer then errors out. */
        if (everMatched) { judge(seenAlts); return; }
        var code = (err && err.code) || String(err || "unknown");
        if (code === "permission-denied" || code === "not-allowed") {
          noteFailure(true, "🎤 Το μικρόφωνο είναι κλειστό. Ζήτα από έναν μεγάλο να το ανοίξει — ή πάτα ✔ από κάτω!");
        } else if (code === "service-not-allowed") {
          noteFailure(true, "🎤 Η αναγνώριση φωνής δεν δουλεύει εδώ. Ηχογράφησε τη φωνή σου! 🎧");
        } else if (code === "language-not-supported") {
          noteFailure(true, "🎤 Τα εβραϊκά δεν υποστηρίζονται εδώ. Ηχογράφησε τη φωνή σου! 🎧");
        } else if (code === "no-microphone" || code === "audio-capture") {
          noteFailure(true, "🎤 Δεν βρέθηκε μικρόφωνο. Πάτα ✔ αν το διάβασες σωστά!");
        } else if (code === "no-speech") {
          noSpeech();
        } else if (code === "network") {
          noteFailure(false, "📶 Η σύνδεση κόπηκε. Δοκίμασε ξανά!");
        } else if (code === "aborted") {
          noteFailure(false, "🎤 Η ακρόαση σταμάτησε. Δοκίμασε ξανά!");
        } else {
          noteFailure(false, "🎤 Κάτι πήγε στραβά. Δοκίμασε ξανά!");
        }
      },
      onEnd: function () {
        /* End with no result/error = heard nothing, not silence. But an
           interim transcript counts: judge it instead. */
        if (!alive()) return;
        finish();
        if (seenAlts.length) judge(seenAlts);
        else noSpeech();
      }
    });
    listenCtl = ctl;
    if (!ctl) {
      /* Constructor/start threw (onError may already have run). */
      if (!settled) finish();
      enterRecordMode(settled ? "" :
        "🎤 Η αναγνώριση φωνής δεν δουλεύει εδώ. Ηχογράφησε τη φωνή σου! 🎧");
    }
  }

  /* ---------- record-and-compare fallback ---------- */
  function stopTracks() {
    if (myStream) {
      try { myStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      myStream = null; recStream = null;
    }
  }
  function clearRecTimers() {
    if (recTimer) { clearTimeout(recTimer); recTimer = null; }
    if (countTimer) { clearTimeout(countTimer); countTimer = null; }
  }
  function recProblem(msg) {
    recording = false; gettingMic = false; clearRecTimers(); stopTracks();
    mic.classList.remove("listening"); mic.classList.remove("recording");
    mic.textContent = "🎤";
    setHeard(msg, "", true);
    recordLabel();
    showFallback();
  }
  function stopRec() {
    clearRecTimers();
    if (myRecorder && myRecorder.state === "recording") {
      try { myRecorder.stop(); return; } catch (e) { /* fall through */ }
    }
    recording = false;
    mic.classList.remove("listening"); mic.classList.remove("recording");
    mic.textContent = "🎤";
    stopTracks();
  }
  function startRecording() {
    if (recording) { stopRec(); return; }
    if (gettingMic) return; /* double-tap while asking for the mic */
    if (typeof MediaRecorder === "undefined") {
      recProblem("🎤 Η ηχογράφηση δεν δουλεύει εδώ. Πάτα ✔ αν το διάβασες σωστά!");
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      recProblem("🎤 Δεν βρέθηκε μικρόφωνο. Πάτα ✔ αν το διάβασες σωστά!");
      return;
    }
    gettingMic = true;
    mic.classList.add("listening");
    micLabel.textContent = "Ζητάω το μικρόφωνο… 🎤";
    var gum;
    try { gum = navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { gum = null; }
    if (!gum || !gum.then) {
      recProblem("🎤 Το μικρόφωνο είναι κλειστό. Ζήτα από έναν μεγάλο να το ανοίξει — ή πάτα ✔ από κάτω!");
      return;
    }
    gum.then(function (stream) {
      gettingMic = false;
      if (dead || done || gen !== gameGen) {
        try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
        mic.classList.remove("listening");
        return;
      }
      myStream = stream; recStream = stream; chunks = [];
      chosenMime = "";
      var candidates = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
      if (typeof MediaRecorder.isTypeSupported === "function") {
        for (var i = 0; i < candidates.length; i++) {
          try {
            if (MediaRecorder.isTypeSupported(candidates[i])) { chosenMime = candidates[i]; break; }
          } catch (e) { /* keep looking */ }
        }
      }
      try {
        myRecorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime })
                                 : new MediaRecorder(stream);
      } catch (e2) {
        myRecorder = null;
        recProblem("🎤 Η ηχογράφηση δεν δουλεύει εδώ. Πάτα ✔ αν το διάβασες σωστά!");
        return;
      }
      recorder = myRecorder;
      myRecorder.ondataavailable = function (e) {
        if (e && e.data && e.data.size) chunks.push(e.data);
      };
      myRecorder.onerror = function () {
        if (dead || gen !== gameGen) return;
        recProblem("🎤 Κάτι πήγε στραβά με την ηχογράφηση. Δοκίμασε ξανά!");
      };
      myRecorder.onstop = function () {
        recording = false; clearRecTimers(); stopTracks();
        mic.classList.remove("listening"); mic.classList.remove("recording");
        mic.textContent = "🎤";
        if (dead || done || gen !== gameGen) return;
        var size = 0;
        chunks.forEach(function (c) { size += c.size || 0; });
        if (!chunks.length || !size) {
          recProblem("👂 Δεν ηχογραφήθηκε τίποτα. Δοκίμασε ξανά, πιο δυνατά!");
          return;
        }
        if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }
        var type = (myRecorder && myRecorder.mimeType) || chosenMime || "audio/mp4";
        try { blobUrl = URL.createObjectURL(new Blob(chunks, { type: type })); }
        catch (e5) {
          recProblem("🎤 Κάτι πήγε στραβά με την ηχογράφηση. Δοκίμασε ξανά!");
          return;
        }
        recUrl = blobUrl;
        heard.innerHTML = ""; heard.className = "heard-box";
        var row = el("div", "compare-row");
        var play = el("button", "action-btn secondary", "▶️ Η φωνή μου");
        play.type = "button";
        play.addEventListener("click", function () {
          if (playAudio) { try { playAudio.pause(); } catch (e) {} }
          playAudio = new Audio(blobUrl);
          var p = playAudio.play();
          if (p && p.catch) p.catch(function () { toast("🔊 Πάτα ξανά για να ακούσεις!", 2200); });
        });
        row.appendChild(play);
        row.appendChild(hearButton(ex, "🔊 Το σωστό"));
        heard.appendChild(row);
        micLabel.textContent = "Άκου και σύγκρινε! 🎧 Πάτα ✔ αν το διάβασες σωστά";
        showFallback();
      };
      try { myRecorder.start(250); }
      catch (e3) {
        try { myRecorder.start(); }
        catch (e4) {
          recProblem("🎤 Η ηχογράφηση δεν δουλεύει εδώ. Πάτα ✔ αν το διάβασες σωστά!");
          return;
        }
      }
      recording = true;
      mic.classList.add("listening"); mic.classList.add("recording");
      mic.textContent = "⏹️";
      var left = 8;
      micLabel.textContent = "Ηχογραφώ… διάβασε! ⏹️ Πάτα για τέλος (" + left + ")";
      (function tick() {
        countTimer = setTimeout(function () {
          if (!recording || dead) return;
          left--;
          if (left > 0) {
            micLabel.textContent = "Ηχογραφώ… διάβασε! ⏹️ Πάτα για τέλος (" + left + ")";
            tick();
          }
        }, 1000);
      })();
      recTimer = setTimeout(function () { if (recording) stopRec(); }, 8000);
    }).catch(function (err) {
      gettingMic = false;
      if (dead || gen !== gameGen) return;
      var name = (err && err.name) || "";
      if (name === "NotFoundError" || name === "OverconstrainedError") {
        recProblem("🎤 Δεν βρέθηκε μικρόφωνο. Πάτα ✔ αν το διάβασες σωστά!");
      } else {
        recProblem("🎤 Το μικρόφωνο είναι κλειστό. Ζήτα από έναν μεγάλο να το ανοίξει — ή πάτα ✔ από κάτω!");
      }
    });
  }

  mic.addEventListener("click", function () {
    if (dead || done || (game && game.answered)) return;
    sfx("micStart");
    if (recording) { stopRec(); return; }
    if (speechRecordMode || !supported) startRecording();
    else startRecognition();
  });

  /* Leaving the exercise: stop everything, free the recording.
     Recordings are local-only blobs, never stored or sent. */
  speakTeardown = function () {
    dead = true;
    stopAttempt();
    clearRecTimers();
    if (myRecorder && myRecorder.state === "recording") {
      try { myRecorder.stop(); } catch (e) {}
    }
    recording = false; gettingMic = false;
    stopTracks();
    if (playAudio) { try { playAudio.pause(); } catch (e) {} playAudio = null; }
    if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch (e) {} blobUrl = null; recUrl = null; }
    recorder = null;
  };
}

/* ---------------- init ---------------- */
function chooseProfile(id) {
  if (!PROFILES[id]) return;
  profileId = id;
  document.body.dataset.profile = id;
  try { localStorage.setItem("alef-bet-who", id); } catch (e) {}
  progress = loadProgress(id);
  preloadPacks();
  soundOn = progress.v2.sound !== false;
  syncMute();
  sfx("mascot");
  $("chooser").hidden = true;
  $("shell").hidden = false;
  renderAll();
  mascotReact("celebrate", pick(PRAISE_EL));
  var cur = currentNode();
  if (cur && cur.world > 1) {
    setTimeout(function () {
      var btn = document.querySelector(".node.current");
      if (btn && btn.scrollIntoView) { try { btn.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} }
    }, 350);
  }
}
function renderChooserStars() {
  ["rin", "liv"].forEach(function (id) {
    var p = loadProgress(id);
    var worlds = WORLDS.filter(function (w) {
      return w.nodes.every(function (nd) { return p.nodes[nd.id]; });
    }).length;
    $("pick-stars-" + id).textContent = worlds ? "🌈 " + worlds + (worlds === 1 ? " κόσμος" : " κόσμοι") : "";
  });
}
/* HOTFIX: bind ONLY the chooser buttons. <body> also carries data-profile
   (for per-girl theming); binding "[data-profile]" caught body too, so every
   tap bubbled to body and re-ran chooseProfile, unhiding the shell over the
   just-opened game. Play/nodes looked dead. */
document.querySelectorAll(".pick[data-profile]").forEach(function (btn) {
  btn.addEventListener("click", function () { sfx("pop"); chooseProfile(btn.dataset.profile); });
});
$("who").addEventListener("click", function () {
  $("shell").hidden = true; $("chooser").hidden = false;
  document.body.dataset.profile = "";
  renderChooserStars();
});
$("dad").addEventListener("click", function () { $("dad-panel").hidden = !$("dad-panel").hidden; });
$("unlock-all").addEventListener("change", function (e) {
  progress.unlockAll = !!e.target.checked; save(); renderMap();
});
$("sound-on").addEventListener("change", function (e) {
  soundOn = !!e.target.checked; progress.v2.sound = soundOn; save(); syncMute();
});
$("play-next").addEventListener("click", function () {
  var cur = currentNode();
  if (cur) startNode(cur);
  else toast("🏆 Τα έκανες όλα! Παίξε ξανά όποιον κόσμο θέλεις!");
});
document.querySelectorAll(".tab").forEach(function (tab) {
  tab.addEventListener("click", function () {
    document.querySelectorAll(".tab").forEach(function (x) { x.classList.toggle("active", x === tab); });
    ["map", "letters", "album"].forEach(function (name) {
      $("tab-" + name).hidden = name !== tab.dataset.tab;
    });
    if (tab.dataset.tab === "letters") renderLetters();
    if (tab.dataset.tab === "album") renderAlbum();
    window.scrollTo(0, 0);
  });
});
$("game-back").addEventListener("click", closeGame);
$("celebrate-next").addEventListener("click", function () {
  $("celebrate").hidden = true;
  closeGame();
});
renderChooserStars();
try {
  var savedWho = localStorage.getItem("alef-bet-who");
  if (savedWho && PROFILES[savedWho]) chooseProfile(savedWho);
} catch (e) {}
window.AB_V2 = { version: VERSION, worlds: WORLDS, nodes: NODES };
})();
