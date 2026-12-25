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
 *     - single word: weighted similarity >= 0.8 -> ok (>= 0.70 for
 *       targets of <= 3 letters, where one mangled letter sinks the
 *       score: אם heard for מי is 0.75), where known
 *       Hebrew ASR confusions cost little (א/ה/ע, ט/ת, כ/ק, ח/כ,
 *       ס/ש, ב/ו, פ/ב, צ/ס, weak-letter אהוי insertions/drops) and
 *       arbitrary letter changes cost full price. A word the child
 *       said inside a short phrase also counts (שר בממשלה for שר),
 *       as does the word carrying clitic prefixes (ה/ו/ב/ל/מ/ש, up
 *       to two: בשר, לכלב, והכלב). The vocab guard below runs
 *       first, so the short-word leniency never accepts a different
 *       vocabulary word.
 *     - guard: if what was heard is exactly a DIFFERENT vocabulary
 *       word (חלב for כלב, ילדה for ילד), it is rejected even when
 *       phonetically close — the child read another real word. The
 *       one reported exception (הם heard for אמא) stays accepted.
 *     - sentence: >= 0.75 weighted target words matched in order
 *       (small function words weigh half, so ASR dropping את/על/יש
 *       does not sink a 3-word sentence; extra words do not lower
 *       the score; weighted character similarity ignoring spaces is
 *       a floor for ASR joining/splitting words).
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
  /* Targets of <= 3 letters get a lower bar: one letter mangled by
     iOS dictation (אם for מי, weighted 0.75) must still count. The
     vocab guard in wordScore runs before this threshold is applied,
     so a different vocabulary word still scores 0 and rejects; the
     408x407 confusion matrix stays at 0 collisions (audit.js). */
  var SHORT_WORD_THRESHOLD = 0.7;
  var SENTENCE_THRESHOLD = 0.75;

  function wordThreshold(targetWord) {
    return Array.from(targetWord).length <= 3
      ? SHORT_WORD_THRESHOLD : WORD_THRESHOLD;
  }

  /* Accepted ASR variants for specific short targets (normalized forms:
     nikud stripped, finals folded, so אם -> אמ). אבא/אמא are the words
     kids actually say and recognizers mangle most: dropped final alef,
     heh for alef, doubled final vowel. The old forms אב/אם stay accepted,
     and הם (heard for אם, reported by Tomer 25 Dec 2026) stays accepted
     even though it is a real word. */
  var ACCEPTED_VARIANTS = {
    'אבא': ['אבא', 'אבה', 'אבאא', 'אב', 'עבא', 'הבא', 'אפה'],
    'אמא': ['אמא', 'אמה', 'אמאא', 'אמ', 'עמא', 'המא', 'המ', 'הנ', 'האמ']
  };

  function isAcceptedVariant(heardWord, targetWord) {
    var list = ACCEPTED_VARIANTS[targetWord];
    return !!list && list.indexOf(heardWord) !== -1;
  }

  /* Every normalized vocabulary word/phrase in content-data.js (404
     unique of 408 entries; מורה/מדבר/ישן/משחק appear twice). Guard:
     hearing exactly a different vocabulary word means the child read
     that other word — reject it for this target however close it
     sounds (חלב/כלב, ילד/ילדה, רימון/לימון). Keep in sync with
     content-data.js; qa-speech-variants/audit.js checks the sync. */
  var VOCAB_WORDS = [
    "אבא", "אבוקדו", "אבטיח", "אביב", "אבנ", "אגמ", "אגס", "אדומ",
    "אדמה", "אוגר", "אוהב", "אוזנ", "אוטובוס", "אוכל", "אופה", "אופנוע",
    "אופניימ", "אורז", "אות", "אח", "אחד", "אחות", "אי", "איטי",
    "איל", "איש", "אישה", "אמא", "אמבולנס", "אמבטיה", "אנייה", "אננס",
    "אפ", "אפור", "אפס", "אפרסק", "אצבע", "ארבעה", "ארוכ", "אריה",
    "ארנב", "בא", "בבה", "בגד", "בגד ימ", "בוכה", "בונה", "בוקר",
    "בטנ", "ביצה", "בית", "בית חולימ", "בית ספר", "בנ", "בננה", "בצל",
    "בקבוק", "ברוז", "בריכה", "ברכ", "ברק", "בשל", "בת", "גב",
    "גבוה", "גבינה", "גג", "גדול", "גזר", "גיבור", "גינה", "גיר",
    "גירפה", "גל", "גלידה", "גלשנ", "גמל", "גרביימ", "גשמ", "גשר",
    "דבדבנ", "דבורה", "דבק", "דבש", "דג", "דוב", "דוד", "דודה",
    "דלי", "דלת", "הולכ", "היפופוטמ", "המבורגר", "הפסקה", "הר", "ורד",
    "ורוד", "זאב", "זברה", "זהוב", "זית", "חבר", "חברה", "חדר",
    "חדש", "חודש", "חול", "חומ", "חופ", "חורפ", "חזיר", "חזק",
    "חילזונ", "חיפושית", "חלב", "חלונ", "חלצה", "חלש", "חמ", "חמוצ",
    "חמור", "חמישה", "חנות", "חצאית", "חציל", "חריפ", "חתול", "טוב",
    "טיגריס", "טלוויזיה", "טלפונ", "יד", "יומ", "יונה", "יושב", "יכול",
    "ילד", "ילדה", "ימ", "ינשופ", "יער", "יפה", "ירוק", "ירח",
    "ישנ", "כבאי", "כבד", "כביש", "כבש", "כדור", "כובע", "כוכב",
    "כוס", "כותב", "כחול", "כיסא", "כיתה", "כלב", "כפית", "כפפות",
    "כפר", "כריש", "כתומ", "כתפ", "לב", "לבה", "לבנ", "לוויתנ",
    "לוח", "לוקח", "לחי", "לחמ", "לילה", "לימונ", "למה", "לשונ",
    "מאה", "מבט", "מברשת", "מבשל", "מגבת", "מגדלור", "מגפימ", "מדבר",
    "מדוזה", "מדרגות", "מה", "מהיר", "מוח", "מורה", "מזלג", "מחבק",
    "מחברת", "מחייכ", "מחק", "מחשב", "מטבח", "מטוס", "מטרייה", "מיטה",
    "מילה", "מימ", "מיצ", "מכולת", "מכונית", "מכוער", "מכחול", "מכנסיימ",
    "מכתב", "מלא", "מלוח", "מלח", "מלכ", "מלכה", "מלכלכ", "מלפפונ",
    "מנורה", "מנקה", "מנשק", "מסעדה", "מספר", "מספריימ", "מעיל", "מעלית",
    "מפרש", "מפתח", "מצח", "מצייר", "מקלחת", "מראה", "מרפסת", "מרק",
    "משאית", "משחק", "משפחה", "משפט", "משקפי שמש", "משקפיימ", "מתוק", "נהר",
    "נופל", "נותנ", "נחל", "נחש", "נייר", "נמוכ", "נמל", "נמלה",
    "נמר", "נסיכ", "נסיכה", "נעליימ", "נקי", "סבא", "סבונ", "סבתא",
    "סגול", "סוגר", "סוס", "סיר", "סירה", "סכינ", "סכר", "סכריה",
    "סלונ", "סלט", "סלע", "סנדלימ", "סנטר", "ספה", "ספר", "סרגל",
    "סרטנ", "סתיו", "עגבניה", "עוגה", "עומד", "עור", "עושה", "עז",
    "עט", "עייפ", "עינ", "עיפרונ", "עיר", "עכביש", "עכבר", "עלה",
    "ענבימ", "עננ", "עפ", "עצ", "עצוב", "עצמ", "ערב", "עשב",
    "עשרה", "פארק", "פה", "פותח", "פיגמה", "פיל", "פיצה", "פלפל",
    "פנגוינ", "פנדה", "פנימ", "פסטה", "פרה", "פרח", "פרפר", "צב",
    "צבעימ", "צדפ", "צהוב", "צוואר", "צוחק", "צולל", "ציפור", "ציפורנ",
    "צלחת", "צמא", "צעיפ", "צפ", "צפרדע", "צריכ", "קואלה", "קופ",
    "קופצ", "קורא", "קטנ", "קיצ", "קל", "קנגורו", "קצר", "קר",
    "קשה", "קשת", "ראש", "רגל", "רואה", "רוח", "רופא", "רוצה",
    "רוקד", "רימונ", "ריק", "רכ", "רכבת", "רע", "רעב", "רעמ",
    "רצ", "רקטה", "שאלה", "שבוע", "שבעה", "שוחה", "שוטפ", "שוטר",
    "שומ", "שומע", "שונא", "שועל", "שוק", "שוקולד", "שותה", "שחור",
    "שחיינ", "שטיח", "שיעור", "שיער", "שירותימ", "שישה", "שלג", "שלושה",
    "שלחנ", "שמונה", "שמח", "שמיימ", "שמלה", "שמש", "שנ", "שנה",
    "שניימ", "שעונ", "שעונ יד", "שפה", "שר", "תאנה", "תוכי", "תות",
    "תינוק", "תיק", "תירס", "תלמיד", "תלמידה", "תמנונ", "תפוז", "תפוח",
    "תפוח אדמה", "תרנגול", "תשובה", "תשעה"
  ];
  var VOCAB = {};
  VOCAB_WORDS.forEach(function (w) { VOCAB[w] = true; });

  function isOtherVocabWord(heard, target) {
    if (heard === target || !VOCAB[target]) return false;
    if (VOCAB[heard]) return !isAcceptedVariant(heard, target);
    /* Article-prefixed other word (החלב for כלב, הילדה for ילד) is
       still the other word; הכלב for כלב is the target itself. */
    if (heard.length > 2 && heard[0] === 'ה' && VOCAB[heard.slice(1)] &&
        heard.slice(1) !== target &&
        !isAcceptedVariant(heard, target)) return true;
    return false;
  }

  /* Vocabulary phrases with spaces removed (ביתספר), so ASR joining a
     phrase cannot sneak it past the guard for a single-word target. */
  var VOCAB_JOINED = {};
  VOCAB_WORDS.forEach(function (w) {
    if (w.indexOf(' ') !== -1) VOCAB_JOINED[w.replace(/ /g, '')] = w;
  });

  /* Hebrew ASR confusion pairs: substitutions that cost little because
     a recognizer (or a 7-year-old) plausibly swaps them. Pair-based,
     not transitive: כ is confusable with both ק and ח, but ק/ח is not
     a free swap. */
  var CONFUSABLE = {};
  [['א', 'ה'], ['א', 'ע'], ['ה', 'ע'],           // alef/he/ayin
   ['ט', 'ת'],                                   // tet/tav
   ['כ', 'ק'],                                   // kaf/kuf
   ['ח', 'כ'],                                   // het/kaf (soft)
   ['ס', 'ש'],                                   // samekh/shin-sin
   ['ב', 'ו'],                                   // bet (soft vet)/vav
   ['פ', 'ב'],                                   // pe/bet
   ['צ', 'ס']].forEach(function (pair) {          // tsadi/samekh
    CONFUSABLE[pair[0] + pair[1]] = true;
    CONFUSABLE[pair[1] + pair[0]] = true;
  });
  var WEAK = 'אהוי'; // matres lectionis: cheap to insert/drop/swap

  function subCost(a, b) {
    if (a === b) return 0;
    if (CONFUSABLE[a + b]) return 0.2;
    if (WEAK.indexOf(a) !== -1 && WEAK.indexOf(b) !== -1) return 0.35;
    return 1;
  }
  function indelCost(ch) {
    return WEAK.indexOf(ch) !== -1 ? 0.25 : 0.8;
  }

  // Weighted edit distance: confusable swaps and weak-letter
  // insertions/drops are cheap; arbitrary changes cost full price.
  function weightedDistance(a, b) {
    var A = Array.from(a), B = Array.from(b);
    var prev = [], curr = [], i, j;
    prev[0] = 0;
    for (j = 1; j <= B.length; j++) prev[j] = prev[j - 1] + indelCost(B[j - 1]);
    for (i = 1; i <= A.length; i++) {
      curr[0] = prev[0] + indelCost(A[i - 1]);
      for (j = 1; j <= B.length; j++) {
        curr[j] = Math.min(
          prev[j] + indelCost(A[i - 1]),
          curr[j - 1] + indelCost(B[j - 1]),
          prev[j - 1] + subCost(A[i - 1], B[j - 1])
        );
      }
      var tmp = prev; prev = curr; curr = tmp;
    }
    return prev[B.length];
  }

  function weightedSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    var maxLen = Math.max(Array.from(a).length, Array.from(b).length);
    return Math.max(0, 1 - weightedDistance(a, b) / maxLen);
  }

  /* Short words (<=3 letters): prefix/containment (אב for אבא, אבאא
     for אבא) and weak final-letter swaps, which even weighted
     similarity can miss when combined with truncation. Prefix must
     cover at least half the target. The vocab guard runs first, so
     כל for כלב or שן for שנה (other real words) still reject. */
  function shortWordMatches(heardWord, targetWord) {
    var h = Array.from(heardWord), t = Array.from(targetWord);
    if (t.length > 3 || h.length === 0) return false;
    if (h[0] !== t[0]) return false;
    /* אבא/אמא differ by one letter: never let the short-word rule
       accept one for the other. */
    if ((targetWord === 'אבא' && heardWord.indexOf('אמ') === 0) ||
        (targetWord === 'אמא' && heardWord.indexOf('אב') === 0)) return false;
    if (targetWord.indexOf(heardWord) === 0 && h.length >= 2 &&
        h.length * 2 >= t.length) return true;
    if (heardWord.indexOf(targetWord) === 0 &&
        /^[אהוי]+$/.test(heardWord.slice(targetWord.length))) return true;
    if (h.length === t.length && WEAK.indexOf(t[t.length - 1]) !== -1 &&
        WEAK.indexOf(h[h.length - 1]) !== -1 &&
        h.slice(0, -1).join('') === t.slice(0, -1).join('')) return true;
    return false;
  }

  /* Clitic prefixes iOS dictation glues onto a lone word when it
     rewrites the child's answer as a phrase fragment: article ה,
     and ו/ב/ל/מ/ש (והכלב, בשר, לכלב, מכלב, שכלב). Up to two may
     stack (וה = and-the). כ is deliberately excluded: stripping it
     would turn כלב into לב. */
  var CLITICS = 'הובלמש';

  // Score one heard word against one target word (both normalized).
  function wordScore(heardWord, targetWord) {
    if (!heardWord || !targetWord) return 0;
    if (heardWord === targetWord) return 1;
    if (isAcceptedVariant(heardWord, targetWord)) return 1;
    if (isOtherVocabWord(heardWord, targetWord)) return 0;
    var best = shortWordMatches(heardWord, targetWord)
      ? 0.85 : weightedSimilarity(heardWord, targetWord);
    /* Clitic-stripped form: בשר/והכלב is the target wearing a
       prefix, not a different word. But בחלב strips to חלב, a
       different vocabulary word — that rejects outright, however
       the unstripped form scored. */
    var rest = heardWord;
    for (var n = 0; n < 2; n++) {
      if (rest.length <= 2 || CLITICS.indexOf(rest[0]) === -1) break;
      rest = rest.slice(1);
      if (rest === targetWord) return 1;
      if (isAcceptedVariant(rest, targetWord)) return 1;
      if (isOtherVocabWord(rest, targetWord)) return 0;
      var s = shortWordMatches(rest, targetWord)
        ? 0.85 : weightedSimilarity(rest, targetWord);
      if (s > best) best = s;
    }
    return best;
  }

  function wordMatches(heardWord, targetWord) {
    return wordScore(heardWord, targetWord) >= wordThreshold(targetWord);
  }

  /* Small function words weigh half in sentences: ASR dropping
     את/על/יש/אני must not sink an otherwise right 3-word sentence,
     while dropping a content word still does. */
  var SMALL_WORDS = {};
  ['את', 'על', 'אל', 'עמ', 'של', 'היא', 'הוא', 'אני', 'לא', 'מה',
   'זה', 'גמ', 'יש', 'אינ', 'לי', 'לו', 'לה', 'בו', 'בה', 'מנ',
   'כי', 'אמ', 'או', 'כל'].forEach(function (w) { SMALL_WORDS[w] = true; });
  function wordWeight(w) { return SMALL_WORDS[w] ? 0.5 : 1; }

  // Weighted longest subsequence of target words matched, in order.
  function matchedWordWeight(heardWords, targetWords) {
    var prev = [], curr = [], i, j;
    for (j = 0; j <= heardWords.length; j++) prev[j] = 0;
    for (i = 1; i <= targetWords.length; i++) {
      curr[0] = 0;
      for (j = 1; j <= heardWords.length; j++) {
        curr[j] = wordMatches(heardWords[j - 1], targetWords[i - 1])
          ? prev[j - 1] + wordWeight(targetWords[i - 1])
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
    /* Heard exactly a different vocabulary entry (incl. phrases like
       בית ספר for בית): that is another word, not a mishearing. */
    if (isOtherVocabWord(heardNorm, targetNorm)) return 0;
    var targetWords = targetNorm.split(' ');
    var heardWords = heardNorm.split(' ');
    if (targetWords.length === 1) {
      var best = 0;
      for (var i = 0; i < heardWords.length; i++) {
        var s = wordScore(heardWords[i], targetNorm);
        if (s > best) best = s;
      }
      /* ASR may join the target with a neighbour (זהכלב): character
         floor, but only when the joined form contains the target. */
      var joined = noSpaces(heardNorm);
      if (VOCAB_JOINED[joined] && VOCAB_JOINED[joined] !== targetNorm) return 0;
      if (joined.length > targetNorm.length &&
          joined.indexOf(targetNorm) !== -1) {
        best = Math.max(best, 0.85);
      }
      return best;
    }
    var totalWeight = 0;
    targetWords.forEach(function (w) { totalWeight += wordWeight(w); });
    var wordScoreRatio = matchedWordWeight(heardWords, targetWords) / totalWeight;
    /* Character floor only for ASR joining/splitting words, i.e. when
       the heard length is close to the target length. Without this,
       cheap weak-letter deletions let a sentence missing a whole
       content word pass on character similarity alone. */
    var heardJoined = noSpaces(heardNorm), targetJoined = noSpaces(targetNorm);
    var lenRatio = Math.min(heardJoined.length, targetJoined.length) /
      Math.max(heardJoined.length, targetJoined.length);
    /* The char floor must not bypass the vocab guard: יש לי חלב for
       יש לי כלב is another real word in the sentence, not a join/split. */
    var guardHit = heardWords.some(function (hw) {
      return targetWords.indexOf(hw) === -1 && targetWords.some(function (tw) {
        return isOtherVocabWord(hw, tw);
      });
    });
    var charScore = !guardHit && lenRatio >= 0.85
      ? weightedSimilarity(heardJoined, targetJoined) : 0;
    return Math.max(wordScoreRatio, charScore);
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
    var threshold = isSentence
      ? SENTENCE_THRESHOLD : wordThreshold(targetNorm);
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
    similarity: similarity,
    weightedSimilarity: weightedSimilarity,
    VOCAB_WORDS: VOCAB_WORDS
  };
});
