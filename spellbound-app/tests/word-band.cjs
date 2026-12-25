/* THE WORD SCALE — SIX STEPS, ONE MODEL, INSIDE THE ONE DOOR — @check

   Owner, 24 Dec 2026: "Check and validate the difficulty level of words, feels like lots of easy words in the hard category", then "Make changes as
   proposed by the artifact and ensure that these changes are reflected across". Every word has a step 1–6 (wordband-data.js, cut by
   tools/wordband/build.cjs from steps.tsv), every child has a step (SB_BAND.child), a level is its OWN steps around it (SB_BAND.win), and every pool
   that puts a word in front of a child draws through it — inside nextWords, the one door (owner, 10 Oct 2026). This runs the real code:

     data      wordband-data.js is exactly what the formula says today, every served word has a row in the ledger, every step is deep enough to play,
               no word is above the step its sourced grade list allows, the Atlas floors are the grade map's, and the answer given before the file
               lands is hardly ever too easy
     words     the audit's six (premiers, microbial, bel, throes, racially, maggots) are each above step 1, an 8–10 child's Easy
     child     the step from the age band, the Atlas region and recent accuracy
     levels    NO LEVEL REPEATS ANOTHER for any child, and the owner's complaint as a number: of the words a reader graded, how many on each
               child's Hard and Champ are ones most children of that age already know and can spell
     door      nextWords cut out of app3.js by its own first and last lines and run over the served corpus with the real kid-safe.js, wordband.js and
               the step file, through the call each game makes: every word drawn is on the level's own steps
     games     the Analogies clock and the Mock Analogy Bee (analogy.js in a sandbox); Champ Dictation's hard list keeps nothing on Easy
     hour      the word of the hour (app3's own code): always the child's own step, and no inflection in any pool
     feed      My Feed (bee-feed.js in a sandbox over the built cards): every word card carries its word's step, nothing above the child's
     wiring    every game's lazy group brings the file; wordband.js is a boot script and reads no corpus
      asks      Hard never asks a word spelled as it sounds, Champ only a real trap, no level a rare word; Champ is the smallest level
  Prints the distribution per game, child and level.

   Proved by breaking (24 Dec 2026, one file each in a scratch root, SB_ROOT):
     wordband.js: Hard asks the child's own step again (levels, easy words, Analogies: 3 fail) · Champ starts on Hard's step (2) · an eleven-year-old on step 2 (6) ·
     the climb gives the gentler half (1) · a thin pool borrows two steps above (1) · the guess calls a common word step 1 (1);
     wordband-data.js edited by hand (1); steps.tsv: giraffe re-graded without a build (2); app3.js: the door takes its pool without the scale (3);
     boot-lazy.js: a game's group without the step file (1).
   And the evening's rules, one line each: Hard with no need (2 fail) · Champ content with one choice (2) · rare words dealt (4) · Champ two steps wide (1) ·
     an analogy read by its spelling step (1) · Champ borrowing from below first (1) · Champ Dictation from the ranking's top 2,000 (1).
   Run: node tests/word-band.cjs   (~1 minute)                          */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const some = (a) => (a.length ? ' — ' + a.slice(0, 12).join(' ') + (a.length > 12 ? ' …(' + a.length + ')' : '') : '');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SIX = ['premiers', 'microbial', 'bel', 'throes', 'racially', 'maggots'];

const C = require(path.join(ROOT, 'tools', 'feed-corpus.cjs')).load();   // the corpus, loaded as the page loads it
const app3 = read('app3.js');
/* app3's strike lists, read out of the source the page runs */
const A0 = { window: {} }; vm.createContext(A0);
vm.runInContext(app3.slice(app3.indexOf('const SB_UNSAFE_RE'), app3.indexOf('function mergeHard(')) + ';this.__={SB_UNSAFE_RE,CORE_STRIKE,CORE_CUT};', A0);
const { SB_UNSAFE_RE, CORE_STRIKE, CORE_CUT } = A0.__;
/* the page's band model, on the page's corpus window */
function withBand(W) {
  vm.runInContext(read('wordband.js'), W, { filename: 'wordband.js' });
  vm.runInContext(read('wordband-data.js'), W, { filename: 'wordband-data.js' });
  return W.SB_BAND;
}
const PW = C.win; vm.createContext(PW); const S = withBand(PW);

/* ================================================================ 1. the data */
const BUILD = require(path.join(ROOT, 'tools', 'wordband', 'build.cjs')), F = require(path.join(ROOT, 'tools', 'wordband', 'formula.cjs'));
const { out, ctx } = BUILD.compute(ROOT), fresh = BUILD.encode(out, ROOT), SH = PW.SB_WORDBAND, STEPS = [1, 2, 3, 4, 5, 6];
ok(S.ready() && SH.n === fresh.n && SH.v === fresh.v, `wordband-data.js is what the formula says today (${SH.n} words, v ${SH.v}${SH.v === fresh.v ? '' : ' — fresh v ' + fresh.v + ': run node tools/wordband/build.cjs'})`);
const held = Object.keys(SH.b), inTwo = new Set(), twice = [], per = {};
held.forEach((k) => S.words(SH.b[k], (w) => { if (inTwo.has(w)) twice.push(w); inTwo.add(w); per[k[0]] = (per[k[0]] || 0) + 1; }));
ok(BUILD.stamp(SH.b, SH.atlas, SH.m) === SH.v && held.every((k) => /^[1-6][abcr]$/.test(k) && k !== '6r') && STEPS.slice(0, 5).every((b) => per[b] === SH.counts[b]) && !twice.length,
  'the shipped lists are the ones it was stamped with, each word in one — a hand edit to the file changes its stamp' + some(twice));
