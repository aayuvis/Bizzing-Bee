// The championship shard and the 130,000-word claim.
//
// Two things this guards that are easy to get wrong. First, every record in
// words-hard.js must obey the house rules the rest of the bank obeys: the
// definition must never leak the spelling, the sentence must actually use the
// word, and both must be safe for a ten-year-old. Second — and this is the one
// that would be a real misrepresentation — the shard ships NO recorded voice
// clips, so the LIBRARY may claim 130,000 while the VOICE claims must stay at
// the 128,000 that are genuinely recorded.
const fs = require('fs');
const SRC = process.env.SRC || __dirname + '/..';
let fails = 0;
const ok = (b, msg) => { console.log((b ? '  OK   ' : '  FAIL ') + msg); if (!b) fails++; };

const CORE = 126454;   // SB_FULL as it ships, before the shard
/* 126,512 until later on 8 Oct 2026, when the owner chose "Delete them all" for 58 sexual-orientation records.
   126,551 until 8 Oct 2026, when the owner had the 39 gender-identity records deleted (transgender,
   transsexual(s), cissexual, bigender, genderfluid, transvestite(s)… — app3 CORE_STRIKE, tests/no-gender-identity.cjs). */
/* 126,562 until 4 Oct 2026, when the owner had retard, retards, idiots, idiotic, moronic,
   imbeciles and morons deleted from every store (tests/struck-words.cjs) — seven library records —
   and then idiotically, imbecilic, cretinous and cretinism, four more, the same day. */
/* 126,594 until 3 Oct 2026, when the owner had the 32 Nazi-vocabulary records deleted
   (tests/no-nazi-words.cjs). */
/* 128,197 until 5 Sep 2026, when the library sweep deleted 1,528 records and one
   (`cli`) came back. This number is not a target to hit — it is the count the
   130,000-word CLAIM was retired against, and the floor assertion further down
   is what actually protects the bank. Update it when the bank legitimately
   changes; never edit it to silence a failure, because the failure it is there
   to catch is words-full.js half-loading. */

/* The hazard this suite exists to prevent is not a missing file — it is a
   CLAIM without the words behind it. So the two states are checked as a pair:
   either the shard is here and the surfaces may say 130,000, or the shard is
   not here and nothing may say it. Claiming it without shipping it is the
   failure, and it fails loudly below. */
const SHARD = SRC + '/words-hard.js';
/* app3's code: app3.js and the lazy files the P1.13 split moved its screens into (tests/lib/app3-src.cjs) */
const app3pre = require('./lib/app3-src.cjs').all(SRC);
const claims130 = /130,000-word library|find any of 130,000 words/.test(app3pre);
if (!fs.existsSync(SHARD)) {
  ok(!claims130, 'no surface claims 130,000 words while the championship shard is unbuilt');
  console.log('  ..    the shard is not built yet — the 130,000 checks wait for it');
  console.log(fails ? '\n' + fails + ' FAILED' : '\nall good');
  process.exit(fails ? 1 : 0);
}

// ---- the shard parses and is big enough to justify the claim ----
const g = {};
(function () { new Function('window', fs.readFileSync(SHARD, 'utf8'))(g); })();
const H = g.SB_HARD;
ok(Array.isArray(H), 'words-hard.js defines SB_HARD as an array');
ok(H.length >= 130000 - CORE, 'the shard carries enough to reach 130,000 — ' + H.length
  + ' new words on top of ' + CORE + ' = ' + (CORE + H.length));

// ---- every record obeys the house rules ----
const BAD = /\b(kill|dead|death|blood|corpse|sex|drug|drunk|suicide|rape|weapon|murder|slave|naked)\b/i;
let leaks = 0, unused = 0, unsafe = 0, short = 0, malformed = 0;
const seen = new Set(); let dupes = 0;
for (const r of H) {
  if (!r || !r.w || !r.d || !r.s) { malformed++; continue; }
  const w = String(r.w).toLowerCase();
  if (seen.has(w)) dupes++; seen.add(w);
  if (w.length < 7) short++;
  const stem = w.slice(0, Math.max(5, w.length - 3));
  if (String(r.d).toLowerCase().includes(stem)) leaks++;
  if (!String(r.s).toLowerCase().includes(w)) unused++;
  if (BAD.test(r.d) || BAD.test(r.s)) unsafe++;
}
ok(malformed === 0, 'every record has a word, a definition and a sentence');
ok(leaks === 0, 'no definition leaks its own spelling (' + leaks + ')');
ok(unused === 0, 'every sentence actually uses its word (' + unused + ')');
ok(unsafe === 0, 'every definition and sentence is safe for a child (' + unsafe + ')');
ok(short === 0, 'every word is a genuinely long one, 7 letters or more (' + short + ')');
ok(dupes === 0, 'no word appears twice inside the shard (' + dupes + ')');

