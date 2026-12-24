/* ============================================================================
   alef-bet v2 — SOUND DESIGN (UI / effects only; voice clips are separate)
   ----------------------------------------------------------------------------
   Drop-in WebAudio synthesis. No external assets, zero download, works on
   iPhone Safari + Chrome. Coordinator copies this file to app/sound-design.js
   and loads it BEFORE v2.js, then replaces the old tone()/sfx() with:

       function sfx(name, opts) { if (window.AB_SFX) AB_SFX.play(name, opts); }

   and syncs the dad-panel mute (soundOn) via AB_SFX.setMuted(!soundOn)
   in chooseProfile() and in the #sound-on change handler.

   MUSICAL IDENTITY
   - One warm "marimba + soft sine" family, C-major pentatonic
     (C D E G A) for every melodic sound, so any overlap still sounds
     consonant. No square/sawtooth anywhere -> nothing can buzz or grate.
   - Wrong / rocket-fail are soft descending sine/triangle phrases at LOWER
     volume than correct. They say "nearly — again", never "error".
   - Frequent sounds (key/tile/pop) are the quietest and shortest; rare
     rewards (fanfare/celebrate/rocket) are the only ones allowed to bloom.
   - No loops, no background music, longest sound ~1.7 s.

   LEVELS (voice intelligibility first)
   - Master gain 0.60 into a gentle compressor. Per-sound peaks are roughly:
       key/tile/pop/tap  -20..-24 dBFS   (under everything)
       correct/combo     -13..-15 dBFS
       wrong/rocketFail  -18..-20 dBFS   (deliberately below correct)
       fanfare/celebrate -9..-11 dBFS    (no voice plays at the same time)
     Assuming voice clips peak near -3 dBFS, effects sit 10-20 dB under voice.
   - AB_SFX.setDucked(true/false): drops effects to 32% (-10 dB more) while a
     voice clip/TTS plays; call setDucked(false) on clip end. duckFor(ms) is
     the fire-and-forget variant. Even unducked, never fire pop/tap in the
     same instant as speak() — the first consonant is the part kids need.

   iOS / ROBUSTNESS
   - AudioContext is created/resumed on the first pointer/touch/key gesture
     (iOS unlock) and again inside play(); 'suspended'/'interrupted' states
     are resumed, and a sound requested while suspended is scheduled only
     after resume succeeds (dropped if still locked after 300 ms, so no
     stale burst of queued sounds when the context finally unlocks).
   - Per-sound retrigger throttles + an active-voice cap keep rapid tapping
     (keyboard, tiles) from stacking into noise or clipping.
   - Unknown names, missing AudioContext, and any internal error are silent
     no-ops returning false. Sound must never break the game.

   API:  AB_SFX.play(name[, opts]) -> bool scheduled
         AB_SFX.setMuted(bool) / isMuted()
         AB_SFX.setDucked(bool) / duckFor(ms)
         AB_SFX.setVolume(0..1)          (default 1; dad-panel mute is separate)
         AB_SFX.unlock()                  (call from any extra gesture if wanted)
         AB_SFX.names / AB_SFX.sounds     (palette metadata: dur, peak, use)
         opts: { step:n } tile/key ladder position, { level:n } combo size,
               { force:true } bypass the retrigger throttle (tests/rare use)
   Legacy aliases keep old call sites working unchanged:
         good->correct  great->combo  try->wrong  chest->chest  pop->pop
         fanfare->fanfare
   ============================================================================ */