const off = [], anlW = new Set(BUILD.analogyWords(ROOT).map((w) => w.toLowerCase()));
out.forEach((s, w) => { if (S.of(w) !== s.band || S.kind(w) !== s.kind || (anlW.has(w) && S.mean(w) !== s.mean)) off.push(w + ' ' + S.of(w) + '/' + S.kind(w) + '→' + s.band + '/' + s.kind); });
ok(!off.length, `every one of the ${out.size} words reads the step and the kind the formula gives it, and the analogies' words their step by meaning` + some(off));
ok(STEPS.every((b) => SH.counts[b] >= 5000), 'every step is deep enough to play: ' + STEPS.map((b) => b + ': ' + SH.counts[b]).join(' · '));
const lost = [...new Set(C.DATA.map((r) => String((r && r.w) || '').toLowerCase()))].filter((w) => w && !ctx.rows.has(w));
ok(!lost.length && S.of('zzunlisted') === 6 && S.kind('zzunlisted') === 3, `every served word has its row in tools/wordband/steps.tsv (${ctx.rows.size} rows, ${[...ctx.rows.values()].filter((r) => r.read != null).length} read one by one); a word with none would read as step 6 and rare, never as an easy one` + some(lost));
const anchors = F.gradeAnchors(ROOT), badA = [];
anchors.forEach((a, w) => { if (out.has(w) && S.of(w) > a.step) badA.push(w + ' ' + S.of(w) + '>' + a.step); });
ok(anchors.size >= 40 && !badA.length, `each of the ${anchors.size} words on a sourced grade list (England's statutory lists, the Common Core's example words — grade-map.json) is at or below its list's step` + some(badA));
{ let n = 0, easy = 0; const seen = new Set(), ex = [];
  for (const r of C.DATA) { const k = String(r.w || '').toLowerCase(); if (!k || seen.has(k)) continue; seen.add(k); n++; if (S.guess(r) < S.of(k)) { easy++; if (ex.length < 6) ex.push(k); } }
  ok(easy / n <= 0.02 && !seen.has('') && C.DATA.every((r) => S.guess(r) > 1), `before the file lands a word is hardly ever guessed too easy (${easy} of ${n}, ${(100 * easy / n).toFixed(1)}% — ceiling 2%) and never step 1` + some(ex)); }
ok(JSON.stringify(SH.atlas) === JSON.stringify(F.atlasFloors(ROOT)) && SH.atlas.sprints === 3 && SH.atlas.stage === 3 && SH.atlas.meadow <= 2, 'the Atlas floors are the grade map\'s: ' + JSON.stringify(SH.atlas));

/* ================================================================ 2. the six words */
const six = SIX.map((w) => { const s = out.get(w); return { w, band: s ? s.band : null, s }; });
ok(six.every((x) => x.band >= 2) && six.filter((x) => x.band >= 3).length >= 5, 'the six words the audit saw on Easy are each above step 1, and all but maggots (a grade 5 word) above step 2: ' + six.map((x) => x.w + ' ' + x.band + ' (' + (x.s && x.s.at) + ')').join(' · '));

/* ================================================================ 3. children */
const AGE = app3.slice(app3.indexOf('const AGE_BANDS=['), app3.indexOf('function setAgeBand('));
const att = (n, acc) => Array.from({ length: n }, (_, i) => ({ b: 3, ok: i < Math.round(n * acc) ? 1 : 0, wt: 1 }));
/* the units of the Word Atlas up to (not including) a region: a child who has walked them is IN that region */
const roadTo = (actId) => { const ns = PW.SB_TRAIL_ROAD.nodes(PW.SB_TRAIL, 'honey', 1), d = {}; for (const n of ns) { if (n.act === actId) break; if (n.kind === 'unit') d[n.u.id] = 1; } return d; };
const KIDS = {
  2: { name: 'Step Two', ageBand: '8-10', age: 9 },
  3: { name: 'Step Three', ageBand: '11-13', age: 12 },
  4: { name: 'Step Four', ageBand: '14-18', age: 16 } };
const BANDS = [2, 3, 4], AGES = { 2: '8–10', 3: '11–13', 4: '14–18' };
let cur = KIDS[2];
vm.runInContext(AGE + ';this.ageBandOf=ageBandOf;', PW);
PW.active = () => cur;
const checks = [[KIDS[2], 2, '8–10'], [KIDS[3], 3, '11–13'], [KIDS[4], 4, '14–18'],
  [{ ageBand: '8-10', age: 9, trail: { done: roadTo('sprints'), lap: 1 } }, 3, '8–10 who has reached The Sprints'],
  [{ ageBand: '8-10', age: 9, attempts: att(40, 0.95) }, 3, '8–10 with 95% of 40 answers right'],
  [{ ageBand: '11-13', age: 12, attempts: att(40, 0.45) }, 2, '11–13 with 45% of 40 answers right'],
  [{ ageBand: '8-10', age: 9, attempts: att(40, 0.45) }, 2, '8–10 with 45% (two is the lowest: Easy needs a step below it)'],
  [{ ageBand: '14-18', age: 16, attempts: att(40, 0.95) }, 4, '14–18 with 95% (four is the highest: Champ needs two above it)'],
  [{ ageBand: '14-18', age: 16, attempts: att(20, 0.2) }, 4, '14–18 with only 20 answers (too few to move)']];
const got = checks.map(([c, want, what]) => { const ch = S.child(c); return { what, want, band: ch.band, ok: ch.band === want }; });
ok(got.every((g) => g.ok), 'the child\'s step — age band, Atlas region, recent accuracy: ' + got.map((g) => g.what + ' → ' + g.band + (g.ok ? '' : ' (want ' + g.want + ')')).join(' · '));