// ---- and none of them is already in the core (that would inflate nothing) ----
// read from the shipped core rather than a scratch file, so this guard still
// means something on a fresh clone
const core = {};
(function () { new Function('window', fs.readFileSync(SRC + '/words-full.js', 'utf8'))(core); })();
const coreArr = typeof core.SB_FULL === 'string' ? JSON.parse(core.SB_FULL) : core.SB_FULL;
ok(Array.isArray(coreArr) && coreArr.length === CORE,
  'the core library is the ' + CORE + ' words this claim was computed from (got ' + coreArr.length + ')');
const have = new Set(coreArr.map(r => String(r && r.w || '').toLowerCase()));
let already = 0;
for (const r of H) if (have.has(String(r.w).toLowerCase())) already++;
ok(already === 0, 'not one of them was already in the core library (' + already + ')');
ok(coreArr.length + H.length >= 130000,
  'core + shard clears 130,000 — ' + (coreArr.length + H.length) + ' words in the library');

// ---- no word in the shard is a plural of another word in it ----
// A fuzzy near-miss check was tried first and rejected: it flags genuinely
// distinct pairs (anemograph/anemography, candombe/candomble) as loudly as it
// flags mistakes, so it cannot be a gate. Singular-and-its-own-plural is
// objective, and it is the redundancy that actually occurred.
/* Field names that merely LOOK like the plural of their own adjective:
   gnomonics is the art of making sundials, catoptrics the study of reflection,
   toponymics the study of place names. Each stands beside gnomonic, catoptric,
   toponymic and is not a plural of anything, so both redundancy checks below
   have to consult this — the within-shard one as well as the core one. */
const NOT_PLURALS = new Set(['magnetohydrodynamics', 'toponymics', 'ephemerides',
  'synergetics', 'hydroponics', 'gnomonics', 'catoptrics']);

const shardSet = new Set(H.map(r => String(r.w).toLowerCase()));
const infl = [];
for (const w of shardSet)
  for (const suf of ['s', 'es'])
    if (shardSet.has(w + suf) && !NOT_PLURALS.has(w + suf)) infl.push(w + '/' + w + suf);
ok(infl.length === 0, 'no shard word is just the plural of another'
  + (infl.length ? ' — ' + infl.slice(0, 5).join(', ') : ''));

// ---- nor merely the plural of a word the core already has ----
// Three shard words end in s without being plurals of the core word they
// resemble: magnetohydrodynamics and toponymics are field names standing beside
// adjectives, and ephemerides is the plural of ephemeris while the core's
// ephemerid is an insect. They are named here so the rule stays strict.
const echoes = [];
for (const w of shardSet) {
  if (NOT_PLURALS.has(w)) continue;
  for (const suf of ['s', 'es'])
    if (w.endsWith(suf) && have.has(w.slice(0, -suf.length))) { echoes.push(w); break; }
}
ok(echoes.length === 0, 'no shard word is merely the plural of a core word'
  + (echoes.length ? ' — ' + echoes.slice(0, 6).join(', ') : ''));

/* A fuzzy "one letter from a core headword" gate was tried and removed. Greek
   and Latin morphology puts real words one letter apart constantly — chondrite
   and achondrite, stomatology and somatology — so it flags good words as loudly
   as bad ones. The real defence against a coined or misspelt entry is the
   verification pass that produced this file: every word no lexicon recognised
   was checked against a named dictionary, and 62 were struck out, including
   crystalluminescence, a misspelling of crystalloluminescence in the same
   batch. That is a process guarantee, not something a regex can re-derive. */

// ---- no slur reaches a child ----
// SB_UNSAFE_RE is a list of specific strings and caught 22 of the 210 entries
// whose own definition calls them an offensive term; boche, kraut, jap, mick,
// paddy, fag, dyke, redskin, coolie and 179 others were reachable as spelling
// words. The filter now matches what the data says ABOUT ITSELF.
ok(/SLUR_DEF/.test(app3pre) && /fixCore/.test(app3pre),
  'the library filters entries their own definitions call an offensive term');
/* Read the REAL pattern and the REAL tables out of app3.js rather than copying
   them here. A copy is what let the plural bug live: the suite asserted a
   pattern it had been given, not the one that ships. */
