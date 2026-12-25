/* analogy-more.cjs — the twelve kinds of link added in Dec 2026, the twin pair, today's ten and the comebacks — @check (node, ~4 s)

   Owner, 24 Dec 2026: "We will look at the analogy engine next with new words and old too and make it 3x better".
   Runs analogy.js itself over the real data in a vm (a clock this test can move, a page that draws nothing) and plays it:
     1  the data is what tools/analogy/add-more.cjs writes, and the first 1,153 analogies are untouched
     2  every kind of link can be said, taught and drawn: a bridge, a plain sentence, two near kinds for every hand-written pair, an icon
     3  the sentences read as English: a/an by sound, none before a stuff or a plural
     4  THE TWIN PAIR never has two right answers: one right pair, the wrong ones from kinds that cannot be said of the pair shown
        (BLUR below), a back-to-front pair only where the link runs one way and never on the easiest boards; the right one sits anywhere
     5  a round: today's ten holds ten kinds of question for this child, a miss comes back once in the round without a score, and on
        later days after 1, 3 and 7; a practice never spends the check's last new questions; a hall writes nothing here
   Proved by breaking (24 Dec 2026, each one file in a scratch root, SB_ROOT; every one watched to fail the line it is about): a hand edit to the data ·
   "does" beside "use" in CLEAR · opposites back to front · a back-to-front pair on a board of three · the right pair always first · a pair also true of the
   link offered · no comeback · a comeback scored · due again every day · due a day late · practice eating the check's new questions · the bee writing a slip ·
   a walked child losing the level check · a weak kind asked no more than the rest · two of a kind side by side · "a chess" · a twin in a check · a kind with no
   icon. ("Due again every day" passed the first version, which only looked on the day they should be back.) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* ---- the engine, with a clock that can be moved and timers that run when asked ---- */
let NOW = Date.UTC(2026, 11, 24, 18, 0, 0); const timers = [];
class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } getTimezoneOffset() { return 0; } }
const child = { name: 'T', age: 9, ageBand: '8-10', theme: 'bee' };
const w = { Date: FakeDate, Math, JSON, console, performance: { now: () => NOW }, setTimeout: (f) => { timers.push(f); return timers.length; }, clearTimeout() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  state: { screen: 'app', nav: 'analogy', kids: [child], activeIdx: 0 }, active: () => child, render() {}, save() {}, addCoins() {}, sfx() {}, flash() {}, iconSVG: () => '<svg></svg>', app: {},
  document: { getElementById: () => null, querySelector: () => null, createElement: () => ({}), head: { appendChild() {} } }, addEventListener() {}, scrollTo() {},
  MOCKBEE: { rivals: () => ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((x, i) => ({ id: x, name: x.toUpperCase(), face: x, alt: x + '2', lvl: i + 1, age: 9 + i, voc: 0.4 + i * 0.06 })) },
  SGUI: { stage: (o) => [o.play, o.controls].join('\n'), prog: () => '', hero: () => '', stageFit() {} } };
w.window = w; w.SB_LEVEL = undefined; vm.createContext(w);
for (const f of ['wordband-data.js', 'wordband.js', 'analogy-data.js', 'analogy.js']) vm.runInContext(read(f), w, { filename: f });
const D = w.SB_ANALOGY, A = w.SB_ANL, src = read('analogy.js');
ok(!!A && typeof A._twin === 'function' && typeof A._today === 'function', 'analogy.js runs on its own over the data');
const rec = () => child.anl; const run = () => w.state.anl.run; const flush = () => { let n = 0; while (timers.length && n++ < 500) timers.shift()(); };
const lessonOf = {}; D.lessons.forEach((l) => l.rels.forEach((r) => { lessonOf[r] = lessonOf[r] || l; }));