/* ================================================================ 3b. the levels */
{
  const LV4 = ['easy', 'medium', 'hard', 'champ'], bad = [], rows = [];
  BANDS.forEach((B) => { const ws = LV4.map((l) => S.win(KIDS[B], l, 0)); ws.forEach((w, i) => { if (!(w.lo >= 1 && w.hi <= 6 && w.lo <= w.hi) || (i && w.lo <= ws[i - 1].hi)) bad.push(AGES[B] + ' ' + LV4[i]); });
    LV4.forEach((l) => [1, -1].forEach((t) => { const a = S.win(KIDS[B], l, 0), b = S.win(KIDS[B], l, t); if (a.lo !== b.lo || a.hi !== b.hi) bad.push(AGES[B] + ' ' + l + ' tier ' + t); }));
    const au = S.win(KIDS[B], 'auto', 0); if (au.lo !== ws[0].lo || au.hi !== ws[1].hi) bad.push(AGES[B] + ' auto');
    rows.push(AGES[B] + ' ' + ws.map((w) => (w.lo === w.hi ? w.lo : w.lo + '–' + w.hi)).join(' · ')); });
  const low = S.win({ ageBand: '8-10', age: 9, attempts: att(40, 0.45) }, 'auto', 0); if (low.lo !== 1 || low.hi !== 1) bad.push('Auto for a child getting 45% right');
  ok(!bad.length, 'no level repeats another, for any child (Easy · Medium · Hard · Champ): ' + rows.join(' | ') + '; the in-round climb never leaves its level; Auto is Easy\'s and Medium\'s steps' + some(bad));
  /* the owner's complaint, as a number: over the words a reader graded, the ones most children of that age know (their school grade: 4, 6, 8) and
     that hide no real spelling trap. Measured on the four rarity bands before: 57%, 49% and 23% of Hard. */
  const KNOWS = { 2: 4, 3: 6, 4: 8 }, MAX = { hard: 0.10, champ: 0.02 }, line = [], over = [];
  const read = [...ctx.rows].filter(([w, r]) => r.read != null && out.has(w)).map(([w, r]) => ({ b: S.of(w), g: r.read, t: r.trap || 0 }));
  BANDS.forEach((B) => LV4.forEach((l) => { const w = S.win(KIDS[B], l, 0), at = read.filter((x) => x.b >= w.lo && x.b <= w.hi), e = at.filter((x) => x.g <= KNOWS[B] && x.t <= 1).length / Math.max(1, at.length);
    line.push((l === 'easy' ? AGES[B] + ' ' : '') + l + ' ' + Math.round(100 * e) + '%'); if (MAX[l] != null && (e > MAX[l] || at.length < 500)) over.push(AGES[B] + ' ' + l + ' ' + (100 * e).toFixed(1) + '%'); }));
  ok(!over.length, `easy words on each level, of the ${read.length} read one by one: ${line.join(' · ')} — Hard may hold 10%, Champ 2%` + some(over));
}

