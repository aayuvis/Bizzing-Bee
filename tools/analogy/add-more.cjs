#!/usr/bin/env node
/* add-more.cjs — the second half of the analogies: twelve more kinds of link and the items written with them.

     node tools/analogy/add-more.cjs [--check]        (~2 s; --check writes nothing and exits 1 on a difference)

   Reads  tools/analogy/more.tsv          id · relation · C · D · "wrong|recipe,…"  — one reviewed item a row
          tools/analogy/more-lessons.json  the lessons, their hand-written stem pairs, and `stops`: which region teaches what
   and adds them to analogy-data.js. NOTHING that is there already changes: build-app.cjs is not run again (it would renumber
   every item and lose its three reviews), an old stop keeps its items and its place, a new stop goes after them, before the
   level check. Running it twice writes the same file.

   An id is for ever: a child's record and the review ledger name items by it. Ids start with "n" and have three characters
   or more, which build-app's own (base 36 from 0) never reach. A row that is taken out leaves a hole; never renumber.

   level (the item's second field) comes from the six-step word scale, the harder of C and D: 1 2 3 4 5 6 → 1 2 4 6 8 9.
   A lesson carries `plain` (its link in the plain wording of "name the link") and `near` (the kinds a child mixes it up with); a stem's
   fourth field names the kinds whose plain sentence would ALSO be true of that pair, so they are never offered as wrong.
   Meanings are the word cards' own, as the page serves them, never typed here. */
'use strict';
const fs = require('fs'), path = require('path');
const APP = process.env.SB_ROOT || path.resolve(__dirname, '..', '..');
const FILE = path.join(APP, 'analogy-data.js');
const CHECK = process.argv.includes('--check');
const LV = [0, 1, 2, 4, 6, 8, 9], PER_STOP = 36, MIN_STOP = 16, PER_CHECK = 12;

const src = fs.readFileSync(FILE, 'utf8');
const at = src.indexOf('window.SB_ANALOGY'); const eq = src.indexOf('{', at);
const A = JSON.parse(src.slice(eq, src.lastIndexOf('}') + 1));
const M = JSON.parse(fs.readFileSync(path.join(__dirname, 'more-lessons.json'), 'utf8'));
const rows = fs.readFileSync(path.join(__dirname, 'more.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));

const C = require('../feed-corpus.cjs').load(APP);
const BAND = (() => { const win = { }; win.window = win; const vm = require('vm'), ctx = vm.createContext(win);
  for (const f of ['wordband-data.js', 'wordband.js']) vm.runInContext(fs.readFileSync(path.join(APP, f), 'utf8'), ctx, { filename: f }); return win.SB_BAND; })();
const stepOf = (w) => BAND.mean(w);   /* by meaning: an analogy asks no spelling */
const fnv = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } x ^= x >>> 15; x = Math.imul(x, 2246822507); x ^= x >>> 13; return x >>> 0; };
const clip = (s) => { s = String(s || '').trim(); s = s.charAt(0).toUpperCase() + s.slice(1); return s.length > 110 ? s.slice(0, 108).replace(/\s+\S*$/, '') + '…' : s; };
const die = (m) => { console.error('add-more: ' + m); process.exit(1); };

/* ---- take out what an earlier run added ---- */
const mine = (id) => /^n[0-9a-z]{2,}$/.test(id), newLessons = new Set(M.lessons.map((l) => l.id)), newStops = new Set();
for (const [rg, list] of Object.entries(M.stops)) for (const l of list) newStops.add(rg + '-' + l);
for (const id of Object.keys(A.items)) if (mine(id)) delete A.items[id];
A.lessons = A.lessons.filter((l) => !newLessons.has(l.id));
for (const r of A.regions) { r.stops = r.stops.filter((s) => !newStops.has(s.id)); r.check = r.check.filter((i) => !mine(i)); }
A.games = A.games.filter((i) => !mine(i));
const oldWords = new Set(Object.values(A.items).flatMap((x) => [x[2], x[3]]));
for (const w of Object.keys(A.gloss)) if (!oldWords.has(w)) delete A.gloss[w];

/* ---- add ---- */
const had = new Set(Object.values(A.items).map((x) => x.slice(0, 1).concat(x.slice(2, 4)).join('|'))), pairs = new Set();
const lessonOf = {}; const order = M.order;
A.lessons = A.lessons.concat(M.lessons.map((l) => ({ id: l.id, title: l.title, ic: l.ic, idea: l.idea, bridge: l.bridge, spot: l.spot, trap: l.trap, rels: l.rels, plain: l.plain, near: l.near, stems: l.stems.map((s) => [s[0], s[1], l.rels[0]].concat(s[3] ? [s[3]] : [])) })));
for (const l of M.lessons) { if (!l.plain || (l.near || []).length < 2 || l.stems.length < 6) die('lesson ' + l.id + ' needs plain, near and six stems');
  for (const s of l.stems) { const no = String(s[3] || '').split(' '); if (l.near.filter((x) => !no.includes(x)).length < 2) die('lesson ' + l.id + ': ' + s[0] + ':' + s[1] + ' leaves fewer than two wrong sentences'); } }
