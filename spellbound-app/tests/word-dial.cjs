/* WORD DIFFICULTY IS THE SIX STEPS, IN EVERY FEATURE THAT READS IT — @check

   Owner, 24 Dec 2026: "Now test other features that rely on word hardness and ensure they have captured the new hardness scale and its reflected
   without any errors". The games moved to the six steps first (tests/word-band.cjs); this holds everything else that says how hard a word is: the
   child's own word difficulty (the dial Auto plays), the lists' stages, the Atlas sets, the find-my-level test, the badges, the tips, the reports.
   It was a number of nine cut from how RARE a word is, so a list's first stage held steps 1 to 6 together. app3's own functions, run in node:

     dial      a returning child stands where their old band's level stands (Auto plays the level it played) and nothing they earned is lost; an
               answer is filed under the word's step; the climb, the fall and the ceiling; before the step file lands nothing moves
     order     every served word sorts by its step first; every list, theme and stage is cut in that order; every Atlas stop's sets climb
     test      the find-my-level test asks each step its own words, plain and never rare
     words     six names in one place; no screen prints a level "of 9"; no difficulty decision reads the old rarity
     wiring    the groups that cut words by step bring the step file
   Proved by breaking (one line each in a scratch root, SB_ROOT): see the end of the file.
   Run: node tests/word-dial.cjs   (~10 s) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const some = (a) => (a.length ? ' — ' + a.slice(0, 8).join(' | ') + (a.length > 8 ? ' …(' + a.length + ')' : '') : '');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const app3 = read('app3.js'), gymScr = read('app3-gym.js');
const cut = (a, b) => { const i = app3.indexOf(a), j = app3.indexOf(b, i); if (i < 0 || j < 0) throw new Error('word-dial: app3.js has no "' + a + '" … "' + b + '"'); return app3.slice(i, j); };

/* app3's own dial, its own spelling order and its own door, over the served corpus */
function world(ready) {
  const W = { console, setTimeout: () => 0 }; W.window = W; vm.createContext(W);
  for (const f of ['words-data.js', 'words-extra.js', 'words-patch.js', 'words-data-2.js', 'kid-safe.js', 'wordband.js'].concat(ready ? ['wordband-data.js'] : [])) vm.runInContext(read(f), W, { filename: f });
  vm.runInContext('var __c = null, state = {}; function active(){ return __c; } function scheduleToast(){} function sfx(){} function burstConfetti(){} function goalBump(){}' +
    ' function nkey(w){ return String(w || "").toLowerCase().trim(); }\n' + cut('const BAND_MIN_EV', '/* ================= Daily targets') + cut('function _bandAcc(', '/* AGE IS A RANGE') +
    cut('let _homIdx=null;', 'function champWordCount'), W, { filename: 'app3-slices' });
  return W;
}
const W = world(true), B = W.SB_BAND, run = (x) => vm.runInContext(x, W);
const kid = (age, o) => Object.assign({ age, ageBand: age < 11 ? '8-10' : age < 14 ? '11-13' : '14-18' }, o || {});
const AGES = [9, 12, 15];

/* ---- dial ---- */
{ const old = (b) => (b <= 3 ? 'easy' : b <= 6 ? 'medium' : b <= 8 ? 'hard' : 'champ'), bad = [];
  for (const age of AGES) for (let b = 1; b <= 9; b++) { const c = kid(age, { band: b, attempts: Array.from({ length: 40 }, () => ({ b, ok: 1, wt: 1 })) }), was = B.levelAt(c, run('beeBand').call(null, c).band);
    if (was !== old(b)) bad.push(age + ' band ' + b + ': ' + was);
    W.__c = c; run('logBand({w:"giraffe"},1)'); if (B.levelAt(c, c.dial) !== old(b)) bad.push(age + ' band ' + b + ' moved by one answer to ' + c.dial); if (c.band !== b) bad.push('c.band rewritten'); }
  ok(!bad.length, 'a returning child, at 9, 12 and 15 on every old band 1–9, plays the level Auto played, before and after the next answer; c.band is left as it was' + some(bad)); }
