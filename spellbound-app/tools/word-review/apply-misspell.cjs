/* apply-misspell.cjs — the recorded misspellings a child is SHOWN, made safe (20 Dec 2026, the word audit).

   A record's `m` is printed under its word ("Often misspelled …") and is the wrong spelling Spot the Error asks a
   child to find. 122 were obscene, sexual or a slur, or became one by a letter (country, pawn, spas, wonk, kicked …);
   tools/word-review/miss-screen.cjs says why each was caught. tools/word-review/misspell-fixes.tsv
   (`word TAB was TAB now TAB why`) replaces each with ANOTHER plausible misspelling, in every word store that carries
   `m`: the served shards (words-data.js, words-data-2.js), the library source (words-full.js, words-hard.js) and the
   vocabulary list (nsf-vocab26-data.js) — through word-stores, so nothing else in a file moves.
   `now` is never empty and never the word, so trickAnal's "+7 for a recorded misspelling" is unchanged, and with it
   the trickiness ramp, the curriculum and the Journey (tests/curriculum.cjs holds them).
   Then: node tools/library-chunks.cjs (the library's chunks are cut from words-full.js).

   Usage: node tools/word-review/apply-misspell.cjs [--dry] [--root DIR]   — idempotent; refuses a row it cannot find
   anywhere, a `now` that is empty, the word itself, not plain letters, or itself caught by the screen.
   Guard: tests/misspell-safe.cjs. Never hand-edit an `m` in a store: add a row here and re-run. */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..', '..');
const args = process.argv.slice(2), DRY = args.includes('--dry');
const ROOT = args.includes('--root') ? path.resolve(args[args.indexOf('--root') + 1]) : APP;
const { open } = require(path.join(APP, 'tools', 'word-stores.cjs'));
const { screen } = require(path.join(APP, 'tools', 'word-review', 'miss-screen.cjs')).load(ROOT);

const FILES = ['words-data.js', 'words-data-2.js', 'words-full.js', 'words-hard.js', 'nsf-vocab26-data.js'];
const rows = fs.readFileSync(path.join(ROOT, 'tools', 'word-review', 'misspell-fixes.tsv'), 'utf8').split('\n')
  .filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const bad = [], FIX = new Map();
for (const r of rows) {
  const [w, was, now] = r;
  if (r.length !== 4 || !w || !was || !now) { bad.push('a row without four fields: ' + r.join(' / ')); continue; }
  if (!/^[a-z]+$/.test(now)) bad.push(w + ': "' + now + '" is not plain lower-case letters (Spot the Error takes only those)');
  if (now.toLowerCase() === w.toLowerCase()) bad.push(w + ': "' + now + '" is the word itself');
  const why = screen(w, now); if (why) bad.push(w + ': "' + now + '" — ' + why);
  if (FIX.has(w + '\t' + was)) bad.push(w + ': two rows for "' + was + '"');
  FIX.set(w + '\t' + was, { w, was, now, hit: 0, done: 0 });
}
if (bad.length) { console.error('apply-misspell: refusing —\n  ' + bad.join('\n  ')); process.exit(1); }

const arrays = (v) => (Array.isArray(v) ? [v] : v && typeof v === 'object' ? ['nsf', 'words'].filter((k) => Array.isArray(v[k])).map((k) => v[k]) : []);
const byNow = new Map([...FIX.values()].map((f) => [f.w + '\t' + f.now, f]));
let total = 0;
for (const file of FILES) {
  const o = open(file, ROOT); let n = 0;
  for (const p of o.parts) for (const arr of arrays(p.v)) for (const r of arr) {
    if (!r || !r.w || typeof r.m !== 'string') continue;
    const f = FIX.get(r.w + '\t' + r.m);
    if (f) { r.m = f.now; f.hit++; n++; continue; }
    const g = byNow.get(r.w + '\t' + r.m); if (g) g.done++;
  }
  total += n;
  if (n && !DRY) o.save();
  console.log((DRY ? '[dry] ' : '') + file + ': ' + n + ' misspelling' + (n === 1 ? '' : 's') + ' replaced');
}
const lost = [...FIX.values()].filter((f) => !f.hit && !f.done);
if (lost.length) { console.error('apply-misspell: ' + lost.length + ' row(s) found in no store — ' + lost.map((f) => f.w + ' "' + f.was + '"').join(', ')); process.exit(1); }
console.log((DRY ? '[dry] ' : '') + total + ' replaced, ' + [...FIX.values()].filter((f) => !f.hit).length + ' of ' + FIX.size + ' rows already applied' +
  (total && !DRY ? '\nnext: node tools/library-chunks.cjs' : ''));
