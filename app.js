(function () {
  "use strict";

  var WELCOME_PATH = "week1/WELCOME.mp3";

  function rootUrl() {
    var path = location.pathname || "/";
    if (!path.endsWith("/")) {
      if (/\.[a-z0-9]+$/i.test(path)) path = path.replace(/[^/]+$/, "");
      else path += "/";
    }
    return location.origin + path;
  }

  function siteUrl(rel) {
    return rootUrl() + String(rel || "").replace(/^\//, "");
  }
  var WHO_KEY = "alef-bet-who";
  var ROUND_MS = 2000;
  var LESSON_ROUNDS = 5;
  var PROFILES = {
    rin: { name: "Ριν", hello: "Γεια σου Ριν!" },
    liv: { name: "Λιβ", hello: "Γεια σου Λιβ!" }
  };
  var KINDS = [
    { kind: "listen", label: "Άκου", emoji: "👂" },
    { kind: "play", label: "Παίξε", emoji: "🎮" },
    { kind: "read", label: "Διάβασε", emoji: "📖" },
    { kind: "story", label: "Ιστορία", emoji: "🌙" },
    { kind: "treasure", label: "Θησαυρός", emoji: "🏆" }
  ];

  var audioCtx = null;
  var hadGesture = false;
  var htmlAudio = new Map();
  var currentHtml = null;
  var playToken = 0;
  var playingEl = null;
  var activeAudio = {};

  var indexData = null;
  var contents = {};
  var lessons = [];
  var profileId = null;
  var progress = null;
  var openLesson = null;
  var practiceSeen = {};
  var practiceTotal = 0;
  var storyPlayed = false;
  var holdTimer = 0;
  var suppressClick = false;

  var state = {
    phase: "idle",
    rounds: [],
    round: 0,
    stars: 0,
    target: null,
    total: 5,
    timer: 0,
    mistakes: 0,
    lastPraise: "",
    lastTry: "",
    // Retry round: items missed in the main round, replayed at the end.
    missed: [],
    retry: false,
    retryFixed: 0,
    roundMistake: false,
    pool: null,
    choices: 3
  };

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pickDifferent(list, previous) {
    var choice = list[Math.floor(Math.random() * list.length)];
    if (list.length > 1 && choice === previous) return pickDifferent(list, previous);
    return choice;
  }

  function buildRounds(play) {
    var pool = play.pool.map(function (item, index) {
      return { id: String(item.id != null ? item.id : index), text: item.text, clip: item.clip };
    });
    var count = Math.min(play.rounds || LESSON_ROUNDS, pool.length);
    var choiceCount = play.choices || 3;
    return shuffle(pool).slice(0, count).map(function (target) {
      var used = {};
      used[target.clip] = true;
      var distractors = [];
      shuffle(pool).forEach(function (item) {
        if (distractors.length >= choiceCount - 1) return;
        if (item.id === target.id) return;
        if (used[item.clip]) return;
        used[item.clip] = true;
        distractors.push(item);
      });
      return { target: target, choices: shuffle([target].concat(distractors)) };
    });
  }

  // Build a short retry round from the items the child missed, with
  // distractors drawn from the full pool (same shape as buildRounds).
  function buildRetryRounds(missed, pool, choiceCount) {
    var items = (pool || []).map(function (item, index) {
      return { id: String(item.id != null ? item.id : index), text: item.text, clip: item.clip };
    });
    return shuffle(missed.slice()).map(function (target) {
      var used = {};
      used[target.clip] = true;
      var distractors = [];
      shuffle(items).forEach(function (item) {
        if (distractors.length >= (choiceCount || 3) - 1) return;
        if (item.id === target.id) return;
        if (used[item.clip]) return;
        used[item.clip] = true;
        distractors.push(item);
      });
      return { target: target, choices: shuffle([target].concat(distractors)) };
    });
  }

  function todayKey(date) {
    var dt = date || new Date();
    var month = String(dt.getMonth() + 1);
    var day = String(dt.getDate());
    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;
    return dt.getFullYear() + "-" + month + "-" + day;
  }

  function emptyProgress() {
    return { nodes: {}, streak: { count: 0, lastDate: "" }, unlockAll: false };
  }

  function loadProgress(id) {
    try {
      var raw = localStorage.getItem("alef-bet-" + id);
      if (!raw) return emptyProgress();
      var data = JSON.parse(raw);
      data.nodes = data.nodes || {};
      data.streak = data.streak || { count: 0, lastDate: "" };
      data.unlockAll = !!data.unlockAll;
      return data;
    } catch (err) {
      return emptyProgress();
    }
  }

  function saveProgress() {
    if (!profileId) return;
    try { localStorage.setItem("alef-bet-" + profileId, JSON.stringify(progress)); } catch (err) { /* private mode */ }
  }

  function visibleStreak() {
    var last = progress.streak.lastDate;
    if (!last) return 0;
    if (last === todayKey()) return progress.streak.count || 0;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    if (last === todayKey(y)) return progress.streak.count || 0;
    return 0;
  }

  function starTotal() {
    var sum = 0;
    Object.keys(progress.nodes).forEach(function (key) { sum += progress.nodes[key] || 0; });
    return sum;
  }

  function bumpStreak() {
    var today = todayKey();
    var last = progress.streak.lastDate;
    if (last === today) return;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    progress.streak.count = last === todayKey(y) ? (progress.streak.count || 0) + 1 : 1;
    progress.streak.lastDate = today;
  }

  function currentLessonId() {
    for (var i = 0; i < lessons.length; i++) {
      if (!progress.nodes[lessons[i].id]) return lessons[i].id;
    }
    return null;
  }

  function lessonState(lesson) {
    if (progress.nodes[lesson.id]) return "done";
    if (lesson.id === currentLessonId()) return "current";
    if (progress.unlockAll) return "open";
    return "locked";
  }

  function heSpan(text, className) {
    var span = document.createElement("span");
    span.className = className || "he";
    span.lang = "he";
    span.dir = "rtl";
    span.textContent = text;
    return span;
  }

  function makeSoundButton(text, clip, className, pid) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.clip = clip;
    if (pid) button.dataset.pid = pid;
    button.appendChild(heSpan(text));
    return button;
  }

  function heading(emoji, label) {
    var h = document.createElement("h2");
    h.className = "section-title";
    var icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = emoji + " ";
    h.appendChild(icon);
    h.appendChild(document.createTextNode(label));
    return h;
  }

  function grid(className) {
    var el = document.createElement("div");
    el.className = className;
    return el;
  }

  function weekData(week) {
    return contents[week];
  }

  function renderListen(data, onlyNew) {
    var root = document.getElementById("listen-root");
    root.innerHTML = "";
    practiceSeen = {};
    var n = 0;
    root.appendChild(heading("🔤", "Τα γράμματα"));
    var letters = grid("grid letters");
    (data.letters || []).forEach(function (letter) {
      n += 1;
      letters.appendChild(makeSoundButton(letter.text, letter.clip, "he-btn", "l" + n));
    });
    root.appendChild(letters);
    if (data.vowels && data.vowels.length) {
      root.appendChild(heading("✨", "Τα σημάδια"));
      var vowels = grid("grid letters");
      data.vowels.forEach(function (vowel) {
        n += 1;
        vowels.appendChild(makeSoundButton(vowel.text, vowel.clip, "he-btn", "v" + n));
      });
      root.appendChild(vowels);
    }
    var syllables = (data.listen.syllables || []).filter(function (item) {
      return !onlyNew || item.group !== "review";
    });
    if (syllables.length) {
      root.appendChild(heading("✨", onlyNew ? "Καινούριες" : "Οι συλλαβές"));
      var box = grid("grid syllables");
      syllables.forEach(function (item) {
        n += 1;
        var button = makeSoundButton(item.text, item.clip, "he-btn", "s" + n);
        button.dataset.sound = item.clip;
        box.appendChild(button);
      });
      root.appendChild(box);
    }
    practiceTotal = n;
  }

  function renderRead(data) {
    var words = document.getElementById("words");
    words.innerHTML = "";
    practiceSeen = {};
    (data.read || []).forEach(function (item, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "word-card" + (item.sentence ? " sentence" : "");
      button.dataset.clip = item.clip;
      button.dataset.pid = "r" + index;
      var emoji = document.createElement("span");
      emoji.className = "emoji";
      emoji.setAttribute("aria-hidden", "true");
      emoji.textContent = item.emoji || "";
      var speaker = document.createElement("span");
      speaker.className = "speaker";
      speaker.setAttribute("aria-hidden", "true");
      speaker.textContent = "\uD83D\uDD0A";
      button.appendChild(emoji);
      button.appendChild(heSpan(item.text));
      button.appendChild(speaker);
      words.appendChild(button);
    });
    practiceTotal = (data.read || []).length;
  }

  function renderStory(data) {
    var story = data.story || { words: [] };
    var button = document.getElementById("story");
    if (story.clip) button.dataset.clip = story.clip;
    var box = document.getElementById("story-words");
    box.innerHTML = "";
    practiceSeen = {};
    storyPlayed = false;
    (story.words || []).forEach(function (item, index) {
      box.appendChild(makeSoundButton(item.text, item.clip, "story-word he-btn", "w" + index));
    });
    practiceTotal = (story.words || []).length;
  }

  function renderJumps() {
    var box = document.getElementById("week-jumps");
    box.innerHTML = "";
    (indexData.weeks || []).forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = "Εβδομάδα " + item.week;
      button.addEventListener("click", function () {
        var banner = document.getElementById("banner-" + item.week);
        if (banner) banner.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      box.appendChild(button);
    });
  }

  function renderMap() {
    var map = document.getElementById("map");
    map.innerHTML = "";
    var spine = document.createElement("div");
    spine.className = "spine";
    map.appendChild(spine);
    var byWeek = {};
    lessons.forEach(function (lesson) {
      if (!byWeek[lesson.week]) byWeek[lesson.week] = [];
      byWeek[lesson.week].push(lesson);
    });
    (indexData.weeks || []).forEach(function (meta) {
      var data = contents[meta.week];
      var banner = document.createElement("h2");
      banner.className = "week-banner banner-" + ((meta.week - 1) % 5 + 1);
      banner.id = "banner-" + meta.week;
      banner.appendChild(document.createTextNode("Εβδομάδα " + meta.week + " · "));
      var letters = (data.letters || []).map(function (letter) { return letter.text; }).join(" ");
      banner.appendChild(heSpan(letters, "he banner-he"));
      map.appendChild(banner);
      (byWeek[meta.week] || []).forEach(function (lesson, index) {
        var mode = lessonState(lesson);
        var row = document.createElement("div");
        row.className = "node-row " + (lesson.kind === "treasure" ? "center" : (index % 2 === 0 ? "left" : "right"));
        var button = document.createElement("button");
        button.type = "button";
        button.className = "node " + mode + (lesson.kind === "treasure" ? " treasure" : "");
        button.dataset.node = lesson.id;
        var emoji = document.createElement("span");
        emoji.className = "node-emoji";
        emoji.setAttribute("aria-hidden", "true");
        emoji.textContent = mode === "locked" ? "🔒" : lesson.emoji;
        var label = document.createElement("span");
        label.className = "node-label";
        label.textContent = lesson.label;
        button.appendChild(emoji);
        button.appendChild(label);
        if (mode === "done") {
          var check = document.createElement("span");
          check.className = "node-check";
          check.textContent = "✓";
          button.appendChild(check);
          var stars = document.createElement("span");
          stars.className = "node-stars";
          stars.textContent = "⭐".repeat(progress.nodes[lesson.id] || 0);
          button.appendChild(stars);
        }
        var stateWord = mode === "locked" ? "κλειστό" : (mode === "done" ? "έτοιμο" : "τώρα");
        button.setAttribute("aria-label", lesson.label + ", " + stateWord);
        row.appendChild(button);
        map.appendChild(row);
      });
    });
    document.getElementById("star-total").textContent = String(starTotal());
    document.getElementById("streak-count").textContent = String(visibleStreak());
    document.getElementById("who").textContent = PROFILES[profileId].name;
    document.getElementById("hello").textContent = PROFILES[profileId].hello;
    document.getElementById("unlock-all").checked = !!progress.unlockAll;
  }

  function ensureContext() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (err) { audioCtx = null; }
    return audioCtx;
  }

  function unlock() {
    hadGesture = true;
    try {
      var ctx = ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        var pending = ctx.resume();
        if (pending && pending.catch) pending.catch(function () {});
      }
      var silence = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      var src = ctx.createBufferSource();
      src.buffer = silence;
      src.connect(ctx.destination);
      src.start(0);
    } catch (err) { /* audio must never block a tap */ }
  }

  function rememberAudio(path) {
    try {
      var url = /^https?:/i.test(path) ? path : siteUrl(path);
      if (htmlAudio.has(url)) return htmlAudio.get(url);
      var audio = new Audio();
      audio.preload = "none";
      audio.setAttribute("playsinline", "");
      audio.src = url;
      htmlAudio.set(url, audio);
      return audio;
    } catch (err) {
      return null;
    }
  }

  function preloadPaths(paths) {
    var keep = {};
    keep[WELCOME_PATH] = true;
    paths.forEach(function (path) { if (path) keep[path] = true; });
    Object.keys(keep).forEach(function (path) { rememberAudio(path); });
    Array.from(htmlAudio.keys()).forEach(function (path) {
      if (keep[path] || htmlAudio.get(path) === currentHtml) return;
      var audio = htmlAudio.get(path);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      htmlAudio.delete(path);
    });
  }

  function pathFor(clip) {
    if (clip === "WELCOME") return siteUrl(WELCOME_PATH);
    var rel = activeAudio[clip];
    return rel ? siteUrl(rel) : null;
  }

  function clearPlaying() {
    if (playingEl) {
      playingEl.classList.remove("is-playing");
      playingEl = null;
    }
  }

  function stopCurrent() {
    playToken += 1;
    clearPlaying();
    if (currentHtml) {
      currentHtml.onended = null;
      currentHtml.pause();
      try { currentHtml.currentTime = 0; } catch (err) { /* not seekable yet */ }
      currentHtml = null;
    }
  }

  // onDone runs only if this clip plays to the end (a new clip cancels it).
  function playClip(clip, el, onDone) {
    hadGesture = true;
    try { unlock(); } catch (err) { /* ignore */ }
    if (!hadGesture) return;
    var path = pathFor(clip);
    if (!path) return;
    stopCurrent();
    var token = playToken;
    if (el) {
      playingEl = el;
      el.classList.add("is-playing");
      if (el.dataset.pid) practiceSeen[el.dataset.pid] = true;
      if (openLesson && openLesson.kind === "story" && clip === (weekData(openLesson.week).story || {}).clip) {
        storyPlayed = true;
      }
    }
    var media = rememberAudio(path);
    currentHtml = media;
    media.onended = function () {
      if (token !== playToken) return;
      clearPlaying();
      if (onDone) onDone();
    };
    try { media.currentTime = 0; } catch (err) { /* starts at 0 */ }
    var pending = media.play();
    if (pending && pending.catch) pending.catch(function () { if (token === playToken) clearPlaying(); });
  }

  function setStatus(text) {
    document.getElementById("status").textContent = text;
  }

  function renderScore() {
    document.getElementById("stars").textContent = "⭐ " + state.stars;
    document.getElementById("round").hidden = false;
    document.getElementById("round").textContent = (state.round + 1) + " / " + state.total;
  }

  function showRound(autoplay) {
    var round = state.rounds[state.round];
    state.phase = "ask";
    state.target = round.target;
    state.roundMistake = false;
    var box = document.getElementById("choices");
    var replay = document.getElementById("replay");
    box.hidden = false;
    box.innerHTML = "";
    replay.hidden = false;
    replay.disabled = false;
    replay.dataset.clip = round.target.clip;
    renderScore();
    setStatus("");
    box.dataset.answer = round.target.id;
    box.dataset.clip = round.target.clip;
    round.choices.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.dataset.choice = item.id;
      button.dataset.sound = item.clip;
      button.appendChild(heSpan(item.text));
      box.appendChild(button);
    });
    if (autoplay) playClip(round.target.clip, replay);
  }

  function clearTimer() {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = 0;
    }
  }

  function starsFromMistakes(mistakes) {
    if (mistakes <= 0) return 3;
    if (mistakes <= 2) return 2;
    return 1;
  }

  function advance(autoplay) {
    clearTimer();
    state.round += 1;
    if (state.round >= state.rounds.length) {
      // Main round done and something was missed: replay only the missed
      // items instead of going straight to the stars. The original misses
      // still count in state.mistakes, so the stars do not change.
      if (!state.retry && state.missed.length) {
        state.retry = true;
        state.retryFixed = 0;
        state.rounds = buildRetryRounds(state.missed, state.pool, state.choices);
        state.total = state.rounds.length;
        state.round = 0;
        showRound(autoplay);
        setStatus("🔁 Πάμε ξανά αυτά που χάσαμε!");
        return;
      }
      celebrate(starsFromMistakes(state.mistakes));
    }
    else showRound(autoplay);
  }

  function startGame(playSpec, readyRounds) {
    clearTimer();
    stopCurrent();
    state.mistakes = 0;
    state.stars = 0;
    state.round = 0;
    state.missed = [];
    state.retry = false;
    state.retryFixed = 0;
    state.roundMistake = false;
    state.pool = playSpec.pool || null;
    state.choices = playSpec.choices || 3;
    state.rounds = readyRounds || buildRounds(playSpec);
    state.total = state.rounds.length;
    state.phase = "ask";
    showRound(true);
  }

  function feedbackClips(week) {
    var data = weekData(week);
    var list = []
      .concat((data.feedback && data.feedback.praise) || [])
      .concat((data.feedback && data.feedback.try_again) || [])
      .concat([data.feedback && data.feedback.done]);
    return list.filter(Boolean);
  }

  function mergedAudio(throughWeek) {
    var map = {};
    for (var week = 1; week <= throughWeek; week++) {
      var audio = (contents[week] && contents[week].audio) || {};
      Object.keys(audio).forEach(function (key) { map[key] = audio[key]; });
    }
    return map;
  }

  function pathsForClips(clips) {
    return clips.map(function (clip) { return activeAudio[clip]; }).filter(Boolean);
  }

  function showPanel(kind) {
    ["listen", "play", "read", "story"].forEach(function (name) {
      var panel = document.getElementById("panel-" + name);
      var on = (kind === "treasure" ? "play" : kind) === name;
      panel.hidden = !on;
    });
    document.getElementById("finish").hidden = kind === "play" || kind === "treasure";
  }

  function openNode(lesson) {
    var mode = lessonState(lesson);
    if (mode === "locked") return;
    openLesson = lesson;
    practiceSeen = {};
    storyPlayed = false;
    var data = weekData(lesson.week);
    activeAudio = lesson.kind === "treasure" ? mergedAudio(lesson.week) : (data.audio || {});
    document.getElementById("dad-panel").hidden = true;
    document.getElementById("map-wrap").hidden = true;
    document.getElementById("lesson").hidden = false;
    document.getElementById("celebrate").hidden = true;
    document.getElementById("lesson-heading").textContent = lesson.label;
    var playTitle = document.querySelector("#panel-play .section-title");
    if (playTitle && playTitle.lastChild) {
      playTitle.lastChild.textContent = lesson.kind === "treasure" ? " Θησαυρός" : " Άκου και διάλεξε";
    }
    showPanel(lesson.kind);
    window.scrollTo(0, 0);
    if (lesson.kind === "listen") {
      renderListen(data, true);
      preloadPaths(pathsForClips((data.letters || []).map(function (item) { return item.clip; })
        .concat((data.vowels || []).map(function (item) { return item.clip; }))
        .concat((data.listen.syllables || []).filter(function (item) { return item.group !== "review"; }).map(function (item) { return item.clip; }))
        .concat(feedbackClips(lesson.week))));
    } else if (lesson.kind === "read") {
      renderRead(data);
      preloadPaths(pathsForClips((data.read || []).map(function (item) { return item.clip; }).concat(feedbackClips(lesson.week))));
    } else if (lesson.kind === "story") {
      renderStory(data);
      preloadPaths(pathsForClips([data.story.clip].concat((data.story.words || []).map(function (item) { return item.clip; })).concat(feedbackClips(lesson.week))));
    } else if (lesson.kind === "play") {
      preloadPaths(pathsForClips(data.play.pool.map(function (item) { return item.clip; }).concat(feedbackClips(lesson.week))));
      startGame({ pool: data.play.pool, rounds: Math.min(LESSON_ROUNDS, data.play.pool.length), choices: data.play.choices || 3 });
    } else {
      var pool = [];
      for (var week = 1; week <= lesson.week; week++) {
        (contents[week].play.pool || []).forEach(function (item, index) {
          pool.push({ text: item.text, clip: item.clip, id: week + "-" + index });
        });
      }
      var spec = { pool: pool, rounds: Math.min(LESSON_ROUNDS, pool.length), choices: 3 };
      var rounds = buildRounds(spec);
      var clips = [];
      rounds.forEach(function (round) {
        clips.push(round.target.clip);
        round.choices.forEach(function (item) { clips.push(item.clip); });
      });
      preloadPaths(pathsForClips(clips.concat(feedbackClips(lesson.week))));
      startGame(spec, rounds);
    }
  }

  function closeLesson() {
    clearTimer();
    stopCurrent();
    openLesson = null;
    state.phase = "idle";
    document.getElementById("lesson").hidden = true;
    document.getElementById("map-wrap").hidden = false;
    document.getElementById("celebrate").hidden = true;
    renderMap();
    var current = document.querySelector(".node.current");
    if (current) current.scrollIntoView({ block: "center" });
  }

  function celebrate(stars) {
    if (!openLesson) return;
    clearTimer();
    state.phase = "end";
    var earned = Math.max(1, Math.min(3, stars));
    var prev = progress.nodes[openLesson.id] || 0;
    progress.nodes[openLesson.id] = Math.max(prev, earned);
    bumpStreak();
    saveProgress();
    var title = earned >= 3 ? "Τέλεια!" : (earned === 2 ? "Πολύ καλά!" : "Μπράβο!");
    document.getElementById("celebrate-title").textContent = title;
    var marks = "";
    for (var i = 1; i <= 3; i++) marks += i <= earned ? "⭐" : "☆";
    document.getElementById("celebrate-stars").textContent = marks;
    document.getElementById("celebrate").hidden = false;
    confettiBurst();
    var done = weekData(openLesson.week).feedback && weekData(openLesson.week).feedback.done;
    if (done) playClip(done, null);
  }

  function confettiBurst() {
    var box = document.getElementById("confetti");
    if (!box) return;
    var colors = ["#e15d3a", "#1f8a84", "#f4c95d", "#7a4ea3", "#2f9e62", "#f28c28"];
    box.innerHTML = "";
    for (var i = 0; i < 36; i++) {
      var piece = document.createElement("span");
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.45) + "s";
      piece.style.transform = "rotate(" + Math.floor(Math.random() * 360) + "deg)";
      box.appendChild(piece);
    }
    setTimeout(function () { box.innerHTML = ""; }, 3400);
  }

  function heardCount() {
    return Object.keys(practiceSeen).length;
  }

  function finishLesson() {
    if (!openLesson) return;
    var stars = 1;
    if (openLesson.kind === "listen" || openLesson.kind === "read") {
      var heard = heardCount();
      if (practiceTotal > 0 && heard >= practiceTotal) stars = 3;
      else if (practiceTotal > 0 && heard * 2 >= practiceTotal) stars = 2;
      else stars = 1;
    } else if (openLesson.kind === "story") {
      var words = heardCount();
      if (storyPlayed && words >= practiceTotal) stars = 3;
      else if (storyPlayed || (practiceTotal > 0 && words >= practiceTotal)) stars = 2;
      else stars = 1;
    }
    celebrate(stars);
  }

  function onCorrect(button) {
    state.phase = "locked";
    state.stars += 1;
    if (state.retry && !state.roundMistake) state.retryFixed += 1;
    button.classList.add("is-yes");
    document.querySelectorAll("#choices .choice").forEach(function (choice) { choice.disabled = true; });
    document.getElementById("replay").disabled = true;
    renderScore();
    setStatus(state.retry ? "⭐ Μπράβο! 🔁 " + state.retryFixed + "/" + state.total : "⭐ Μπράβο!");
    var praise = (weekData(openLesson.week).feedback && weekData(openLesson.week).feedback.praise) || [];
    if (praise.length) {
      var clip = pickDifferent(praise, state.lastPraise);
      state.lastPraise = clip;
      playClip(clip, null);
    }
    state.timer = setTimeout(function () {
      if (state.phase !== "locked") return;
      advance(true);
    }, ROUND_MS);
  }

  function onWrong(button) {
    state.mistakes += 1;
    state.roundMistake = true;
    // Remember the missed item (once) for the retry round at the end.
    if (state.target) {
      var already = false;
      state.missed.forEach(function (item) { if (item.id === state.target.id) already = true; });
      if (!already) state.missed.push(state.target);
    }
    button.classList.add("is-out");
    button.disabled = true;
    setStatus("🙂 Δοκίμασε ξανά");
    var again = (weekData(openLesson.week).feedback && weekData(openLesson.week).feedback.try_again) || [];
    var replay = document.getElementById("replay");
    // After the "try again" sound, replay the correct sound so the child
    // hears the right answer before moving on. If the child taps another
    // choice first, the new clip cancels this replay (playToken guard).
    if (again.length) {
      var clip = pickDifferent(again, state.lastTry);
      state.lastTry = clip;
      playClip(clip, null, function () {
        if (state.phase !== "ask" || !state.target) return;
        playClip(state.target.clip, replay);
      });
    } else if (state.target) {
      playClip(state.target.clip, replay);
    }
  }

  function buildLessons() {
    lessons = [];
    (indexData.weeks || []).forEach(function (meta) {
      KINDS.forEach(function (kind) {
        lessons.push({
          id: "w" + meta.week + "-" + kind.kind,
          week: meta.week,
          kind: kind.kind,
          label: kind.label,
          emoji: kind.emoji
        });
      });
    });
  }

  function enterProfile(id) {
    if (!PROFILES[id]) return;
    profileId = id;
    document.body.dataset.profile = id;
    try { localStorage.setItem(WHO_KEY, id); } catch (err) { /* private mode */ }
    progress = loadProgress(id);
    document.getElementById("chooser").hidden = true;
    document.getElementById("shell").hidden = false;
    document.getElementById("dad-panel").hidden = true;
    document.getElementById("who").textContent = PROFILES[id].name;
    document.getElementById("hello").textContent = PROFILES[id].hello;
    if (!indexData || !lessons.length) return;
    try { closeLesson(); } catch (err) { /* map renders again when content arrives */ }
  }

  function chooseProfile(id) {
    if (!id) return;
    try { enterProfile(id); } catch (err) { /* never let audio or storage block the map */ }
  }

  function showChooser() {
    stopCurrent();
    document.getElementById("chooser").hidden = false;
    document.getElementById("shell").hidden = true;
    document.getElementById("celebrate").hidden = true;
  }

  function boot() {
    document.body.addEventListener("click", function (event) {
      var button = event.target.closest("[data-clip]");
      if (!button || button.disabled) return;
      try { unlock(); } catch (err) { /* ignore */ }
      try { playClip(button.dataset.clip, button); } catch (err) { /* ignore */ }
    });

    document.getElementById("choices").addEventListener("click", function (event) {
      var button = event.target.closest("[data-choice]");
      if (!button || state.phase !== "ask" || button.disabled || !openLesson) return;
      unlock();
      if (button.dataset.choice === state.target.id) onCorrect(button);
      else onWrong(button);
    });

    document.getElementById("finish").addEventListener("click", function () {
      unlock();
      finishLesson();
    });

    document.getElementById("back").addEventListener("click", function () {
      closeLesson();
    });

    document.getElementById("celebrate-next").addEventListener("click", function () {
      closeLesson();
    });

    function onProfileTap(event) {
      var button = event.target.closest("[data-profile]");
      if (!button) return;
      chooseProfile(button.getAttribute("data-profile"));
    }
    document.getElementById("chooser").addEventListener("pointerup", onProfileTap);
    document.getElementById("chooser").addEventListener("click", onProfileTap);

    document.getElementById("who").addEventListener("click", function () {
      showChooser();
    });

    document.getElementById("dad").addEventListener("click", function () {
      var panel = document.getElementById("dad-panel");
      panel.hidden = !panel.hidden;
    });

    document.getElementById("unlock-all").addEventListener("change", function (event) {
      progress.unlockAll = !!event.target.checked;
      saveProgress();
      renderMap();
    });

    document.getElementById("map").addEventListener("click", function (event) {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      var button = event.target.closest("[data-node]");
      if (!button) return;
      var lesson = lessons.filter(function (item) { return item.id === button.dataset.node; })[0];
      if (!lesson || lessonState(lesson) === "locked") return;
      unlock();
      openNode(lesson);
    });

    document.getElementById("map").addEventListener("pointerdown", function (event) {
      var button = event.target.closest("[data-node]");
      if (!button) return;
      var lesson = lessons.filter(function (item) { return item.id === button.dataset.node; })[0];
      if (!lesson || lessonState(lesson) !== "locked") return;
      holdTimer = setTimeout(function () {
        suppressClick = true;
        progress.unlockAll = true;
        saveProgress();
        unlock();
        openNode(lesson);
      }, 700);
    });

    function cancelHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = 0;
      }
    }
    document.getElementById("map").addEventListener("pointerup", cancelHold);
    document.getElementById("map").addEventListener("pointercancel", cancelHold);
    document.getElementById("map").addEventListener("pointerleave", cancelHold);

    document.getElementById("load-error").addEventListener("click", bootData);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) return;
      clearTimer();
      stopCurrent();
      if (state.phase === "locked") advance(false);
    });

    bootData();
  }

  function bootData() {
    document.getElementById("load-error").hidden = true;
    fetch(siteUrl("index.json")).then(function (res) {
      if (!res.ok) throw new Error("index");
      return res.json();
    }).then(function (catalog) {
      indexData = catalog;
      return Promise.all((catalog.weeks || []).map(function (item) {
        return fetch(siteUrl(item.content)).then(function (res) {
          if (!res.ok) throw new Error("week");
          return res.json();
        }).then(function (data) {
          contents[item.week] = data;
        });
      }));
    }).then(function () {
      buildLessons();
      renderJumps();
      var saved = null;
      try { saved = localStorage.getItem(WHO_KEY); } catch (err) { saved = null; }
      if (profileId && PROFILES[profileId]) chooseProfile(profileId);
      else if (saved && PROFILES[saved]) chooseProfile(saved);
      else showChooser();
    }).catch(function () {
      document.getElementById("load-error").hidden = false;
    });
  }

  boot();
})();