const play = (age, acc, n, o) => { const c = kid(age, o), path = []; W.__c = c; let t = 0; const at = {}; for (const w of W.SB_DATA.nsf) { if (B.kind(w) < 3) (at[B.of(w)] = at[B.of(w)] || []).push(w); }
  for (let i = 0; i < n; i++) { const d = run('beeBand(active())').band, lv = B.win(c, B.levelAt(c, d), 0), s = lv.hi, w = at[s][(i * 37) % at[s].length]; t += acc(s); const good = t >= 1; if (good) t -= 1; W.__w = w; W.__o = good ? 1 : 0; run('logBand(__w,__o)'); path.push(run('beeBand(active())').band); } return { c, path }; };
{ const up = AGES.map((a) => play(a, () => .95, 260)), top = AGES.map((a, i) => Math.min(6, B.child(up[i].c).band + 2));
  ok(up.every((r, i) => r.path[259] === top[i]) && up.every((r) => r.path.every((x, i) => !i || x >= r.path[i - 1])), 'nineteen in twenty right: the dial climbs to Champ’s step and stops there (' + up.map((r) => r.path[0] + '→' + r.path[259]).join(', ') + ')');
  const lo = AGES.map((a) => play(a, () => .5, 260, { dial: 4 })); ok(lo.every((r) => r.path[259] === 1), 'half right: it comes down, a step at a time, to 1');
  ok(lo.every((r) => r.path.every((x, i) => !i || x >= r.path[i - 1] - 1)) && lo.every((r) => r.path.slice(0, 29).every((x) => x === 4)), 'never two steps at once, and never before there is evidence');
  const mid = play(12, (s) => (s <= 3 ? .85 : .4), 300); ok(mid.path.slice(100, 260).every((x) => x === 3) && mid.path.includes(4), 'a twelve-year-old who can spell step 3 and not step 4 tries 4, comes back and stands on 3');
  const seen = play(9, () => .95, 260).c; ok(seen.proven >= 4 && seen.band === undefined, 'the highest step proven is kept for the badges (' + seen.proven + '), and no old band is written'); }
{ const c = kid(9); W.__c = c; run('logBand({w:"giraffe"},1)'); ok(c.attempts[0].s === B.of('giraffe') && c.attempts[0].b === undefined, 'an answer is filed under its word’s step (giraffe ' + c.attempts[0].s + ')');
  const E = world(false), d = kid(9, { band: 6 }); E.__c = d; vm.runInContext('for(let i=0;i<60;i++) logBand({w:"giraffe",y:3},1)', E); ok(!E.SB_BAND.ready() && d.attempts.every((a) => a.s === undefined) && d.acc === 100 && E.SB_BAND.levelAt(d, d.dial) === 'medium', 'before the step file lands an answer counts for accuracy only, and the dial does not move'); }
