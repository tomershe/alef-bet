(function () {
  "use strict";

  var DAGESH = "\u05BC";
  var KAMATZ = "\u05B8";
  var PATACH = "\u05B7";
  var ALEF = "\u05D0";
  var BET = "\u05D1";
  var MEM = "\u05DE";
  var LAMED = "\u05DC";
  var TAV = "\u05EA";

  var CLIPS = [
    "WELCOME", "STORY",
    "L_alef", "L_bet", "L_mem", "L_lamed", "L_tav",
    "S_a", "S_ba", "S_ma", "S_la", "S_ta",
    "W_aba", "W_bat", "W_male", "W_sent",
    "P1", "P2", "P3", "T1", "T2", "DONE"
  ];

  var LETTERS = [
    { id: "alef", text: ALEF, clip: "L_alef" },
    { id: "bet", text: BET + DAGESH, clip: "L_bet" },
    { id: "mem", text: MEM, clip: "L_mem" },
    { id: "lamed", text: LAMED, clip: "L_lamed" },
    { id: "tav", text: TAV + DAGESH, clip: "L_tav" }
  ];

  // Kamatz and patach share a clip: both "a" sounds use S_a, and so on.
  var SYLLABLES = [
    { id: "alef-kamatz", cons: "alef", vowel: "kamatz", text: ALEF + KAMATZ, clip: "S_a" },
    { id: "alef-patach", cons: "alef", vowel: "patach", text: ALEF + PATACH, clip: "S_a" },
    { id: "bet-kamatz", cons: "bet", vowel: "kamatz", text: BET + KAMATZ + DAGESH, clip: "S_ba" },
    { id: "bet-patach", cons: "bet", vowel: "patach", text: BET + PATACH + DAGESH, clip: "S_ba" },
    { id: "mem-kamatz", cons: "mem", vowel: "kamatz", text: MEM + KAMATZ, clip: "S_ma" },
    { id: "mem-patach", cons: "mem", vowel: "patach", text: MEM + PATACH, clip: "S_ma" },
    { id: "lamed-kamatz", cons: "lamed", vowel: "kamatz", text: LAMED + KAMATZ, clip: "S_la" },
    { id: "lamed-patach", cons: "lamed", vowel: "patach", text: LAMED + PATACH, clip: "S_la" },
    { id: "tav-kamatz", cons: "tav", vowel: "kamatz", text: TAV + KAMATZ + DAGESH, clip: "S_ta" },
    { id: "tav-patach", cons: "tav", vowel: "patach", text: TAV + PATACH + DAGESH, clip: "S_ta" }
  ];

  // Week-1 spelling for "full" uses only kamatz, as specified for the screen.
  var MALE = MEM + KAMATZ + LAMED + ALEF + KAMATZ;
  var ABA = ALEF + PATACH + BET + KAMATZ + DAGESH + ALEF;
  var BAT = BET + PATACH + DAGESH + TAV;
  var BA = BET + KAMATZ + DAGESH + ALEF;
  var SENTENCE = ABA + " " + BA + "!";

  var WORDS = [
    { emoji: "\uD83D\uDC68", text: ABA, clip: "W_aba", sentence: false },
    { emoji: "\uD83D\uDC67", text: BAT, clip: "W_bat", sentence: false },
    { emoji: "\uD83E\uDD5B", text: MALE, clip: "W_male", sentence: false },
    { emoji: "\uD83D\uDCAC", text: SENTENCE, clip: "W_sent", sentence: true }
  ];

  // בָּא has no clip of its own. S_ba is the same "ba" sound.
  var STORY_WORDS = [
    { text: ABA, clip: "W_aba" },
    { text: BA, clip: "S_ba" },
    { text: BAT, clip: "W_bat" },
    { text: MALE, clip: "W_male" }
  ];

  var PRAISE = ["P1", "P2", "P3"];
  var TRY_AGAIN = ["T1", "T2"];
  var ROUND_MS = 2000;
  var TABS = ["listen", "play", "read", "story"];

  var audioCtx = null;
  var hadGesture = false;
  var htmlAudio = new Map();
  var currentHtml = null;
  var playToken = 0;
  var playingEl = null;

  var state = {
    tab: null,
    started: false,
    phase: "idle",
    rounds: [],
    round: 0,
    stars: 0,
    target: null,
    timer: 0,
    lastPraise: "",
    lastTry: ""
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
    if (list.length > 1 && choice === previous) {
      return pickDifferent(list, previous);
    }
    return choice;
  }

  function heSpan(text) {
    var span = document.createElement("span");
    span.className = "he";
    span.lang = "he";
    span.dir = "rtl";
    span.textContent = text;
    return span;
  }

  function makeSoundButton(text, clip, className) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.clip = clip;
    button.appendChild(heSpan(text));
    return button;
  }

  function renderBoard() {
    var letters = document.getElementById("letters");
    var syllables = document.getElementById("syllables");
    var words = document.getElementById("words");
    var storyWords = document.getElementById("story-words");

    LETTERS.forEach(function (item) {
      letters.appendChild(makeSoundButton(item.text, item.clip, "he-btn"));
    });
    SYLLABLES.forEach(function (item) {
      var button = makeSoundButton(item.text, item.clip, "he-btn");
      button.dataset.cons = item.cons;
      button.dataset.vowel = item.vowel;
      syllables.appendChild(button);
    });
    WORDS.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "word-card" + (item.sentence ? " sentence" : "");
      button.dataset.clip = item.clip;
      var emoji = document.createElement("span");
      emoji.className = "emoji";
      emoji.setAttribute("aria-hidden", "true");
      emoji.textContent = item.emoji;
      var speaker = document.createElement("span");
      speaker.className = "speaker";
      speaker.setAttribute("aria-hidden", "true");
      speaker.textContent = "\uD83D\uDD0A";
      button.appendChild(emoji);
      button.appendChild(heSpan(item.text));
      button.appendChild(speaker);
      words.appendChild(button);
    });
    STORY_WORDS.forEach(function (item) {
      storyWords.appendChild(makeSoundButton(item.text, item.clip, "story-word he-btn"));
    });
  }

  function ensureContext() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
    } catch (err) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function unlock() {
    hadGesture = true;
    var ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    try {
      var silence = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      var src = ctx.createBufferSource();
      src.buffer = silence;
      src.connect(ctx.destination);
      src.start(0);
    } catch (err) {
      /* The silent buffer only unlocks iOS audio. Clips play through HTML audio. */
    }
  }

  function preload() {
    CLIPS.forEach(function (key) {
      var audio = new Audio("audio/" + key + ".mp3");
      audio.preload = "auto";
      audio.playsInline = true;
      audio.setAttribute("playsinline", "");
      htmlAudio.set(key, audio);
      audio.load();
    });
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

  function play(key, el) {
    if (!hadGesture) return;
    stopCurrent();
    var token = playToken;
    if (el) {
      playingEl = el;
      el.classList.add("is-playing");
    }
    var media = htmlAudio.get(key);
    if (!media) return;
    currentHtml = media;
    media.onended = function () {
      if (token !== playToken) return;
      clearPlaying();
    };
    try { media.currentTime = 0; } catch (err) { /* starts at 0 anyway */ }
    var pending = media.play();
    if (pending && pending.catch) {
      pending.catch(function () {
        if (token === playToken) clearPlaying();
      });
    }
  }

  function setStatus(text) {
    document.getElementById("status").textContent = text;
  }

  function renderScore() {
    document.getElementById("stars").textContent = "⭐ " + state.stars;
    document.getElementById("round").textContent = (state.round + 1) + " / 10";
    document.getElementById("round").hidden = false;
  }

  function makeChoices(target) {
    var pool = SYLLABLES.filter(function (item) {
      return item.vowel === target.vowel && item.cons !== target.cons;
    });
    return shuffle([target].concat(shuffle(pool).slice(0, 2)));
  }

  function showRound(autoplay) {
    state.phase = "ask";
    state.target = state.rounds[state.round];
    var box = document.getElementById("choices");
    var replay = document.getElementById("replay");
    var end = document.getElementById("end");
    box.hidden = false;
    box.innerHTML = "";
    end.hidden = true;
    replay.hidden = false;
    replay.disabled = false;
    replay.dataset.clip = state.target.clip;
    renderScore();
    setStatus("");
    box.dataset.answer = state.target.id;
    box.dataset.cons = state.target.cons;
    box.dataset.vowel = state.target.vowel;
    box.dataset.clip = state.target.clip;
    makeChoices(state.target).forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.dataset.choice = item.id;
      button.dataset.cons = item.cons;
      button.dataset.vowel = item.vowel;
      button.appendChild(heSpan(item.text));
      box.appendChild(button);
    });
    if (autoplay) play(state.target.clip, replay);
  }

  function showEnd(autoplay) {
    state.phase = "end";
    state.target = null;
    document.getElementById("choices").hidden = true;
    document.getElementById("replay").hidden = true;
    document.getElementById("round").hidden = true;
    document.getElementById("stars").textContent = "⭐ 10";
    setStatus("");
    var end = document.getElementById("end");
    end.hidden = false;
    document.getElementById("end-stars").textContent = "⭐ ".repeat(10).trim();
    if (autoplay) play("DONE", null);
  }

  function clearTimer() {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = 0;
    }
  }

  function advance(autoplay) {
    clearTimer();
    state.round += 1;
    if (state.round >= 10) showEnd(autoplay);
    else showRound(autoplay);
  }

  function startGame() {
    clearTimer();
    stopCurrent();
    state.started = true;
    state.stars = 0;
    state.round = 0;
    state.rounds = shuffle(SYLLABLES);
    showRound(true);
  }

  function onCorrect(button) {
    state.phase = "locked";
    state.stars += 1;
    button.classList.add("is-yes");
    document.querySelectorAll("#choices .choice").forEach(function (choice) {
      choice.disabled = true;
    });
    document.getElementById("replay").disabled = true;
    renderScore();
    setStatus("⭐ Μπράβο!");
    var clip = pickDifferent(PRAISE, state.lastPraise);
    state.lastPraise = clip;
    play(clip, null);
    state.timer = setTimeout(function () {
      if (state.phase !== "locked") return;
      advance(true);
    }, ROUND_MS);
  }

  function onWrong(button) {
    button.classList.add("is-out");
    button.disabled = true;
    setStatus("🙂 Δοκίμασε ξανά");
    var clip = pickDifferent(TRY_AGAIN, state.lastTry);
    state.lastTry = clip;
    play(clip, null);
  }

  function leavePlay() {
    var waiting = state.phase === "locked";
    clearTimer();
    stopCurrent();
    if (waiting) advance(false);
  }

  function enterPlay() {
    if (!state.started || state.phase === "idle") {
      startGame();
      return;
    }
    if (state.phase === "ask" && state.target) {
      play(state.target.clip, document.getElementById("replay"));
    }
  }

  function showTab(name) {
    if (TABS.indexOf(name) === -1) name = "listen";
    if (name === state.tab) return;
    if (state.tab === "play") leavePlay();
    else stopCurrent();
    state.tab = name;
    TABS.forEach(function (tab) {
      var panel = document.getElementById("panel-" + tab);
      var button = document.querySelector('.tabs button[data-tab="' + tab + '"]');
      var on = tab === name;
      panel.hidden = !on;
      if (on) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (name === "play") enterPlay();
    var panel = document.getElementById("panel-" + name);
    if (panel) panel.focus({ preventScroll: true });
    var nextHash = "#" + name;
    if (location.hash !== nextHash) {
      history.replaceState(null, "", nextHash);
    }
  }

  function boot() {
    renderBoard();
    preload();
    document.addEventListener("pointerdown", unlock, { capture: true });
    document.addEventListener("keydown", unlock, { capture: true });

    document.body.addEventListener("click", function (event) {
      var button = event.target.closest("[data-clip]");
      if (!button || button.disabled) return;
      if (button.closest(".tabs")) return;
      unlock();
      play(button.dataset.clip, button);
    });

    document.getElementById("choices").addEventListener("click", function (event) {
      var button = event.target.closest("[data-choice]");
      if (!button || state.phase !== "ask" || button.disabled) return;
      unlock();
      if (button.dataset.choice === state.target.id) onCorrect(button);
      else onWrong(button);
    });

    document.querySelector(".tabs").addEventListener("click", function (event) {
      var button = event.target.closest("[data-tab]");
      if (!button) return;
      unlock();
      showTab(button.dataset.tab);
    });

    document.getElementById("again").addEventListener("click", function () {
      unlock();
      startGame();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearTimer();
        stopCurrent();
        if (state.phase === "locked") advance(false);
      }
    });

    var initial = (location.hash || "").replace("#", "");
    showTab(TABS.indexOf(initial) === -1 ? "listen" : initial);
  }

  boot();
})();