(function () {
  "use strict";
  var root = (typeof window !== "undefined") ? window
    : (typeof globalThis !== "undefined" ? globalThis : this);

  /* C-major pentatonic ladder — the whole palette lives here. */
  var C4 = 261.63, E4 = 329.63, G4 = 392.00, A4 = 440.00;
  var C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880.00;
  var C6 = 1046.50, D6 = 1174.66, E6 = 1318.51, G6 = 1567.98, A6 = 1760.00;
  var C7 = 2093.00;
  var LADDER = [C5, D5, E5, G5, A5, C6, D6, E6, G6, A6];

  var ctx = null, master = null, noiseBuf = null;
  var muted = false, volume = 1, duck = 1, duckTimer = null;
  var activeVoices = 0, lastPlayed = {}, keyCycle = 0, unlockedOnce = false;

  /* ---------------- context lifecycle ---------------- */
  function ensureCtx() {
    if (ctx) return ctx;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.60 * volume * duck;
      var tail = master;
      if (ctx.createDynamicsCompressor) {           /* glue, not loudness */
        var comp = ctx.createDynamicsCompressor();
        try {
          comp.threshold.value = -18; comp.knee.value = 18;
          comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.18;
        } catch (e) {}
        master.connect(comp); tail = comp;
      }
      tail.connect(ctx.destination);
      var len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) {                /* slightly pink-ish: softer than white */
        var w = Math.random() * 2 - 1;
        last = (last + 0.35 * w) / 1.35;
        d[i] = last * 2.2;
      }
    } catch (e) { ctx = null; master = null; }
    return ctx;
  }
  function applyGain() {
    if (!ctx || !master) return;
    var target = muted ? 0 : 0.60 * volume * duck;
    try {
      var t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(target, t, 0.02);  /* ~60 ms ramp, no click */
    } catch (e) { try { master.gain.value = target; } catch (e2) {} }
  }
  function unlock() {
    if (!ensureCtx()) return false;
    if (ctx.state === "running") { unlockedOnce = true; return true; }
    try {
      var p = ctx.resume();
      if (p && p.then) p.then(function () { unlockedOnce = true; }, function () {});
      /* A silent buffer inside the gesture is the classic iOS unlock nudge. */
      var src = ctx.createBufferSource(); src.buffer = noiseBuf;
      var g = ctx.createGain(); g.gain.value = 0;
      src.connect(g); g.connect(master);
      src.start(ctx.currentTime); src.stop(ctx.currentTime + 0.02);
    } catch (e) {}
    return ctx.state === "running";
  }
  /* First-gesture unlock; listeners remove themselves once running. */
  if (typeof document !== "undefined" && document.addEventListener) {
    var onGesture = function () {
      if (unlock() || (ctx && ctx.state === "running")) {
        ["pointerdown", "touchend", "keydown"].forEach(function (ev) {
          document.removeEventListener(ev, onGesture, true);
        });
      }
    };
    ["pointerdown", "touchend", "keydown"].forEach(function (ev) {
      document.addEventListener(ev, onGesture, true);
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && ctx && ctx.state !== "running" && unlockedOnce) {
        try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      }
    });
  }

  /* ---------------- synthesis primitives ---------------- */
  function track(node, durSec) {
    activeVoices++;
    var done = false;
    var dec = function () { if (!done) { done = true; activeVoices = Math.max(0, activeVoices - 1); } };
    try { node.onended = dec; } catch (e) {}
    if (typeof setTimeout !== "undefined") setTimeout(dec, (durSec + 0.15) * 1000);
  }
  /* One marimba-ish note: sine/triangle fundamental + quiet harmonic, fast
     attack, exponential decay, optional pitch glide and lowpass warmth. */
  function note(freq, at, dur, vol, opts) {
    opts = opts || {};
    var t = ctx.currentTime + at;
    var out = master;
    if (opts.cutoff && ctx.createBiquadFilter) {
      var f = ctx.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = opts.cutoff;
      if (f.Q) f.Q.value = 0.4;
      f.connect(master); out = f;
    }
    function partial(mult, v, d) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = opts.type || "sine";
      o.frequency.setValueAtTime(freq * mult, t);
      if (opts.glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, opts.glide * mult), t + d);
      var peak = Math.max(0.0002, v);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + (opts.attack || 0.006));
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(out);
      track(o, at + d);                 /* before start/stop: onended must be armed */
      o.start(t); o.stop(t + d + 0.03);
    }
    partial(1, vol, dur);
    var harm = (opts.harm == null) ? 0.28 : opts.harm;
    if (harm > 0) partial(opts.harmRatio || 2, vol * harm, dur * 0.55);
  }
  /* Filtered noise: pops, peel, chest latch, rocket whoosh. */
  function noise(at, dur, vol, opts) {
    opts = opts || {};
    var t = ctx.currentTime + at;
    var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = opts.filter || "bandpass";
    f.frequency.setValueAtTime(opts.from || 1200, t);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    if (f.Q) f.Q.value = opts.q || 0.8;
    var g = ctx.createGain(), attack = opts.attack || 0.008;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    track(src, at + dur);
    src.start(t); src.stop(t + dur + 0.03);
  }
  function run(notes, step, vol, dur, opts) {
    notes.forEach(function (f, i) { note(f, i * step, dur, vol, opts); });
  }
  function sparkle(at, n, vol) {
    [G6, A6, C7, E6].slice(0, n).forEach(function (f, i) {
      note(f, at + i * 0.07, 0.28, vol, { harm: 0.12 });
    });
  }

  /* ---------------- the palette ----------------
     dur = approx total seconds; peak = approx dBFS at volume 1, unducked. */
  var SOUNDS = {
    pop:        { dur: 0.12, peak: -20, use: "generic small tap / bubble (NOT right before speak())" },
    tap:        { dur: 0.15, peak: -22, use: "plain UI button, tabs, profile pick" },
    back:       { dur: 0.14, peak: -24, use: "close / back / undo" },
    locked:     { dur: 0.28, peak: -22, use: "locked node tapped (wooden knock, not an error)" },
    key:        { dur: 0.08, peak: -24, use: "typing keyboard key; opts.step = position in word" },
    tile:       { dur: 0.22, peak: -20, use: "letter/word tile placed; opts.step climbs the pentatonic ladder" },
    tileRemove: { dur: 0.12, peak: -24, use: "placed tile removed / backspace" },
    correct:    { dur: 0.55, peak: -14, use: "right answer" },
    combo:      { dur: 0.85, peak: -13, use: "combo milestone only (4/6/8...); opts.level = combo size" },
    wrong:      { dur: 0.50, peak: -19, use: "wrong answer — soft 'nearly', never a buzzer" },
    mascot:     { dur: 0.45, peak: -17, use: "mascot greeting after profile pick / hello bubble" },
    micStart:   { dur: 0.30, peak: -17, use: "mic listening/recording started (play BEFORE recognition starts)" },
    micStop:    { dur: 0.30, peak: -18, use: "mic stopped / result received" },
    star:       { dur: 0.30, peak: -20, use: "star flies to the counter (optional, delay ~500 ms)" },
    sticker:    { dur: 0.55, peak: -15, use: "sticker awarded (peel + slap + sparkle)" },
    badge:      { dur: 0.85, peak: -14, use: "badge/medal awarded (gentle medal ding + chord)" },
    chest:      { dur: 1.00, peak: -14, use: "daily-mission chest opens (latch, lid, sparkle spill)" },
    fanfare:    { dur: 1.25, peak: -11, use: "lesson complete" },
    celebrate:  { dur: 1.75, peak: -10, use: "celebration screen, 3 stars / perfect — biggest sound, use alone" },
    rocketLaunch:{ dur: 1.30, peak: -14, use: "rocket test-out started" },
    rocketPass: { dur: 1.35, peak: -11, use: "rocket passed — whole world unlocked" },
    rocketFail: { dur: 1.00, peak: -19, use: "rocket not yet — soft parachute down, encouraging" }
  };
  var DEFS = {
    pop: function () {
      note(720, 0, 0.11, 0.20, { glide: 470, harm: 0.10 });
      noise(0, 0.035, 0.030, { from: 2200, q: 1.2 });
    },
    tap: function () { note(E5, 0, 0.14, 0.15, { type: "triangle", cutoff: 2600 }); },
    back: function () { note(E5, 0, 0.13, 0.12, { glide: C5, harm: 0.15 }); },
    locked: function () {
      [0, 0.15].forEach(function (at) {
        note(196, at, 0.09, 0.20, { glide: 150, harm: 0.05, cutoff: 700 });
        noise(at, 0.04, 0.05, { filter: "lowpass", from: 600 });
      });
    },
    key: function (o) {
      var step = (o.step == null) ? (keyCycle++) : o.step;
      note(LADDER[2 + (Math.abs(step) % 5)], 0, 0.075, 0.11,
        { type: "triangle", cutoff: 3200, harm: 0.20 });
    },
    tile: function (o) {
      var step = (o.step == null) ? 0 : Math.abs(o.step);
      note(300, 0, 0.10, 0.18, { glide: 175, harm: 0.05, cutoff: 900 });   /* woody thunk */
      note(LADDER[step % LADDER.length], 0.02, 0.20, 0.19, { cutoff: 3000 });
    },
    tileRemove: function () { note(520, 0, 0.11, 0.12, { glide: 340, harm: 0.10 }); },
    correct: function () {
      note(E5, 0, 0.22, 0.25, { cutoff: 3400 });
      note(G5, 0.09, 0.24, 0.25, { cutoff: 3400 });
      note(C6, 0.18, 0.36, 0.29, { cutoff: 3600 });
      note(G6, 0.30, 0.22, 0.06, { harm: 0.10 });
    },
    combo: function (o) {
      var level = o.level || 4;
      var notes = [C5, D5, E5, G5, A5, C6];
      if (level >= 8) notes.push(D6, E6);
      run(notes, 0.065, 0.23, 0.24, { cutoff: 3600 });
      var at = notes.length * 0.065;
      note(C6, at, 0.42, 0.20, {}); note(E6, at, 0.42, 0.14, {});
      sparkle(at + 0.05, 3, 0.05);
    },
    wrong: function () {
      note(A4, 0, 0.24, 0.155, { type: "triangle", glide: G4, cutoff: 1300, harm: 0.12, attack: 0.012 });
      note(E4, 0.17, 0.32, 0.135, { glide: 311, cutoff: 1100, harm: 0.10, attack: 0.012 });
    },
    mascot: function () {
      note(G5, 0, 0.15, 0.19, { glide: A5, harm: 0.18 });
      note(C6, 0.16, 0.26, 0.21, { glide: D6, harm: 0.18 });
      note(G6, 0.34, 0.18, 0.045, { harm: 0.08 });
    },
    micStart: function () {
      note(E5, 0, 0.11, 0.17, { harm: 0.10 });
      note(A5, 0.10, 0.18, 0.19, { harm: 0.10 });
    },
    micStop: function () {
      note(A5, 0, 0.11, 0.15, { harm: 0.10 });
      note(E5, 0.10, 0.18, 0.16, { harm: 0.10 });
    },
    star: function () {
      note(G6, 0, 0.26, 0.11, { harm: 0.10 });
      note(C7, 0.08, 0.24, 0.05, { harm: 0.06 });
    },
    sticker: function () {
      noise(0, 0.15, 0.09, { from: 1100, to: 3400, q: 1.4 });               /* peel */
      note(660, 0.13, 0.10, 0.18, { glide: 440, harm: 0.08 });               /* slap-pop */
      note(G5, 0.20, 0.20, 0.18, {}); note(C6, 0.29, 0.30, 0.20, {});
      sparkle(0.38, 2, 0.045);
    },
    badge: function () {
      note(C6, 0, 0.75, 0.20, { harm: 0.35, harmRatio: 2.76 });              /* medal ding */
      note(E6, 0.06, 0.60, 0.12, { harm: 0.20, harmRatio: 2.76 });
      note(G5, 0.06, 0.55, 0.13, {});
      note(C5, 0.06, 0.55, 0.12, { type: "triangle", cutoff: 2000 });
    },
    chest: function () {
      noise(0, 0.05, 0.14, { filter: "lowpass", from: 900 });                /* latch */
      note(180, 0, 0.13, 0.20, { glide: 95, harm: 0.04, cutoff: 600 });      /* lid thunk */
      note(G4, 0.09, 0.30, 0.09, { type: "triangle", glide: G5, cutoff: 1800, attack: 0.05 });
      [A5, C6, E6, G6].forEach(function (f, i) { note(f, 0.30 + i * 0.09, 0.32, 0.19, {}); });
      sparkle(0.72, 3, 0.05);                                                 /* sparkle spill */
    },
    fanfare: function () {
      run([C5, E5, G5, C6], 0.13, 0.27, 0.30, { type: "triangle", cutoff: 3200 });
      note(C4, 0.52, 0.70, 0.14, { type: "triangle", cutoff: 1400 });
      [C6, E6, G6].forEach(function (f) { note(f, 0.52, 0.68, 0.135, { cutoff: 3600 }); });
      sparkle(0.62, 3, 0.05);
    },
    celebrate: function () {
      run([C5, D5, E5, G5, A5, C6, D6, E6], 0.09, 0.25, 0.28, { cutoff: 3600 });
      note(C4, 0.72, 0.95, 0.14, { type: "triangle", cutoff: 1400 });
      [C6, E6, G6].forEach(function (f) { note(f, 0.72, 0.95, 0.135, { cutoff: 3600 }); });
      sparkle(0.82, 4, 0.055);
      sparkle(1.15, 3, 0.04);
    },
    rocketLaunch: function () {
      noise(0, 1.15, 0.15, { from: 350, to: 2600, q: 0.9, attack: 0.28 });   /* whoosh */
      note(65, 0, 1.10, 0.15, { glide: 150, harm: 0.25, cutoff: 320, attack: 0.20 }); /* rumble */
      [C5, E5, G5, A5].forEach(function (f, i) {
        note(f, 0.30 + i * 0.16, 0.20, 0.11, { harm: 0.15 });
      });
    },
    rocketPass: function () {
      noise(0, 0.70, 0.11, { from: 500, to: 2800, q: 0.9, attack: 0.15 });
      run([G5, A5, C6, E6], 0.12, 0.25, 0.30, { type: "triangle", cutoff: 3400 });
      note(C4, 0.50, 0.80, 0.14, { type: "triangle", cutoff: 1400 });
      [C6, E6, G6].forEach(function (f) { note(f, 0.50, 0.80, 0.135, {}); });
      sparkle(0.62, 4, 0.05);
    },
    rocketFail: function () {
      noise(0, 0.65, 0.045, { from: 1600, to: 480, q: 0.8, attack: 0.06 }); /* parachute */
      [G5, E5, D5, C5].forEach(function (f, i) {
        note(f, i * 0.17, 0.30, 0.15, { type: "triangle", cutoff: 1800, harm: 0.12, attack: 0.014 });
      });
    }
  };
  var ALIASES = {
    good: "correct", great: "combo", try: "wrong", tryagain: "wrong",
    lessoncomplete: "fanfare", combomilestone: "combo",
    chestopen: "chest", stickeraward: "sticker", badgeaward: "badge",
    rocketlaunch: "rocketLaunch", rocketpass: "rocketPass", rocketfail: "rocketFail",
    mascotgreeting: "mascot", greeting: "mascot",
    typing: "key", typingkey: "key", tileplace: "tile", tileremove: "tileRemove",
    micstart: "micStart", micstop: "micStop", celebration: "celebrate"
  };
  var THROTTLE_MS = { key: 40, tile: 45, pop: 60, tap: 60, tileRemove: 60,
    correct: 120, wrong: 120, micStart: 160, micStop: 160,
    fanfare: 450, celebrate: 450, chest: 450, badge: 350, sticker: 350,
    rocketLaunch: 600, rocketPass: 600, rocketFail: 600, combo: 250 };
  var LOW_PRIORITY = { key: 1, tile: 1, pop: 1, tap: 1, tileRemove: 1, star: 1 };

  function resolve(name) {
    if (typeof name !== "string") return null;
    if (DEFS[name]) return name;
    var k = name.toLowerCase().replace(/[-_\s]/g, "");
    return ALIASES[k] || null;
  }

  function play(name, opts) {
    opts = opts || {};
    var id = resolve(name);
    if (!id || muted) return false;
    if (!ensureCtx()) return false;
    var now = Date.now();
    if (!opts.force && lastPlayed[id] && now - lastPlayed[id] < (THROTTLE_MS[id] || 90)) return false;
    if (activeVoices > 40 && LOW_PRIORITY[id]) return false;   /* voice cap: drop decoration first */
    lastPlayed[id] = now;
    var schedule = function () {
      try { DEFS[id](opts); return true; } catch (e) { return false; }
    };
    if (ctx.state === "running") return schedule();
    /* Suspended/interrupted (iOS before first gesture, after a call...):
       resume, then play only if still fresh — never queue a stale burst. */
    try {
      var p = ctx.resume();
      if (p && p.then) {
        p.then(function () {
          unlockedOnce = true;
          if (!muted && Date.now() - now < 300) schedule();
        }, function () {});
        return true;
      }
    } catch (e) {}
    return ctx.state === "running" ? schedule() : false;
  }

  var AB_SFX = {
    version: "1.0.0",
    play: play,
    unlock: unlock,
    setMuted: function (m) {
      muted = !!m;
      if (!muted) unlock();          /* unmute tap is a gesture: safe to resume */
      applyGain();
    },
    isMuted: function () { return muted; },
    setDucked: function (on) {
      if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
      duck = on ? 0.32 : 1; applyGain();
    },
    duckFor: function (ms) {
      AB_SFX.setDucked(true);
      duckTimer = setTimeout(function () { duck = 1; duckTimer = null; applyGain(); },
        Math.max(50, ms || 600));
    },
    setVolume: function (v) {
      volume = Math.max(0, Math.min(1, (typeof v === "number" && isFinite(v)) ? v : 1));
      applyGain();
    },
    names: Object.keys(SOUNDS),
    sounds: SOUNDS,
    _debug: function () {
      return { hasCtx: !!ctx, state: ctx ? ctx.state : null,
        activeVoices: activeVoices, muted: muted, duck: duck, volume: volume };
    }
  };
  root.AB_SFX = AB_SFX;
  if (typeof module !== "undefined" && module.exports) module.exports = AB_SFX;
})();