/* ================================================================ 3c. a level asks for a spelling */
/* Owner, 24 Dec 2026, reading the report: "Omen is not hard", then "I still think there are too many words in champ level" (18,648 at 8–10 that
   evening). A word learned late but spelled as it sounds is a step easier and never on Hard; Champ is one step's real traps, a list a child could work
   through (the national bee's own study list is about 4,000 words), and holds nothing hardly anyone has met. */
{
  const bad = [], line = [], seen = new Set(), all = C.DATA.filter((r) => { const k = String((r && r.w) || '').toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
  BANDS.forEach((B) => { const n = {}; ['easy', 'medium', 'hard', 'champ'].forEach((l) => { const P = S.pick(KIDS[B], all, 0, { level: l }), at = AGES[B] + ' ' + l; n[l] = P.length;
      P.forEach((r) => { const s = out.get(r.w.toLowerCase()); if (s.kind === 3) bad.push(at + ': ' + r.w + ' is rare'); if ((l === 'hard' && s.kind < 1) || (l === 'champ' && s.kind !== 2)) bad.push(at + ': ' + r.w + ' is spelled as it sounds, or no trap');
        if ((l === 'hard' && s.trap === 0) || (l === 'champ' && s.trap != null && s.trap < 2)) bad.push(at + ': a reader says ' + r.w + ' is trap ' + s.trap); }); });
    if (!(n.champ >= 1500 && n.champ <= 3500 && n.champ < n.easy && n.champ < n.medium && n.champ < n.hard)) bad.push(AGES[B] + ' Champ holds ' + n.champ);
    line.push(AGES[B] + ' ' + Object.values(n).join(' · ')); });
  ok(!bad.length, 'Hard never asks a word spelled as it sounds, Champ asks only real traps, no level a rare word, and Champ is the smallest level (1,500–3,500 words): ' + line.join(' | ') + some(bad));
  const easyNow = ['omen', 'midrib', 'packhorse', 'ramrod', 'snug'], trapNow = ['necessary', 'rhythm', 'accordion', 'seizing', 'colonel'], hard9 = new Set(S.pick(KIDS[2], all, 0, { level: 'hard' }).map((r) => r.w));
  ok(easyNow.every((w) => !hard9.has(w) && S.of(w) === 2) && trapNow.every((w) => hard9.has(w)) && S.mean('omen') === 3 && S.most(['omen', 'snug']) === 3, `a nine-year-old's Hard has no ${easyNow.join(', ')} (Medium now), and has ${trapNow.join(', ')}; omen as a MEANING (an analogy) is still step 3`);
}

/* ================================================================ 4. the door, run */
const A = app3.indexOf('let _corpusBands = null;'), B = app3.indexOf('window.nextWords=nextWords;');
ok(A > 0 && B > A, 'app3.js still holds the door between `let _corpusBands` and `window.nextWords=nextWords`');
const DOOR = app3.slice(A, B + 'window.nextWords=nextWords;'.length);
const TRICK = app3.slice(app3.indexOf('let _homIdx=null;'), app3.indexOf('window.SB_TRICK=') ) + 'window.SB_TRICK={diff:spellDiff};';
/* a seeded shuffle: the sample is spread, and the same on every run */
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DW = { console, Math, Object, Set, Map, Array, String, Number, RegExp, JSON, Date };
DW.window = DW; vm.createContext(DW);
DW.SB_DATA = { nsf: C.DATA }; DW.SB_HOM = PW.SB_HOM || []; DW.SB_TRAIL = PW.SB_TRAIL; DW.SB_TRAIL_ROAD = PW.SB_TRAIL_ROAD;
DW.SB_UNSAFE_RE = SB_UNSAFE_RE; DW.SB_CORE_STRIKE = CORE_STRIKE; DW.SB_WORDS_HELD = PW.SB_WORDS_HELD || [];
vm.runInContext(read('kid-safe.js'), DW, { filename: 'kid-safe.js' });
/* the list's answer for a record and an age never changes inside one run: remember it, so 1,000 draws a band take
   seconds (the door asks kidSafe of every word in its window on every call) */
{ const K0 = DW.SB_KID_SAFE.check.bind(DW.SB_KID_SAFE), KM = new WeakMap();
  DW.SB_KID_SAFE.check = (w, age) => { if (!w || typeof w !== 'object') return K0(w, age); let m = KM.get(w); if (!m) KM.set(w, (m = {}));
    return m[age] !== undefined ? m[age] : (m[age] = K0(w, age)); }; }
const DS = withBand(DW);
/* the child's own words (gameWords): six of them are the audit's six, which the band must still keep off Easy */
const PERSONAL = SIX.map((w) => C.WORD[w]).filter(Boolean).concat(shuffle(C.DATA.filter((r) => r && /^[a-z]+$/.test(r.w))).slice(0, 30));
Object.assign(DW, { active: () => cur, state: { missedWords: [] }, nkey: (w) => String(w || '').toLowerCase().trim(), sample: (a, n) => (n ? shuffle(a).slice(0, n) : shuffle(a)),
  safeWord: (w) => !!(w && w.w), gameWords: () => PERSONAL.slice(), wordIndex: () => null, mastDay: () => 0,
  themeOf: (id) => (id === 'zz' ? { id: 'zz', name: 'A seeded theme' } : null), themeWords: (id) => (id === 'zz' ? THEME.slice() : []),
  SB_LEVEL: { get: (key) => ((cur.levels || {})[key] || {}).level || 'auto' } });
vm.runInContext(AGE + ';this.ageBandOf=ageBandOf;', DW);
vm.runInContext(TRICK, DW, { filename: 'app3.js (trickiness)' });
vm.runInContext(DOOR, DW, { filename: 'app3.js (the door)' });
const THEME = shuffle(C.DATA.filter((r) => r && /^[a-z]+$/.test(r.w) && r.d && r.d.length > 4)).slice(0, 1200);   /* a theme big enough to hold a Champ of its own (Champ is about one word in twenty-two); a small one borrows: below */
const bandOf = (w) => DS.of(w);
const typable = (w) => w && /^[a-z]+$/i.test(w.w) && w.w.length >= 3 && DW.kidSafe(w, cur);
/* each game's own call into the door, as its source makes it (the wiring checks below read those lines) */
const GAMES = {
  'Spelling Gym': (lv, i) => { cur.gameDiff = lv; return DW.nextWords(cur, N, { purpose: 'drill', tier: TIER(i), minLen: 3 }).filter(typable); },
  'Word Lore': (lv) => { cur.levels = { 'lore/meaning': { level: lv } }; return DW.nextWords(cur, N, { purpose: 'lore', key: 'lore/meaning' }); },
  'Bee Grand Prix': (lv, i) => { cur.levels = { beeGrandPrix: { level: lv } }; const o = i % 2 ? { origin: /Greek/, tier: 1 } : {};
    return DW.nextWords(cur, N, Object.assign({ purpose: 'gate', key: 'beeGrandPrix' }, o)); },
  'Type Blaster': (lv) => { cur.gameDiff = lv; const L = { easy: [3, 6], medium: [4, 8], hard: [5, 10], champ: [6, 12] }[lv]; return DW.nextWords(cur, N, { purpose: 'drill', minLen: L[0], maxLen: L[1] }); },
  'Mock Bee': (lv) => { cur.levels = { mockbee: { level: lv } }; return DW.nextWords(cur, N, { purpose: 'contest', key: 'mockbee' }); },
  'Theme Journey': (lv, i) => { cur.gameDiff = lv; return shuffle(DW.nextWords.pool(cur, { purpose: 'drill', theme: 'zz', tier: TIER(i) })).slice(0, N); },
  /* games-daily.js dailyList(): the day's list of 24, read until a word fits the board — 1,000 words is 42 days */
  'Daily Bee': (lv, i) => DW.nextWords(cur, 24, { purpose: 'daily', minLen: 4, maxLen: 8, lemmaOnly: true, date: '2026-' + String(1 + (i % 12)).padStart(2, '0') + '-' + String(1 + Math.floor(i / 12)).padStart(2, '0') }) };
const LV = ['easy', 'medium', 'hard', 'champ'];
/* 50 words a call (a game asks for 6–24; the door's filters are the same whatever n is), and the in-round climb's
   three tiers in turn for the Gym and a theme — so the Easy check covers a round that climbs */
const N = 50, TIER = (i) => [-1, 0, 1][i % 3], CLIMBS = { 'Spelling Gym': 1, 'Theme Journey': 1, 'Bee Grand Prix': 1 };
const dist = {}, above = [], sixSeen = [];
function draws(game, lv, n) {
  const words = [], fn = GAMES[game]; let i = 0, idle = 0;
  while (words.length < n && idle < 30) { const got = fn(lv, i++) || []; if (!got.length) idle++; words.push(...got); }
  return words.slice(0, n);
}
const t0 = Date.now();
for (const game of Object.keys(GAMES)) {
  dist[game] = {};
  for (const b of BANDS) {
    cur = Object.assign({ gameLog: [] }, KIDS[b]); cur.gameLog = [];
    for (const lv of game === 'Daily Bee' ? ['medium'] : LV) {
      const want = lv === 'easy' || game === 'Daily Bee' ? 1000 : 200, ws = draws(game, lv, want), row = [0, 0, 0, 0, 0, 0], w = DS.win(cur, lv, 0);
      ws.forEach((x) => { row[bandOf(x) - 1]++; });
      dist[game][AGES[b] + ' ' + lv] = { n: ws.length, row };
      ws.filter((x) => bandOf(x) < w.lo || bandOf(x) > w.hi || DS.kind(x) < w.need || DS.kind(x) > 2).forEach((x) => above.push(game + ' ' + AGES[b] + ' ' + lv + ':' + x.w + '(' + bandOf(x) + '/' + DS.kind(x) + ')'));
      if (b === 2 && lv === 'easy') ws.filter((x) => SIX.includes(x.w)).forEach((x) => sixSeen.push(game + ' ' + lv + ':' + x.w));
      if (ws.length < (game === 'Theme Journey' ? 100 : want)) above.push(game + ' ' + AGES[b] + ' ' + lv + ' drew only ' + ws.length);
    }
  }
}
console.log('\n  distribution — words drawn by step [1 2 3 4 5 6], per game, child and level (' + ((Date.now() - t0) / 1000).toFixed(1) + 's):');
for (const game of Object.keys(dist)) console.log('    ' + game.padEnd(14) + Object.entries(dist[game]).map(([k, v]) => k.replace(/ (easy|medium|hard|champ)/, (m, l) => ' ' + l[0].toUpperCase()) + ' [' + v.row.join(' ') + ']').join('  '));
console.log('');
ok(!above.length, 'every word every game drew is on the level\'s own step and of its kind — 1,000 Easy draws and 200 of Medium, Hard and Champ per child and game (Daily Bee: 1,000 words of its daily lists, the child\'s own step)' + some(above));
ok(!sixSeen.length, 'premiers, microbial, bel, throes, racially and maggots never came on an 8–10 child\'s Easy — and they were in the child\'s own words every time' + some(sixSeen));
ok(/window\.nextWords\(c, 24, \{ purpose: 'daily', minLen: MINL, maxLen: MAXL, lemmaOnly: true, date: date \}\)/.test(read('games-daily.js')), 'and Daily Bee\'s draw is the call games-daily.js makes');
/* the climb: the same steps, the trickier or the gentler half of their words */
{ cur = Object.assign({}, KIDS[3], { gameLog: [] }); const P = (t) => DW.nextWords.pool(cur, { purpose: 'drill', level: 'medium', tier: t }), mean = (a) => a.reduce((n, w) => n + DW.SB_TRICK.diff(w), 0) / a.length, a = P(0), up = P(1), dn = P(-1);
  ok(Math.abs(up.length + dn.length - a.length) <= 1 && mean(up) > mean(a) && mean(a) > mean(dn) && !up.some((w) => dn.includes(w)), `three right in a round brings the trickier half of the same level (${up.length} words, trickiness ${mean(up).toFixed(0)}), two misses the gentler half (${dn.length}, ${mean(dn).toFixed(0)})`); }
/* a pool too small to play borrows below first, then one step above, never further up */
{ cur = KIDS[3]; const mk = (n, y) => C.DATA.filter((r) => S.of(r) === y).slice(0, n), P = (o, pool) => DS.pick(cur, pool, 0, Object.assign({ level: 'medium' }, o)).map((w) => S.of(w)).sort().join('');
  const t = [P({ min: 10 }, mk(4, 3).concat(mk(8, 2), mk(9, 4))), P({ min: 10 }, mk(4, 3).concat(mk(2, 2), mk(6, 4), mk(9, 5))), P({ min: 10 }, mk(4, 3).concat(mk(9, 5))), P({}, mk(4, 3).concat(mk(8, 2)))];
  ok(t[0] === '222222223333' && t[1] === '223333444444' && t[2] === '3333' && t[3] === '3333', 'too few words: the step below joins first, then one above, never two above; a pool that asks for no minimum borrows nothing (' + t.join(' · ') + ')'); }
{ cur = Object.assign({}, KIDS[2], { gameLog: [] }); const g = DW.nextWords(cur, 1, { purpose: 'contest', key: 'mockbee', word: 'triskaidekaphobia', needDef: true }), g2 = DW.nextWords(cur, 1, { purpose: 'contest', word: 'zzunlisted' });
  ok(g.length === 1 && g[0].w === 'triskaidekaphobia' && S.of(g[0]) === 6 && !g2.length && /word: key, needDef: true/.test(read('mockbee.js')), 'a word asked for by name (a rival\'s, in the Mock Bee) is found on any step, and a name the list has not is nothing'); }
{ const mk = (n, y, k) => C.DATA.filter((r) => S.of(r) === y && S.kind(r) === k).slice(0, n), P = (l, pool) => DS.pick(KIDS[2], pool, 0, { level: l, min: 10 }).map((w) => S.of(w) + 'abcr'[S.kind(w)]).sort().join(' ');
  const t = [P('champ', mk(4, 4, 2).concat(mk(8, 5, 2), mk(9, 3, 2), mk(9, 4, 1))), P('hard', mk(4, 3, 1).concat(mk(9, 3, 0), mk(8, 2, 1))), P('champ', mk(4, 4, 2).concat(mk(3, 4, 1), mk(9, 4, 3)))], want = [['4c', 4, '5c', 8], ['2b', 8, '3b', 4], ['4b', 3, '4c', 4]].map((x) => (Array(x[1]).fill(x[0]).concat(Array(x[3]).fill(x[2]))).join(' '));
  ok(t.every((x, i) => x === want[i]), 'a small theme: Champ borrows the traps of the step ABOVE first, Hard the step below but nothing spelled as it sounds, and only then does the need give way — never to a rare word' + (t.every((x, i) => x === want[i]) ? '' : ' — ' + t.join(' | '))); }
/* the brief's pick(child, pool, n) itself: a dictionary-tail list (no entry in the band file) gives no level anything */
cur = KIDS[3];
const tail = Array.from({ length: 300 }, (_, i) => ({ w: 'zztail' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)), y: 9 }));
ok(DS.pick(cur, tail, 0, { level: 'easy' }).length === 0 && DS.pick(cur, tail, 0, { level: 'champ' }).length === 0 && DS.pick(cur, tail, 0, { level: 'champ', min: 10 }).length === 0 && DS.pick(cur, C.DATA.slice(0, 2000), 5, { level: 'easy' }).length === 5,
  'pick(child, pool, n): a word with no row is rare — no level deals it, whatever the minimum (Champ Dictation then draws through the door); n caps the pick');