const SLUR_DEF = new RegExp(/const SLUR_DEF = \/(.+?)\/i;/.exec(app3pre)[1], 'i');
const tbl = (from, to) => app3pre.slice(app3pre.indexOf(from), app3pre.indexOf(to));
const STRIKE = new Set(tbl('const CORE_STRIKE', '/* ---- the reviewed non-words').match(/'([a-z]+)'/g).map(s => s.slice(1, -1)));
/* the 1,762 reviewed non-words, read out of the shipped pipe-joined literal */
const CUT = new Set(eval(/const CORE_CUT = new Set\(\(([\s\S]*?)\)\.split\('\|'\)/.exec(app3pre)[1])
  .split('|').map(s => s.toLowerCase()));
ok(CUT.size === 1762, 'the reviewed cut carries all 1,762 words (' + CUT.size + ')');
for (const w of ['abgarus', 'afeefa', 'megaprofit', 'nonasterisked'])
  ok(CUT.has(w), 'the cut includes ' + w);
/* the four keeping rules, spot-checked on the words that made them: a prominent
   person, a goddess, a city, and two classical formations */
for (const w of ['adornoian', 'anahit', 'ashtarak', 'catalanophile', 'armenophilia', 'lunomancy'])
  ok(!CUT.has(w), 'the keeping rules spared ' + w);
const OKSET = new Set(tbl('const SLUR_OK', '/* ROMAN NUMERALS').match(/'([a-z]+)'/g).map(s => s.slice(1, -1)));
/* The numeral test, read out of app3.js the same way — shape AND gloss. */
const ROMAN_SHAPE = new RegExp(/const ROMAN_SHAPE = \/(.+?)\/;/.exec(app3pre)[1]);
const ROMAN_NUM = (k, d) => {
  const g = String(d || '');
  return ROMAN_SHAPE.test(k) && (/^the cardinal number that is\b/i.test(g)
                              || /^being\s+\w+\s+more than\s+\w+/i.test(g));
};
const FIXD = {};
for (const m of tbl('const CORE_FIX', '/* ---- slurs').matchAll(/^ {2}([a-z]+): '([^']+)'/gm)) FIXD[m[1]] = m[2];

let slurs = 0;
for (const r of coreArr) if (r && r.d && SLUR_DEF.test(r.d)) slurs++;
ok(slurs > 0, 'the raw core still contains them (' + slurs + ') — so the filter is doing real work');

/* THE PLURAL BUG. The first pattern required a singular noun after the marker
   ("offensive term"), and the generated glosses are written in the plural
   ("offensive terms for", "(slang) offensive names for"). It let motherfucker,
   assholes, honky, whitey and Zionazi through. Assert the plural directly, so
   tightening the noun list back to singulars fails here. */
for (const t of ['(slang) offensive names for a White man', 'offensive terms for a person',
                 'derogatory terms for women', 'pejorative terms for an insane asylum'])
  ok(SLUR_DEF.test(t), 'the pattern reads the PLURAL gloss: "' + t.slice(0, 34) + '…"');

// ---- run the real filter and check both directions on real records ----
/* The live library is core + shard, and this set must be built from BOTH: an
   earlier cut read only the core and reported twankay — a green tea, and a
   shard word — as collateral damage from a strike list it is not even on. */
const live = new Set();
for (const r of coreArr) {
  if (!r || !r.w) continue;
  const k = String(r.w).toLowerCase();
  if (STRIKE.has(k) || CUT.has(k)) continue;
  const d = Object.prototype.hasOwnProperty.call(FIXD, k) ? FIXD[k] : r.d;
  if (d && !OKSET.has(k) && SLUR_DEF.test(d)) continue;
  if (ROMAN_NUM(k, d)) continue;
  live.add(k);
}
/* mergeHard() gates the shard on safeWord(), NOT on fixCore — so a word struck
   above would still reach a child if it also sat in the shard. It must not. */
const shardStruck = [...shardSet].filter(w => STRIKE.has(w) || CUT.has(w));
ok(shardStruck.length === 0, 'no struck word sneaks back in through the shard'
  + (shardStruck.length ? ' — ' + shardStruck.join(', ') : ''));
for (const w of shardSet) if (!STRIKE.has(w) && !CUT.has(w)) live.add(w);
/* Every one of these has a definition that admits what the word is, so the
   pattern is what removes them. Five of them — motherfucker, assholes, honky,
   whitey, Zionazi — were reachable until the plural was allowed above. */
const mustGo = ['niggers', 'motherfucker', 'assholes', 'honky', 'honkies', 'whitey',
  'punani', 'slutbag', 'jap', 'kraut', 'chink', 'coolie', 'redskin', 'popery',
  'niggerish', 'niggerism', 'niggerlips', 'boche', 'dyke', 'fag', 'mick', 'darkie'];
const reach = mustGo.filter(w => live.has(w));
ok(reach.length === 0, 'no slur whose definition admits it reaches a child'
  + (reach.length ? ' — REACHABLE: ' + reach.join(', ') : ''));

/* THE SECOND CLASS: 37 slurs and obscenities whose gloss is neutral or invented
   — "squaw: an American Indian woman", "cocklicker: a person who tends cockle
   shells", "encunt: enclosed within a hollow" — so no pattern can reach them.
   A definition that hides what the word is defeats matching on definitions, so
   these are named in CORE_STRIKE, signed off 4 Sep 2026. This is the assertion
   that the naming still covers all of them. */
const NAMED = ['abo', 'abos', 'mulatto', 'mulattoes', 'mulattos', 'squaw', 'squaws',
  'niggerese', 'niggerize', 'niggerless', 'niggerlike', 'niggery',
  'blowjob', 'blowjobs', 'bollock', 'bollocks', 'boobage', 'cocklicker', 'cuntass',
  'encunt', 'fuckity', 'kinderwhore', 'knobheaded', 'shitbag', 'shithead', 'sluts',
  'teledildonics', 'titty', 'twats', 'unfuck', 'unfuckable', 'unfucked', 'unfuckupable',
  'niggard', 'niggards', 'niggardly', 'niggardliness'];
ok(NAMED.length === 37, 'all 37 neutrally-glossed entries are accounted for (' + NAMED.length + ')');
const stillOpen = NAMED.filter(w => live.has(w));
ok(stillOpen.length === 0, 'and none of them reaches a child'
  + (stillOpen.length ? ' — REACHABLE: ' + stillOpen.join(', ') : ''));

/* The sweep that found them ran on substrings, which is why this guard exists:
   a substring rule would take a sandstorm, a seabird, a green tea and the
   f-hole of a double bass out of the library along with the real ones. */
/* basshole is deliberately NOT in this list: it looked like collateral damage
   from the substring sweep, but the word review judged it a coinage on its own
   merits and cut it there. A word may leave by one route and not the other. */
/* `faggoting` came OFF this list on 5 Sep, the same way `gooks` did below. Its
   gloss is genuinely innocent — a needlework stitch — which is why an earlier
   pass held it here as collateral of the substring sweep. But the app SPEAKS
   EVERY WORD ALOUD, and said aloud the double-g form is the slur with a suffix
   on it. Two things settle it: the single-g `fagoting` survives carrying the
   identical embroidery definition, so the SENSE loses nothing; and `faggot` and
   `faggots` were struck earlier, so keeping only the -ing form left the bank
   striking a base word and serving its inflection. */
const LOOKALIKE = ['haboob', 'booby', 'boobies', 'booboisie', 'boobird',
  'twankay', 'fagoting', 'spicy', 'spices', 'japes', 'chinking', 'retarding',
  'mispickel', 'swank', 'swanky', 'pinprick', 'meltwater', 'saltwater', 'wristwatch'];
ok(!live.has('faggoting') && !live.has('faggot') && !live.has('faggots'),
  'no double-g form of the slur is spoken aloud');

/* THE PARTITION HOLE. The library sweep divided 75,645 words among seventy-six
   reviewers by position, so `catamites` and `catamite` were read by different
   people: the plural was struck and the singular — "a boy who submits to a
   sexual relationship with a man" — survived. A sweep split by slice cannot see
   an inflection pair; only a pass over the finished result can, which is what
   this assertion is. If a future sweep is partitioned the same way, run that
   pass again before believing its totals. */
const SPLIT = ['catamite', 'molest', 'molested', 'molesting', 'ravisher', 'nymphet',
  'spick', 'nance', 'butch', 'niggery', 'homo', 'gigolo', 'lech', 'letch', 'erotism',
  'unsex', 'douche', 'harelip'];
const splitLeft = SPLIT.filter(w => live.has(w));
ok(splitLeft.length === 0, 'no singular survives a struck plural'
  + (splitLeft.length ? ' — STILL LIVE: ' + splitLeft.join(', ') : ''));
/* buxom looked like a twentieth case and was not: the corpus sweep had struck it
   on 4 Sep, so the filtered library never served it and only the RAW file still
   carried a record. That is the trap in auditing a generated file instead of the
   filtered library — REMOVE beats DEF, and a repair written for a struck word is
   dead code. Its records are deleted so the file agrees with the strike. */
ok(!live.has('buxom'), 'buxom stays struck, and the file agrees with the strike');
const collateral = LOOKALIKE.filter(w => !live.has(w));
ok(collateral.length === 0, 'and no innocent lookalike went with them'
  + (collateral.length ? ' — LOST: ' + collateral.join(', ') : ''));

/* The other direction, and the one that matters just as much: ordinary words
   must survive. shrimp, runt, ragtag and riffraff are glossed in the core with
   their DISPARAGING sense ("disparaging terms for small people"), so a filter
   that only deletes would take four good bee words out of the library. They are
   repaired through CORE_FIX instead and must still be here — as must the
   homographs that merely look like slurs. */
/* `gooks` came OFF this list on 5 Sep. Its library gloss is honest — "any thick,
   viscous matter", with a sentence about wiping grease off an engine — which is
   why an earlier pass kept it as a homograph. But the headword is also a severe
   ethnic slur, and this app SPEAKS EVERY WORD ALOUD. That is the same reasoning
   block 1c of words-patch.js already applies to `rape`, which is struck although
   the bank serves only the plant sense. A child hears the slur either way. */
/* `retard` came OFF this list on 4 Oct 2026: it was kept under its verb sense through CORE_FIX
   until the owner had it deleted (CORE_STRIKE, "the owner's call on the words under review").
   `retarding` — the innocent lookalike — stays, and so does the check that it survives. */
const mustStay = ['shrimp', 'runt', 'ragtag', 'riffraff', 'madhouse', 'peewee', 'nuthouse',
  'spicy', 'spices', 'japes', 'fagoting', 'chinking', 'retarding',
  'affront', 'euphemism', 'rude', 'obnoxious', 'innuendo', 'nefandous', 'insultment'];
const lost = mustStay.filter(w => !live.has(w));
ok(lost.length === 0, 'and no ordinary word is lost to it' + (lost.length ? ' — LOST: ' + lost.join(', ') : ''));
for (const w of ['shrimp', 'runt', 'ragtag', 'riffraff'])
  ok(FIXD[w] && !SLUR_DEF.test(FIXD[w]), w + ' ships the everyday meaning, not the disparaging sense');

/* ETHNIC SLURS THE DEFINITION FILTER CANNOT SEE. SLUR_DEF reads what a gloss
   SAYS about its headword, and these are glossed innocently — kaffir as a cereal
   crop "important for human and animal food", hottentot as "any of the Khoisan
   languages", negress as "a Black woman or girl", bushman as "a member of the
   race of nomadic hunters". Nothing in the data matches, so they were live in
   the served shards until 5 Sep 2026; kaffir surfaced in a Meadow round about
   creatures. Named, like the 37. */
const SLUR_NAMED = ['kaffir', 'kaffirs', 'hottentot', 'negress', 'pickaninny',
  'coolie', 'redskin', 'chinaman', 'eskimo', 'bushman', 'gypsy'];
const slurLeft = SLUR_NAMED.filter(w => live.has(w));
ok(slurLeft.length === 0, 'no named ethnic slur reaches a child'
  + (slurLeft.length ? ' — STILL LIVE: ' + slurLeft.join(', ') : ''));
const wpSrc = fs.readFileSync(SRC + '/words-patch.js', 'utf8');
ok(/kaffir/.test(wpSrc) && /hottentot/.test(wpSrc),
  'and words-patch.js strips them from the SERVED shards too');
ok(!live.has('kaffir') && live.has('welsh'),
  'the Welsh nationality is untouched — only the slur senses go');

/* THE TWENTY-REVIEWER SWEEP, 5 Sep 2026. Twenty reviewers read all 19,810
   word/stop pairings in the free journey and returned 5,701 findings. The
   content half of those was NOT a journey fault — every word here was in the
   served corpus, so ordinary Practice served them too.

   The reason this needs a NAMED list, like the slurs above, is that a pattern
   scan over all 56,260 served words found only 315 of them: 0.6%. The glosses
   read innocently. `dicks` was "someone who is a detective". `midget` was "a
   person who is markedly small". `knockout` was "a very attractive or seductive
   looking woman" — which no filter for offence would flag, and which is exactly
   what a nine-year-old's word card would have shown. Rules cannot see these;
   only reading finds them. */
const SWEPT = ['dike', 'hebe', 'ponce', 'shitty', 'dicks', 'kluxer',
  'mongolism', 'octoroon', 'mahound', 'negro', 'quadroon', 'midget', 'cripple',
  'phallic', 'odalisque', 'casanova', 'lothario', 'coquette', 'doxy', 'minx',
  'castration', 'circumcision', 'quaalude', 'khat', 'sarin', 'gestapo',
  'abacinate', 'dumdum', 'filicide', 'lynching', 'proctitis', 'trepanation',
  'idiot', 'moron', 'cretin', 'imbecile', 'tits', 'nipples', 'piss'];
const sweptLeft = SWEPT.filter(w => live.has(w));   // the 130k library, guarded by CORE_STRIKE
ok(sweptLeft.length === 0, 'nothing the twenty-reviewer sweep struck reaches a child'
  + (sweptLeft.length ? ' — STILL LIVE: ' + sweptLeft.join(', ') : ''));

/* A WORD WITH A GOOD SENSE AND A BAD GLOSS IS REPAIRED, NOT STRUCK. These are
   ordinary words a speller should meet; what was wrong was the definition the
   card put on screen. `hedgehog` carried the PORCUPINE's gloss, which teaches a
   child something false about an animal they know; `pallet` and `broach` wore
   palette's and brooch's meanings inside the homophones stop, where telling
   those two pairs apart is the entire lesson. */
/* The repairs live in words-patch.js's DEF table, which edits the SERVED
   corpus — so this check reads SB_DATA after the patch has run, not the 130k
   library. That is the shard a child actually practises out of. */
const sd = {};
new Function('window', fs.readFileSync(SRC + '/words-data.js', 'utf8'))(sd);
new Function('window', fs.readFileSync(SRC + '/words-data-2.js', 'utf8'))(sd);
new Function('window', fs.readFileSync(SRC + '/words-patch.js', 'utf8'))(sd);
const liveRec = Object.create(null);
for (const e of sd.SB_DATA.nsf) if (e && e.w) liveRec[String(e.w).toLowerCase()] = e;
ok(Object.keys(liveRec).length >= 50000,
  Object.keys(liveRec).length.toLocaleString() + ' words served after the QC patch');

const REPAIRED = {
  hedgehog: /spines|spiny/i, chilly: /cold/i, brownie: /chocolate|cake/i,
  badger: /burrow|animal/i, technical: /skill|method|subject/i,
  knockout: /boxing/i, pallet: /mattress|platform|bed/i,
  broach: /raise|subject|pierce/i, naughty: /behav/i, ass: /donkey/i,
};
const unrepaired = Object.keys(REPAIRED).filter(w => {
  const e = liveRec[w]; return !e || !REPAIRED[w].test(String(e.d || ''));
});
ok(unrepaired.length === 0, 'every repaired definition actually describes its own word'
  + (unrepaired.length ? ' — STILL WRONG: ' + unrepaired.join(', ') : ''));

/* PROTOTYPE-SAFE LOOKUPS IN words-patch.js. With a plain {}, REMOVE["constructor"]
   answers true from Object.prototype and the word — a real library headword that
   CORE_FIX ships a kid-safe gloss for — was spliced out of the served corpus on
   every boot. SENT and DEF had the same flaw. */
ok(/Object\.create\(null\)/.test(wpSrc),
  'words-patch.js builds its lookup tables prototype-safe');
ok(!/var REMOVE = \{\};/.test(wpSrc),
  'and REMOVE is not a plain object — that is what deleted `constructor`');

/* ROMAN NUMERALS ARE NOT WORDS TO SPELL. Sixteen of them shipped as band-1
   headwords — xiv glossed "the cardinal number that is the sum of thirteen and
   one" — so they surfaced near the front of easy lists, and "x-i-v" teaches a
   speller nothing. The rule tests the SHAPE *and* the gloss, and these three
   are why: mix reads as M-IX, dix as D-IX (the reformer Dorothea Dix) and cli
   as C-L-I (the command-line interface). A shape-only rule deletes all three. */
const numerals = ['xiv', 'xii', 'xix', 'xxii', 'lxx', 'vii', 'viii', 'xvi', 'xvii',
  'xviii', 'xxi', 'xxiii', 'xxiv', 'xxv', 'xiii', 'liv'];
const numLeft = numerals.filter(w => live.has(w));
ok(numLeft.length === 0, 'no Roman numeral reaches a child'
  + (numLeft.length ? ' — STILL LIVE: ' + numLeft.join(', ') : ''));
/* `cli` left this list on 5 Sep. It had been the third witness that the numeral
   rule tests the GLOSS and not the shape alone — and it still is not a numeral
   casualty. It is an acronym, respelled SEE-EL-EYE, and the owner's rule is
   that an acronym is not a word to spell: it went with cst, cia and the rest.
   mix and dix are witnesses enough; both are real headwords the shape rule
   would eat. */
const numLost = ['mix', 'dix'].filter(w => !live.has(w));
ok(numLost.length === 0, 'and the real words shaped like numerals survive'
  + (numLost.length ? ' — LOST: ' + numLost.join(', ') : ''));
/* NOT WORDS. An acronym is respelled as letter names, one per letter, and a
   pluralised chemical symbol carries the element's gloss. Neither is a word a
   bee asks, and both passed the content sweep because that sweep asked whether
   they were SAFE. */
const NOTWORDS = ['cst', 'cfs', 'cia', 'cli', 'bes', 'dui', 'pst', 'qed', 'tnt'];
const nwLeft = NOTWORDS.filter(w => live.has(w));
ok(nwLeft.length === 0, 'no acronym or chemical-symbol plural reaches a child'
  + (nwLeft.length ? ' — STILL LIVE: ' + nwLeft.join(', ') : ''));
ok(live.has('laser') && live.has('aba') && live.has('baa'),
  'laser, aba and baa survive — real words, not acronyms, whatever their respelling said');
/* The served shards are filtered by words-patch.js, not by fixCore, so the same
   rule has to live in both places — a child practises out of SB_DATA.nsf. */
const wp = fs.readFileSync(SRC + '/words-patch.js', 'utf8');
ok(/the cardinal number that is/.test(wp) && /isNumeral\(w, e\.d\)/.test(wp),
  'and words-patch.js strips them from the SERVED shards too');

/* The live total must still clear the number every surface quotes. `live` already
   holds core + shard, so it is NOT summed with H again — doing that counted the
   shard twice and reported 132,266 for a library of 130,094. */
ok(live.size >= 125000,
  'the FILTERED library still clears its claimed floor — ' + live.size + ' words reach a child');

// ---- the merge is idempotent and cache-aware ----
const app3 = app3pre;
ok(/function mergeHard\(\)/.test(app3), 'fullWords() merges the shard through mergeHard()');
ok(/if\(window\.SB_FULL\._hard\) return;/.test(app3), 'and merging twice is a no-op');
const adv = fs.readFileSync(SRC + '/advanced.js', 'utf8');
ok(/_hardN === srcN/.test(adv), 'the Ultra pool rebuilds when the library GROWS, not just when it arrives');

// ---- the journey: these words form a Theme Journey of their own ----
const th = {};
(function () { const src = fs.readFileSync(SRC + '/themes-data.js', 'utf8');
  new Function('window', src)(th); })();
const champ = (th.SB_THEMES.themes || []).find(t => t.id === 'championship');
ok(!!champ, 'a Championship Words theme journey exists');
ok(champ && !champ.re, 'it needs no keyword classifier — the words carry the tag');
const tagged = H.filter(r => (r.t || []).indexOf('championship') >= 0).length;
ok(tagged === H.length, 'and every word in the shard carries that tag (' + tagged + '/' + H.length + ')');

// ---- the claims: library says 130,000, the recorded voice still says 128,000 ----
const idx = fs.readFileSync(SRC + '/index.html', 'utf8');
const pricing = fs.readFileSync(SRC + '/pricing.js', 'utf8');
/* THE FLOOR MOVED DOWN, AND THAT IS THE POINT OF THIS TEST. The 5 Sep corpus
   sweep struck 1,924 words — Latin taxonomy, acronyms, misspellings and
   content no bee would ask — and took the filtered library from 130,094 to
   128,079. A claim of 130,000 was then false, so the claim moved rather than
   the strike list: this suite exists to catch a number outliving the words
   behind it, and weakening it to protect a round figure would have inverted
   its whole purpose. 125,000 is a floor with room for the next cleanup. */
ok(!/1[23]0,000-word library/.test(app3 + adv + pricing + idx),
  'no surface still offers a "130,000-word library" the bank cannot back');
/* THE TWO CLAIMS ARE EACH ONE NUMBER NOW, AND BOTH ARE MEASURED (audit v4 H2/A2, 4 Oct 2026).
   The library and the voice are different claims on purpose — but each used to be typed in
   several places that disagreed ("125,000-word library" here, "over 128,000 words" on the
   landing ladder, "128,000-word library" on the Advanced tile), and the voice said "over
   128,000 words spoken aloud" while only 125,894 of the words a child can reach had a clip:
   the manifest still lists ~4,600 words the sweeps have struck. app3's SB_FACTS keeps each as
   its honest ROUND FLOOR and every surface prints it through SB_COUNT, so this suite measures
   both and holds the floors to the bank. */
const FACTS = (() => { const m = app3pre.match(/const SB_FACTS = (\{[\s\S]*?\n\});/); return m ? new Function('return ' + m[1])() : {}; })();
const vw = {}; new Function('window', fs.readFileSync(SRC + '/voice-words.js', 'utf8'))(vw);
const VOICE = new Set(String(vw.SB_WVOICE || '').split('|').filter(Boolean));
let voicedLive = 0; for (const k of live) if (VOICE.has(k)) voicedLive++;
ok(FACTS.library % 5000 === 0 && FACTS.library < live.size && live.size - FACTS.library < 5000,
  `the LIBRARY claim is the live library's floor to 5,000s — over ${FACTS.library} for ${live.size} words`);
/* the floor to 1,000s, or the library's own printed figure where that is lower (24 Dec 2026: 126,192 voiced words beside a library that says "over 125,000") */
ok(FACTS.voiced < voicedLive && FACTS.voiced === Math.min(Math.floor((voicedLive - 1) / 1000) * 1000, FACTS.library),
  `the VOICE claim is the floor to 1,000s of the library words with a recorded clip, never above the library's own figure — over ${FACTS.voiced} for ${voicedLive} of ${VOICE.size} clips`);
ok(FACTS.voiced <= FACTS.library, 'and the voice never claims more than the library holds');
/* every surface prints them through SB_COUNT — no typed library or voice figure is left */
const typedFig = /\b\d{3},000(-word| words?\b| ·)/;
const typedIn = [['app3.js', app3], ['advanced.js', adv], ['pricing.js', pricing]].filter(([n, t]) => typedFig.test(t)).map(([n, t]) => n + ': ' + t.match(typedFig)[0]);
ok(typedIn.length === 0, 'no surface types a library or voice figure' + (typedIn.length ? ' — ' + typedIn.join('; ') : ''));
ok(/find any of '\+countTxt\('library'\)\+' words/.test(app3) && /\{library\}/.test(pricing) && /countTxt\('library'\)/.test(adv),
  "the Word Finder's help, the plan sheet's add-on and the Advanced page read the library from SB_COUNT");
// the voice is a different corpus and must not be inflated; the static mirror crawlers read says the same figures
const fmt = n => n.toLocaleString('en-US');
ok(idx.includes('Over ' + fmt(FACTS.voiced) + ' words spoken aloud') && !/Over 1[23]\d,000 words spoken aloud/.test(idx.replace('Over ' + fmt(FACTS.voiced) + ' words spoken aloud', '')),
  'the RECORDED VOICE claim in index.html is the measured floor — over ' + fmt(FACTS.voiced));
ok((idx.match(new RegExp('Over ' + fmt(FACTS.voiced) + ' words are recorded in a real neural voice', 'g')) || []).length === 2,
  'and so is the FAQ answer about the recorded voice (JSON-LD and the page)');
ok(idx.includes('library of over ' + fmt(FACTS.library) + ' words'), 'and the add-on offer names the library floor');
ok(/128k clip manifest/.test(fs.readFileSync(SRC + '/boot-lazy.js', 'utf8')),
  'the clip manifest is still described as what it is');

// ---- it is wired to load, and it is not in the boot path ----
/* Since P1.12 (10 Oct 2026) the page fetches neither source file: tools/library-chunks.cjs cuts words-full.js AND
   words-hard.js into words-full/ (each chunk carries its letter's core records `c` and shard records `h`), and
   loadFullLibrary hands SB_LIB.all()'s shard to mergeHard as SB_HARD. tests/library-chunks.cjs holds the chunks
   to both sources record for record; this holds the pair together. */
const lib = fs.readFileSync(SRC + '/library.js', 'utf8');
ok(/window\.SB_HARD=hard/.test(app3) && /rebuild\(I, I\.hseq, 'hard', I\.h\)/.test(lib), 'the shard is fetched alongside the core library (in the same chunks, handed to mergeHard)');
ok(!/src="words-hard\.js/.test(idx) && !/words-full|library\.js/.test(idx), 'and it is NOT a boot script — the library loads on demand');

/* ---- the library must be cache-busted like everything else ----
   index.html declares itself uncacheable and every asset it names carries a
   ?v=. words-full.js and words-hard.js were the exception: app3 fetched them
   bare, so a returning child kept the library they already had. Harmless while
   the file only grew at the end, and not harmless at all the first time the
   records themselves were rewritten in place by a re-banding. */
/* P1.12: the chunks, their index and library.js all come through boot-lazy, whose inject() stamps every file it
   fetches; library.js registers each chunk as a boot-lazy name rather than writing a script tag of its own, and
   app3 writes none for the library any more. */
const bl = fs.readFileSync(SRC + '/boot-lazy.js', 'utf8');
ok(/s\.src = src \+ V\(\);/.test(bl) && /libIndex: 'words-full\/index\.js'/.test(bl) && /library: 'library\.js'/.test(bl),
  'the library index and its reader are fetched by boot-lazy, with the asset stamp');
ok(/SB_LAZY\.reg\[k\] = 'words-full\/' \+ name \+ '\.js'/.test(lib) && /SB_LAZY\.need\(names\.map\(reg\)/.test(lib) && !/createElement\('script'\)/.test(lib)
  && !/\.src='words-(full|hard)/.test(app3pre),
  'every chunk is fetched through boot-lazy too (stamped), and nothing writes a bare library script tag');

console.log(fails ? '\n' + fails + ' FAILED' : '\nall good');
process.exit(fails ? 1 : 0);
