// alef-bet v2 content dataset — Hebrew reading game for Rin and Liv (Greek UI).
// Letters (22 + 5 final forms + soft/shin-sin variants), vowels, words, sentences, praise phrases.
// Every word/sentence: he = fully vocalised, plain = he with nikud stripped.
const AB_CONTENT = {
 "letters": [
  {
   "id": "alef",
   "ch": "א",
   "plain": "א",
   "name_he": "אָלֶף",
   "name_el": "άλεφ",
   "sound": "silent / a",
   "example": "aba",
   "order": 1,
   "isFinal": false
  },
  {
   "id": "bet",
   "ch": "בּ",
   "plain": "ב",
   "name_he": "בֵּית",
   "name_el": "μπετ",
   "sound": "b",
   "example": "bayit",
   "order": 2,
   "isFinal": false
  },
  {
   "id": "mem",
   "ch": "מ",
   "plain": "מ",
   "name_he": "מֵם",
   "name_el": "μεμ",
   "sound": "m",
   "example": "mayim",
   "order": 3,
   "isFinal": false
  },
  {
   "id": "lamed",
   "ch": "ל",
   "plain": "ל",
   "name_he": "לָמֶד",
   "name_el": "λάμεντ",
   "sound": "l",
   "example": "lehem",
   "order": 4,
   "isFinal": false
  },
  {
   "id": "tav",
   "ch": "תּ",
   "plain": "ת",
   "name_he": "תָּו",
   "name_el": "ταβ",
   "sound": "t",
   "example": "tapuach",
   "order": 5,
   "isFinal": false
  },
  {
   "id": "shin",
   "ch": "שׁ",
   "plain": "ש",
   "name_he": "שִׁין",
   "name_el": "σιν (sh)",
   "sound": "sh",
   "example": "shemesh",
   "order": 6,
   "isFinal": false
  },
  {
   "id": "nun",
   "ch": "נ",
   "plain": "נ",
   "name_he": "נוּן",
   "name_el": "νουν",
   "sound": "n",
   "example": "nahash",
   "order": 7,
   "isFinal": false
  },
  {
   "id": "nun_sofit",
   "ch": "ן",
   "plain": "ן",
   "name_he": "נוּן סוֹפִית",
   "name_el": "νουν τελικό",
   "sound": "n",
   "example": "limon",
   "order": 8,
   "isFinal": true
  },
  {
   "id": "resh",
   "ch": "ר",
   "plain": "ר",
   "name_he": "רֵישׁ",
   "name_el": "ρες",
   "sound": "r",
   "example": "rosh",
   "order": 9,
   "isFinal": false
  },
  {
   "id": "mem_sofit",
   "ch": "ם",
   "plain": "ם",
   "name_he": "מֵם סוֹפִית",
   "name_el": "μεμ τελικό",
   "sound": "m",
   "example": "mayim",
   "order": 10,
   "isFinal": true
  },
  {
   "id": "dalet",
   "ch": "ד",
   "plain": "ד",
   "name_he": "דָּלֶת",
   "name_el": "ντάλετ",
   "sound": "d",
   "example": "dag",
   "order": 11,
   "isFinal": false
  },
  {
   "id": "yod",
   "ch": "י",
   "plain": "י",
   "name_he": "יוֹד",
   "name_el": "γιοτ",
   "sound": "y",
   "example": "yad",
   "order": 12,
   "isFinal": false
  },
  {
   "id": "he",
   "ch": "ה",
   "plain": "ה",
   "name_he": "הֵא",
   "name_el": "χε (h)",
   "sound": "h",
   "example": "har",
   "order": 13,
   "isFinal": false
  },
  {
   "id": "vet",
   "ch": "ב",
   "plain": "ב",
   "name_he": "בֵית",
   "name_el": "βετ",
   "sound": "v",
   "example": "lavan",
   "order": 14,
   "isFinal": false
  },
  {
   "id": "vav",
   "ch": "ו",
   "plain": "ו",
   "name_he": "וָו",
   "name_el": "βαβ",
   "sound": "v",
   "example": "vered",
   "order": 15,
   "isFinal": false
  },
  {
   "id": "ayin",
   "ch": "ע",
   "plain": "ע",
   "name_he": "עַיִן",
   "name_el": "άιν",
   "sound": "silent / a",
   "example": "etz",
   "order": 16,
   "isFinal": false
  },
  {
   "id": "samech",
   "ch": "ס",
   "plain": "ס",
   "name_he": "סָמֶךְ",
   "name_el": "σάμεχ",
   "sound": "s",
   "example": "sus",
   "order": 17,
   "isFinal": false
  },
  {
   "id": "kaf",
   "ch": "כּ",
   "plain": "כ",
   "name_he": "כַּף",
   "name_el": "καφ",
   "sound": "k",
   "example": "kelev",
   "order": 18,
   "isFinal": false
  },
  {
   "id": "pe",
   "ch": "פּ",
   "plain": "פ",
   "name_he": "פֵּא",
   "name_el": "πε",
   "sound": "p",
   "example": "pil",
   "order": 19,
   "isFinal": false
  },
  {
   "id": "gimel",
   "ch": "ג",
   "plain": "ג",
   "name_he": "גִּימֶל",
   "name_el": "γκίμελ",
   "sound": "g",
   "example": "gamal",
   "order": 20,
   "isFinal": false
  },
  {
   "id": "zayin",
   "ch": "ז",
   "plain": "ז",
   "name_he": "זַיִן",
   "name_el": "ζάιν",
   "sound": "z",
   "example": "zeev",
   "order": 21,
   "isFinal": false
  },
  {
   "id": "het",
   "ch": "ח",
   "plain": "ח",
   "name_he": "חֵית",
   "name_el": "χετ (kh)",
   "sound": "kh",
   "example": "hatul",
   "order": 22,
   "isFinal": false
  },
  {
   "id": "tet",
   "ch": "ט",
   "plain": "ט",
   "name_he": "טֵית",
   "name_el": "τετ",
   "sound": "t",
   "example": "tov",
   "order": 23,
   "isFinal": false
  },
  {
   "id": "tzadi",
   "ch": "צ",
   "plain": "צ",
   "name_he": "צַדִי",
   "name_el": "τσάντι",
   "sound": "ts",
   "example": "tzav",
   "order": 24,
   "isFinal": false
  },
  {
   "id": "qof",
   "ch": "ק",
   "plain": "ק",
   "name_he": "קוֹף",
   "name_el": "κοφ",
   "sound": "k",
   "example": "qof",
   "order": 25,
   "isFinal": false
  },
  {
   "id": "kaf_sofit",
   "ch": "ך",
   "plain": "ך",
   "name_he": "כַּף סוֹפִית",
   "name_el": "καφ τελικό",
   "sound": "kh",
   "example": "melech",
   "order": 27,
   "isFinal": true
  },
  {
   "id": "pe_sofit",
   "ch": "ף",
   "plain": "ף",
   "name_he": "פֵּא סוֹפִית",
   "name_el": "πε τελικό",
   "sound": "f",
   "example": "qof",
   "order": 28,
   "isFinal": true
  },
  {
   "id": "tzadi_sofit",
   "ch": "ץ",
   "plain": "ץ",
   "name_he": "צַדִי סוֹפִית",
   "name_el": "τσάντι τελικό",
   "sound": "ts",
   "example": "etz",
   "order": 26,
   "isFinal": true
  },
  {
   "id": "khaf",
   "ch": "כ",
   "plain": "כ",
   "name_he": "כַף",
   "name_el": "χαφ",
   "sound": "kh",
   "example": "mechoar",
   "order": 29,
   "isFinal": false
  },
  {
   "id": "fe",
   "ch": "פ",
   "plain": "פ",
   "name_he": "פֵא",
   "name_el": "φε",
   "sound": "f",
   "example": "sefer",
   "order": 30,
   "isFinal": false
  },
  {
   "id": "sin",
   "ch": "שׂ",
   "plain": "ש",
   "name_he": "שִׂין",
   "name_el": "σιν (s)",
   "sound": "s",
   "example": "kves",
   "order": 31,
   "isFinal": false
  }
 ],
 "vowels": [
  {
   "id": "kamatz",
   "mark": "ָ",
   "display": "אָ",
   "name_he": "קָמָץ",
   "sound": "a",
   "name_el": "καμάτς"
  },
  {
   "id": "patach",
   "mark": "ַ",
   "display": "אַ",
   "name_he": "פַּתָּח",
   "sound": "a",
   "name_el": "πατάχ"
  },
  {
   "id": "hiriq",
   "mark": "ִ",
   "display": "אִ",
   "name_he": "חִירִיק",
   "sound": "i",
   "name_el": "χιρίκ"
  },
  {
   "id": "segol",
   "mark": "ֶ",
   "display": "אֶ",
   "name_he": "סֶגּוֹל",
   "sound": "e",
   "name_el": "σεγκόλ"
  },
  {
   "id": "tsere",
   "mark": "ֵ",
   "display": "אֵ",
   "name_he": "צֵירֵי",
   "sound": "e",
   "name_el": "τσερέ"
  },
  {
   "id": "holam",
   "mark": "ֹ",
   "display": "אֹ",
   "name_he": "חוֹלָם",
   "sound": "o",
   "name_el": "χολάμ"
  },
  {
   "id": "shuruk",
   "mark": "וּ",
   "display": "אוּ",
   "name_he": "שׁוּרוּק",
   "sound": "u",
   "name_el": "σουρούκ"
  },
  {
   "id": "qubutz",
   "mark": "ֻ",
   "display": "אֻ",
   "name_he": "קֻבּוּץ",
   "sound": "u",
   "name_el": "κουμπούτς"
  },
  {
   "id": "sheva",
   "mark": "ְ",
   "display": "אְ",
   "name_he": "שְׁוָא",
   "sound": "silent / short e",
   "name_el": "σεβά"
  }
 ],
 "words": [
  {
   "id": "kelev",
   "he": "כֶּלֶב",
   "plain": "כלב",
   "el": "σκύλος",
   "emoji": "🐶",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "hatul",
   "he": "חָתוּל",
   "plain": "חתול",
   "el": "γάτα",
   "emoji": "🐱",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "dag",
   "he": "דָּג",
   "plain": "דג",
   "el": "ψάρι",
   "emoji": "🐟",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "sus",
   "he": "סוּס",
   "plain": "סוס",
   "el": "άλογο",
   "emoji": "🐴",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "para",
   "he": "פָּרָה",
   "plain": "פרה",
   "el": "αγελάδα",
   "emoji": "🐮",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "kves",
   "he": "כֶּבֶשׂ",
   "plain": "כבש",
   "el": "πρόβατο",
   "emoji": "🐑",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "ez",
   "he": "עֵז",
   "plain": "עז",
   "el": "κατσίκα",
   "emoji": "🐐",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "arye",
   "he": "אַרְיֵה",
   "plain": "אריה",
   "el": "λιοντάρι",
   "emoji": "🦁",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "pil",
   "he": "פִּיל",
   "plain": "פיל",
   "el": "ελέφαντας",
   "emoji": "🐘",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "qof",
   "he": "קוֹף",
   "plain": "קוף",
   "el": "μαϊμού",
   "emoji": "🐵",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "tzav",
   "he": "צָב",
   "plain": "צב",
   "el": "χελώνα",
   "emoji": "🐢",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "tzipor",
   "he": "צִיפּוֹר",
   "plain": "ציפור",
   "el": "πουλί",
   "emoji": "🐦",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "barvaz",
   "he": "בַּרְוָז",
   "plain": "ברוז",
   "el": "πάπια",
   "emoji": "🦆",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "tarnegol",
   "he": "תַּרְנְגוֹל",
   "plain": "תרנגול",
   "el": "κόκορας",
   "emoji": "🐓",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "nahash",
   "he": "נָחָשׁ",
   "plain": "נחש",
   "el": "φίδι",
   "emoji": "🐍",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "zeev",
   "he": "זְאֵב",
   "plain": "זאב",
   "el": "λύκος",
   "emoji": "🐺",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "dov",
   "he": "דּוֹב",
   "plain": "דוב",
   "el": "αρκούδα",
   "emoji": "🐻",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "shual",
   "he": "שׁוּעָל",
   "plain": "שועל",
   "el": "αλεπού",
   "emoji": "🦊",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "gamal",
   "he": "גָּמָל",
   "plain": "גמל",
   "el": "καμήλα",
   "emoji": "🐫",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "hamor",
   "he": "חֲמוֹר",
   "plain": "חמור",
   "el": "γάιδαρος",
   "emoji": "🫏",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "akhbar",
   "he": "עַכְבָּר",
   "plain": "עכבר",
   "el": "ποντίκι",
   "emoji": "🐭",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "parpar",
   "he": "פַּרְפַּר",
   "plain": "פרפר",
   "el": "πεταλούδα",
   "emoji": "🦋",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "dvora",
   "he": "דְּבוֹרָה",
   "plain": "דבורה",
   "el": "μέλισσα",
   "emoji": "🐝",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "nemala",
   "he": "נְמָלָה",
   "plain": "נמלה",
   "el": "μυρμήγκι",
   "emoji": "🐜",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "hipushit",
   "he": "חִיפּוּשִׁית",
   "plain": "חיפושית",
   "el": "σκαθάρι",
   "emoji": "🪲",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "akavish",
   "he": "עַכָּבִישׁ",
   "plain": "עכביש",
   "el": "αράχνη",
   "emoji": "🕷️",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "hilazon",
   "he": "חִילָּזוֹן",
   "plain": "חילזון",
   "el": "σαλιγκάρι",
   "emoji": "🐌",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "yanshuf",
   "he": "יַנְשׁוּף",
   "plain": "ינשוף",
   "el": "κουκουβάγια",
   "emoji": "🦉",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "pengvin",
   "he": "פֶּנְגְּוִין",
   "plain": "פנגוין",
   "el": "πιγκουίνος",
   "emoji": "🐧",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "girafa",
   "he": "גִּירָפָה",
   "plain": "גירפה",
   "el": "καμηλοπάρδαλη",
   "emoji": "🦒",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "zebra",
   "he": "זֶבְּרָה",
   "plain": "זברה",
   "el": "ζέβρα",
   "emoji": "🦓",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "hipopotam",
   "he": "הִיפּוֹפּוֹטָם",
   "plain": "היפופוטם",
   "el": "ιπποπόταμος",
   "emoji": "🦛",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "kanguru",
   "he": "קַנְגּוּרוּ",
   "plain": "קנגורו",
   "el": "καγκουρό",
   "emoji": "🦘",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "arnav",
   "he": "אַרְנָב",
   "plain": "ארנב",
   "el": "κουνέλι",
   "emoji": "🐰",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "oger",
   "he": "אוֹגֵר",
   "plain": "אוגר",
   "el": "χάμστερ",
   "emoji": "🐹",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "tuki",
   "he": "תּוּכִּי",
   "plain": "תוכי",
   "el": "παπαγάλος",
   "emoji": "🦜",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "yona",
   "he": "יוֹנָה",
   "plain": "יונה",
   "el": "περιστέρι",
   "emoji": "🕊️",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "tzefardea",
   "he": "צְפַרְדֵּעַ",
   "plain": "צפרדע",
   "el": "βάτραχος",
   "emoji": "🐸",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "ayal",
   "he": "אַיָּל",
   "plain": "איל",
   "el": "ελάφι",
   "emoji": "🦌",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "hazir",
   "he": "חֲזִיר",
   "plain": "חזיר",
   "el": "γουρούνι",
   "emoji": "🐷",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "namer",
   "he": "נָמֵר",
   "plain": "נמר",
   "el": "λεοπάρδαλη",
   "emoji": "🐆",
   "level": 1,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "tigris",
   "he": "טִיגְרִיס",
   "plain": "טיגריס",
   "el": "τίγρη",
   "emoji": "🐅",
   "level": 4,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "koala",
   "he": "קוֹאָלָה",
   "plain": "קואלה",
   "el": "κοάλα",
   "emoji": "🐨",
   "level": 3,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "panda",
   "he": "פַּנְדָּה",
   "plain": "פנדה",
   "el": "πάντα",
   "emoji": "🐼",
   "level": 2,
   "theme": "animals",
   "pic": true
  },
  {
   "id": "lehem",
   "he": "לֶחֶם",
   "plain": "לחם",
   "el": "ψωμί",
   "emoji": "🍞",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "tapuach",
   "he": "תַּפּוּחַ",
   "plain": "תפוח",
   "el": "μήλο",
   "emoji": "🍎",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "banana",
   "he": "בָּנָנָה",
   "plain": "בננה",
   "el": "μπανάνα",
   "emoji": "🍌",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "tapuz",
   "he": "תַּפּוּז",
   "plain": "תפוז",
   "el": "πορτοκάλι",
   "emoji": "🍊",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "limon",
   "he": "לִימוֹן",
   "plain": "לימון",
   "el": "λεμόνι",
   "emoji": "🍋",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "anavim",
   "he": "עֲנָבִים",
   "plain": "ענבים",
   "el": "σταφύλια",
   "emoji": "🍇",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "avtiach",
   "he": "אֲבַטִּיחַ",
   "plain": "אבטיח",
   "el": "καρπούζι",
   "emoji": "🍉",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "tut",
   "he": "תּוּת",
   "plain": "תות",
   "el": "φράουλα",
   "emoji": "🍓",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "agvania",
   "he": "עַגְבָנִיָּה",
   "plain": "עגבניה",
   "el": "ντομάτα",
   "emoji": "🍅",
   "level": 4,
   "theme": "food",
   "pic": true
  },
  {
   "id": "melafefon",
   "he": "מְלָפְפוֹן",
   "plain": "מלפפון",
   "el": "αγγούρι",
   "emoji": "🥒",
   "level": 4,
   "theme": "food",
   "pic": true
  },
  {
   "id": "gezer",
   "he": "גֶּזֶר",
   "plain": "גזר",
   "el": "καρότο",
   "emoji": "🥕",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "tapuach_adama",
   "he": "תַּפּוּחַ אֲדָמָה",
   "plain": "תפוח אדמה",
   "el": "πατάτα",
   "emoji": "🥔",
   "level": 4,
   "theme": "food",
   "pic": true
  },
  {
   "id": "batzal",
   "he": "בָּצָל",
   "plain": "בצל",
   "el": "κρεμμύδι",
   "emoji": "🧅",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "shum",
   "he": "שׁוּם",
   "plain": "שום",
   "el": "σκόρδο",
   "emoji": "🧄",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "beitsa",
   "he": "בֵּיצָה",
   "plain": "ביצה",
   "el": "αυγό",
   "emoji": "🥚",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "gvina",
   "he": "גְּבִינָה",
   "plain": "גבינה",
   "el": "τυρί",
   "emoji": "🧀",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "halav",
   "he": "חָלָב",
   "plain": "חלב",
   "el": "γάλα",
   "emoji": "🥛",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "mayim",
   "he": "מַיִם",
   "plain": "מים",
   "el": "νερό",
   "emoji": "💧",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "mitz",
   "he": "מִיץ",
   "plain": "מיץ",
   "el": "χυμός",
   "emoji": "🧃",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "glida",
   "he": "גְּלִידָה",
   "plain": "גלידה",
   "el": "παγωτό",
   "emoji": "🍦",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "uga",
   "he": "עוּגָה",
   "plain": "עוגה",
   "el": "κέικ",
   "emoji": "🍰",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "shokolad",
   "he": "שׁוֹקוֹלָד",
   "plain": "שוקולד",
   "el": "σοκολάτα",
   "emoji": "🍫",
   "level": 4,
   "theme": "food",
   "pic": true
  },
  {
   "id": "sukariya",
   "he": "סֻכָּרִיָּה",
   "plain": "סכריה",
   "el": "καραμέλα",
   "emoji": "🍬",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "orez",
   "he": "אוֹרֶז",
   "plain": "אורז",
   "el": "ρύζι",
   "emoji": "🍚",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "pasta",
   "he": "פַּסְטָה",
   "plain": "פסטה",
   "el": "ζυμαρικά",
   "emoji": "🍝",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "pitza",
   "he": "פִּיצָה",
   "plain": "פיצה",
   "el": "πίτσα",
   "emoji": "🍕",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "hamburger",
   "he": "הַמְבּוּרְגֶּר",
   "plain": "המבורגר",
   "el": "χάμπουργκερ",
   "emoji": "🍔",
   "level": 4,
   "theme": "food",
   "pic": true
  },
  {
   "id": "salat",
   "he": "סָלָט",
   "plain": "סלט",
   "el": "σαλάτα",
   "emoji": "🥗",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "marak",
   "he": "מָרָק",
   "plain": "מרק",
   "el": "σούπα",
   "emoji": "🍲",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "zayit",
   "he": "זַיִת",
   "plain": "זית",
   "el": "ελιά",
   "emoji": "🫒",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "devash",
   "he": "דְּבַשׁ",
   "plain": "דבש",
   "el": "μέλι",
   "emoji": "🍯",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "sukar",
   "he": "סֻכָּר",
   "plain": "סכר",
   "el": "ζάχαρη",
   "emoji": "",
   "level": 2,
   "theme": "food",
   "pic": false
  },
  {
   "id": "melach",
   "he": "מֶלַח",
   "plain": "מלח",
   "el": "αλάτι",
   "emoji": "🧂",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "pilpel",
   "he": "פִּלְפֵּל",
   "plain": "פלפל",
   "el": "πιπεριά",
   "emoji": "🫑",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "hatzil",
   "he": "חֲצִיל",
   "plain": "חציל",
   "el": "μελιτζάνα",
   "emoji": "🍆",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "tiros",
   "he": "תִּירָס",
   "plain": "תירס",
   "el": "καλαμπόκι",
   "emoji": "🌽",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "afarsek",
   "he": "אֲפַרְסֵק",
   "plain": "אפרסק",
   "el": "ροδάκινο",
   "emoji": "🍑",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "agas",
   "he": "אַגָּס",
   "plain": "אגס",
   "el": "αχλάδι",
   "emoji": "🍐",
   "level": 1,
   "theme": "food",
   "pic": true
  },
  {
   "id": "ananas",
   "he": "אֲנָנָס",
   "plain": "אננס",
   "el": "ανανάς",
   "emoji": "🍍",
   "level": 2,
   "theme": "food",
   "pic": true
  },
  {
   "id": "avokado",
   "he": "אָבוֹקָדוֹ",
   "plain": "אבוקדו",
   "el": "αβοκάντο",
   "emoji": "🥑",
   "level": 4,
   "theme": "food",
   "pic": true
  },
  {
   "id": "dovdevan",
   "he": "דֻּבְדְּבָן",
   "plain": "דבדבן",
   "el": "κεράσι",
   "emoji": "🍒",
   "level": 3,
   "theme": "food",
   "pic": true
  },
  {
   "id": "rimon",
   "he": "רִימּוֹן",
   "plain": "רימון",
   "el": "ρόδι",
   "emoji": "",
   "level": 3,
   "theme": "food",
   "pic": false
  },
  {
   "id": "teena",
   "he": "תְּאֵנָה",
   "plain": "תאנה",
   "el": "σύκο",
   "emoji": "",
   "level": 2,
   "theme": "food",
   "pic": false
  },
  {
   "id": "bayit",
   "he": "בַּיִת",
   "plain": "בית",
   "el": "σπίτι",
   "emoji": "🏠",
   "level": 1,
   "theme": "home",
   "pic": true
  },
  {
   "id": "heder",
   "he": "חֶדֶר",
   "plain": "חדר",
   "el": "δωμάτιο",
   "emoji": "",
   "level": 1,
   "theme": "home",
   "pic": false
  },
  {
   "id": "mita",
   "he": "מִיטָּה",
   "plain": "מיטה",
   "el": "κρεβάτι",
   "emoji": "🛏️",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "kise",
   "he": "כִּיסֵּא",
   "plain": "כיסא",
   "el": "καρέκλα",
   "emoji": "🪑",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "shulhan",
   "he": "שֻׁלְחָן",
   "plain": "שלחן",
   "el": "τραπέζι",
   "emoji": "",
   "level": 2,
   "theme": "home",
   "pic": false
  },
  {
   "id": "delet",
   "he": "דֶּלֶת",
   "plain": "דלת",
   "el": "πόρτα",
   "emoji": "🚪",
   "level": 1,
   "theme": "home",
   "pic": true
  },
  {
   "id": "halon",
   "he": "חַלּוֹן",
   "plain": "חלון",
   "el": "παράθυρο",
   "emoji": "🪟",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "mitbach",
   "he": "מִטְבָּח",
   "plain": "מטבח",
   "el": "κουζίνα",
   "emoji": "",
   "level": 2,
   "theme": "home",
   "pic": false
  },
  {
   "id": "ambatia",
   "he": "אַמְבַּטְיָה",
   "plain": "אמבטיה",
   "el": "μπανιέρα",
   "emoji": "🛁",
   "level": 4,
   "theme": "home",
   "pic": true
  },
  {
   "id": "miklahat",
   "he": "מִקְלַחַת",
   "plain": "מקלחת",
   "el": "ντους",
   "emoji": "🚿",
   "level": 3,
   "theme": "home",
   "pic": true
  },
  {
   "id": "shirutim",
   "he": "שֵׁירוּתִים",
   "plain": "שירותים",
   "el": "τουαλέτα",
   "emoji": "🚽",
   "level": 4,
   "theme": "home",
   "pic": true
  },
  {
   "id": "salon",
   "he": "סָלוֹן",
   "plain": "סלון",
   "el": "σαλόνι",
   "emoji": "",
   "level": 2,
   "theme": "home",
   "pic": false
  },
  {
   "id": "gag",
   "he": "גַּג",
   "plain": "גג",
   "el": "στέγη",
   "emoji": "",
   "level": 1,
   "theme": "home",
   "pic": false
  },
  {
   "id": "madregot",
   "he": "מַדְרֵגוֹת",
   "plain": "מדרגות",
   "el": "σκάλες",
   "emoji": "",
   "level": 4,
   "theme": "home",
   "pic": false
  },
  {
   "id": "menora",
   "he": "מְנוֹרָה",
   "plain": "מנורה",
   "el": "λάμπα",
   "emoji": "💡",
   "level": 3,
   "theme": "home",
   "pic": true
  },
  {
   "id": "sapa",
   "he": "סַפָּה",
   "plain": "ספה",
   "el": "καναπές",
   "emoji": "🛋️",
   "level": 1,
   "theme": "home",
   "pic": true
  },
  {
   "id": "shtiach",
   "he": "שָׁטִיחַ",
   "plain": "שטיח",
   "el": "χαλί",
   "emoji": "",
   "level": 2,
   "theme": "home",
   "pic": false
  },
  {
   "id": "marea",
   "he": "מַרְאָה",
   "plain": "מראה",
   "el": "καθρέφτης",
   "emoji": "🪞",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "shaon",
   "he": "שָׁעוֹן",
   "plain": "שעון",
   "el": "ρολόι",
   "emoji": "🕐",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "mafteach",
   "he": "מַפְתֵּחַ",
   "plain": "מפתח",
   "el": "κλειδί",
   "emoji": "🔑",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "telefon",
   "he": "טֶלֶפוֹן",
   "plain": "טלפון",
   "el": "τηλέφωνο",
   "emoji": "📱",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "mahshev",
   "he": "מַחְשֵׁב",
   "plain": "מחשב",
   "el": "υπολογιστής",
   "emoji": "💻",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "televizya",
   "he": "טֶלֶוִויזְיָה",
   "plain": "טלוויזיה",
   "el": "τηλεόραση",
   "emoji": "📺",
   "level": 4,
   "theme": "home",
   "pic": true
  },
  {
   "id": "mitriya",
   "he": "מִטְרִיָּיה",
   "plain": "מטרייה",
   "el": "ομπρέλα",
   "emoji": "☂️",
   "level": 4,
   "theme": "home",
   "pic": true
  },
  {
   "id": "kapit",
   "he": "כַּפִּית",
   "plain": "כפית",
   "el": "κουταλάκι",
   "emoji": "🥄",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "mazleg",
   "he": "מַזְלֵג",
   "plain": "מזלג",
   "el": "πιρούνι",
   "emoji": "🍴",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "sakin",
   "he": "סַכִּין",
   "plain": "סכין",
   "el": "μαχαίρι",
   "emoji": "🔪",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "tzalahat",
   "he": "צַלַּחַת",
   "plain": "צלחת",
   "el": "πιάτο",
   "emoji": "🍽️",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "kos",
   "he": "כּוֹס",
   "plain": "כוס",
   "el": "ποτήρι",
   "emoji": "🥤",
   "level": 1,
   "theme": "home",
   "pic": true
  },
  {
   "id": "bakbuk",
   "he": "בַּקְבּוּק",
   "plain": "בקבוק",
   "el": "μπουκάλι",
   "emoji": "",
   "level": 3,
   "theme": "home",
   "pic": false
  },
  {
   "id": "sir",
   "he": "סִיר",
   "plain": "סיר",
   "el": "κατσαρόλα",
   "emoji": "",
   "level": 1,
   "theme": "home",
   "pic": false
  },
  {
   "id": "magevet",
   "he": "מַגֶּבֶת",
   "plain": "מגבת",
   "el": "πετσέτα",
   "emoji": "",
   "level": 2,
   "theme": "home",
   "pic": false
  },
  {
   "id": "savon",
   "he": "סַבּוֹן",
   "plain": "סבון",
   "el": "σαπούνι",
   "emoji": "🧼",
   "level": 2,
   "theme": "home",
   "pic": true
  },
  {
   "id": "mivreshet",
   "he": "מִבְרֶשֶׁת",
   "plain": "מברשת",
   "el": "βούρτσα",
   "emoji": "",
   "level": 3,
   "theme": "home",
   "pic": false
  },
  {
   "id": "gina",
   "he": "גִּינָּה",
   "plain": "גינה",
   "el": "κήπος",
   "emoji": "",
   "level": 2,
   "theme": "home",
   "pic": false
  },
  {
   "id": "mirpeset",
   "he": "מִרְפֶּסֶת",
   "plain": "מרפסת",
   "el": "μπαλκόνι",
   "emoji": "",
   "level": 3,
   "theme": "home",
   "pic": false
  },
  {
   "id": "maalit",
   "he": "מַעֲלִית",
   "plain": "מעלית",
   "el": "ασανσέρ",
   "emoji": "🛗",
   "level": 3,
   "theme": "home",
   "pic": true
  },
  {
   "id": "sefer",
   "he": "סֵפֶר",
   "plain": "ספר",
   "el": "βιβλίο",
   "emoji": "📖",
   "level": 1,
   "theme": "school",
   "pic": true
  },
  {
   "id": "mahberet",
   "he": "מַחְבֶּרֶת",
   "plain": "מחברת",
   "el": "τετράδιο",
   "emoji": "📓",
   "level": 3,
   "theme": "school",
   "pic": true
  },
  {
   "id": "iparon",
   "he": "עִיפָּרוֹן",
   "plain": "עיפרון",
   "el": "μολύβι",
   "emoji": "✏️",
   "level": 4,
   "theme": "school",
   "pic": true
  },
  {
   "id": "et",
   "he": "עֵט",
   "plain": "עט",
   "el": "στυλό",
   "emoji": "🖊️",
   "level": 1,
   "theme": "school",
   "pic": true
  },
  {
   "id": "mahak",
   "he": "מַחַק",
   "plain": "מחק",
   "el": "γόμα",
   "emoji": "",
   "level": 1,
   "theme": "school",
   "pic": false
  },
  {
   "id": "sargel",
   "he": "סַרְגֵּל",
   "plain": "סרגל",
   "el": "χάρακας",
   "emoji": "📏",
   "level": 2,
   "theme": "school",
   "pic": true
  },
  {
   "id": "misparayim",
   "he": "מִסְפָּרַיִים",
   "plain": "מספריים",
   "el": "ψαλίδι",
   "emoji": "✂️",
   "level": 4,
   "theme": "school",
   "pic": true
  },
  {
   "id": "tik",
   "he": "תִּיק",
   "plain": "תיק",
   "el": "τσάντα",
   "emoji": "🎒",
   "level": 1,
   "theme": "school",
   "pic": true
  },
  {
   "id": "beit_sefer",
   "he": "בֵּית סֵפֶר",
   "plain": "בית ספר",
   "el": "σχολείο",
   "emoji": "🏫",
   "level": 4,
   "theme": "school",
   "pic": true
  },
  {
   "id": "kita",
   "he": "כִּיתָּה",
   "plain": "כיתה",
   "el": "τάξη",
   "emoji": "",
   "level": 2,
   "theme": "school",
   "pic": false
  },
  {
   "id": "moreh",
   "he": "מוֹרֶה",
   "plain": "מורה",
   "el": "δάσκαλος",
   "emoji": "",
   "level": 2,
   "theme": "school",
   "pic": false
  },
  {
   "id": "mora",
   "he": "מוֹרָה",
   "plain": "מורה",
   "el": "δασκάλα",
   "emoji": "",
   "level": 2,
   "theme": "school",
   "pic": false
  },
  {
   "id": "talmid",
   "he": "תַּלְמִיד",
   "plain": "תלמיד",
   "el": "μαθητής",
   "emoji": "",
   "level": 3,
   "theme": "school",
   "pic": false
  },
  {
   "id": "talmida",
   "he": "תַּלְמִידָה",
   "plain": "תלמידה",
   "el": "μαθήτρια",
   "emoji": "",
   "level": 4,
   "theme": "school",
   "pic": false
  },
  {
   "id": "luach",
   "he": "לוּחַ",
   "plain": "לוח",
   "el": "πίνακας",
   "emoji": "",
   "level": 1,
   "theme": "school",
   "pic": false
  },
  {
   "id": "gir",
   "he": "גִּיר",
   "plain": "גיר",
   "el": "κιμωλία",
   "emoji": "",
   "level": 1,
   "theme": "school",
   "pic": false
  },
  {
   "id": "tzvaim",
   "he": "צְבָעִים",
   "plain": "צבעים",
   "el": "χρώματα",
   "emoji": "🎨",
   "level": 3,
   "theme": "school",
   "pic": true
  },
  {
   "id": "mihol",
   "he": "מִכְחוֹל",
   "plain": "מכחול",
   "el": "πινέλο",
   "emoji": "🖌️",
   "level": 3,
   "theme": "school",
   "pic": true
  },
  {
   "id": "devek",
   "he": "דֶּבֶק",
   "plain": "דבק",
   "el": "κόλλα",
   "emoji": "",
   "level": 1,
   "theme": "school",
   "pic": false
  },
  {
   "id": "niyar",
   "he": "נְיָיר",
   "plain": "נייר",
   "el": "χαρτί",
   "emoji": "📄",
   "level": 2,
   "theme": "school",
   "pic": true
  },
  {
   "id": "mispar",
   "he": "מִסְפָּר",
   "plain": "מספר",
   "el": "αριθμός",
   "emoji": "🔢",
   "level": 2,
   "theme": "school",
   "pic": true
  },
  {
   "id": "ot",
   "he": "אוֹת",
   "plain": "אות",
   "el": "γράμμα",
   "emoji": "🔤",
   "level": 1,
   "theme": "school",
   "pic": true
  },
  {
   "id": "mila",
   "he": "מִילָּה",
   "plain": "מילה",
   "el": "λέξη",
   "emoji": "",
   "level": 2,
   "theme": "school",
   "pic": false
  },
  {
   "id": "mishpat",
   "he": "מִשְׁפָּט",
   "plain": "משפט",
   "el": "πρόταση",
   "emoji": "",
   "level": 2,
   "theme": "school",
   "pic": false
  },
  {
   "id": "sheela",
   "he": "שְׁאֵלָה",
   "plain": "שאלה",
   "el": "ερώτηση",
   "emoji": "❓",
   "level": 2,
   "theme": "school",
   "pic": true
  },
  {
   "id": "tshuva",
   "he": "תְּשׁוּבָה",
   "plain": "תשובה",
   "el": "απάντηση",
   "emoji": "",
   "level": 3,
   "theme": "school",
   "pic": false
  },
  {
   "id": "hafsaka",
   "he": "הַפְסָקָה",
   "plain": "הפסקה",
   "el": "διάλειμμα",
   "emoji": "",
   "level": 3,
   "theme": "school",
   "pic": false
  },
  {
   "id": "shiur",
   "he": "שִׁיעוּר",
   "plain": "שיעור",
   "el": "μάθημα",
   "emoji": "",
   "level": 3,
   "theme": "school",
   "pic": false
  },
  {
   "id": "mikhtav",
   "he": "מִכְתָּב",
   "plain": "מכתב",
   "el": "γράμμα (επιστολή)",
   "emoji": "✉️",
   "level": 2,
   "theme": "school",
   "pic": true
  },
  {
   "id": "rosh",
   "he": "רֹאשׁ",
   "plain": "ראש",
   "el": "κεφάλι",
   "emoji": "",
   "level": 1,
   "theme": "body",
   "pic": false
  },
  {
   "id": "panim",
   "he": "פָּנִים",
   "plain": "פנים",
   "el": "πρόσωπο",
   "emoji": "😀",
   "level": 2,
   "theme": "body",
   "pic": true
  },
  {
   "id": "ayin_eye",
   "he": "עַיִן",
   "plain": "עין",
   "el": "μάτι",
   "emoji": "👁️",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "af",
   "he": "אַף",
   "plain": "אף",
   "el": "μύτη",
   "emoji": "👃",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "peh",
   "he": "פֶּה",
   "plain": "פה",
   "el": "στόμα",
   "emoji": "👄",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "shen",
   "he": "שֵׁן",
   "plain": "שן",
   "el": "δόντι",
   "emoji": "🦷",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "lashon",
   "he": "לָשׁוֹן",
   "plain": "לשון",
   "el": "γλώσσα",
   "emoji": "👅",
   "level": 2,
   "theme": "body",
   "pic": true
  },
  {
   "id": "ozen",
   "he": "אוֹזֶן",
   "plain": "אוזן",
   "el": "αυτί",
   "emoji": "👂",
   "level": 2,
   "theme": "body",
   "pic": true
  },
  {
   "id": "sear",
   "he": "שֵׂיעָר",
   "plain": "שיער",
   "el": "μαλλιά",
   "emoji": "",
   "level": 2,
   "theme": "body",
   "pic": false
  },
  {
   "id": "yad",
   "he": "יָד",
   "plain": "יד",
   "el": "χέρι",
   "emoji": "✋",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "etzba",
   "he": "אֶצְבַּע",
   "plain": "אצבע",
   "el": "δάχτυλο",
   "emoji": "☝️",
   "level": 2,
   "theme": "body",
   "pic": true
  },
  {
   "id": "regel",
   "he": "רֶגֶל",
   "plain": "רגל",
   "el": "πόδι",
   "emoji": "🦵",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "berech",
   "he": "בֶּרֶךְ",
   "plain": "ברך",
   "el": "γόνατο",
   "emoji": "",
   "level": 2,
   "theme": "body",
   "pic": false
  },
  {
   "id": "beten",
   "he": "בֶּטֶן",
   "plain": "בטן",
   "el": "κοιλιά",
   "emoji": "",
   "level": 1,
   "theme": "body",
   "pic": false
  },
  {
   "id": "gav",
   "he": "גַּב",
   "plain": "גב",
   "el": "πλάτη",
   "emoji": "",
   "level": 1,
   "theme": "body",
   "pic": false
  },
  {
   "id": "katef",
   "he": "כָּתֵף",
   "plain": "כתף",
   "el": "ώμος",
   "emoji": "",
   "level": 2,
   "theme": "body",
   "pic": false
  },
  {
   "id": "tzavar",
   "he": "צַוָּואר",
   "plain": "צוואר",
   "el": "λαιμός",
   "emoji": "",
   "level": 3,
   "theme": "body",
   "pic": false
  },
  {
   "id": "lev",
   "he": "לֵב",
   "plain": "לב",
   "el": "καρδιά",
   "emoji": "❤️",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "moach",
   "he": "מוֹחַ",
   "plain": "מוח",
   "el": "εγκέφαλος",
   "emoji": "🧠",
   "level": 2,
   "theme": "body",
   "pic": true
  },
  {
   "id": "etzem",
   "he": "עֶצֶם",
   "plain": "עצם",
   "el": "κόκαλο",
   "emoji": "🦴",
   "level": 1,
   "theme": "body",
   "pic": true
  },
  {
   "id": "or_skin",
   "he": "עוֹר",
   "plain": "עור",
   "el": "δέρμα",
   "emoji": "",
   "level": 1,
   "theme": "body",
   "pic": false
  },
  {
   "id": "tziporen",
   "he": "צִיפּוֹרֶן",
   "plain": "ציפורן",
   "el": "νύχι",
   "emoji": "💅",
   "level": 4,
   "theme": "body",
   "pic": true
  },
  {
   "id": "safa_lip",
   "he": "שָׂפָה",
   "plain": "שפה",
   "el": "χείλος",
   "emoji": "",
   "level": 2,
   "theme": "body",
   "pic": false
  },
  {
   "id": "lehi",
   "he": "לֶחִי",
   "plain": "לחי",
   "el": "μάγουλο",
   "emoji": "",
   "level": 1,
   "theme": "body",
   "pic": false
  },
  {
   "id": "santar",
   "he": "סַנְטֵר",
   "plain": "סנטר",
   "el": "πηγούνι",
   "emoji": "",
   "level": 2,
   "theme": "body",
   "pic": false
  },
  {
   "id": "metzach",
   "he": "מֵצַח",
   "plain": "מצח",
   "el": "μέτωπο",
   "emoji": "",
   "level": 1,
   "theme": "body",
   "pic": false
  },
  {
   "id": "shemesh",
   "he": "שֶׁמֶשׁ",
   "plain": "שמש",
   "el": "ήλιος",
   "emoji": "☀️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "yareach",
   "he": "יָרֵחַ",
   "plain": "ירח",
   "el": "φεγγάρι",
   "emoji": "🌙",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "kochav",
   "he": "כּוֹכָב",
   "plain": "כוכב",
   "el": "αστέρι",
   "emoji": "⭐",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "shamayim",
   "he": "שָׁמַיִים",
   "plain": "שמיים",
   "el": "ουρανός",
   "emoji": "",
   "level": 3,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "anan",
   "he": "עָנָן",
   "plain": "ענן",
   "el": "σύννεφο",
   "emoji": "☁️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "geshem",
   "he": "גֶּשֶׁם",
   "plain": "גשם",
   "el": "βροχή",
   "emoji": "🌧️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "sheleg",
   "he": "שֶׁלֶג",
   "plain": "שלג",
   "el": "χιόνι",
   "emoji": "❄️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "ruach",
   "he": "רוּחַ",
   "plain": "רוח",
   "el": "άνεμος",
   "emoji": "🌬️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "etz",
   "he": "עֵץ",
   "plain": "עץ",
   "el": "δέντρο",
   "emoji": "🌳",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "perach",
   "he": "פֶּרַח",
   "plain": "פרח",
   "el": "λουλούδι",
   "emoji": "🌸",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "vered",
   "he": "וֶרֶד",
   "plain": "ורד",
   "el": "τριαντάφυλλο",
   "emoji": "🌹",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "esev",
   "he": "עֵשֶׂב",
   "plain": "עשב",
   "el": "γρασίδι",
   "emoji": "🌿",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "ale_leaf",
   "he": "עָלֶה",
   "plain": "עלה",
   "el": "φύλλο",
   "emoji": "🍃",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "har",
   "he": "הַר",
   "plain": "הר",
   "el": "βουνό",
   "emoji": "⛰️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "nahal",
   "he": "נַחַל",
   "plain": "נחל",
   "el": "ρυάκι",
   "emoji": "",
   "level": 1,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "nahar",
   "he": "נָהָר",
   "plain": "נהר",
   "el": "ποτάμι",
   "emoji": "🏞️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "agam",
   "he": "אֲגַם",
   "plain": "אגם",
   "el": "λίμνη",
   "emoji": "",
   "level": 2,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "yaar",
   "he": "יַעַר",
   "plain": "יער",
   "el": "δάσος",
   "emoji": "🌲",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "midbar",
   "he": "מִדְבָּר",
   "plain": "מדבר",
   "el": "έρημος",
   "emoji": "🏜️",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "even",
   "he": "אֶבֶן",
   "plain": "אבן",
   "el": "πέτρα",
   "emoji": "🪨",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "adama",
   "he": "אֲדָמָה",
   "plain": "אדמה",
   "el": "γη",
   "emoji": "",
   "level": 2,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "keshet",
   "he": "קֶשֶׁת",
   "plain": "קשת",
   "el": "ουράνιο τόξο",
   "emoji": "🌈",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "barak",
   "he": "בָּרָק",
   "plain": "ברק",
   "el": "αστραπή",
   "emoji": "⚡",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "raam",
   "he": "רַעַם",
   "plain": "רעם",
   "el": "βροντή",
   "emoji": "🌩️",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "boker",
   "he": "בּוֹקֶר",
   "plain": "בוקר",
   "el": "πρωί",
   "emoji": "🌅",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "erev",
   "he": "עֶרֶב",
   "plain": "ערב",
   "el": "βράδυ",
   "emoji": "🌆",
   "level": 1,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "laila",
   "he": "לַיְלָה",
   "plain": "לילה",
   "el": "νύχτα",
   "emoji": "🌃",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "yom",
   "he": "יוֹם",
   "plain": "יום",
   "el": "μέρα",
   "emoji": "",
   "level": 1,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "shana",
   "he": "שָׁנָה",
   "plain": "שנה",
   "el": "χρόνος",
   "emoji": "",
   "level": 1,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "hodesh",
   "he": "חוֹדֶשׁ",
   "plain": "חודש",
   "el": "μήνας",
   "emoji": "",
   "level": 2,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "shavua",
   "he": "שָׁבוּעַ",
   "plain": "שבוע",
   "el": "εβδομάδα",
   "emoji": "",
   "level": 2,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "aviv",
   "he": "אָבִיב",
   "plain": "אביב",
   "el": "άνοιξη",
   "emoji": "🌷",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "kayitz",
   "he": "קַיִץ",
   "plain": "קיץ",
   "el": "καλοκαίρι",
   "emoji": "",
   "level": 1,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "stav",
   "he": "סְתָיו",
   "plain": "סתיו",
   "el": "φθινόπωρο",
   "emoji": "🍂",
   "level": 2,
   "theme": "nature",
   "pic": true
  },
  {
   "id": "horef",
   "he": "חוֹרֶף",
   "plain": "חורף",
   "el": "χειμώνας",
   "emoji": "",
   "level": 2,
   "theme": "nature",
   "pic": false
  },
  {
   "id": "yam",
   "he": "יָם",
   "plain": "ים",
   "el": "θάλασσα",
   "emoji": "🌊",
   "level": 1,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "hof",
   "he": "חוֹף",
   "plain": "חוף",
   "el": "παραλία",
   "emoji": "🏖️",
   "level": 1,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "gal",
   "he": "גַּל",
   "plain": "גל",
   "el": "κύμα",
   "emoji": "",
   "level": 1,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "sira",
   "he": "סִירָה",
   "plain": "סירה",
   "el": "βάρκα",
   "emoji": "⛵",
   "level": 2,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "oniya",
   "he": "אֳנִיָּיה",
   "plain": "אנייה",
   "el": "πλοίο",
   "emoji": "🚢",
   "level": 3,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "tzedef",
   "he": "צֶדֶף",
   "plain": "צדף",
   "el": "κοχύλι",
   "emoji": "🐚",
   "level": 1,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "sela",
   "he": "סֶלַע",
   "plain": "סלע",
   "el": "βράχος",
   "emoji": "",
   "level": 1,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "mifras",
   "he": "מִפְרָשׂ",
   "plain": "מפרש",
   "el": "πανί (ιστίο)",
   "emoji": "",
   "level": 2,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "breicha",
   "he": "בְּרֵיכָה",
   "plain": "בריכה",
   "el": "πισίνα",
   "emoji": "",
   "level": 3,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "beged_yam",
   "he": "בֶּגֶד יָם",
   "plain": "בגד ים",
   "el": "μαγιό",
   "emoji": "🩱",
   "level": 3,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "mishkafey_shemesh",
   "he": "מִשְׁקְפֵי שֶׁמֶשׁ",
   "plain": "משקפי שמש",
   "el": "γυαλιά ηλίου",
   "emoji": "🕶️",
   "level": 4,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "dli",
   "he": "דְּלִי",
   "plain": "דלי",
   "el": "κουβάς",
   "emoji": "🪣",
   "level": 1,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "i_island",
   "he": "אִי",
   "plain": "אי",
   "el": "νησί",
   "emoji": "🏝️",
   "level": 1,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "migdalor",
   "he": "מִגְדַּלּוֹר",
   "plain": "מגדלור",
   "el": "φάρος",
   "emoji": "",
   "level": 4,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "namal",
   "he": "נָמָל",
   "plain": "נמל",
   "el": "λιμάνι",
   "emoji": "",
   "level": 1,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "shachyan",
   "he": "שַׂחְיָין",
   "plain": "שחיין",
   "el": "κολυμβητής",
   "emoji": "🏊",
   "level": 3,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "glishan",
   "he": "גַּלְשָׁן",
   "plain": "גלשן",
   "el": "σέρφερ",
   "emoji": "🏄",
   "level": 2,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "tzolel",
   "he": "צוֹלֵל",
   "plain": "צולל",
   "el": "βουτάω",
   "emoji": "🤿",
   "level": 2,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "tamnoon",
   "he": "תַּמְנוּן",
   "plain": "תמנון",
   "el": "χταπόδι",
   "emoji": "🐙",
   "level": 3,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "karish",
   "he": "כָּרִישׁ",
   "plain": "כריש",
   "el": "καρχαρίας",
   "emoji": "🦈",
   "level": 2,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "livyatan",
   "he": "לִוְויָתָן",
   "plain": "לוויתן",
   "el": "φάλαινα",
   "emoji": "🐳",
   "level": 4,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "sartan",
   "he": "סַרְטָן",
   "plain": "סרטן",
   "el": "καβούρι",
   "emoji": "🦀",
   "level": 2,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "meduza",
   "he": "מֵדוּזָה",
   "plain": "מדוזה",
   "el": "μέδουσα",
   "emoji": "🪼",
   "level": 3,
   "theme": "sea",
   "pic": true
  },
  {
   "id": "hol_sand",
   "he": "חוֹל",
   "plain": "חול",
   "el": "άμμος",
   "emoji": "",
   "level": 1,
   "theme": "sea",
   "pic": false
  },
  {
   "id": "aba",
   "he": "אַבָּא",
   "plain": "אבא",
   "el": "μπαμπάς",
   "emoji": "👨",
   "level": 1,
   "theme": "family",
   "pic": true
  },
  {
   "id": "ima",
   "he": "אִמָּא",
   "plain": "אמא",
   "el": "μαμά",
   "emoji": "👩",
   "level": 1,
   "theme": "family",
   "pic": true
  },
  {
   "id": "yeled",
   "he": "יֶלֶד",
   "plain": "ילד",
   "el": "αγόρι",
   "emoji": "👦",
   "level": 1,
   "theme": "family",
   "pic": true
  },
  {
   "id": "yalda",
   "he": "יַלְדָּה",
   "plain": "ילדה",
   "el": "κορίτσι",
   "emoji": "👧",
   "level": 2,
   "theme": "family",
   "pic": true
  },
  {
   "id": "tinok",
   "he": "תִּינוֹק",
   "plain": "תינוק",
   "el": "μωρό",
   "emoji": "👶",
   "level": 3,
   "theme": "family",
   "pic": true
  },
  {
   "id": "ah",
   "he": "אָח",
   "plain": "אח",
   "el": "αδελφός",
   "emoji": "",
   "level": 1,
   "theme": "family",
   "pic": false
  },
  {
   "id": "ahot",
   "he": "אָחוֹת",
   "plain": "אחות",
   "el": "αδελφή",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "saba",
   "he": "סַבָּא",
   "plain": "סבא",
   "el": "παππούς",
   "emoji": "👴",
   "level": 1,
   "theme": "family",
   "pic": true
  },
  {
   "id": "savta",
   "he": "סָבְתָא",
   "plain": "סבתא",
   "el": "γιαγιά",
   "emoji": "👵",
   "level": 2,
   "theme": "family",
   "pic": true
  },
  {
   "id": "dod",
   "he": "דּוֹד",
   "plain": "דוד",
   "el": "θείος",
   "emoji": "",
   "level": 1,
   "theme": "family",
   "pic": false
  },
  {
   "id": "doda",
   "he": "דּוֹדָה",
   "plain": "דודה",
   "el": "θεία",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "ben_son",
   "he": "בֵּן",
   "plain": "בן",
   "el": "γιος",
   "emoji": "",
   "level": 1,
   "theme": "family",
   "pic": false
  },
  {
   "id": "bat",
   "he": "בַּת",
   "plain": "בת",
   "el": "κόρη",
   "emoji": "👧‍🦰",
   "level": 1,
   "theme": "family",
   "pic": true
  },
  {
   "id": "mishpacha",
   "he": "מִשְׁפָּחָה",
   "plain": "משפחה",
   "el": "οικογένεια",
   "emoji": "",
   "level": 3,
   "theme": "family",
   "pic": false
  },
  {
   "id": "haver",
   "he": "חָבֵר",
   "plain": "חבר",
   "el": "φίλος",
   "emoji": "",
   "level": 1,
   "theme": "family",
   "pic": false
  },
  {
   "id": "havera",
   "he": "חֲבֵרָה",
   "plain": "חברה",
   "el": "φίλη",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "ish",
   "he": "אִישׁ",
   "plain": "איש",
   "el": "άντρας",
   "emoji": "",
   "level": 1,
   "theme": "family",
   "pic": false
  },
  {
   "id": "isha",
   "he": "אִישָּׁה",
   "plain": "אישה",
   "el": "γυναίκα",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "melech",
   "he": "מֶלֶךְ",
   "plain": "מלך",
   "el": "βασιλιάς",
   "emoji": "🤴",
   "level": 1,
   "theme": "family",
   "pic": true
  },
  {
   "id": "malka",
   "he": "מַלְכָּה",
   "plain": "מלכה",
   "el": "βασίλισσα",
   "emoji": "👸",
   "level": 2,
   "theme": "family",
   "pic": true
  },
  {
   "id": "nasich",
   "he": "נָסִיךְ",
   "plain": "נסיך",
   "el": "πρίγκιπας",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "nesicha",
   "he": "נְסִיכָה",
   "plain": "נסיכה",
   "el": "πριγκίπισσα",
   "emoji": "",
   "level": 3,
   "theme": "family",
   "pic": false
  },
  {
   "id": "gibor",
   "he": "גִּיבּוֹר",
   "plain": "גיבור",
   "el": "ήρωας",
   "emoji": "🦸",
   "level": 3,
   "theme": "family",
   "pic": true
  },
  {
   "id": "rofe",
   "he": "רוֹפֵא",
   "plain": "רופא",
   "el": "γιατρός",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "shoter",
   "he": "שׁוֹטֵר",
   "plain": "שוטר",
   "el": "αστυνομικός",
   "emoji": "👮",
   "level": 2,
   "theme": "family",
   "pic": true
  },
  {
   "id": "kabai",
   "he": "כַּבַּאי",
   "plain": "כבאי",
   "el": "πυροσβέστης",
   "emoji": "",
   "level": 2,
   "theme": "family",
   "pic": false
  },
  {
   "id": "adom",
   "he": "אָדוֹם",
   "plain": "אדום",
   "el": "κόκκινο",
   "emoji": "🔴",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "kachol",
   "he": "כָּחוֹל",
   "plain": "כחול",
   "el": "μπλε",
   "emoji": "🔵",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "yarok",
   "he": "יָרוֹק",
   "plain": "ירוק",
   "el": "πράσινο",
   "emoji": "🟢",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "tzahov",
   "he": "צָהוֹב",
   "plain": "צהוב",
   "el": "κίτρινο",
   "emoji": "🟡",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "katom",
   "he": "כָּתוֹם",
   "plain": "כתום",
   "el": "πορτοκαλί",
   "emoji": "🟠",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "sagol",
   "he": "סָגוֹל",
   "plain": "סגול",
   "el": "μοβ",
   "emoji": "🟣",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "varod",
   "he": "וָרוֹד",
   "plain": "ורוד",
   "el": "ροζ",
   "emoji": "🩷",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "lavan",
   "he": "לָבָן",
   "plain": "לבן",
   "el": "άσπρο",
   "emoji": "⚪",
   "level": 1,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "shahor",
   "he": "שָׁחוֹר",
   "plain": "שחור",
   "el": "μαύρο",
   "emoji": "⚫",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "hum",
   "he": "חוּם",
   "plain": "חום",
   "el": "καφέ",
   "emoji": "🟤",
   "level": 1,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "afor",
   "he": "אָפוֹר",
   "plain": "אפור",
   "el": "γκρι",
   "emoji": "🩶",
   "level": 2,
   "theme": "colours",
   "pic": true
  },
  {
   "id": "zahov",
   "he": "זָהוֹב",
   "plain": "זהוב",
   "el": "χρυσό",
   "emoji": "",
   "level": 2,
   "theme": "colours",
   "pic": false
  },
  {
   "id": "efes",
   "he": "אֶפֶס",
   "plain": "אפס",
   "el": "μηδέν (0)",
   "emoji": "0️⃣",
   "level": 1,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "echad",
   "he": "אֶחָד",
   "plain": "אחד",
   "el": "ένα (1)",
   "emoji": "1️⃣",
   "level": 1,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "shnayim",
   "he": "שְׁנַיִים",
   "plain": "שניים",
   "el": "δύο (2)",
   "emoji": "2️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "shlosha",
   "he": "שְׁלוֹשָׁה",
   "plain": "שלושה",
   "el": "τρία (3)",
   "emoji": "3️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "arbaa",
   "he": "אַרְבָּעָה",
   "plain": "ארבעה",
   "el": "τέσσερα (4)",
   "emoji": "4️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "hamisha",
   "he": "חֲמִישָּׁה",
   "plain": "חמישה",
   "el": "πέντε (5)",
   "emoji": "5️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "shisha",
   "he": "שִׁישָּׁה",
   "plain": "שישה",
   "el": "έξι (6)",
   "emoji": "6️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "shiva",
   "he": "שִׁבְעָה",
   "plain": "שבעה",
   "el": "επτά (7)",
   "emoji": "7️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "shmona",
   "he": "שְׁמוֹנֶה",
   "plain": "שמונה",
   "el": "οκτώ (8)",
   "emoji": "8️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "tisha",
   "he": "תִּשְׁעָה",
   "plain": "תשעה",
   "el": "εννέα (9)",
   "emoji": "9️⃣",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "asara",
   "he": "עֲשָׂרָה",
   "plain": "עשרה",
   "el": "δέκα (10)",
   "emoji": "🔟",
   "level": 2,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "mea",
   "he": "מֵאָה",
   "plain": "מאה",
   "el": "εκατό (100)",
   "emoji": "💯",
   "level": 3,
   "theme": "numbers",
   "pic": true
  },
  {
   "id": "ochel",
   "he": "אוֹכֵל",
   "plain": "אוכל",
   "el": "τρώω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "ratz",
   "he": "רָץ",
   "plain": "רץ",
   "el": "τρέχω",
   "emoji": "🏃",
   "level": 1,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "kofetz",
   "he": "קוֹפֵץ",
   "plain": "קופץ",
   "el": "πηδάω",
   "emoji": "🤸",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "yashen",
   "he": "יָשֵׁן",
   "plain": "ישן",
   "el": "κοιμάμαι",
   "emoji": "😴",
   "level": 1,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "kore",
   "he": "קוֹרֵא",
   "plain": "קורא",
   "el": "διαβάζω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "kotev",
   "he": "כּוֹתֵב",
   "plain": "כותב",
   "el": "γράφω",
   "emoji": "✍️",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "metzayer",
   "he": "מְצַיֵּיר",
   "plain": "מצייר",
   "el": "ζωγραφίζω",
   "emoji": "",
   "level": 3,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "shar",
   "he": "שָׁר",
   "plain": "שר",
   "el": "τραγουδάω",
   "emoji": "🎤",
   "level": 1,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "roked",
   "he": "רוֹקֵד",
   "plain": "רוקד",
   "el": "χορεύω",
   "emoji": "💃",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "sohe",
   "he": "שׂוֹחֶה",
   "plain": "שוחה",
   "el": "κολυμπάω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "holech",
   "he": "הוֹלֵךְ",
   "plain": "הולך",
   "el": "περπατάω",
   "emoji": "🚶",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "ba",
   "he": "בָּא",
   "plain": "בא",
   "el": "έρχομαι",
   "emoji": "",
   "level": 1,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "yoshev",
   "he": "יוֹשֵׁב",
   "plain": "יושב",
   "el": "κάθομαι",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "omed",
   "he": "עוֹמֵד",
   "plain": "עומד",
   "el": "στέκομαι",
   "emoji": "🧍",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "roe",
   "he": "רוֹאֶה",
   "plain": "רואה",
   "el": "βλέπω",
   "emoji": "👀",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "shomea",
   "he": "שׁוֹמֵעַ",
   "plain": "שומע",
   "el": "ακούω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "medaber",
   "he": "מְדַבֵּר",
   "plain": "מדבר",
   "el": "μιλάω",
   "emoji": "💬",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "ohev",
   "he": "אוֹהֵב",
   "plain": "אוהב",
   "el": "αγαπάω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "sone",
   "he": "שׂוֹנֵא",
   "plain": "שונא",
   "el": "μισώ",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "rotze",
   "he": "רוֹצֶה",
   "plain": "רוצה",
   "el": "θέλω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "yachol",
   "he": "יָכוֹל",
   "plain": "יכול",
   "el": "μπορώ",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "tzarich",
   "he": "צָרִיךְ",
   "plain": "צריך",
   "el": "χρειάζομαι",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "ose",
   "he": "עוֹשֶׂה",
   "plain": "עושה",
   "el": "κάνω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "noten",
   "he": "נוֹתֵן",
   "plain": "נותן",
   "el": "δίνω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "lokeach",
   "he": "לוֹקֵחַ",
   "plain": "לוקח",
   "el": "παίρνω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "poteach",
   "he": "פּוֹתֵחַ",
   "plain": "פותח",
   "el": "ανοίγω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "soger",
   "he": "סוֹגֵר",
   "plain": "סוגר",
   "el": "κλείνω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "mesachek",
   "he": "מְשַׂחֵק",
   "plain": "משחק",
   "el": "παίζω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "shote",
   "he": "שׁוֹתֶה",
   "plain": "שותה",
   "el": "πίνω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "tzohek",
   "he": "צוֹחֵק",
   "plain": "צוחק",
   "el": "γελάω",
   "emoji": "😂",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "boche",
   "he": "בּוֹכֶה",
   "plain": "בוכה",
   "el": "κλαίω",
   "emoji": "😢",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "mehayech",
   "he": "מְחַיֵּיךְ",
   "plain": "מחייך",
   "el": "χαμογελάω",
   "emoji": "😊",
   "level": 3,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "menashek",
   "he": "מְנַשֵּׁק",
   "plain": "מנשק",
   "el": "φιλώ",
   "emoji": "😘",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "mehabek",
   "he": "מְחַבֵּק",
   "plain": "מחבק",
   "el": "αγκαλιάζω",
   "emoji": "🤗",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "ofe",
   "he": "אוֹפֶה",
   "plain": "אופה",
   "el": "ψήνω στον φούρνο",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "mevashel",
   "he": "מְבַשֵּׁל",
   "plain": "מבשל",
   "el": "μαγειρεύω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "shotef",
   "he": "שׁוֹטֵף",
   "plain": "שוטף",
   "el": "πλένω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "menake",
   "he": "מְנַקֶּה",
   "plain": "מנקה",
   "el": "καθαρίζω",
   "emoji": "🧹",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "bone",
   "he": "בּוֹנֶה",
   "plain": "בונה",
   "el": "χτίζω",
   "emoji": "🏗️",
   "level": 2,
   "theme": "verbs",
   "pic": true
  },
  {
   "id": "tzaf",
   "he": "צָף",
   "plain": "צף",
   "el": "επιπλέω",
   "emoji": "",
   "level": 1,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "nofel",
   "he": "נוֹפֵל",
   "plain": "נופל",
   "el": "πέφτω",
   "emoji": "",
   "level": 2,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "af_fly",
   "he": "עָף",
   "plain": "עף",
   "el": "πετάω",
   "emoji": "",
   "level": 1,
   "theme": "verbs",
   "pic": false
  },
  {
   "id": "gadol",
   "he": "גָּדוֹל",
   "plain": "גדול",
   "el": "μεγάλος",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "katan",
   "he": "קָטָן",
   "plain": "קטן",
   "el": "μικρός",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "aroch",
   "he": "אָרוֹךְ",
   "plain": "ארוך",
   "el": "μακρύς",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "katzar",
   "he": "קָצָר",
   "plain": "קצר",
   "el": "κοντός",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "gavoha",
   "he": "גָּבוֹהַּ",
   "plain": "גבוה",
   "el": "ψηλός",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "namuch",
   "he": "נָמוּךְ",
   "plain": "נמוך",
   "el": "χαμηλός",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "hazak",
   "he": "חָזָק",
   "plain": "חזק",
   "el": "δυνατός",
   "emoji": "💪",
   "level": 1,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "halash",
   "he": "חַלָּשׁ",
   "plain": "חלש",
   "el": "αδύναμος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "mahir",
   "he": "מָהִיר",
   "plain": "מהיר",
   "el": "γρήγορος",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "iti",
   "he": "אִיטִּי",
   "plain": "איטי",
   "el": "αργός",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "yafe",
   "he": "יָפֶה",
   "plain": "יפה",
   "el": "όμορφος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "mechoar",
   "he": "מְכוֹעָר",
   "plain": "מכוער",
   "el": "άσχημος",
   "emoji": "",
   "level": 3,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "tov",
   "he": "טוֹב",
   "plain": "טוב",
   "el": "καλός",
   "emoji": "👍",
   "level": 1,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "ra",
   "he": "רַע",
   "plain": "רע",
   "el": "κακός",
   "emoji": "👎",
   "level": 1,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "sameach",
   "he": "שָׂמֵחַ",
   "plain": "שמח",
   "el": "χαρούμενος",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "atzuv",
   "he": "עָצוּב",
   "plain": "עצוב",
   "el": "λυπημένος",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "ayef",
   "he": "עָיֵיף",
   "plain": "עייף",
   "el": "κουρασμένος",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "raev",
   "he": "רָעֵב",
   "plain": "רעב",
   "el": "πεινασμένος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "tzame",
   "he": "צָמֵא",
   "plain": "צמא",
   "el": "διψασμένος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "ham",
   "he": "חַם",
   "plain": "חם",
   "el": "ζεστός",
   "emoji": "🔥",
   "level": 1,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "kar",
   "he": "קַר",
   "plain": "קר",
   "el": "κρύος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "hadash",
   "he": "חָדָשׁ",
   "plain": "חדש",
   "el": "καινούργιος",
   "emoji": "✨",
   "level": 1,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "yashan_old",
   "he": "יָשָׁן",
   "plain": "ישן",
   "el": "παλιός",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "male_full",
   "he": "מָלֵא",
   "plain": "מלא",
   "el": "γεμάτος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "rek",
   "he": "רֵיק",
   "plain": "ריק",
   "el": "άδειος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "kaved",
   "he": "כָּבֵד",
   "plain": "כבד",
   "el": "βαρύς",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "kal",
   "he": "קַל",
   "plain": "קל",
   "el": "ελαφρύς",
   "emoji": "🪶",
   "level": 1,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "rach",
   "he": "רַךְ",
   "plain": "רך",
   "el": "μαλακός",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "kashe",
   "he": "קָשֶׁה",
   "plain": "קשה",
   "el": "σκληρός",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "matok",
   "he": "מָתוֹק",
   "plain": "מתוק",
   "el": "γλυκός",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "maluach",
   "he": "מָלוּחַ",
   "plain": "מלוח",
   "el": "αλμυρός",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "hamutz",
   "he": "חָמוּץ",
   "plain": "חמוץ",
   "el": "ξινός",
   "emoji": "",
   "level": 2,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "harif",
   "he": "חָרִיף",
   "plain": "חריף",
   "el": "καυτερός",
   "emoji": "🌶️",
   "level": 2,
   "theme": "adjectives",
   "pic": true
  },
  {
   "id": "naki",
   "he": "נָקִי",
   "plain": "נקי",
   "el": "καθαρός",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "meluchlach",
   "he": "מְלֻכְלָךְ",
   "plain": "מלכלך",
   "el": "βρόμικος",
   "emoji": "",
   "level": 3,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "bashel",
   "he": "בָּשֵׁל",
   "plain": "בשל",
   "el": "ώριμος",
   "emoji": "",
   "level": 1,
   "theme": "adjectives",
   "pic": false
  },
  {
   "id": "beged",
   "he": "בֶּגֶד",
   "plain": "בגד",
   "el": "ρούχο",
   "emoji": "",
   "level": 1,
   "theme": "clothes",
   "pic": false
  },
  {
   "id": "hultza",
   "he": "חֻלְצָה",
   "plain": "חלצה",
   "el": "μπλούζα",
   "emoji": "👕",
   "level": 2,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "michnasayim",
   "he": "מִכְנָסַיִים",
   "plain": "מכנסיים",
   "el": "παντελόνι",
   "emoji": "👖",
   "level": 4,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "simla",
   "he": "שִׂמְלָה",
   "plain": "שמלה",
   "el": "φόρεμα",
   "emoji": "👗",
   "level": 2,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "hatzait",
   "he": "חֲצָאִית",
   "plain": "חצאית",
   "el": "φούστα",
   "emoji": "",
   "level": 3,
   "theme": "clothes",
   "pic": false
  },
  {
   "id": "naalayim",
   "he": "נַעֲלַיִים",
   "plain": "נעליים",
   "el": "παπούτσια",
   "emoji": "👟",
   "level": 4,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "garbayim",
   "he": "גַּרְבַּיִים",
   "plain": "גרביים",
   "el": "κάλτσες",
   "emoji": "🧦",
   "level": 4,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "kova",
   "he": "כּוֹבַע",
   "plain": "כובע",
   "el": "καπέλο",
   "emoji": "🧢",
   "level": 2,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "meil",
   "he": "מְעִיל",
   "plain": "מעיל",
   "el": "παλτό",
   "emoji": "🧥",
   "level": 2,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "tzaif",
   "he": "צָעִיף",
   "plain": "צעיף",
   "el": "κασκόλ",
   "emoji": "🧣",
   "level": 2,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "kfafot",
   "he": "כְּפָפוֹת",
   "plain": "כפפות",
   "el": "γάντια",
   "emoji": "🧤",
   "level": 3,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "mishkafayim",
   "he": "מִשְׁקָפַיִים",
   "plain": "משקפיים",
   "el": "γυαλιά",
   "emoji": "👓",
   "level": 4,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "shaon_yad",
   "he": "שְׁעוֹן יָד",
   "plain": "שעון יד",
   "el": "ρολόι χειρός",
   "emoji": "⌚",
   "level": 4,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "pijama",
   "he": "פִּיגָמָה",
   "plain": "פיגמה",
   "el": "πιτζάμα",
   "emoji": "",
   "level": 3,
   "theme": "clothes",
   "pic": false
  },
  {
   "id": "sandalim",
   "he": "סַנְדָּלִים",
   "plain": "סנדלים",
   "el": "σανδάλια",
   "emoji": "🩴",
   "level": 4,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "magafayim",
   "he": "מַגָּפַיִם",
   "plain": "מגפים",
   "el": "μπότες",
   "emoji": "👢",
   "level": 3,
   "theme": "clothes",
   "pic": true
  },
  {
   "id": "kadur",
   "he": "כַּדּוּר",
   "plain": "כדור",
   "el": "μπάλα",
   "emoji": "⚽",
   "level": 2,
   "theme": "toys",
   "pic": true
  },
  {
   "id": "buba",
   "he": "בֻּבָּה",
   "plain": "בבה",
   "el": "κούκλα",
   "emoji": "🪆",
   "level": 2,
   "theme": "toys",
   "pic": true
  },
  {
   "id": "mishak",
   "he": "מִשְׂחָק",
   "plain": "משחק",
   "el": "παιχνίδι",
   "emoji": "🎲",
   "level": 2,
   "theme": "toys",
   "pic": true
  },
  {
   "id": "raketa",
   "he": "רַקֶּטָה",
   "plain": "רקטה",
   "el": "πύραυλος",
   "emoji": "🚀",
   "level": 2,
   "theme": "toys",
   "pic": true
  },
  {
   "id": "ofanoa",
   "he": "אוֹפַנּוֹעַ",
   "plain": "אופנוע",
   "el": "μοτοσικλέτα",
   "emoji": "🏍️",
   "level": 4,
   "theme": "toys",
   "pic": true
  },
  {
   "id": "ofnayim",
   "he": "אוֹפַנַּיִים",
   "plain": "אופניים",
   "el": "ποδήλατο",
   "emoji": "🚲",
   "level": 4,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "mechonit",
   "he": "מְכוֹנִית",
   "plain": "מכונית",
   "el": "αυτοκίνητο",
   "emoji": "🚗",
   "level": 4,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "rakevet",
   "he": "רַכֶּבֶת",
   "plain": "רכבת",
   "el": "τρένο",
   "emoji": "🚆",
   "level": 2,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "matos",
   "he": "מָטוֹס",
   "plain": "מטוס",
   "el": "αεροπλάνο",
   "emoji": "✈️",
   "level": 2,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "otobus",
   "he": "אוֹטוֹבּוּס",
   "plain": "אוטובוס",
   "el": "λεωφορείο",
   "emoji": "🚌",
   "level": 4,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "masait",
   "he": "מַשָּׂאִית",
   "plain": "משאית",
   "el": "φορτηγό",
   "emoji": "🚚",
   "level": 3,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "ambulans",
   "he": "אַמְבּוּלַנְס",
   "plain": "אמבולנס",
   "el": "ασθενοφόρο",
   "emoji": "🚑",
   "level": 4,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "kvish",
   "he": "כְּבִישׁ",
   "plain": "כביש",
   "el": "δρόμος",
   "emoji": "🛣️",
   "level": 2,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "gesher",
   "he": "גֶּשֶׁר",
   "plain": "גשר",
   "el": "γέφυρα",
   "emoji": "🌉",
   "level": 1,
   "theme": "transport",
   "pic": true
  },
  {
   "id": "ir",
   "he": "עִיר",
   "plain": "עיר",
   "el": "πόλη",
   "emoji": "🏙️",
   "level": 1,
   "theme": "places",
   "pic": true
  },
  {
   "id": "kfar",
   "he": "כְּפָר",
   "plain": "כפר",
   "el": "χωριό",
   "emoji": "",
   "level": 2,
   "theme": "places",
   "pic": false
  },
  {
   "id": "hanut",
   "he": "חֲנוּת",
   "plain": "חנות",
   "el": "κατάστημα",
   "emoji": "🏪",
   "level": 2,
   "theme": "places",
   "pic": true
  },
  {
   "id": "shuk",
   "he": "שׁוּק",
   "plain": "שוק",
   "el": "αγορά",
   "emoji": "",
   "level": 1,
   "theme": "places",
   "pic": false
  },
  {
   "id": "park",
   "he": "פַּארְק",
   "plain": "פארק",
   "el": "πάρκο",
   "emoji": "",
   "level": 2,
   "theme": "places",
   "pic": false
  },
  {
   "id": "misada",
   "he": "מִסְעָדָה",
   "plain": "מסעדה",
   "el": "εστιατόριο",
   "emoji": "",
   "level": 3,
   "theme": "places",
   "pic": false
  },
  {
   "id": "beit_holim",
   "he": "בֵּית חוֹלִים",
   "plain": "בית חולים",
   "el": "νοσοκομείο",
   "emoji": "🏥",
   "level": 4,
   "theme": "places",
   "pic": true
  },
  {
   "id": "makolet",
   "he": "מַכּוֹלֶת",
   "plain": "מכולת",
   "el": "μίνι μάρκετ",
   "emoji": "",
   "level": 3,
   "theme": "places",
   "pic": false
  }
 ,{"id":"av","he":"אָב","plain":"אב","el":"πατέρας","emoji":"🧔","level":1,"theme":"family","pic":true},{"id":"ma","he":"מָה","plain":"מה","el":"τι","emoji":"❓","level":1,"theme":"questions","pic":false},{"id":"lama","he":"לָמָּה","plain":"למה","el":"γιατί","emoji":"🤔","level":1,"theme":"questions","pic":false},{"id":"mabat","he":"מַבָּט","plain":"מבט","el":"βλέμμα","emoji":"🧐","level":1,"theme":"body","pic":true},{"id":"lava","he":"לַבָּה","plain":"לבה","el":"λάβα","emoji":"🌋","level":1,"theme":"nature","pic":true},{"id":"em","he":"אֵם","plain":"אם","el":"μητέρα","emoji":"🤱","level":1,"theme":"family","pic":true}],
 "sentences": [
  {
   "id": "s01",
   "he": "הַכֶּלֶב רָץ בַּגִּינָּה.",
   "plain": "הכלב רץ בגינה.",
   "el": "Ο σκύλος τρέχει στον κήπο.",
   "emoji": "🐶",
   "level": 1
  },
  {
   "id": "s02",
   "he": "הַחָתוּל יָשֵׁן עַל הַמִּיטָּה.",
   "plain": "החתול ישן על המיטה.",
   "el": "Η γάτα κοιμάται πάνω στο κρεβάτι.",
   "emoji": "🐱",
   "level": 1
  },
  {
   "id": "s03",
   "he": "לִיב רוֹצָה מַיִם.",
   "plain": "ליב רוצה מים.",
   "el": "Η Λιβ θέλει νερό.",
   "emoji": "💧",
   "level": 1
  },
  {
   "id": "s04",
   "he": "רִין רוֹצָה תַּפּוּחַ.",
   "plain": "רין רוצה תפוח.",
   "el": "Η Ριν θέλει ένα μήλο.",
   "emoji": "🍎",
   "level": 1
  },
  {
   "id": "s05",
   "he": "הַדָּג שׂוֹחֶה בַּיָּם.",
   "plain": "הדג שוחה בים.",
   "el": "Το ψάρι κολυμπάει στη θάλασσα.",
   "emoji": "🐟",
   "level": 1
  },
  {
   "id": "s06",
   "he": "אֵיפֹה הַכַּדּוּר הָאָדוֹם?",
   "plain": "איפה הכדור האדום?",
   "el": "Πού είναι η κόκκινη μπάλα;",
   "emoji": "⚽",
   "level": 1
  },
  {
   "id": "s07",
   "he": "זֶה סֵפֶר חָדָשׁ.",
   "plain": "זה ספר חדש.",
   "el": "Αυτό είναι ένα καινούργιο βιβλίο.",
   "emoji": "📖",
   "level": 1
  },
  {
   "id": "s08",
   "he": "הַשֶּׁמֶשׁ זוֹרַחַת בַּבּוֹקֶר.",
   "plain": "השמש זורחת בבוקר.",
   "el": "Ο ήλιος λάμπει το πρωί.",
   "emoji": "☀️",
   "level": 1
  },
  {
   "id": "s09",
   "he": "יֵשׁ לִי כֶּלֶב.",
   "plain": "יש לי כלב.",
   "el": "Έχω έναν σκύλο.",
   "emoji": "🐶",
   "level": 1
  },
  {
   "id": "s10",
   "he": "אֵין לִי חָתוּל.",
   "plain": "אין לי חתול.",
   "el": "Δεν έχω γάτα.",
   "emoji": "🐱",
   "level": 1
  },
  {
   "id": "s11",
   "he": "הַיֶּלֶד שָׂמֵחַ הַיּוֹם.",
   "plain": "הילד שמח היום.",
   "el": "Το αγόρι είναι χαρούμενο σήμερα.",
   "emoji": "👦",
   "level": 1
  },
  {
   "id": "s12",
   "he": "הַיַּלְדָּה שְׂמֵחָה הַיּוֹם.",
   "plain": "הילדה שמחה היום.",
   "el": "Το κορίτσι είναι χαρούμενο σήμερα.",
   "emoji": "👧",
   "level": 1
  },
  {
   "id": "s13",
   "he": "אַבָּא בַּבַּיִת עַכְשָׁו.",
   "plain": "אבא בבית עכשו.",
   "el": "Ο μπαμπάς είναι στο σπίτι τώρα.",
   "emoji": "🏠",
   "level": 1
  },
  {
   "id": "s14",
   "he": "אִמָּא בַּמִּטְבָּח עַכְשָׁו.",
   "plain": "אמא במטבח עכשו.",
   "el": "Η μαμά είναι στην κουζίνα τώρα.",
   "emoji": "🍳",
   "level": 1
  },
  {
   "id": "s15",
   "he": "הַצִּיפּוֹר עָפָה בַּשָּׁמַיִים.",
   "plain": "הציפור עפה בשמיים.",
   "el": "Το πουλί πετάει στον ουρανό.",
   "emoji": "🐦",
   "level": 2
  },
  {
   "id": "s16",
   "he": "הַסּוּס גָּדוֹל וְחָזָק.",
   "plain": "הסוס גדול וחזק.",
   "el": "Το άλογο είναι μεγάλο και δυνατό.",
   "emoji": "🐴",
   "level": 1
  },
  {
   "id": "s17",
   "he": "הַפִּיל גָּדוֹל מְאוֹד.",
   "plain": "הפיל גדול מאוד.",
   "el": "Ο ελέφαντας είναι πολύ μεγάλος.",
   "emoji": "🐘",
   "level": 1
  },
  {
   "id": "s18",
   "he": "הַצָּב קָטָן וְחָמוּד.",
   "plain": "הצב קטן וחמוד.",
   "el": "Η χελώνα είναι μικρή και χαριτωμένη.",
   "emoji": "🐢",
   "level": 1
  },
  {
   "id": "s19",
   "he": "רִין רוֹאָה אֶת הַיָּם.",
   "plain": "רין רואה את הים.",
   "el": "Η Ριν βλέπει τη θάλασσα.",
   "emoji": "🌊",
   "level": 1
  },
  {
   "id": "s20",
   "he": "לִיב אוֹהֶבֶת גְּלִידָה.",
   "plain": "ליב אוהבת גלידה.",
   "el": "Στη Λιβ αρέσει το παγωτό.",
   "emoji": "🍦",
   "level": 2
  },
  {
   "id": "s21",
   "he": "הַיָּם כָּחוֹל וְיָפֶה.",
   "plain": "הים כחול ויפה.",
   "el": "Η θάλασσα είναι μπλε και όμορφη.",
   "emoji": "🌊",
   "level": 1
  },
  {
   "id": "s22",
   "he": "הַפֶּרַח אָדוֹם וְיָפֶה.",
   "plain": "הפרח אדום ויפה.",
   "el": "Το λουλούδι είναι κόκκινο και όμορφο.",
   "emoji": "🌸",
   "level": 1
  },
  {
   "id": "s23",
   "he": "אֲנִי יַלְדָּה חֲכָמָה.",
   "plain": "אני ילדה חכמה.",
   "el": "Είμαι έξυπνο κορίτσι.",
   "emoji": "👧",
   "level": 1
  },
  {
   "id": "s24",
   "he": "הַכֶּלֶב שֶׁלָּנוּ חָמוּד.",
   "plain": "הכלב שלנו חמוד.",
   "el": "Ο σκύλος μας είναι χαριτωμένος.",
   "emoji": "🐶",
   "level": 2
  },
  {
   "id": "s25",
   "he": "רִין וְלִיב מְשַׂחֲקוֹת בַּגִּינָּה.",
   "plain": "רין וליב משחקות בגינה.",
   "el": "Η Ριν και η Λιβ παίζουν στον κήπο.",
   "emoji": "🌷",
   "level": 2
  },
  {
   "id": "s26",
   "he": "הַכְּלָבִים רָצִים בַּחוֹף.",
   "plain": "הכלבים רצים בחוף.",
   "el": "Τα σκυλιά τρέχουν στην παραλία.",
   "emoji": "🐶",
   "level": 2
  },
  {
   "id": "s27",
   "he": "אִמָּא מְבַשֶּׁלֶת מָרָק טָעִים.",
   "plain": "אמא מבשלת מרק טעים.",
   "el": "Η μαμά μαγειρεύει νόστιμη σούπα.",
   "emoji": "🍲",
   "level": 2
  },
  {
   "id": "s28",
   "he": "אַבָּא קוֹרֵא סֵפֶר לַיְּלָדוֹת.",
   "plain": "אבא קורא ספר לילדות.",
   "el": "Ο μπαμπάς διαβάζει ένα βιβλίο στα κορίτσια.",
   "emoji": "📖",
   "level": 2
  },
  {
   "id": "s29",
   "he": "הַמּוֹרָה כּוֹתֶבֶת עַל הַלּוּחַ.",
   "plain": "המורה כותבת על הלוח.",
   "el": "Η δασκάλα γράφει στον πίνακα.",
   "emoji": "👩‍🏫",
   "level": 2
  },
  {
   "id": "s30",
   "he": "לִיב מְצַיֶּירֶת פַּרְפַּר וָרוֹד.",
   "plain": "ליב מציירת פרפר ורוד.",
   "el": "Η Λιβ ζωγραφίζει μια ροζ πεταλούδα.",
   "emoji": "🦋",
   "level": 2
  },
  {
   "id": "s31",
   "he": "רִין שָׁרָה שִׁיר יָפֶה.",
   "plain": "רין שרה שיר יפה.",
   "el": "Η Ριν τραγουδάει ένα όμορφο τραγούδι.",
   "emoji": "🎤",
   "level": 2
  },
  {
   "id": "s32",
   "he": "הַתַּמְנוּן שׂוֹחֶה בַּמַּיִם.",
   "plain": "התמנון שוחה במים.",
   "el": "Το χταπόδι κολυμπάει στο νερό.",
   "emoji": "🐙",
   "level": 2
  },
  {
   "id": "s33",
   "he": "יֵשׁ צֶדֶף גָּדוֹל בַּחוֹל.",
   "plain": "יש צדף גדול בחול.",
   "el": "Υπάρχει ένα μεγάλο κοχύλι στην άμμο.",
   "emoji": "🐚",
   "level": 2
  },
  {
   "id": "s34",
   "he": "הַגַּלִּים גְּבוֹהִים הַיּוֹם.",
   "plain": "הגלים גבוהים היום.",
   "el": "Τα κύματα είναι μεγάλα σήμερα.",
   "emoji": "🌊",
   "level": 2
  },
  {
   "id": "s35",
   "he": "אֲנַחְנוּ הוֹלְכִים לְבֵית הַסֵּפֶר.",
   "plain": "אנחנו הולכים לבית הספר.",
   "el": "Πάμε στο σχολείο.",
   "emoji": "🏫",
   "level": 2
  },
  {
   "id": "s36",
   "he": "הַחָתוּל שׁוֹתֶה חָלָב.",
   "plain": "החתול שותה חלב.",
   "el": "Η γάτα πίνει γάλα.",
   "emoji": "🥛",
   "level": 2
  },
  {
   "id": "s37",
   "he": "הַקּוֹף אוֹכֵל בָּנָנָה.",
   "plain": "הקוף אוכל בננה.",
   "el": "Η μαϊμού τρώει μια μπανάνα.",
   "emoji": "🍌",
   "level": 2
  },
  {
   "id": "s38",
   "he": "הָאַרְנָב קוֹפֵץ בַּגִּינָּה.",
   "plain": "הארנב קופץ בגינה.",
   "el": "Το κουνέλι πηδάει στον κήπο.",
   "emoji": "🐰",
   "level": 2
  },
  {
   "id": "s39",
   "he": "הַדְּבוֹרָה עָפָה אֶל הַפֶּרַח.",
   "plain": "הדבורה עפה אל הפרח.",
   "el": "Η μέλισσα πετάει στο λουλούδι.",
   "emoji": "🐝",
   "level": 2
  },
  {
   "id": "s40",
   "he": "בַּקַּיִץ חַם בְּרוֹדוֹס.",
   "plain": "בקיץ חם ברודוס.",
   "el": "Το καλοκαίρι κάνει ζέστη στη Ρόδο.",
   "emoji": "☀️",
   "level": 2
  },
  {
   "id": "s41",
   "he": "בַּחוֹרֶף יֵשׁ גֶּשֶׁם וְרוּחַ.",
   "plain": "בחורף יש גשם ורוח.",
   "el": "Τον χειμώνα έχει βροχή και άνεμο.",
   "emoji": "🌧️",
   "level": 2
  },
  {
   "id": "s42",
   "he": "לִיב לוֹבֶשֶׁת שִׂמְלָה כְּחֻלָּה.",
   "plain": "ליב לובשת שמלה כחלה.",
   "el": "Η Λιβ φοράει ένα μπλε φόρεμα.",
   "emoji": "👗",
   "level": 2
  },
  {
   "id": "s43",
   "he": "רִין נוֹעֶלֶת נַעֲלַיִים חֲדָשׁוֹת.",
   "plain": "רין נועלת נעליים חדשות.",
   "el": "Η Ριν φοράει καινούργια παπούτσια.",
   "emoji": "👟",
   "level": 2
  },
  {
   "id": "s44",
   "he": "הַיְּלָדוֹת רוֹקְדוֹת וְצוֹחֲקוֹת.",
   "plain": "הילדות רוקדות וצוחקות.",
   "el": "Τα κορίτσια χορεύουν και γελάνε.",
   "emoji": "💃",
   "level": 2
  },
  {
   "id": "s45",
   "he": "סַבְתָּא אוֹפָה עוּגַת שׁוֹקוֹלָד.",
   "plain": "סבתא אופה עוגת שוקולד.",
   "el": "Η γιαγιά ψήνει κέικ σοκολάτας.",
   "emoji": "🍰",
   "level": 2
  },
  {
   "id": "s46",
   "he": "הַסִּירָה שָׁטָה עַל הַיָּם.",
   "plain": "הסירה שטה על הים.",
   "el": "Η βάρκα πλέει στη θάλασσα.",
   "emoji": "⛵",
   "level": 2
  },
  {
   "id": "s47",
   "he": "אֵיפֹה הַתִּיק שֶׁלִּי?",
   "plain": "איפה התיק שלי?",
   "el": "Πού είναι η τσάντα μου;",
   "emoji": "🎒",
   "level": 2
  },
  {
   "id": "s48",
   "he": "הַסֵּפֶר עַל הַשֻּׁלְחָן.",
   "plain": "הספר על השלחן.",
   "el": "Το βιβλίο είναι πάνω στο τραπέζι.",
   "emoji": "📖",
   "level": 2
  },
  {
   "id": "s49",
   "he": "הַכִּיסֵּא לְיַד הַחַלּוֹן.",
   "plain": "הכיסא ליד החלון.",
   "el": "Η καρέκλα είναι δίπλα στο παράθυρο.",
   "emoji": "🪑",
   "level": 2
  },
  {
   "id": "s50",
   "he": "אֲנִי רוֹצָה לִשְׂחוֹת בַּיָּם.",
   "plain": "אני רוצה לשחות בים.",
   "el": "Θέλω να κολυμπήσω στη θάλασσα.",
   "emoji": "🏊",
   "level": 2
  },
  {
   "id": "s51",
   "he": "מָחָר נֵלֵךְ לַחוֹף.",
   "plain": "מחר נלך לחוף.",
   "el": "Αύριο θα πάμε στην παραλία.",
   "emoji": "🏖️",
   "level": 2
  },
  {
   "id": "s52",
   "he": "הַיּוֹם יֵשׁ שֶׁמֶשׁ וְשָׁמַיִים כְּחֻלִּים.",
   "plain": "היום יש שמש ושמיים כחלים.",
   "el": "Σήμερα έχει ήλιο και ο ουρανός είναι γαλάζιος.",
   "emoji": "☀️",
   "level": 3
  },
  {
   "id": "s53",
   "he": "רִין וְלִיב בּוֹנוֹת אַרְמוֹן מֵחוֹל.",
   "plain": "רין וליב בונות ארמון מחול.",
   "el": "Η Ριν και η Λιβ χτίζουν ένα κάστρο από άμμο.",
   "emoji": "🏖️",
   "level": 3
  },
  {
   "id": "s54",
   "he": "הַכְּלָבִים אוֹהֲבִים לָרוּץ בַּגִּינָּה.",
   "plain": "הכלבים אוהבים לרוץ בגינה.",
   "el": "Στα σκυλιά αρέσει να τρέχουν στον κήπο.",
   "emoji": "🐶",
   "level": 3
  },
  {
   "id": "s55",
   "he": "בַּבּוֹקֶר אֲנַחְנוּ אוֹכְלִים לֶחֶם וּגְבִינָה.",
   "plain": "בבוקר אנחנו אוכלים לחם וגבינה.",
   "el": "Το πρωί τρώμε ψωμί και τυρί.",
   "emoji": "🍞",
   "level": 3
  },
  {
   "id": "s56",
   "he": "הַמּוֹרָה מְלַמֶּדֶת אוֹתָנוּ עִבְרִית.",
   "plain": "המורה מלמדת אותנו עברית.",
   "el": "Η δασκάλα μας διδάσκει εβραϊκά.",
   "emoji": "📚",
   "level": 3
  },
  {
   "id": "s57",
   "he": "לִיב קוֹרֵאת סִיפּוּר עַל דְּרָקוֹן.",
   "plain": "ליב קוראת סיפור על דרקון.",
   "el": "Η Λιβ διαβάζει μια ιστορία για έναν δράκο.",
   "emoji": "🐉",
   "level": 3
  },
  {
   "id": "s58",
   "he": "רִין כּוֹתֶבֶת מִכְתָּב לְסַבְתָּא.",
   "plain": "רין כותבת מכתב לסבתא.",
   "el": "Η Ριν γράφει ένα γράμμα στη γιαγιά.",
   "emoji": "✉️",
   "level": 3
  },
  {
   "id": "s59",
   "he": "הַפַּרְפָּרִים עָפִים מֵעַל הַפְּרָחִים.",
   "plain": "הפרפרים עפים מעל הפרחים.",
   "el": "Οι πεταλούδες πετούν πάνω από τα λουλούδια.",
   "emoji": "🦋",
   "level": 3
  },
  {
   "id": "s60",
   "he": "אִמָּא שׁוֹתֶלֶת עַגְבָנִיּוֹת בַּגִּינָּה.",
   "plain": "אמא שותלת עגבניות בגינה.",
   "el": "Η μαμά φυτεύει ντομάτες στον κήπο.",
   "emoji": "🍅",
   "level": 3
  },
  {
   "id": "s61",
   "he": "אַבָּא מְתַקֵּן אֶת הָאוֹפַנַּיִים שֶׁלִּי.",
   "plain": "אבא מתקן את האופניים שלי.",
   "el": "Ο μπαμπάς επισκευάζει το ποδήλατό μου.",
   "emoji": "🚲",
   "level": 3
  },
  {
   "id": "s62",
   "he": "בָּעֶרֶב הַיָּרֵחַ זוֹרֵחַ בַּשָּׁמַיִם.",
   "plain": "בערב הירח זורח בשמים.",
   "el": "Το βράδυ το φεγγάρι λάμπει στον ουρανό.",
   "emoji": "🌙",
   "level": 3
  },
  {
   "id": "s63",
   "he": "הַכּוֹכָבִים נוֹצְצִים בַּלַּיְלָה.",
   "plain": "הכוכבים נוצצים בלילה.",
   "el": "Τα αστέρια λάμπουν τη νύχτα.",
   "emoji": "⭐",
   "level": 3
  },
  {
   "id": "s64",
   "he": "אֲנַחְנוּ שׂוֹחִים עִם הַדָּגִים בַּיָּם.",
   "plain": "אנחנו שוחים עם הדגים בים.",
   "el": "Κολυμπάμε με τα ψάρια στη θάλασσα.",
   "emoji": "🐟",
   "level": 3
  },
  {
   "id": "s65",
   "he": "הַצָּב הוֹלֵךְ לְאַט לְאַט.",
   "plain": "הצב הולך לאט לאט.",
   "el": "Η χελώνα περπατάει πολύ αργά.",
   "emoji": "🐢",
   "level": 3
  },
  {
   "id": "s66",
   "he": "הָאַרְיֵה שׁוֹאֵג בַּיַּעַר.",
   "plain": "האריה שואג ביער.",
   "el": "Το λιοντάρι βρυχάται στο δάσος.",
   "emoji": "🦁",
   "level": 3
  },
  {
   "id": "s67",
   "he": "לִיב מְחַבֶּקֶת אֶת הַכֶּלֶב שֶׁלָּהּ.",
   "plain": "ליב מחבקת את הכלב שלה.",
   "el": "Η Λιβ αγκαλιάζει τον σκύλο της.",
   "emoji": "🤗",
   "level": 3
  },
  {
   "id": "s68",
   "he": "רִין מְנַשֶּׁקֶת אֶת אִמָּא.",
   "plain": "רין מנשקת את אמא.",
   "el": "Η Ριν φιλάει τη μαμά.",
   "emoji": "😘",
   "level": 3
  },
  {
   "id": "s69",
   "he": "הַיְּלָדוֹת מְשַׂחֲקוֹת כַּדּוּרֶגֶל בַּחוּץ.",
   "plain": "הילדות משחקות כדורגל בחוץ.",
   "el": "Τα κορίτσια παίζουν ποδόσφαιρο έξω.",
   "emoji": "⚽",
   "level": 3
  },
  {
   "id": "s70",
   "he": "בְּשַׁבָּת אֲנַחְנוּ נָחִים וְאוֹכְלִים יַחַד.",
   "plain": "בשבת אנחנו נחים ואוכלים יחד.",
   "el": "Το Σάββατο ξεκουραζόμαστε και τρώμε μαζί.",
   "emoji": "🕯️",
   "level": 3
  },
  {
   "id": "s71",
   "he": "הַגֶּשֶׁם יוֹרֵד עַל הַגַּג.",
   "plain": "הגשם יורד על הגג.",
   "el": "Η βροχή πέφτει πάνω στη στέγη.",
   "emoji": "🌧️",
   "level": 3
  },
  {
   "id": "s72",
   "he": "קֶשֶׁת יָפָה מוֹפִיעָה אַחֲרֵי הַגֶּשֶׁם.",
   "plain": "קשת יפה מופיעה אחרי הגשם.",
   "el": "Ένα όμορφο ουράνιο τόξο εμφανίζεται μετά τη βροχή.",
   "emoji": "🌈",
   "level": 3
  },
  {
   "id": "s73",
   "he": "הָעֵץ הַגָּדוֹל נוֹתֵן צֵל בַּגִּינָּה.",
   "plain": "העץ הגדול נותן צל בגינה.",
   "el": "Το μεγάλο δέντρο δίνει σκιά στον κήπο.",
   "emoji": "🌳",
   "level": 3
  },
  {
   "id": "s74",
   "he": "אֲנִי לוֹמֶדֶת לִקְרוֹא עִבְרִית.",
   "plain": "אני לומדת לקרוא עברית.",
   "el": "Μαθαίνω να διαβάζω εβραϊκά.",
   "emoji": "📖",
   "level": 3
  },
  {
   "id": "s75",
   "he": "כָּל יוֹם אֲנִי קוֹרֵאת מִילָּה חֲדָשָׁה.",
   "plain": "כל יום אני קוראת מילה חדשה.",
   "el": "Κάθε μέρα διαβάζω μια καινούργια λέξη.",
   "emoji": "📖",
   "level": 3
  },
  {
   "id": "s76",
   "he": "הַדּוֹלְפִּין קוֹפֵץ מֵעַל הַגַּלִּים.",
   "plain": "הדולפין קופץ מעל הגלים.",
   "el": "Το δελφίνι πηδάει πάνω από τα κύματα.",
   "emoji": "🐬",
   "level": 3
  },
  {
   "id": "s77",
   "he": "בַּקַּיִץ אֲנַחְנוּ שׁוֹתִים מִיץ לִימוֹן קַר.",
   "plain": "בקיץ אנחנו שותים מיץ לימון קר.",
   "el": "Το καλοκαίρι πίνουμε κρύα λεμονάδα.",
   "emoji": "🍋",
   "level": 3
  },
  {
   "id": "s78",
   "he": "הַתַּרְנְגוֹל קוֹרֵא בַּבּוֹקֶר.",
   "plain": "התרנגול קורא בבוקר.",
   "el": "Ο κόκορας λαλάει το πρωί.",
   "emoji": "🐓",
   "level": 3
  },
  {
   "id": "s79",
   "he": "סַבָּא מְסַפֵּר סִיפּוּר מַצְחִיק.",
   "plain": "סבא מספר סיפור מצחיק.",
   "el": "Ο παππούς λέει μια αστεία ιστορία.",
   "emoji": "👴",
   "level": 3
  }
 ],
 "phrases": {
  "praise_el": [
   "Μπράβο!",
   "Τέλεια!",
   "Υπέροχα!",
   "Τα κατάφερες!",
   "Συνέχισε έτσι!",
   "Είσαι αστέρι!",
   "Πολύ καλά!",
   "Φανταστικά!",
   "Μπράβο σου!",
   "Εξαιρετικά!"
  ],
  "praise_he": [
   {
    "he": "מְצֻיֶּנֶת",
    "el": "άριστη"
   },
   {
    "he": "כָּל הַכָּבוֹד",
    "el": "μπράβο σου"
   },
   {
    "he": "יוֹפִי",
    "el": "τέλεια"
   },
   {
    "he": "נֶהְדָּר",
    "el": "υπέροχο"
   },
   {
    "he": "מַדְהִים",
    "el": "καταπληκτικό"
   },
   {
    "he": "אַלּוּפָה",
    "el": "πρωταθλήτρια"
   },
   {
    "he": "חֲכָמָה",
    "el": "έξυπνη"
   },
   {
    "he": "מְעֻלֶּה",
    "el": "εξαιρετικό"
   }
  ]
 }
};
if (typeof window !== "undefined") window.AB_CONTENT = AB_CONTENT;
if (typeof module !== "undefined" && module.exports) module.exports = AB_CONTENT;