if (order) A.lessons.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
A.lessons.forEach((l) => l.rels.forEach((r) => { lessonOf[r] = lessonOf[r] || l.id; }));
const items = [], ids = new Set(), noCard = [];
for (const [id, rel, c, d, wrong] of rows) {
  if (!mine(id) || ids.has(id)) die('bad or repeated id ' + id); ids.add(id);
  if (!lessonOf[rel]) die(id + ': no lesson for ' + rel);
  const k = rel + '|' + c + '|' + d; if (had.has(k) || pairs.has(k)) die(id + ': ' + k + ' is there already'); pairs.add(k);
  for (const w of [c, d]) if (!C.WORD[w]) noCard.push(id + ' ' + w);
  const ws = wrong.split(','); if (ws.length < 2) die(id + ': fewer than two wrong answers');
  if (!C.WORD[c] || !C.WORD[d]) continue;
  const step = Math.max(stepOf(c), stepOf(d));
  A.items[id] = [rel, LV[step], c, d].concat(ws);
  for (const w of [c, d]) if (!A.gloss[w] && !(A.glossHeld || []).includes(w)) A.gloss[w] = clip(C.WORD[w].d);
  items.push({ id, lesson: lessonOf[rel], c, step, n: ws.length });
}
if (noCard.length) die('no card in the main list: ' + noCard.join(', '));
const used = new Set();
const want = { ponds: 1.5, orchard: 2.5, workshop: 4, peaks: 5.5 };           // the step a region's stop is built around
for (const r of A.regions) for (const l of M.stops[r.id] || []) {
  const cand = items.filter((x) => x.lesson === l && !used.has(x.id) && x.n >= r.opts - 1 && Math.abs(x.step - want[r.id]) <= 2)
    .sort((a, b) => Math.abs(a.step - want[r.id]) - Math.abs(b.step - want[r.id]) || fnv(a.id) - fnv(b.id));
  const seen = new Set(), take = []; const spare = Math.min(4, Math.floor(cand.length / 8));   // the level check asks what no stop taught
  for (const x of cand.slice(0, cand.length - spare)) { if (seen.has(x.c) || take.length >= PER_STOP) continue; seen.add(x.c); take.push(x); }
  if (take.length < MIN_STOP) die(r.id + '-' + l + ' has only ' + take.length + ' items');
  /* a stop starts with its easier half */
  take.sort((a, b) => a.step - b.step || fnv(a.id) - fnv(b.id)).forEach((x) => used.add(x.id));
  r.stops.push({ id: r.id + '-' + l, lesson: l, items: take.map((x) => x.id) });
}
for (const r of A.regions) { let n = 0; const per = {};
  const cand = items.filter((x) => !used.has(x.id) && (M.stops[r.id] || []).includes(x.lesson) && x.n >= Math.max(4, r.opts) - 1 && Math.abs(x.step - want[r.id]) <= 2).sort((a, b) => Math.abs(a.step - want[r.id]) - Math.abs(b.step - want[r.id]) || fnv(a.id) - fnv(b.id));
  for (const x of cand) { if (n >= PER_CHECK || (per[x.lesson] || 0) >= 3) continue; per[x.lesson] = (per[x.lesson] || 0) + 1; n++; used.add(x.id); r.check.push(x.id); } }
A.games = A.games.concat(items.filter((x) => !used.has(x.id)).map((x) => x.id));
A.v = M.v;

const head = '/* analogy-data.js — the analogies: lessons, regions, items and their words\' meanings.\n' +
  '   GENERATED: never hand-edit. tools/analogy/build-app.cjs cut the first 1,153 items (never run it again: it renumbers them and\n' +
  '   their three reviews are lost); tools/analogy/add-more.cjs adds the rest from more.tsv and more-lessons.json.\n' +
  '   items[id] = [relation, level, C, D, "wrong|recipe", …] (a goes with it · o:<rel> another link · s for a different pair · f word form) */\n';
const out = head + 'window.SB_ANALOGY=' + JSON.stringify(A) + ';\n';
console.log(rows.length, 'items added ·', Object.keys(A.items).length, 'in all ·', A.lessons.length, 'kinds of link ·', (out.length / 1024).toFixed(0), 'KB');
for (const r of A.regions) console.log(' ', r.id.padEnd(9), r.stops.map((s) => s.lesson + ':' + s.items.length).join(' '), '· check', r.check.length);
console.log('  games', A.games.length);
if (CHECK) { if (out !== src) { console.error('analogy-data.js is not what add-more.cjs writes'); process.exit(1); } console.log('up to date'); }
else fs.writeFileSync(FILE, out);