/* ================================================================ 5. the analogy games */
{
  const W = { console }; W.window = W; vm.createContext(W);
  Object.assign(W, { document: { head: { appendChild() {} }, createElement: () => ({}), getElementById: () => null, querySelector: () => null },
    addEventListener() {}, state: {}, app: {}, active: () => cur, SB_TRAIL: PW.SB_TRAIL, SB_TRAIL_ROAD: PW.SB_TRAIL_ROAD });
  vm.runInContext(read('analogy-data.js'), W, { filename: 'analogy-data.js' });
  vm.runInContext(read('kid-safe.js'), W, { filename: 'kid-safe.js' });
  W.SB_UNSAFE_RE = SB_UNSAFE_RE; W.SB_CORE_STRIKE = CORE_STRIKE;
  W.kidSafe = (w, c) => W.SB_KID_SAFE.check(w, ((c || cur).age) || 9);
  vm.runInContext(AGE + ';this.ageBandOf=ageBandOf;', W);
  const AB = withBand(W);
  W.SB_LEVEL = { get: (key) => ((cur.levels || {})[key] || {}).level || 'auto' };
  vm.runInContext(read('analogy.js'), W, { filename: 'analogy.js' });
  const ids = Object.keys(W.SB_ANALOGY.items), bad = [], rows = [], IB = W.SB_ANL._itemBand;
  for (const b of BANDS) {
    cur = Object.assign({ anl: {} }, KIDS[b]);
    const clock = W.SB_ANL._bandIds(W.SB_ANL._safeIds(ids), 'auto'); if (clock.some((id) => IB(id) > b)) bad.push('clock ' + AGES[b]);
    const bee = LV.map((l) => { cur.levels = { mockAnalogy: { level: l } }; const P = W.SB_ANL._beePool(), w = AB.win(cur, l, 0), hi = l === 'champ' ? Math.min(6, w.hi + 1) : w.hi; if (P.some((id) => IB(id) > hi)) bad.push('bee ' + AGES[b] + ' ' + l + ' above its steps');
      return { n: P.length, m: P.reduce((n, id) => n + IB(id), 0) / P.length }; });
    if (clock.length < 8 || bee.some((x) => x.n < 16)) bad.push(AGES[b] + ' too thin');
    if (!(bee[0].m < bee[1].m && bee[1].m < bee[2].m && bee[2].m < bee[3].m)) bad.push(AGES[b] + ': the levels do not climb');
    rows.push(AGES[b] + ': clock ' + clock.length + ' items, bee ' + bee.map((x) => x.n + ' (step ' + x.m.toFixed(1) + ')').join(' · '));
  }
  const noRow = [...new Set(BUILD.analogyWords(ROOT).map((w) => w.toLowerCase()))].filter((w) => !ctx.rows.has(w));
  ok(!bad.length && !noRow.length && AB.ready(), 'Analogies: the clock asks nothing above the child\'s own step, and the Mock Analogy Bee\'s four levels climb and never pass their top step — ' + rows.join(' | ') + some(bad.concat(noRow)));
}

