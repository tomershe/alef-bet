/* Alef-Bet boost v1 (2026-12-23): engagement + fast-track layer.
   Sits on top of app.js without changing it: combo bonus stars, mascot
   reactions, journey progress, daily mission + chest, badges, sticker
   collection, mastery tracking, and test-out ("rocket") rounds that let a
   girl who is succeeding skip a lesson or a whole week. All state lives
   inside the existing per-girl localStorage progress object under "boost",
   so existing stars/streak are preserved. */
(function () {
  "use strict";

  var VERSION = "boost-v1-2026-12-23";
  var DAILY_TARGET = 10;
  var ROCKET_QUESTIONS = 6;
  var ROCKET_PASS = 5;
  var MINI_QUESTIONS = 3;
  var KINDS = ["listen", "play", "read", "story", "treasure"];
  var KIND_LABEL = {
    listen: "Άκου", play: "Παίξε", read: "Διάβασε",
    story: "Ιστορία", treasure: "Θησαυρός"
  };
  var STICKERS = ["🦄", "🐬", "🌈", "🍓", "🦋", "🐢", "🦁", "🍦", "🚀", "🎈", "🐙", "🌻", "🐼", "🍉", "⭐", "🦩"];
  var PRAISE = ["Μπράβο!", "Τέλεια!", "Είσαι αστέρι!", "Ουάου!", "Συνέχισε έτσι!", "Καταπληκτικά!"];
  var ENCOURAGE = ["Σχεδόν! Μπορείς!", "Δοκίμασε ξανά!", "Είσαι κοντά!"];
  var BADGES = [
    { id: "first-perfect", emoji: "💎", label: "Τέλειο παιχνίδι", test: function (b) { return b.perfects >= 1; } },
    { id: "combo-4", emoji: "🔥", label: "Σερί 4", test: function (b) { return b.bestCombo >= 4; } },
    { id: "combo-7", emoji: "🌋", label: "Σερί 7", test: function (b) { return b.bestCombo >= 7; } },
    { id: "correct-50", emoji: "🎯", label: "50 σωστές", test: function (b) { return b.totalCorrect >= 50; } },
    { id: "correct-150", emoji: "🏹", label: "150 σωστές", test: function (b) { return b.totalCorrect >= 150; } },
    { id: "mission-3", emoji: "🎁", label: "3 αποστολές", test: function (b) { return b.missionsDone >= 3; } },
    { id: "rocket-1", emoji: "🚀", label: "Πύραυλος!", test: function (b) { return b.testouts >= 1; } },
    { id: "stickers-5", emoji: "🧸", label: "5 αυτοκόλλητα", test: function (b) { return b.stickers.length >= 5; } },
    { id: "week-1", emoji: "🌱", label: "Εβδομάδα έτοιμη", test: function (b, nodes) { return weekDone(nodes, 1); } },
    { id: "week-3", emoji: "🌳", label: "3 εβδομάδες", test: function (b, nodes) { return weekDone(nodes, 3); } },
    { id: "all-weeks", emoji: "👑", label: "Όλες οι εβδομάδες!", test: function (b, nodes) { return weekDone(nodes, 5); } }
  ];

  function weekDone(nodes, week) {
    return KINDS.every(function (kind) { return !!nodes["w" + week + "-" + kind]; });
  }
  function comboBonus(combo) {
    if (combo >= 5) return 3;
    if (combo >= 3) return 2;
    return 1;
  }
  function rocketPassed(correct, total) {
    return correct >= ROCKET_PASS && total >= ROCKET_QUESTIONS;
  }
  function todayKey() {
    var dt = new Date();
    var m = String(dt.getMonth() + 1); if (m.length < 2) m = "0" + m;
    var d = String(dt.getDate()); if (d.length < 2) d = "0" + d;
    return dt.getFullYear() + "-" + m + "-" + d;
  }
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ---------- state ---------- */
  var profileId = null;
  var boost = null;
  var combo = 0;
  var wrongThisRound = false;
  var gameMistakes = 0;
  var gameCorrect = 0;
  var openNodeId = null;
  var celebrateCounted = false;
  var contentsCache = null;

  function emptyBoost() {
    return {
      bonusStars: 0, totalCorrect: 0, bestCombo: 0, perfects: 0,
      testouts: 0, missionsDone: 0, lessonsDone: 0,
      mastery: {}, badges: [], stickers: [],
      daily: { date: todayKey(), correct: 0, chestOpened: false },
      cooldownUntil: 0
    };
  }
  function normalizeBoost(raw) {
    var b = emptyBoost();
    if (!raw || typeof raw !== "object") return b;
    Object.keys(b).forEach(function (key) {
      if (raw[key] !== undefined) b[key] = raw[key];
    });
    if (!b.mastery || typeof b.mastery !== "object") b.mastery = {};
    if (!Array.isArray(b.badges)) b.badges = [];
    if (!Array.isArray(b.stickers)) b.stickers = [];
    if (!b.daily || b.daily.date !== todayKey()) {
      b.daily = { date: todayKey(), correct: 0, chestOpened: false };
    }
    return b;
  }
  function readProgress(id) {
    try {
      var raw = localStorage.getItem("alef-bet-" + id);
      return raw ? JSON.parse(raw) : { nodes: {}, streak: { count: 0, lastDate: "" }, unlockAll: false };
    } catch (err) { return { nodes: {}, streak: { count: 0, lastDate: "" }, unlockAll: false }; }
  }
  function saveBoost() {
    if (!profileId || !boost) return;
    try {
      var progress = readProgress(profileId);
      progress.boost = boost;
      rawSetItem("alef-bet-" + profileId, JSON.stringify(progress));
    } catch (err) { /* private mode */ }
  }

  /* app.js keeps its own in-memory copy of progress and rewrites the whole
     object when it saves; merge our boost state into every such write so
     neither side wipes the other. */
  var rawSetItem = (typeof localStorage !== "undefined")
    ? localStorage.setItem.bind(localStorage)
    : function () {};
  if (typeof localStorage !== "undefined") localStorage.setItem = function (key, value) {
    try {
      var match = /^alef-bet-(rin|liv)$/.exec(key);
      if (match && boost && match[1] === profileId) {
        var data = JSON.parse(value);
        data.boost = boost;
        value = JSON.stringify(data);
      }
    } catch (err) { /* fall through with original value */ }
    return rawSetItem(key, value);
  };

  function loadProfile(id) {
    profileId = id;
    boost = normalizeBoost(readProgress(id).boost);
    combo = 0;
    saveBoost();
  }

  /* ---------- helpers ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function mascotEmoji() { return profileId === "liv" ? "🦉" : "🦫"; }
  function rootUrl() {
    var path = location.pathname || "/";
    if (!path.endsWith("/")) {
      if (/\.[a-z0-9]+$/i.test(path)) path = path.replace(/[^/]+$/, "");
      else path += "/";
    }
    return location.origin + path;
  }
  function toast(text) {
    var old = document.getElementById("boost-toast");
    if (old) old.remove();
    var box = el("div", "boost-toast", text);
    box.id = "boost-toast";
    document.body.appendChild(box);
    setTimeout(function () { box.classList.add("show"); }, 30);
    setTimeout(function () { box.remove(); }, 3400);
  }
  function confettiExtra(count) {
    var box = document.getElementById("confetti");
    if (!box) return;
    var colors = ["#e15d3a", "#1f8a84", "#f4c95d", "#7a4ea3", "#2f9e62", "#f28c28"];
    for (var i = 0; i < (count || 40); i++) {
      var piece = document.createElement("span");
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.5) + "s";
      box.appendChild(piece);
    }
    setTimeout(function () { box.innerHTML = ""; }, 3600);
  }
  function awardSticker(reason) {
    var fresh = STICKERS.filter(function (s) { return boost.stickers.indexOf(s) === -1; });
    if (!fresh.length) {
      boost.bonusStars += 3;
      toast("⭐ +3 αστέρια! " + reason);
      return;
    }
    var sticker = fresh[Math.floor(Math.random() * fresh.length)];
    boost.stickers.push(sticker);
    toast(sticker + " Νέο αυτοκόλλητο! " + reason);
  }
  function checkBadges() {
    var nodes = readProgress(profileId).nodes || {};
    BADGES.forEach(function (badge) {
      if (boost.badges.indexOf(badge.id) !== -1) return;
      var earned = false;
      try { earned = badge.test(boost, nodes); } catch (err) { earned = false; }
      if (earned) {
        boost.badges.push(badge.id);
        boost.bonusStars += 2;
        setTimeout(function () {
          toast(badge.emoji + " Νέο μετάλλιο: " + badge.label + " (+2⭐)");
          confettiExtra(24);
        }, 600);
      }
    });
  }
  function nodesDoneCount(nodes) {
    return Object.keys(nodes).filter(function (k) { return nodes[k] > 0; }).length;
  }
  function rocketUnlocked() {
    var nodes = readProgress(profileId).nodes || {};
    return boost.perfects >= 1 || boost.bestCombo >= 4 ||
      boost.totalCorrect >= 8 || nodesDoneCount(nodes) >= 5;
  }
  function inCooldown() { return boost.lessonsDone < boost.cooldownUntil; }
  function nextWeekWithWork() {
    var nodes = readProgress(profileId).nodes || {};
    for (var week = 1; week <= 5; week++) {
      if (!weekDone(nodes, week)) return week;
    }
    return null;
  }

  /* ---------- journey / mission / collection card on the map ---------- */
  function renderCard() {
    var wrap = document.getElementById("map-wrap");
    if (!wrap || wrap.hidden || !profileId) return;
    var progress = readProgress(profileId);
    var nodes = progress.nodes || {};
    var done = nodesDoneCount(nodes);
    var total = 25;
    var nodeStars = Object.keys(nodes).reduce(function (sum, k) { return sum + (nodes[k] || 0); }, 0);
    var current = document.querySelector(".node.current");
    var nextLabel = current ? current.getAttribute("aria-label") : null;

    var signature = [profileId, done, nodeStars, boost.bonusStars, boost.bestCombo,
      boost.daily.date, boost.daily.correct, boost.daily.chestOpened,
      boost.badges.join(","), boost.stickers.join(","), boost.lessonsDone,
      boost.cooldownUntil, nextLabel].join("|");
    var card = document.getElementById("boost-card");
    if (card && card.dataset.signature === signature) return;
    if (!card) {
      card = el("section", "boost-card");
      card.id = "boost-card";
      wrap.insertBefore(card, wrap.firstChild);
    }
    card.innerHTML = "";
    card.dataset.signature = signature;

    var journey = el("div", "boost-journey");
    journey.appendChild(el("p", "boost-journey-title",
      "🗺️ Το ταξίδι σου: " + done + " / " + total));
    var bar = el("div", "boost-bar");
    var fill = el("div", "boost-bar-fill");
    fill.style.width = Math.round(done / total * 100) + "%";
    bar.appendChild(fill);
    bar.appendChild(el("span", "boost-bar-mascot", mascotEmoji()));
    journey.appendChild(bar);
    journey.appendChild(el("p", "boost-next",
      done >= total ? "👑 Τα έκανες όλα! Είσαι πρωταθλήτρια!"
        : "🎯 Επόμενος στόχος: " + (nextLabel || "συνέχισε!")));
    journey.appendChild(el("p", "boost-starjar",
      "⭐ Αστέρια: " + nodeStars + "  ·  ✨ Μπόνους: " + boost.bonusStars +
      (boost.bestCombo >= 3 ? "  ·  🔥 Καλύτερο σερί: " + boost.bestCombo : "")));
    card.appendChild(journey);

    var mission = el("div", "boost-mission");
    if (boost.daily.chestOpened) {
      mission.appendChild(el("p", null, "🎁 Η αποστολή της ημέρας έγινε! Αύριο πάλι!"));
    } else if (boost.daily.correct >= DAILY_TARGET) {
      var chest = el("button", "boost-chest", "🎁 Άνοιξε το σεντούκι!");
      chest.type = "button";
      chest.addEventListener("click", openChest);
      mission.appendChild(chest);
    } else {
      mission.appendChild(el("p", null,
        "🎯 Αποστολή ημέρας: " + boost.daily.correct + " / " + DAILY_TARGET +
        " σωστές απαντήσεις → 🎁"));
      var dots = el("p", "boost-dots");
      for (var i = 0; i < DAILY_TARGET; i++) {
        dots.appendChild(el("span", i < boost.daily.correct ? "dot on" : "dot", "●"));
      }
      mission.appendChild(dots);
    }
    card.appendChild(mission);

    var week = nextWeekWithWork();
    if (week && rocketUnlocked() && !inCooldown()) {
      var rocket = el("button", "boost-rocket",
        "🚀 Δοκιμασία πυραύλου — πέρασε την εβδομάδα " + week + " γρήγορα!");
      rocket.type = "button";
      rocket.addEventListener("click", function () { startTestOut(week, null); });
      card.appendChild(rocket);
      card.appendChild(el("p", "boost-rocket-hint",
        ROCKET_QUESTIONS + " ερωτήσεις · " + ROCKET_PASS + " σωστές = όλη η εβδομάδα έτοιμη!"));
    } else if (week && inCooldown()) {
      card.appendChild(el("p", "boost-rocket-hint",
        "🚀 Ο πύραυλος ξεκουράζεται — κάνε ένα μάθημα και ξαναδοκίμασε!"));
    }

    var badgesRow = el("div", "boost-badges");
    badgesRow.appendChild(el("p", "boost-row-title", "🏅 Τα μετάλλιά σου"));
    var badgeList = el("div", "boost-badge-list");
    BADGES.forEach(function (badge) {
      var earned = boost.badges.indexOf(badge.id) !== -1;
      var item = el("span", "boost-badge" + (earned ? " earned" : " locked"),
        (earned ? badge.emoji : "🔒") + " " + badge.label);
      badgeList.appendChild(item);
    });
    badgesRow.appendChild(badgeList);
    card.appendChild(badgesRow);

    var jar = el("div", "boost-jar");
    jar.appendChild(el("p", "boost-row-title",
      "🧸 Τα αυτοκόλλητά σου (" + boost.stickers.length + ")"));
    jar.appendChild(el("p", "boost-stickers",
      boost.stickers.length ? boost.stickers.join(" ") : "Παίξε και μάζεψε αυτοκόλλητα!"));
    card.appendChild(jar);
  }

  function openChest() {
    if (boost.daily.chestOpened) return;
    boost.daily.chestOpened = true;
    boost.missionsDone += 1;
    boost.bonusStars += 5;
    saveBoost();
    confettiExtra(50);
    toast("🎁 +5 αστέρια μπόνους!");
    setTimeout(function () { awardSticker("Αποστολή ημέρας!"); saveBoost(); checkBadges(); saveBoost(); renderCard(); }, 900);
    checkBadges();
    saveBoost();
    renderCard();
  }

  /* ---------- mascot reaction bubble in lessons ---------- */
  function mascotSay(text, excited) {
    var bubble = document.getElementById("boost-mascot");
    if (!bubble) {
      bubble = el("div", "boost-mascot");
      bubble.id = "boost-mascot";
      bubble.appendChild(el("span", "boost-mascot-face", mascotEmoji()));
      bubble.appendChild(el("span", "boost-mascot-text", ""));
      document.body.appendChild(bubble);
    }
    bubble.querySelector(".boost-mascot-face").textContent = mascotEmoji();
    bubble.querySelector(".boost-mascot-text").textContent = text;
    bubble.classList.remove("pop", "wiggle");
    void bubble.offsetWidth;
    bubble.classList.add(excited ? "pop" : "wiggle");
    bubble.classList.add("show");
    clearTimeout(bubble._hideTimer);
    bubble._hideTimer = setTimeout(function () { bubble.classList.remove("show"); }, 2200);
  }
  function comboPill() {
    var pill = document.getElementById("boost-combo");
    if (!pill) {
      var panel = document.getElementById("panel-play");
      if (!panel) return null;
      pill = el("p", "boost-combo");
      pill.id = "boost-combo";
      var score = panel.querySelector(".score");
      if (score && score.nextSibling) panel.insertBefore(pill, score.nextSibling);
      else panel.appendChild(pill);
    }
    return pill;
  }
  function renderCombo() {
    var pill = comboPill();
    if (!pill) return;
    if (combo >= 2) {
      pill.textContent = "🔥 Σερί " + combo + "! Κάθε σωστή δίνει +" + comboBonus(combo) + "⭐";
      pill.classList.add("show");
      pill.classList.remove("pop");
      void pill.offsetWidth;
      pill.classList.add("pop");
    } else {
      pill.classList.remove("show");
    }
  }
  function floatBonus(amount, anchor) {
    if (!anchor) return;
    var rect = anchor.getBoundingClientRect();
    var tag = el("span", "boost-float", "+" + amount + "⭐");
    tag.style.left = (rect.left + rect.width / 2) + "px";
    tag.style.top = (rect.top + 6) + "px";
    document.body.appendChild(tag);
    setTimeout(function () { tag.remove(); }, 1300);
  }

  /* ---------- gameplay tracking (combo, mastery, daily) ---------- */
  function onChoiceTap(button) {
    var box = document.getElementById("choices");
    if (!box || !button.dataset.choice) return;
    var clip = box.dataset.clip || "";
    var isCorrect = button.dataset.choice === box.dataset.answer;
    if (!boost.mastery[clip]) boost.mastery[clip] = { ok: 0, bad: 0 };
    if (isCorrect) {
      gameCorrect += 1;
      if (!wrongThisRound) {
        combo += 1;
        boost.bestCombo = Math.max(boost.bestCombo, combo);
        boost.totalCorrect += 1;
        boost.daily.correct += 1;
        boost.mastery[clip].ok += 1;
        var bonus = comboBonus(combo);
        boost.bonusStars += bonus;
        floatBonus(bonus, button);
        if (combo >= 3) mascotSay("🔥 Σερί " + combo + "! " + PRAISE[Math.floor(Math.random() * PRAISE.length)], true);
        else mascotSay(PRAISE[Math.floor(Math.random() * PRAISE.length)], true);
        if (boost.daily.correct === DAILY_TARGET && !boost.daily.chestOpened) {
          setTimeout(function () { toast("🎁 Η αποστολή έγινε! Το σεντούκι σε περιμένει στον χάρτη!"); }, 800);
        }
      } else {
        mascotSay("⭐ Το βρήκες!", true);
      }
      wrongThisRound = false;
    } else {
      if (!wrongThisRound) gameMistakes += 1;
      wrongThisRound = true;
      combo = 0;
      boost.mastery[clip].bad += 1;
      mascotSay(ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)], false);
    }
    renderCombo();
    checkBadges();
    saveBoost();
  }

  function onCelebrateShown() {
    if (!openNodeId || celebrateCounted) return;
    celebrateCounted = true;
    boost.lessonsDone += 1;
    var kind = openNodeId.split("-")[1];
    if ((kind === "play" || kind === "treasure") && gameMistakes === 0 && gameCorrect >= 3) {
      boost.perfects += 1;
      boost.bonusStars += 3;
      setTimeout(function () {
        toast("💎 Τέλειο παιχνίδι! +3⭐");
        confettiExtra(50);
        awardSticker("Τέλειο παιχνίδι!");
        saveBoost();
        renderCard();
      }, 700);
    }
    checkBadges();
    saveBoost();
  }

  /* ---------- test-out: rocket (whole week) & mini skip (one lesson) ---------- */
  function loadContents() {
    if (contentsCache) return Promise.resolve(contentsCache);
    return fetch(rootUrl() + "index.json").then(function (res) { return res.json(); })
      .then(function (catalog) {
        var contents = {};
        return Promise.all((catalog.weeks || []).map(function (item) {
          return fetch(rootUrl() + item.content).then(function (res) { return res.json(); })
            .then(function (data) { contents[item.week] = data; });
        })).then(function () { contentsCache = contents; return contents; });
      });
  }
  function mergedAudio(contents, throughWeek) {
    var map = {};
    for (var week = 1; week <= throughWeek; week++) {
      var audio = (contents[week] && contents[week].audio) || {};
      Object.keys(audio).forEach(function (key) { map[key] = audio[key]; });
    }
    return map;
  }
  /* One item per clip (some texts share a sound), unmastered items first. */
  function testPool(data) {
    var seen = {};
    var items = [];
    ((data.play && data.play.pool) || []).forEach(function (item) {
      if (seen[item.clip]) return;
      seen[item.clip] = true;
      items.push(item);
    });
    return items.sort(function (a, b) {
      var ma = boost.mastery[a.clip] || { ok: 0, bad: 0 };
      var mb = boost.mastery[b.clip] || { ok: 0, bad: 0 };
      return (ma.ok - ma.bad) - (mb.ok - mb.bad);
    });
  }
  function buildQuestions(items, count) {
    var targets = shuffle(items.slice(0, Math.max(count + 2, count))).slice(0, count);
    if (targets.length < count) targets = shuffle(items).slice(0, count);
    return targets.map(function (target) {
      var distractors = shuffle(items.filter(function (item) {
        return item.clip !== target.clip;
      })).slice(0, 2);
      return { target: target, choices: shuffle([target].concat(distractors)) };
    });
  }

  function startTestOut(week, onlyNodeId) {
    loadContents().then(function (contents) {
      var data = contents[week];
      if (!data) return;
      var audio = mergedAudio(contents, week);
      var items = testPool(data);
      var isRocket = !onlyNodeId;
      var count = isRocket ? ROCKET_QUESTIONS : MINI_QUESTIONS;
      var questions = buildQuestions(items, Math.min(count, items.length));
      runTestOut(week, onlyNodeId, questions, audio);
    }).catch(function () { toast("Δεν φορτώνει. Πάτα ξανά."); });
  }

  function runTestOut(week, onlyNodeId, questions, audio) {
    var isRocket = !onlyNodeId;
    var index = 0;
    var correct = 0;
    var wrongThis = false;
    var player = null;

    var overlay = el("div", "boost-test");
    overlay.id = "boost-test";
    var card = el("div", "boost-test-card");
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    function playTarget(clip) {
      var rel = audio[clip];
      if (!rel) return;
      try {
        if (player) { player.pause(); }
        player = new Audio(rootUrl() + rel);
        player.setAttribute("playsinline", "");
        var pending = player.play();
        if (pending && pending.catch) pending.catch(function () {});
      } catch (err) { /* audio must never block */ }
    }
    function close() { overlay.remove(); }

    function showQuestion() {
      var q = questions[index];
      wrongThis = false;
      card.innerHTML = "";
      card.appendChild(el("p", "boost-test-title",
        (isRocket ? "🚀 Δοκιμασία πυραύλου · Εβδομάδα " + week
                  : "⏩ Το ξέρεις; Δείξε το!")));
      var dots = el("p", "boost-dots");
      questions.forEach(function (_, i) {
        dots.appendChild(el("span", "dot" + (i < index ? " on" : ""), "●"));
      });
      card.appendChild(dots);
      card.appendChild(el("p", "boost-test-mascot", mascotEmoji()));
      var listen = el("button", "boost-test-listen", "🔊 Άκου");
      listen.type = "button";
      listen.addEventListener("click", function () { playTarget(q.target.clip); });
      card.appendChild(listen);
      var status = el("p", "boost-test-status", "");
      card.appendChild(status);
      var choices = el("div", "boost-test-choices");
      q.choices.forEach(function (item) {
        var button = el("button", "boost-test-choice");
        button.type = "button";
        var he = el("span", "he", item.text);
        he.lang = "he"; he.dir = "rtl";
        button.appendChild(he);
        button.addEventListener("click", function () {
          if (item.clip === q.target.clip) {
            button.classList.add("is-yes");
            choices.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            if (!wrongThis) {
              correct += 1;
              boost.totalCorrect += 1;
              boost.daily.correct += 1;
              if (!boost.mastery[q.target.clip]) boost.mastery[q.target.clip] = { ok: 0, bad: 0 };
              boost.mastery[q.target.clip].ok += 1;
            }
            status.textContent = "⭐ " + PRAISE[Math.floor(Math.random() * PRAISE.length)];
            saveBoost();
            setTimeout(function () {
              index += 1;
              if (index >= questions.length) finish();
              else showQuestion();
            }, 1100);
          } else {
            wrongThis = true;
            button.classList.add("is-out");
            button.disabled = true;
            if (!boost.mastery[q.target.clip]) boost.mastery[q.target.clip] = { ok: 0, bad: 0 };
            boost.mastery[q.target.clip].bad += 1;
            status.textContent = "🙂 " + ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)];
            saveBoost();
            setTimeout(function () { playTarget(q.target.clip); }, 500);
          }
        });
        choices.appendChild(button);
      });
      card.appendChild(choices);
      var quit = el("button", "boost-test-quit", "✕ Κλείσε");
      quit.type = "button";
      quit.addEventListener("click", close);
      card.appendChild(quit);
      setTimeout(function () { playTarget(q.target.clip); }, 350);
    }

    function finish() {
      var passed = isRocket ? rocketPassed(correct, questions.length)
                            : correct >= questions.length;
      card.innerHTML = "";
      if (passed) {
        boost.testouts += isRocket ? 1 : 0;
        boost.bonusStars += isRocket ? 5 : 2;
        card.appendChild(el("p", "boost-test-title",
          isRocket ? "🚀 Τα κατάφερες! Η εβδομάδα " + week + " είναι έτοιμη!"
                   : "⏩ Μπράβο! Το ξέρεις ήδη!"));
        card.appendChild(el("p", "boost-test-big", mascotEmoji() + " ⭐⭐⭐"));
        card.appendChild(el("p", null, correct + " / " + questions.length + " σωστές!"));
        var go = el("button", "boost-test-go", "Συνέχεια 🎉");
        go.type = "button";
        go.addEventListener("click", function () {
          var progress = readProgress(profileId);
          progress.nodes = progress.nodes || {};
          if (isRocket) {
            var stars = correct >= questions.length ? 3 : 2;
            KINDS.forEach(function (kind) {
              var id = "w" + week + "-" + kind;
              progress.nodes[id] = Math.max(progress.nodes[id] || 0, stars);
            });
          } else {
            progress.nodes[onlyNodeId] = Math.max(progress.nodes[onlyNodeId] || 0, 3);
          }
          progress.boost = boost;
          rawSetItem("alef-bet-" + profileId, JSON.stringify(progress));
          location.reload();
        });
        card.appendChild(go);
        confettiExtra(60);
        awardSticker(isRocket ? "Πύραυλος!" : "Γρήγορη παράκαμψη!");
        checkBadges();
        saveBoost();
      } else {
        boost.cooldownUntil = boost.lessonsDone + 1;
        card.appendChild(el("p", "boost-test-title", "🌱 Σχεδόν!"));
        card.appendChild(el("p", "boost-test-big", mascotEmoji()));
        card.appendChild(el("p", null,
          correct + " / " + questions.length + " σωστές. Κάνε ένα μάθημα και ξαναδοκίμασε — θα τα καταφέρεις!"));
        var ok = el("button", "boost-test-go", "Εντάξει!");
        ok.type = "button";
        ok.addEventListener("click", function () { close(); renderCard(); });
        card.appendChild(ok);
        saveBoost();
      }
    }
    showQuestion();
  }

  /* "I know this!" mini skip inside listen/read/story lessons */
  function renderSkipButton() {
    var lesson = document.getElementById("lesson");
    var existing = document.getElementById("boost-skip");
    if (!lesson || lesson.hidden || !openNodeId) {
      if (existing) existing.remove();
      return;
    }
    var parts = openNodeId.split("-");
    var week = Number(parts[0].slice(1));
    var kind = parts[1];
    var eligible = (kind === "listen" || kind === "read" || kind === "story") &&
      boost.totalCorrect >= 3 && !inCooldown() &&
      !(readProgress(profileId).nodes || {})[openNodeId];
    if (!eligible) {
      if (existing) existing.remove();
      return;
    }
    if (existing && existing.dataset.node === openNodeId) return;
    if (existing) existing.remove();
    var button = el("button", "boost-skip", "⏩ Το ξέρω ήδη! Δοκιμασία 3 ερωτήσεων");
    button.type = "button";
    button.id = "boost-skip";
    button.dataset.node = openNodeId;
    button.addEventListener("click", function () { startTestOut(week, openNodeId); });
    var finish = document.getElementById("finish");
    if (finish && finish.parentNode) finish.parentNode.insertBefore(button, finish);
    else lesson.appendChild(button);
  }

  /* ---------- wiring ---------- */
  function syncProfile() {
    var id = document.body.dataset.profile;
    if (id && id !== profileId && (id === "rin" || id === "liv")) {
      loadProfile(id);
      combo = 0;
      renderCombo();
    }
    if (profileId) {
      renderCard();
      renderSkipButton();
    }
  }

  function init() {
    document.addEventListener("click", function (event) {
      var node = event.target.closest ? event.target.closest("[data-node]") : null;
      if (node) {
        openNodeId = node.dataset.node;
        celebrateCounted = false;
        gameMistakes = 0;
        gameCorrect = 0;
        combo = 0;
        wrongThisRound = false;
        renderCombo();
        setTimeout(renderSkipButton, 60);
      }
      var choice = event.target.closest ? event.target.closest("#choices .choice") : null;
      if (choice && profileId && !choice.disabled) onChoiceTap(choice);
      if (event.target.closest && event.target.closest("#back, #celebrate-next, #who")) {
        setTimeout(function () { openNodeId = null; syncProfile(); }, 80);
      }
    }, true);

    var celebrate = document.getElementById("celebrate");
    if (celebrate && window.MutationObserver) {
      new MutationObserver(function () {
        if (!celebrate.hidden && profileId) onCelebrateShown();
      }).observe(celebrate, { attributes: true, attributeFilter: ["hidden"] });
    }
    var map = document.getElementById("map");
    if (map && window.MutationObserver) {
      var queued = false;
      new MutationObserver(function () {
        if (queued) return;
        queued = true;
        setTimeout(function () { queued = false; syncProfile(); }, 60);
      }).observe(map, { childList: true });
    }
    setInterval(syncProfile, 700);
    syncProfile();
    document.documentElement.dataset.boost = VERSION;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      comboBonus: comboBonus, rocketPassed: rocketPassed,
      normalizeBoost: normalizeBoost, weekDone: weekDone,
      DAILY_TARGET: DAILY_TARGET, VERSION: VERSION
    };
  }
})();