ok(/resolve=\(key,c\)=>\{[^\n]*\n\s*return SB_BAND\.levelAt\(c, beeBand\(c\)\.band\)/.test(app3) && /pick!=='auto' \? pick : SB_LEVEL\.resolve\(/.test(app3) && /SB_BAND\.levelAt\(/.test(read('gym.js')), 'Auto is that step, in the one resolver, the Arcade and the Word Gym');

/* ---- order ---- */
{ const ws = W.SB_DATA.nsf, bad = []; const f = run('spellDiff'); for (const w of ws) { const d = f(w), s = B.of(w); if (d < s * 100 || d >= s * 100 + 100) bad.push(w.w + ' ' + s + ' ' + d.toFixed(0)); }
  ok(!bad.length, `all ${ws.length} served words sort by their step first: nothing outweighs a step` + some(bad));
  const s = run('bySpell')(ws.slice(0, 4000)); ok(s.length === 4000 && s.every((w, i) => !i || B.of(w) >= B.of(s[i - 1])), 'bySpell gives them easiest step first');
  const raw = [...app3.matchAll(/\.sort\([^\n]*spellDiff/g)].filter((m) => !/^function bySpell/.test(app3.slice(app3.lastIndexOf('\n', m.index) + 1, m.index))); ok(!raw.length && (app3.match(/bySpell\(/g) || []).length >= 5 && /bySpell\(ws\)/.test(read('app3-library.js')), 'the lists, the eponyms, the Journey build and a theme’s sample are all cut by it');
  ok((app3.match(/_v=(v|SB_BAND\.v\(\));/g) || []).length === 2, 'a list or an eponym stage cut before the step file landed is cut again when it does'); }
{ const g = {}; g.window = g; vm.createContext(g); vm.runInContext(read('trail-map-data.js'), g); const bad = Object.entries(g.SB_TRAIL_MAP).filter(([, p]) => { const s = [].concat(p[1] || [], p[2] || [], p[3] || []).map(B.of); return s.some((x, i) => i && x < s[i - 1]); }).map((x) => x[0]);
  ok(!bad.length && Object.keys(g.SB_TRAIL_MAP).length >= 120, `every one of the ${Object.keys(g.SB_TRAIL_MAP).length} Atlas stops' words climb, so its sets do (else: node tools/wordband/laps.cjs)` + some(bad)); }

/* ---- the find-my-level test ---- */
{ const i = gymScr.indexOf('function ltBandPool('), src = gymScr.slice(i, gymScr.indexOf('function ltStageForBand', i));
  W.nwBandSlice = (lo, hi) => W.SB_DATA.nsf.filter((w) => B.of(w) >= lo && B.of(w) <= hi); W.nwLemma = () => true; W.kidSafe = () => true; W.isInfl = (w) => w.w === 'student';
  run(src); const p = [1, 2, 3, 4, 5, 6].map((s) => run('ltBandPool(' + s + ')')), bad = [];
  p.forEach((ws, k) => { if (ws.length < 60) bad.push('step ' + (k + 1) + ' has ' + ws.length); ws.forEach((w) => { if (w.w === 'student' || B.of(w) !== k + 1 || B.kind(w) > 2 || (k > 1 && !B.kind(w))) bad.push(w.w); }); });
  ok(!bad.length, 'the find-my-level test asks each step its own words, never a rare one or an inflected form, and from step 3 up a word with a spelling to know (' + p.map((x) => x.length).join(', ') + ')' + some(bad));
  ok(/lt\.band>=6/.test(gymScr) && /c\.dial=c\.dialSeed=/.test(gymScr) && !/c\.band=c\.bandSeed/.test(gymScr), 'it walks six steps and sets the dial'); }

/* ---- words ---- */
const files = fs.readdirSync(ROOT).filter((f) => /\.js$/.test(f) && !/-data|^words|^feed|sentence|trivia|^voice|synonym/.test(f)), code = {};
files.forEach((f) => { code[f] = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1'); });
{ ok(B.NAME.length === 7 && new Set(B.NAME.slice(1)).size === 6 && /B2_DIFF\s*=\s*SB_BAND\.NAME/.test(code['app3-library.js']), 'six names, written once (SB_BAND.NAME): the Library’s chips read them too: ' + B.NAME.slice(1).join(' · '));
  const nine = files.filter((f) => /(Difficulty|difficulty|Band|level)[^\n]{0,60} of 9\b|bandTier|BAND_STAGE|bandStage|bandOfWord/.test(code[f])); ok(!nine.length, 'no screen says "of 9", and the old names are gone' + some(nine));
  /* what may still read `y`: a record copied whole, the guess before the step file, a tie inside a step, the word of the hour before the file, the corpus shelves the door empties by step */
  const y = []; files.forEach((f) => code[f].split('\n').forEach((l) => { for (const m of l.matchAll(/\b(w|r|e|a|b|m|x|it|rec|word)\.y\b(?!\s*[-+*\/]?=[^=])/g)) { const near = l.slice(Math.max(0, m.index - 60), m.index + 40);
    if (/y:\s*(\(r && )?[a-z]+\.y\)?\s*\|\|\s*[03]/.test(near) || /SB_BAND\.of\(a\)[^;]*$/.test(l.slice(0, m.index)) || /Math\.(hypot|abs|max|min|sin|cos|atan2)\(|\.x\b|translate|pageY|[HK]t?[-*]/.test(near)) continue; y.push(f + ': ' + l.slice(Math.max(0, m.index - 40), m.index + 30).trim()); } }));
  const may = [/^wordband\.js/, /^app3-library\.js: .*Y\.push\(w\.y/, /^app3\.js: .*SB_BAND\.kind\(e\)<3/, /^app3\.js: .*!e\.bp&&e\.y|^app3\.js: .*e\.y>=3/, /^app3\.js: .*const y=Math/, /^(saga2|circuit|gs-|mockbee|forge|sgui)/, /^reader\.js/];
  const left = y.filter((l) => !may.some((r) => r.test(l))); ok(!left.length, 'nothing decides how hard a word is by the old rarity number' + some(left)); }
{ const cr = {}; cr.window = cr; vm.createContext(cr); vm.runInContext(read('coach-rules.js'), cr); ok(cr.SB_COACH_BANDS.length === 7 && cr.SB_COACH_BANDS.slice(1).every((x) => x.words && x.next), 'the coach says what each of the six steps asks and what comes next'); }
{ const b = {}; for (const [id, s, o] of [['band3', 2, 3], ['band5', 4, 5], ['band7', 5, 7], ['band9', 6, 9]]) b[id] = new RegExp("id:'" + id + "'[^\\n]*done:proven\\(" + s + ',' + o + '\\)').test(app3); ok(Object.values(b).every(Boolean) && /const proven=\(s,old\)=>\(c\.proven\|\|0\)>=s\|\|\(c\.band\|\|0\)>=old/.test(app3), 'the four medals are won on steps 2, 4, 5 and 6, and the old band that won one still does'); }

/* ---- wiring ---- */
{ const bl = read('boot-lazy.js'), miss = ['themes', 'lists', 'coach', 'atlas', 'advanced', 'forge', 'arcade', 'gym', 'mockbee', 'scrLib', 'scrGym', 'scrGrown', 'feed'].filter((g) => !new RegExp("^\\s+" + g + ": \\[[^\\]]*'wordband'", 'm').test(bl)); ok(!miss.length, 'every group that cuts words by step brings the step file' + some(miss)); }

{ const i = app3.indexOf('function nwPool('), d = app3.slice(i, app3.indexOf('\n/* the same word for every child', i)); ok(/if\(out\.length<60\) try\{ if\(!SB_LAZY\.ready\('words2'\)\) SB_LAZY\.need\('words2'\)/.test(d) && /g\.phase === 'empty' && !g\.more && W\.SB_LAZY && !SB_LAZY\.ready\('words2'\)/.test(read('lore.js')), 'a level that is thin before the library lands sends for it, and Word Lore waits (run: tests/lore-hubs.cjs)'); }

console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
/* Broken on 24 Dec 2026, each caught: an old band 3 read as Medium · no ceiling on the climb · answers filed before the step file lands · two steps down at once ·
   trickiness outweighing a step · a stage cache without its version · Auto off a raw number · a level test asking as-it-sounds words at step 3 · a medal lost with the
   old band · a rarity test in app3-shared.js · the themes group without the step file · the thin level left alone · a stop's words out of order */