/* ================================================================ 6. the word of the hour */
{
  const a = app3.indexOf('const _pinned={};'), b = app3.indexOf('// Quote of the hour');
  ok(a > 0 && b > a, 'app3.js holds the word of the hour between `const _pinned` and the quote of the hour');
  const H = { console, Math, Object, Set, Array, String, RegExp, JSON }; H.window = H; vm.createContext(H);
  Object.assign(H, { CORE_STRIKE, CORE_CUT, SB_DATA: { nsf: C.DATA }, SB_GLOSS_OK: PW.SB_GLOSS_OK, SB_WORDS_HELD: PW.SB_WORDS_HELD || [],
    SB_TRAIL: PW.SB_TRAIL, SB_TRAIL_ROAD: PW.SB_TRAIL_ROAD, active: () => cur, SB_UNSAFE_RE, SB_CORE_STRIKE: CORE_STRIKE,
    wordsIn: () => true });   /* the boot word tier is in (it is lazy since P1.13 step 1 — §6c below draws before it) */
  vm.runInContext(read('kid-safe.js'), H, { filename: 'kid-safe.js' });
  vm.runInContext(AGE + ';this.ageBandOf=ageBandOf;', H);
  withBand(H);
  let T = 0; H.Date = { now: () => T };
  vm.runInContext(app3.slice(a, b) + ';this.__woh=wordOfHour;this.__pool=wohPool;', H);
  const bad = [], rows = [];
  for (const band of BANDS) {
    cur = KIDS[band]; const got = [];
    for (let h = 0; h < 1000; h++) { T = (500000 + h) * 3600000; const e = H.__woh(); if (e) got.push(e); }
    const at = got.filter((e) => S.of(e) === band).length;
    got.filter((e) => S.of(e) > band).forEach((e) => bad.push(band + ':' + e.w));
    if (got.length < 1000 || at < 1000) bad.push(AGES[band] + ': ' + got.length + ' hours, ' + at + ' on the step');
    rows.push(AGES[band] + ' ' + at + '/1000 (pool ' + H.__pool(band).length + ')');
  }
  ok(!bad.length, 'the word of the hour, 1,000 hours a child, is always on the child\'s own step, with the kid-gloss rule: ' + rows.join(' · ') + some(bad));
  /* over every word the hour CAN draw, not a sample of hours */
  const six1 = H.__pool(2).filter((e) => SIX.includes(e.w)).map((e) => e.w);
  ok(!six1.length, 'none of the audit\'s six is in the youngest child\'s hour, over the whole pool' + some(six1));
  /* an inflection is never the word of the hour: a pool word whose meaning is its base word's own, or a "plural of …" gloss */
  /* Since the bands 1–4 rewrite (20 Dec 2026) a plural's card has its own wording ("leaders of governments"), so "its
     meaning is its base's" no longer finds it: an inflection is also a word whose base is in the corpus and whose card
     is a noun or verb ending in -s, or a verb ending in -ed or -ing. */
  const D = Object.create(null), PS = Object.create(null); for (const r of C.DATA) if (r && r.w) { const k = r.w.toLowerCase(); if (!(k in D)) { D[k] = String(r.d || '').trim(); PS[k] = String(r.ps || ''); } }
  const hasB = (k, bs) => bs.some((b) => b !== k && b.length >= 3 && b in D);
  const infl = (w) => { const k = w.toLowerCase(), g = D[k], p = PS[k] || '';
    if (/^(an? )?(plural|past tense|past participle|present participle|third[- ]person|simple past|comparative|superlative)\b[^.;]*\bof\b/i.test(g || '')) return true;
    if (/s$/.test(k) && /noun|verb/.test(p) && hasB(k, [k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, '')])) return true;
    if (/ed$/.test(k) && /verb/.test(p) && hasB(k, [k.replace(/ied$/, 'y'), k.replace(/ed$/, ''), k.replace(/ed$/, 'e'), k.replace(/([b-df-hj-np-tv-z])\1ed$/, '$1')])) return true;
    if (/ing$/.test(k) && /verb/.test(p) && hasB(k, [k.replace(/ing$/, ''), k.replace(/ing$/, 'e'), k.replace(/([b-df-hj-np-tv-z])\1ing$/, '$1')])) return true;
    return [k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, ''), k.replace(/ed$/, ''), k.replace(/ed$/, 'e'), k.replace(/ing$/, ''), k.replace(/ing$/, 'e')]
      .some((b) => b !== k && b.length >= 3 && b in D && D[b] === g); };
  const inPools = BANDS.flatMap((b) => H.__pool(b).filter((e) => infl(e.w)).map((e) => b + ':' + e.w));
  const allInfl = H.__pool().filter((e) => infl(e.w)).map((e) => e.w);
  ok(!inPools.length && !allInfl.length && !BANDS.some((b) => H.__pool(b).some((e) => e.w === 'premiers')),
    'no inflection is ever the word of the hour — no plural, he/she form, past tense or -ing form whose card is its base\'s, in any step\'s pool or the whole one (premiers among them)' + some(inPools.concat(allInfl)));
  /* 6c. before the BOOT WORD TIER lands (P1.13 step 1: words-data.js is lazy), Home draws from the generated seed
     (curriculum-data.js) — the child's own step, never one of the six */
  const H3 = Object.assign({}, H); vm.createContext(H3); H3.window = H3; H3.wordsIn = () => false;
  vm.runInContext('this.SB_WORDBAND=null;', H3); vm.runInContext(read('wordband.js'), H3);
  vm.runInContext(read('curriculum-data.js'), H3, { filename: 'curriculum-data.js' });
  vm.runInContext(app3.slice(a, b) + ';this.__woh=wordOfHour;this.__pool=wohPool;', H3);
  const seedBad = [], seedRows = [];
  for (const band of BANDS) { cur = KIDS[band]; let n = 0;
    for (let h = 0; h < 1000; h++) { T = (900000 + h) * 3600000; const e = H3.__woh(); if (!e) continue; n++;
      if (!e._seed || S.of(e.w) !== band || SIX.includes(e.w)) seedBad.push(band + ':' + e.w); }
    if (n < 1000) seedBad.push(AGES[band] + ': ' + n + ' hours');
    seedRows.push(AGES[band] + ' (seed ' + H3.__pool(band).length + ')'); }
  ok(!seedBad.length, 'and before the boot word tier lands, from the generated seed: 1,000 hours a child, each on their own step: ' + seedRows.join(' · ') + some(seedBad));
}

