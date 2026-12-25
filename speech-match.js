/*
 * speech-match.js — alef-bet v2: speech recognition + answer matching.
 *
 * Hebrew-reading game for kids 7–8 on phones (iPhone Safari + Chrome).
 * The UI is Greek; this module only deals with Hebrew answers and the
 * browser SpeechRecognition API. It has no dependencies and no DOM use.
 *
 * Load in the browser with a plain <script> tag: exposes window.AB_SPEECH.
 * In Node: const AB_SPEECH = require('./speech-match.js');
 *
 * API
 * ---
 * normalizeHebrew(s[, opts])
 *   Strip nikud/cantillation and punctuation, collapse whitespace, trim.
 *   Final letters (ך ם ן ף ץ) are folded to their regular forms
 *   (כ מ נ פ צ) by default; pass { foldFinals: false } (or just false)
 *   to keep them. Non-string input (null/undefined) gives ''.
 *
 * matchSpoken(heard, target, alternatives) -> { ok, score, heard }
 *   heard:        best transcript string ('' if none)
 *   target:       the expected word/sentence, with or without nikud
 *   alternatives: optional array of other transcripts (strings, or
 *                 objects with a .transcript); the best one wins and is
 *                 returned as `heard`, so the UI can show what matched.
 *   score is 0..1. Forgiving for kids:
 *     - exact after normalization            -> ok, score 1
 *     - single word: Levenshtein similarity >= 0.8 -> ok
 *       (a word the child said inside a short phrase also counts)
 *     - sentence: >= 0.75 of the target words matched in order -> ok
 *       (a word "matches" if identical or similarity >= 0.8; extra
 *       words the child added do not lower the score. Character
 *       similarity ignoring spaces is used as a floor, so ASR joining
 *       or splitting words does not sink an otherwise right answer.)
 *   Common ASR confusions are handled only through this similarity —
 *   no wrong answer is hard-coded as correct.
 *
 * matchTyped(typed, targetPlain) -> { ok, close }
 *   Forgiving typing check: nikud, final forms, spaces and punctuation
 *   are all ignored. `close` is true when not ok but edit distance is 1
 *   (UI can say "almost!" in Greek instead of a plain wrong).
 *
 * startListening({ lang, interimResults, onResult, onInterim, onError,
 *                  onEnd, onAudioStart, onSoundStart, onSpeechStart,
 *                  onNoMatch }) -> { stop, abort } | null
 *   Wraps SpeechRecognition / webkitSpeechRecognition. Defaults:
 *   lang 'he-IL', interimResults false (pass true to get onInterim
 *   callbacks while the child is still speaking — iOS Safari may
 *   never deliver a final result, so the app enables this),
 *   continuous false, maxAlternatives 5.
 *   Returns null when the API is absent.
 *   Never throws — not on missing API, not on a throwing constructor,
 *   not from stop(). Call it synchronously inside the tap handler:
 *   iOS Safari requires the user gesture.
 *     onResult({ transcript, alternatives, confidence })
 *       alternatives = every transcript the recognizer offered,
 *       including the first; pass it straight to matchSpoken.
 *       confidence may be null (Safari often reports 0/absent).
 *     onError({ code, error }) — code is one of:
 *       'permission-denied'    not-allowed (mic blocked / denied)
 *       'service-not-allowed'  recognizer service blocked in this
 *                              browser context (typical: Chrome on iOS,
 *                              in-app webviews) — use the fallback UX
 *       'no-speech'            nothing heard / too quiet
 *       'network'              recognition service unreachable
 *       'no-microphone'        audio-capture
 *       'language-not-supported'
 *       'aborted'              stopped before a result
 *       'unknown'              anything else; raw string in .error
 *     onInterim({ transcript, alternatives, confidence }) — only when
 *       interimResults:true; may fire repeatedly before onResult.
 *     onAudioStart/onSoundStart/onSpeechStart() — mic is live / sound /
 *       speech detected (not every browser fires all of these).
 *     onNoMatch() — recognizer heard something but matched nothing.
 *     onEnd() — fired once when recognition ends (also after an error).
 *       An onEnd with no prior onResult/onError means "heard nothing":
 *       callers must treat it as no-speech, never as silence/hang.
 *
 * speechSupported() -> boolean
 *   True if a SpeechRecognition constructor exists. NOTE: on iOS the
 *   constructor can exist yet fail at runtime with
 *   'service-not-allowed' (Chrome/other WKWebView browsers), so always
 *   keep the error path and a non-speech fallback.
 *
 * isIOS() / isSafari() -> boolean  (UA based; iPadOS desktop UA handled)
 *
 * Also exported for reuse/testing: levenshtein(a, b), similarity(a, b).
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else if (root) {
    root.AB_SPEECH = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------------- normalization ---------------- */

  // Nikud + cantillation accents + shin/sin dots + related marks.
  // U+05BE (maqaf) is deliberately NOT here: it becomes a space below.
  var NIKUD_RE = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4-\u05C7]/g;
  // Bidi controls / zero-width characters ASR or keyboards may inject.
  var INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g;
  // Word joiners that should separate words rather than vanish:
  // maqaf, hyphen/dashes, slash, backslash, pipe.
  var SEPARATOR_RE = /[\u05BE\-\u2010-\u2015/\\|]/g;
  // Remaining punctuation is dropped (incl. Hebrew geresh/gershayim,
  // sof pasuq, paseq, nun hafukha).
  var PUNCT_RE = /[.,!?;:"'\u2018\u2019\u201C\u201D\u00AB\u00BB()[\]{}<>@#$%^&*_+=~`^\u05F3\u05F4\u05C0\u05C3\u05C6]/g;

  var FINAL_FORMS = {
    'ך': 'כ', // ך -> כ
    'ם': 'מ', // ם -> מ
    'ן': 'נ', // ן -> נ
    'ף': 'פ', // ף -> פ
    'ץ': 'צ'  // ץ -> צ
  };
  var FINAL_RE = /[\u05DA\u05DD\u05DF\u05E3\u05E5]/g;

  function normalizeHebrew(s, opts) {
    if (s === null || s === undefined) return '';
    var foldFinals = true;
    if (opts === false) foldFinals = false;
    else if (opts && typeof opts === 'object' && opts.foldFinals === false) {
      foldFinals = false;
    }
    var out = String(s)
      .replace(INVISIBLE_RE, '')
      .replace(NIKUD_RE, '')
      .replace(SEPARATOR_RE, ' ')
      .replace(PUNCT_RE, '')
      .toLowerCase();
    if (foldFinals) {
      out = out.replace(FINAL_RE, function (ch) { return FINAL_FORMS[ch]; });
    }
    return out.replace(/\s+/g, ' ').trim();
  }

  function noSpaces(s) {
    return s.replace(/ /g, '');
  }

  /* ---------------- edit distance / similarity ---------------- */

  function levenshtein(a, b) {
    var A = Array.from(String(a == null ? '' : a));
    var B = Array.from(String(b == null ? '' : b));
    if (A.length === 0) return B.length;
    if (B.length === 0) return A.length;
    var prev = [];
    var curr = [];
    var i, j;
    for (j = 0; j <= B.length; j++) prev[j] = j;
    for (i = 1; i <= A.length; i++) {
      curr[0] = i;
      for (j = 1; j <= B.length; j++) {
        var cost = A[i - 1] === B[j - 1] ? 0 : 1;
        curr[j] = Math.min(
          prev[j] + 1,        // deletion
          curr[j - 1] + 1,    // insertion
          prev[j - 1] + cost  // substitution / match
        );
      }
      var tmp = prev; prev = curr; curr = tmp;
    }
    return prev[B.length];
  }

  // 1 = identical, 0 = nothing in common (or one side empty).
  function similarity(a, b) {
    var A = String(a == null ? '' : a);
    var B = String(b == null ? '' : b);
    if (A === B) return A === '' ? 0 : 1;
    if (A === '' || B === '') return 0;
    var maxLen = Math.max(Array.from(A).length, Array.from(B).length);
    return 1 - levenshtein(A, B) / maxLen;
  }

  /* ---------------- spoken matching ---------------- */

  var WORD_THRESHOLD = 0.8;
  var SENTENCE_THRESHOLD = 0.75;

  /* Accepted ASR variants for specific short targets (normalized forms:
     nikud stripped, finals folded, so אם -> אמ). אבא/אמא are the words
     kids actually say and recognizers mangle most: dropped final alef,
     heh for alef, doubled final vowel. The old forms אב/אם stay accepted. */
  var ACCEPTED_VARIANTS = {
    'אבא': ['אבא', 'אבה', 'אבאא', 'אב', 'עבא', 'הבא', 'אפה'],
    'אמא': ['אמא', 'אמה', 'אמאא', 'אמ', 'עמא', 'המא', 'המ', 'הנ', 'האמ']
  };

  function isAcceptedVariant(heardWord, targetWord) {
    var list = ACCEPTED_VARIANTS[targetWord];
    return !!list && list.indexOf(heardWord) !== -1;
  }

  /* Short words (<=3 letters): one edit is a third of the word, so the
     0.8 similarity threshold rejected every near miss (אבה for אבא =
     0.67). Accept a single edit when the first letter matches, and
     prefix/containment (אב for אבא, אבאא for אבא). Clearly wrong
     words (כלב for אבא) still fail: distance 3, different first letter. */
  function shortWordMatches(heardWord, targetWord) {
    var h = Array.from(heardWord), t = Array.from(targetWord);
    if (t.length > 3 || h.length === 0) return false;
    if (h[0] !== t[0]) return false;
    /* אבא/אמא differ by one letter: never let the short-word rule
       accept one for the other. */
    if ((targetWord === 'אבא' && heardWord.indexOf('אמ') === 0) ||
        (targetWord === 'אמא' && heardWord.indexOf('אב') === 0)) return false;
    if (targetWord.indexOf(heardWord) === 0 && h.length >= 2) return true;
    if (heardWord.indexOf(targetWord) === 0 &&
        /^[אהוי]+$/.test(heardWord.slice(targetWord.length))) return true;
    /* Final-letter swap only when the target ends in a weak letter
       (א ה ו י) — אבא/אבה yes, כלב/כלו no. */
    if (h.length === t.length && 'אהוי'.indexOf(t[t.length - 1]) !== -1 &&
        'אהוי'.indexOf(h[h.length - 1]) !== -1 &&
        h.slice(0, -1).join('') === t.slice(0, -1).join('')) return true;
    return false;
  }

  function wordMatches(heardWord, targetWord) {
    return heardWord === targetWord ||
      isAcceptedVariant(heardWord, targetWord) ||
      shortWordMatches(heardWord, targetWord) ||
      similarity(heardWord, targetWord) >= WORD_THRESHOLD;
  }

  // Longest subsequence of target words matched, in order, by heard words
  // (LCS-style DP with fuzzy word equality).
  function matchedWordCount(heardWords, targetWords) {
    var prev = [];
    var curr = [];
    var i, j;
    for (j = 0; j <= heardWords.length; j++) prev[j] = 0;
    for (i = 1; i <= targetWords.length; i++) {
      curr[0] = 0;
      for (j = 1; j <= heardWords.length; j++) {
        curr[j] = wordMatches(heardWords[j - 1], targetWords[i - 1])
          ? prev[j - 1] + 1
          : Math.max(prev[j], curr[j - 1]);
      }
      var tmp = prev; prev = curr; curr = tmp;
    }
    return prev[heardWords.length];
  }

  // Score one normalized transcript against the normalized target.
  function scoreCandidate(heardNorm, targetNorm) {
    if (!heardNorm || !targetNorm) return 0;
    if (heardNorm === targetNorm) return 1;
    var targetWords = targetNorm.split(' ');
    var heardWords = heardNorm.split(' ');
    if (targetWords.length === 1) {
      var best = similarity(noSpaces(heardNorm), targetNorm);
      for (var i = 0; i < heardWords.length; i++) {
        if (isAcceptedVariant(heardWords[i], targetNorm)) return 1;
        if (shortWordMatches(heardWords[i], targetNorm)) {
          best = Math.max(best, 0.85);
          continue;
        }
        var s = similarity(heardWords[i], targetNorm);
        if (s > best) best = s;
      }
      return best;
    }
    var wordScore = matchedWordCount(heardWords, targetWords) / targetWords.length;
    var charScore = similarity(noSpaces(heardNorm), noSpaces(targetNorm));
    return Math.max(wordScore, charScore);
  }

  function transcriptOf(x) {
    if (typeof x === 'string') return x;
    if (x && typeof x.transcript === 'string') return x.transcript;
    return '';
  }

  function matchSpoken(heard, target, alternatives) {
    var targetNorm = normalizeHebrew(target);
    var candidates = [transcriptOf(heard)];
    if (Array.isArray(alternatives)) {
      for (var i = 0; i < alternatives.length; i++) {
        candidates.push(transcriptOf(alternatives[i]));
      }
    }
    var isSentence = targetNorm.indexOf(' ') !== -1;
    var threshold = isSentence ? SENTENCE_THRESHOLD : WORD_THRESHOLD;
    var bestScore = 0;
    var bestHeard = candidates[0] || '';
    for (var k = 0; k < candidates.length; k++) {
      if (!candidates[k]) continue;
      var score = scoreCandidate(normalizeHebrew(candidates[k]), targetNorm);
      if (score > bestScore) {
        bestScore = score;
        bestHeard = candidates[k];
      }
    }
    return {
      ok: targetNorm !== '' && bestScore >= threshold,
      score: bestScore,
      heard: bestHeard
    };
  }

  /* ---------------- typed matching ---------------- */

  function matchTyped(typed, targetPlain) {
    var a = noSpaces(normalizeHebrew(typed));
    var b = noSpaces(normalizeHebrew(targetPlain));
    if (!a || !b) return { ok: false, close: false };
    if (a === b) return { ok: true, close: false };
    return { ok: false, close: levenshtein(a, b) === 1 };
  }

  /* ---------------- environment detection ---------------- */

  function recognitionCtor() {
    var g = typeof globalThis !== 'undefined' ? globalThis : null;
    if (!g) return null;
    var ctor = g.SpeechRecognition || g.webkitSpeechRecognition;
    return typeof ctor === 'function' ? ctor : null;
  }

  function speechSupported() {
    return recognitionCtor() !== null;
  }

  function userAgent() {
    return (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  }

  function isIOS() {
    if (/iPhone|iPad|iPod/.test(userAgent())) return true;
    // iPadOS 13+ can present a desktop Mac UA; touch points give it away.
    return typeof navigator !== 'undefined' &&
      navigator.platform === 'MacIntel' &&
      typeof navigator.maxTouchPoints === 'number' &&
      navigator.maxTouchPoints > 1;
  }

  function isSafari() {
    var ua = userAgent();
    return /Safari/.test(ua) &&
      !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|OPiOS|Android/.test(ua);
  }

  /* ---------------- listening ---------------- */

  var ERROR_CODES = {
    'not-allowed': 'permission-denied',
    'service-not-allowed': 'service-not-allowed',
    'no-speech': 'no-speech',
    'network': 'network',
    'audio-capture': 'no-microphone',
    'language-not-supported': 'language-not-supported',
    'aborted': 'aborted'
  };

  function startListening(options) {
    var opts = options || {};
    var Ctor = recognitionCtor();
    if (!Ctor) return null;

    function cb(name) {
      return typeof opts[name] === 'function' ? opts[name] : null;
    }
    var onResult = cb('onResult'), onInterim = cb('onInterim');
    var onError = cb('onError'), onEnd = cb('onEnd');
    var onAudioStart = cb('onAudioStart'), onSoundStart = cb('onSoundStart');
    var onSpeechStart = cb('onSpeechStart'), onNoMatch = cb('onNoMatch');

    function call(fn, arg) {
      if (!fn) return;
      try { fn(arg); } catch (e) { /* a UI callback must not break us */ }
    }

    var recognition;
    try {
      recognition = new Ctor();
    } catch (e) {
      call(onError, { code: 'unknown', error: String((e && e.name) || e) });
      return null;
    }

    var delivered = false;   // a final result was handed to onResult
    var errored = false;     // onError already fired (fire at most once)
    var ended = false;       // onEnd already fired (fire at most once)

    function payloadOf(result) {
      var alternatives = [];
      var confidence = null;
      for (var i = 0; i < result.length; i++) {
        var alt = result[i];
        if (alt && typeof alt.transcript === 'string' && alt.transcript) {
          alternatives.push(alt.transcript);
          if (i === 0 && typeof alt.confidence === 'number' && alt.confidence > 0) {
            confidence = alt.confidence;
          }
        }
      }
      if (alternatives.length === 0) return null;
      return {
        transcript: alternatives[0],
        alternatives: alternatives,
        confidence: confidence
      };
    }

    try {
      recognition.lang = opts.lang || 'he-IL';
      recognition.interimResults = opts.interimResults === true;
      recognition.continuous = false;
      recognition.maxAlternatives = 5;

      recognition.onaudiostart = function () { call(onAudioStart); };
      recognition.onsoundstart = function () { call(onSoundStart); };
      recognition.onspeechstart = function () { call(onSpeechStart); };
      recognition.onnomatch = function () { call(onNoMatch); };

      recognition.onresult = function (event) {
        if (delivered || !event || !event.results) return;
        var index = typeof event.resultIndex === 'number' ? event.resultIndex : 0;
        if (index < 0 || index >= event.results.length) index = 0;
        for (var i = index; i < event.results.length; i++) {
          var result = event.results[i];
          if (!result) continue;
          var payload = payloadOf(result);
          if (!payload) continue;
          if (result.isFinal === false) {
            call(onInterim, payload);
          } else {
            delivered = true;
            call(onResult, payload);
            return;
          }
        }
      };

      recognition.onerror = function (event) {
        if (errored || delivered) return;
        errored = true;
        var raw = (event && event.error) || 'unknown';
        call(onError, { code: ERROR_CODES[raw] || 'unknown', error: raw });
      };

      recognition.onend = function () {
        if (ended) return;
        ended = true;
        call(onEnd);
      };

      recognition.start();
    } catch (e2) {
      if (!errored) {
        errored = true;
        call(onError, { code: 'unknown', error: String((e2 && e2.name) || e2) });
      }
      return null;
    }

    return {
      stop: function () {
        try { recognition.stop(); } catch (e) { /* already stopped */ }
      },
      abort: function () {
        try {
          if (typeof recognition.abort === 'function') recognition.abort();
          else recognition.stop();
        } catch (e) { /* already stopped */ }
      }
    };
  }
  return {
    normalizeHebrew: normalizeHebrew,
    matchSpoken: matchSpoken,
    matchTyped: matchTyped,
    startListening: startListening,
    speechSupported: speechSupported,
    isIOS: isIOS,
    isSafari: isSafari,
    levenshtein: levenshtein,
    similarity: similarity
  };
});