console.log('1. the data');
const gen = cp.spawnSync(process.execPath, ['--preserve-symlinks', '--preserve-symlinks-main', path.join(ROOT, 'tools/analogy/add-more.cjs'), '--check'], { encoding: 'utf8', env: Object.assign({}, process.env, { SB_ROOT: ROOT }) });
ok(gen.status === 0, 'analogy-data.js is what add-more.cjs writes from more.tsv and more-lessons.json' + (gen.status ? ' — ' + (gen.stderr || '').trim().slice(0, 200) : ''));
const ids = Object.keys(D.items), old = ids.filter((id) => !/^n[0-9a-z]{2,}$/.test(id));
ok(old.length === 1153, `the first ${old.length} analogies are still here under their own ids`);
ok(ids.length >= 3000, `${ids.length} analogies in ${D.lessons.length} kinds of link`);
{ const at = new Map(); let twice = 0; D.regions.forEach((r) => { r.stops.forEach((s) => s.items.forEach((x) => { if (at.has(x)) twice++; at.set(x, s.id); })); r.check.forEach((x) => { if (at.has(x)) twice++; at.set(x, r.id + '-check'); }); });
  D.games.forEach((x) => { if (at.has(x)) twice++; at.set(x, 'games'); }); ok(!twice, 'no analogy is in two places'); const lost = ids.filter((id) => !at.has(id) && !old.includes(id)); ok(!lost.length, 'every new analogy can be met: a stop, a level check or the games' + (lost.length ? ' — ' + lost.length + ' lost' : '')); }

console.log('2. every kind can be taught');
{ const say = (k) => { const m = src.match(new RegExp('const ' + k + ' = (\\{[\\s\\S]*?\\});')); return m ? vm.runInNewContext('(' + m[1] + ')') : {}; };
  const PLAIN = say('PLAIN'), NEAR = say('NEAR'), LIC = say('LIC'), bad = [];
  for (const l of D.lessons) { const plain = PLAIN[l.id] || l.plain, near = NEAR[l.id] || l.near || [];
    if (!plain || !/\{A\}/.test(plain) || !/\{B\}/.test(plain)) bad.push(l.id + ': no plain sentence'); if (!LIC[l.id]) bad.push(l.id + ': no icon'); if (!A._clear[l.id]) bad.push(l.id + ': no twin list');
    for (const n of near) if (!PLAIN[n] && !(D.lessons.find((x) => x.id === n) || {}).plain) bad.push(l.id + ': near “' + n + '” is no lesson');
    for (const s of l.stems) if (near.filter((n) => !String(s[3] || '').split(' ').includes(n)).length < 2) bad.push(l.id + ': ' + s[0] + ':' + s[1] + ' has fewer than two wrong sentences'); }
  ok(!bad.length, 'each has a plain sentence, an icon, a twin list and two near kinds for every pair' + (bad.length ? ' — ' + bad.slice(0, 4).join(' | ') : ''));
  let wrongIsRight = 0; for (const l of D.lessons.filter((x) => x.plain)) for (const s of l.stems) for (let k = 0; k < 6; k++) { const q = { lesson: l.id, a: s[0], b: s[1], no: s[3] || '' }, B = A._bridge(q, 's' + k);
    if (B.lines.length !== 3 || new Set(B.lines).size !== 3) wrongIsRight++; for (const n of String(s[3] || '').split(' ').filter(Boolean)) { const p = PLAIN[n] || (D.lessons.find((x) => x.id === n) || {}).plain; const t = p.replace('{A}', s[0]).replace('{B}', s[1]); if (B.lines.some((x, i) => i !== B.ans && x.toLowerCase() === t.toLowerCase())) wrongIsRight++; } }
  ok(!wrongIsRight, '"name the link" never offers a sentence that is also true of the pair'); }