/* ================================================================ 7. My Feed */
{
  const FD = path.join(ROOT, 'feed'), W = { console, Math, Object, Array, String, JSON, Set, Date }; W.window = W; vm.createContext(W);
  vm.runInContext(fs.readFileSync(path.join(FD, 'feed-meta.js'), 'utf8'), W);
  Object.values(W.SB_FEED_META.index).forEach((f) => vm.runInContext(fs.readFileSync(path.join(FD, f), 'utf8'), W));
  Object.values(W.SB_FEED_META.body).forEach((f) => vm.runInContext(fs.readFileSync(path.join(FD, f), 'utf8'), W));
  const keys = W.SB_FEED_META.keys, wbAt = keys.indexOf('wb'), keyAt = keys.indexOf('key'), kindAt = keys.indexOf('kind');
  const rows = [].concat(...Object.values(W.SB_FEED_IDX));
  const wrong = [], missing = [];
  rows.forEach((r) => { const k = r[keyAt]; if (k && /^word:/.test(k)) { if (r[wbAt] == null) missing.push(r[0]); else if (r[wbAt] !== S.of(k.slice(5))) wrong.push(r[0] + ' ' + r[wbAt] + '≠' + S.of(k.slice(5))); }
    if (r[kindAt] === 'analogy' && /^aq-/.test(r[0]) && r[wbAt] == null) missing.push(r[0]); });
  ok(wbAt >= 0 && !wrong.length && !missing.length, `every card about a word carries its word's step (${rows.filter((r) => r[wbAt] != null).length} of ${rows.length} cards)` + some(wrong.concat(missing)));
  /* bee-feed.js, run */
  Object.assign(W, { document: { addEventListener() {}, querySelector: () => null, createElement: () => ({ setAttribute() {} }), head: { appendChild() {} } },
    state: {}, active: () => cur, SB_TRAIL: PW.SB_TRAIL, SB_TRAIL_ROAD: PW.SB_TRAIL_ROAD, SB_ANL_OPEN: () => true });
  vm.runInContext(AGE + ';this.ageBandOf=ageBandOf;', W);
  withBand(W);
  vm.runInContext(read('bizzing-feed.js'), W, { filename: 'bizzing-feed.js' });
  vm.runInContext(read('bee-feed.js'), W, { filename: 'bee-feed.js' });
  const FEED = W.SB_FEED, bad = [], lines = [];
  for (const b of BANDS) {
    cur = KIDS[b]; const row = [0, 0, 0, 0]; let n = 0;
    for (let L = 1; L <= 9; L++) {
      const items = FEED.pool(L, b);
      items.filter((it) => it.wb && it.wb > b).forEach((it) => bad.push('pool L' + L + '@' + b + ':' + it.id));
      for (let d = 0; d < 6; d++) {
        const list = W.BZ_FEED.feedFor({ items, band: W.ageBandOf(cur).k, now: Date.UTC(2026, 9, 1 + d * 5 + L), signals: [], due: {}, seen: {}, level: L,
          extra: (it) => (it.wb && it.wb === b ? { s: 0.75 } : null), levelName: (n) => 'L' + n });
        list.forEach((x) => { const it = items.find((i) => i.id === x.id); if (it && it.wb) { row[it.wb - 1]++; n++; if (it.wb > b) bad.push('session L' + L + '@' + b + ':' + it.id); } });
      }
    }
    lines.push(AGES[b] + ' [' + row.join(' ') + '] of ' + n + ' word cards');
    if (!(row[b - 1] > n / 2)) bad.push(AGES[b] + ': their own step is not most of the word cards');
  }
  console.log('    My Feed (54 sessions a child, word cards by step):  ' + lines.join('  '));
  ok(!bad.length, 'My Feed holds no word card above the child\'s step, and most of every child\'s word cards are on it (P1.5)' + some(bad));
  ok(W.SB_FEED_META.levels.map((l) => l.id).join() === PW.SB_TRAIL.honey.acts.map((a) => a.id).join() && /R = W\.SB_TRAIL_ROAD/.test(read('wordband.js')) && /R\.nodes\(T, 'honey', 1\)/.test(read('wordband.js')),
    'the feed\'s levels are the Atlas regions, in road order, and the child\'s region is read from the board\'s own road (trail-road.js) — P1.11');
}

/* ================================================================ 8. wiring */
{
  const idx = read('index.html'), lazy = read('boot-lazy.js'), wb = read('wordband.js');
  ok(/<script defer src="wordband\.js\?v=[^"]+"><\/script>/.test(idx) && idx.indexOf('src="wordband.js') < idx.indexOf('src="app3.js') && !/wordband-data\.js/.test(idx),
    'wordband.js is a boot script before app3.js; wordband-data.js is never in index.html');
  const GR = ['arcade', 'feed', 'quizhubs', 'gym', 'mockbee', 'daily', 'analogy', 'scrLib', 'scrGym', 'scrGrown', 'scrGames'], groups = GR.filter((g) => !new RegExp('\\b' + g + ": \\[[^\\]]*'wordband'").test(lazy));
  ok(/wordband: 'wordband-data\.js'/.test(lazy) && !groups.length, 'every game\'s lazy group, the feed\'s and every word screen\'s brings the step file (' + GR.join(', ') + ')' + some(groups));
  ok(!/SB_DATA|corpusSlice|corpusBands|SB_FULL|words-full|nextWords\(/.test(wb.replace(/\/\*[\s\S]*?\*\//g, '')), 'wordband.js reads no corpus and draws no word — it filters what the one door hands it');
  const door = DOOR;
  ok(/return nwBand\(c,o,pool,min\); \};/.test(door) && /nwBand\(c,o,themeWords\(o\.theme\)\.filter\(keep\),10\)/.test(door) && /SB_BAND\.child\(c\)\.band/.test(door),
    'nextWords: the pool, a theme\'s pool and Daily Bee\'s word all go through the scale');
  /* one scale: nothing that ships cuts a level or a "hard" list by the old rarity again */
  const old = ['app3.js', 'app3-games.js', 'app3-gym.js', 'app3-library.js', 'app3-shared.js', 'gym.js', 'mockbee.js', 'games-daily.js', 'lore.js', 'saga2.js'].filter((f) => /\b(diffRange|corpusSlice|nwRange|nwBandOn)\b/.test(read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')));
  ok(!old.length && /SB_BAND\.of\(w\)/.test(read('app3-library.js')) && /SB_BAND\.pick\(/.test(read('app3-gym.js')) && /SB_BAND\.win\(c, lvl \|\| 'auto', 0\)/.test(read('games-daily.js')) && /SB_BAND\.of\(w\)/.test(read('mockbee.js')),
    'the list builder, the Champ Challenge, the Mock Bee and the Daily Bee read the same scale; the old rarity windows are gone' + some(old));
  const gym = read('gym.js'), anl = read('analogy.js'), feed = read('bee-feed.js'), bf = read('tools/build-feed.cjs');
  ok(/SB_BAND\.pick\(kid\(\), slice, 0, \{ level: lvResolve\(level\), tier: tier \}\)/.test(gym) && /if \(!slice\.length\) return draw\(1,/.test(gym), 'Champ Dictation\'s hard list keeps to the level\'s steps, and an empty one draws through the door');
  /* …and it is a list, not a handful: the ranking is cut to the level FIRST (top 2,000 first left a nine-year-old 136 words) */
  ok(/function hardOn\(P, level\)[\s\S]{0,260}SB_BAND\.pick\(kid\(\), P, 0, \{ level \}\); hardL = L\.slice\(0, Math\.max\(400,/.test(gym) && /hardOn\(P, lvResolve\(level\)\)/.test(gym) && !/P\.slice\(/.test(gym), 'Champ Dictation takes the level\'s words from the whole ranking, never from its top slice');
  ok(/const safe = bandIds\(safeIds\(pool\), 'auto'\)/.test(anl) && /return bandIds\(safeIds\(\[\.\.\.ids\]\), L\)/.test(anl), 'the Analogies clock and the Mock Analogy Bee pools are banded');
  ok(/it\.wb >= w\.lo && it\.wb <= w\.hi/.test(feed) && /WB\.of\(it\.key\.slice\(5\)\)/.test(bf), 'My Feed filters by the band the build cut onto each card');
  ok(/if\(window\.SB_BAND\)\{ const b=wohBandNow\(\)/.test(app3) && /B\.of\(e\)===b/.test(app3), 'the word of the hour is picked for the child\'s step');
}

console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