console.log('3. the sentences');
{ const want = [['kind', 'chess', 'game', 'Chess is a kind of game.'], ['kind', 'gladius', 'sword', 'A gladius is a kind of sword.'], ['kind', 'jodhpurs', 'trousers', 'Jodhpurs are a kind of trousers.'], ['place', 'bakery', 'bread', 'A bakery is where you find bread.'],
    ['measure', 'hour', 'time', 'An hour measures time.'], ['trait', 'sun', 'hot', 'The sun is known for being hot.'], ['young', 'calf', 'cow', 'A calf turns into a cow.'], ['worker', 'barber', 'scissors', 'A barber works with scissors.'], ['maker', 'baker', 'bread', 'A baker works on bread.'],
    ['part', 'blade', 'knife', 'The blade is part of the knife.'], ['kind', 'unicorn', 'animal', 'A unicorn is a kind of animal.']];
  const off = want.filter(([r, a, b, t]) => A._linkLine(r, a, b) !== t).map(([r, a, b, t]) => A._linkLine(r, a, b) + ' (wanted ' + t + ')'); ok(!off.length, `${want.length} pinned sentences` + (off.length ? ' — ' + off.slice(0, 3).join(' | ') : ''));
  const all = ids.map((id) => A._linkLine(D.items[id][0], D.items[id][2], D.items[id][3])); const bad = all.filter((s) => /\b(the|a|an) (the|a|an)\b|\{|undefined|\ba [aeio]|\ban [^aeiouh]/i.test(s));
  ok(!bad.length, `${all.length} sentences: no doubled article, no "a apple", nothing left unfilled` + (bad.length ? ' — ' + bad.slice(0, 4).join(' | ') : '')); }

console.log('4. the twin pair');
/* kinds of link that can both be true of one pair: neither may stand as a wrong answer to the other */
const BLUR = [['same', 'degree'], ['same', 'family'], ['same', 'about'], ['opposite', 'lack'], ['opposite', 'order'], ['kind', 'group'], ['kind', 'family'], ['part', 'made'], ['part', 'place'], ['part', 'group'], ['made', 'young'], ['made', 'group'], ['made', 'cause'],
  ['use', 'does'], ['use', 'worker'], ['use', 'who'], ['use', 'measure'], ['who', 'does'], ['who', 'family'], ['who', 'maker'], ['who', 'worker'], ['worker', 'maker'], ['worker', 'place'], ['maker', 'place'], ['young', 'order'], ['young', 'cause'], ['group', 'place'], ['does', 'trait'], ['does', 'cause'], ['does', 'maker'],
  ['order', 'cause'], ['cause', 'lack'], ['cause', 'about'], ['cause', 'trait'], ['trait', 'about'], ['trait', 'kind'], ['family', 'about'], ['family', 'degree'], ['measure', 'about'], ['trait', 'same']];
{ const bad = []; for (const [k, L] of Object.entries(A._clear)) { if (new Set(L).size !== 4 || L.includes(k)) bad.push(k + ' needs four other kinds'); for (const x of L) if (BLUR.some(([a, b]) => (a === k && b === x) || (a === x && b === k))) bad.push(k + ' / ' + x); }
  ok(!bad.length, 'no wrong pair comes from a kind that could be said of the pair shown' + (bad.length ? ' — ' + bad.join(', ') : ''));
  const two = A._oneway.filter((k) => ['same', 'opposite', 'family', 'order', 'cause', 'lack'].includes(k)); ok(!two.length, 'only a link that runs one way is ever written back to front' + (two.length ? ' — ' + two.join(', ') : ''));
  let n = 0, none = 0, b2 = 0, place = [0, 0, 0, 0], four = 0; const why = [];
  for (const id of ids) for (const [k, opts] of [[1, 3], [2, 4], [3, 5]]) { const q = A._twin(id, opts, 'seed' + k); if (!q) { none++; continue; } n++; const it = D.items[id], L = lessonOf[it[0]];
    const right = q.twin.filter((x) => x.ok), words = q.twin.flatMap((x) => [x.a, x.b]).concat([it[2], it[3]]);
    if (right.length !== 1 || q.twin[q.ans] !== right[0]) why.push(id + ' has ' + right.length + ' right'); if (lessonOf[right[0].rel] !== L) why.push(id + ' its twin is another kind');
    if (new Set(words).size !== words.length) why.push(id + ' repeats a word: ' + words.join(' ')); if (q.twin.length !== Math.min(4, opts)) why.push(id + ' has ' + q.twin.length + ' pairs');
    for (const x of q.twin) { if (x.back) { b2++; if (opts < 4) why.push(id + ' back to front on an easy board'); if (!L.stems.some((s) => s[0] === x.b && s[1] === x.a)) why.push(id + ' back to front of nothing'); }
      else if (!x.ok) { const F = D.lessons.find((l) => l.id === x.of), s = F.stems.find((y) => y[0] === x.a && y[1] === x.b); if (!A._clear[L.id].includes(x.of) || String(s[3] || '').split(' ').includes(L.id)) why.push(id + ' ' + x.a + ':' + x.b + ' is ' + L.id + ' too'); } }
    if (q.twin.length === 4) { four++; place[q.ans]++; } }
  ok(!why.length, `${n} twin questions, one right pair each` + (why.length ? ' — ' + why.length + ': ' + why.slice(0, 3).join(' | ') : ''));
  ok(none / (ids.length * 3) < 0.03, `${none} of ${ids.length * 3} have no twin to ask (they ask the analogy)`); ok(b2 > 1000, `${b2} carry a back-to-front pair`);
  const sh = place.map((x) => x / four); ok(Math.min(...sh) > 0.21, 'the right pair sits in each place about as often: ' + sh.map((x) => (x * 100).toFixed(0) + '%').join(' ')); }

console.log('5. the rounds');
const play = (wrongAt) => { let n = 0, slip = [], shown = []; for (let guard = 0; guard < 60 && run() && run().phase !== 'done'; guard++) { const g = run();
    if (g.phase === 'bridge') { A.act('bridge:' + g.bq.ans); flush(); continue; }
    const q = g.q; shown.push({ id: q.id, again: q.again | 0, twin: !!q.twin, lesson: q.lesson }); const miss = !q.again && wrongAt.includes(n); if (!q.again) n++; if (miss) slip.push(q.id);
    NOW += 3000; A.act('pick:' + (miss ? (q.ans + 1) % q.opts.length : q.ans)); if (miss) { A.act('mean'); A.act('cont'); } flush(); }
  return { slip, shown, g: run() }; };
A.open(); A.act('today');
{ const plan = run().ids.slice(), kinds = plan.map((id) => lessonOf[D.items[id][0]].id); ok(plan.length === 10 && new Set(plan).size === 10, "today's ten is ten different analogies"); ok(new Set(kinds).size >= 7, `over ${new Set(kinds).size} kinds of link on a first day`);
  ok(kinds.every((k, i) => !i || k !== kinds[i - 1]), 'no two of a kind side by side'); ok(kinds.every((k) => A._kinds().includes(k)), 'only kinds from the regions this child has reached');
  const hard = plan.filter((id) => A._itemBand(id) > w.SB_BAND.win(child, 'auto', 0).hi); ok(!hard.length, "every word within this child's own steps");
  const r = play([1, 4]); ok(r.g.asked === 10 && r.g.right === 8, `ten asked and eight right: ${r.g.right} of ${r.g.asked}`); const back = r.shown.filter((x) => x.again); ok(back.length === 2 && back.every((x) => r.slip.includes(x.id)), 'each miss came back once in the round, and did not score');
  ok(r.shown.findIndex((x) => x.again) - 1 === 4 || r.shown[5].id === r.slip[0], 'the first came back three questions on'); ok(r.shown.filter((x) => x.twin).length >= 2, `${r.shown.filter((x) => x.twin).length} of the ten were twin pairs`);
  ok(rec().today && rec().today.r === 8 && rec().today.n === 10, "the day's result is kept"); const html = A.view(); ok(/come back tomorrow/.test(html), 'the end says the missed ones come back tomorrow'); w._slip = r.slip;
  A.act('map'); ok(/8 of 10 right today/.test(A.view()) && /Ten more/.test(A.view()), 'the map says how today went and offers ten more'); }
{ const m = () => rec().miss, day = 864e5, slip = w._slip; ok(slip.every((id) => m()[id] && m()[id][0] === 0), 'both wait for tomorrow'); A.act('today'); ok(!run().ids.some((id) => slip.includes(id)), 'a second ten on the same day does not ask them again'); A.act('leave');
  const steps = []; let early = 0; for (const wait of [1, 3, 7]) { if (wait > 1) { NOW += (wait - 1) * day; if (A._today().some((id) => slip.includes(id))) early++; NOW += day; } else NOW += day; A.act('today'); steps.push(slip.every((id) => run().ids.includes(id))); play([]); A.act('map'); } ok(steps.every(Boolean), 'they come back after 1, 3 and 7 days: ' + steps.join(' ')); ok(!early, 'and not a day before'); ok(slip.every((id) => !m()[id]), 'and are let go once right on the third day'); }
{ const k = A._kinds()[2]; for (let i = 0; i < 3; i++) { A.act('kind:' + k); play([0, 1, 2, 3, 4]); A.act('map'); } ok(A._stands(k)[0] === 'slip', `a kind missed often says so: “${A._stands(k)[1]}”`); NOW += 864e5 * 30; delete rec().miss; const plan = A._today(); const n = plan.filter((id) => lessonOf[D.items[id][0]].id === k).length;
  ok(n >= 2, `and today's ten holds two of it: ${n}`); A.act('kind:' + k); const all = run().ids.every((id) => lessonOf[D.items[id][0]].id === k); play([]); ok(all && run().asked === 8, 'one kind on its own is eight of that kind'); A.act('map'); A.act('kind:' + k); play([]); A.act('map'); ok(A._stands(k)[0] === 'strong', 'and eight right in a row of asking makes it strong'); }
{ const st = D.regions[0].stops[0]; A.act('stop:' + st.id); const left = () => st.items.filter((id) => !rec().seen[id]).length; for (let i = 0; i < 5; i++) { A.act('practice'); const g = run(); if (i === 0) ok(g.phase === 'bridge', 'practice still names the link first'); play([]); A.act('map'); }
  ok(left() >= 8, `five practices leave the check its new questions: ${left()}`); A.act('check'); ok(run().ids.every((id) => !rec().seen[id]) && run().phase === 'pick', 'the check asks only questions never met'); const r = play([0]); ok(r.shown.length === 8 && !r.shown.some((x) => x.again || x.twin), 'a check has eight, no comebacks and no twins'); A.act('map'); }
{ const before = JSON.stringify([rec().kinds, rec().miss]); let asked = 0; A.openBee(); A.beeAct('start'); for (let i = 0; i < 12; i++) { const b = w.state.anlBee; if (b.phase === 'turn' && b.q) { asked++; A.beeAct('pick:' + (asked > 1 ? (b.q.ans + 1) % b.q.opts.length : b.q.ans)); } else if (b.phase === 'result') A.beeAct('next'); NOW += 2000; flush(); if (b.phase === 'done') break; }
  ok(asked >= 2 && JSON.stringify([rec().kinds, rec().miss]) === before, `the bee writes nothing to what a child slips on (${asked} asked)`); }
{ child.anl = { stops: {}, regs: { ponds: { walk: '2026-1-1' } }, seen: {}, bee: {}, n: 0 }; w.state.nav = 'analogy'; A.open(); A.act('stop:ponds-check'); ok(/Take the level check/.test(A.view()), 'a child who walked a region before its new stops came keeps its level check'); A.act('region:orchard'); ok(w.state.anl.reg === 'orchard', 'and the next region'); }
console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
