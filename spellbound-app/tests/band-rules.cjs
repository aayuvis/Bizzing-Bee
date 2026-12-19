/* EVERY WORD'S BAND FOLLOWS THE BAND RULES (19 Dec 2026).   @check

   Owner: "Keep the plural but put plural with simple s one band above the base word", "And complex plurals 2
   levels above", "While at it check banding for all words". The rules are tools/word-review/BANDS.md; the
   verdicts are two READ ledgers that tools/word-review/apply-bands.cjs writes into the served shards. In node:
     R1  every served record's band `y` is an integer 1–9;
     R2  every row of freq-bands.tsv (a word banded 3+ bands away from its frequency band, read) is well formed,
         names a served word, and the served band is the row's band — FREQ, SET and KEEP alike;
     R3  every served word spelled as a served base's -s form — base + s (not -ss), base + es after s/x/z/ch/sh/o,
         y → ies, f/fe → ves — has ONE row in plural-bands.tsv; a PLURAL row's spelling matches its form (an `irr`
         row is any other spelling of its base) and its band is the base's + 1 (`s`) or + 2 (every complex form),
         at most 9; OWN and NOT rows carry a note and keep their own band (`was`) unless a frequency row gives one;
         and no word is both a PLURAL row and a frequency row (the plural rule decides a plural's band).
   The pins the owner's examples make: gloves sits one above glove; churches, babies, knives, children two above theirs.
   Proved by breaking (a scratch root of symlinks with ONE file replaced, SB_ROOT pointed at it), each watched to fail:
     · gloves' band put back to 1 in words-data.js → 2 fail (R3's plural rule; the gloves pin);
     · the row for "churches" deleted from plural-bands.tsv → 1 fails (a served -es form with no row);
     · one FREQ row's band moved by one in freq-bands.tsv → 2 fail (a FREQ row's band is its frequency band; the
       served band is not the row's);
     · the first record of words-data-2.js given band 10 → 2 fail (R1; and the plural built on that base);
     · churches' form written `s` in plural-bands.tsv → 1 fails (the spelling does not match the form).
     · (the OWN check, on its first run) eleven plural-only nouns re-read as OWN — tweezers, trousers, pyjamas … —
       still at the plural band an earlier pass gave them → 1 fails, naming them; apply-bands now puts them back.
   Run: node tests/band-rules.cjs                                                                           */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const REV = path.join(ROOT, 'tools', 'word-review');

let fails = 0;
const ok = (c, msg, extra) => { if (c) console.log('  ok   ' + msg); else { fails++; console.log('  FAIL ' + msg + (extra ? '\n       ' + extra : '')); } };

/* the served corpus, loaded as the page loads it: the shards in order, then the QC patch */
const win = { console }; win.window = win; win.document = {};
const ctx = vm.createContext(win);
for (const f of ['words-data.js', 'words-extra.js', 'words-patch.js', 'words-data-2.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
if (typeof win.SB_WORDS_PATCH === 'function') win.SB_WORDS_PATCH();
const DATA = win.SB_DATA.nsf.filter((r) => r && r.w), W = new Map();
for (const r of DATA) if (!W.has(r.w)) W.set(r.w, r);
console.log('band rules over ' + W.size + ' served words');

/* R1 */
const badY = DATA.filter((r) => !(Number.isInteger(r.y) && r.y >= 1 && r.y <= 9));
ok(!badY.length, 'R1 every served record carries an integer band 1–9', badY.slice(0, 8).map((r) => r.w + '=' + r.y).join(', '));

const read = (f, cols) => fs.readFileSync(path.join(REV, f), 'utf8').split('\n').map((ln, i) => ({ ln, i: i + 1 }))
  .filter((x) => x.ln && x.ln[0] !== '#').map(({ ln, i }) => { const v = ln.split('\t'), o = { line: i, cols: v.length }; cols.forEach((c, k) => { o[c] = v[k] || ''; }); return o; });

/* R2 */
const FR = read('freq-bands.tsv', ['word', 'verdict', 'was', 'f', 'band', 'note']);
const frBad = [], frSeen = new Set(), frOff = [];
for (const r of FR) {
  const b = +r.band;
  if (r.cols !== 6 || !['FREQ', 'SET', 'KEEP', 'NAME'].includes(r.verdict) || !(Number.isInteger(b) && b >= 1 && b <= 9) || frSeen.has(r.word)
    || (r.verdict === 'FREQ' && b !== +r.f) || (r.verdict === 'KEEP' && b !== +r.was) || (r.verdict === 'SET' && b === +r.was)
    || (r.verdict !== 'FREQ' && !r.note)) frBad.push('line ' + r.line + ' ' + r.word);
  frSeen.add(r.word);
  if (!W.has(r.word)) { frBad.push('line ' + r.line + ' ' + r.word + ' is not served'); continue; }
  if (r.verdict !== 'NAME' && W.get(r.word).y !== b) frOff.push(r.word + ' ' + W.get(r.word).y + '≠' + b);
}
ok(FR.length > 0 && !frBad.length, 'R2 freq-bands.tsv is well formed (' + FR.length + ' rows read)', frBad.slice(0, 8).join('; '));
ok(!frOff.length, 'R2 every read word carries the band its row gives', frOff.slice(0, 10).join(', ') + (frOff.length > 10 ? ' … ' + frOff.length : ''));

/* R3 */
const PL = read('plural-bands.tsv', ['word', 'base', 'form', 'verdict', 'was', 'note']);
const STEP = { s: 1, es: 2, ies: 2, ves: 2, irr: 2 };
const shape = (w, b, form) => form === 's' ? w === b + 's' && !/ss$/.test(w)
  : form === 'es' ? w === b + 'es' : form === 'ies' ? /y$/.test(b) && w === b.slice(0, -1) + 'ies'
  : form === 'ves' ? (/f$/.test(b) && w === b.slice(0, -1) + 'ves') || (/fe$/.test(b) && w === b.slice(0, -2) + 'ves')
  : form === 'irr' ? w !== b && !shape(w, b, 's') && !shape(w, b, 'es') && !shape(w, b, 'ies') && !shape(w, b, 'ves') : false;
const plBad = [], plSeen = new Map(), plOff = [], ownOff = [];
for (const r of PL) {
  if (r.cols !== 6 || !['PLURAL', 'OWN', 'NOT'].includes(r.verdict) || plSeen.has(r.word)) plBad.push('line ' + r.line + ' ' + r.word);
  plSeen.set(r.word, r);
  if (!W.has(r.word)) { plBad.push('line ' + r.line + ' ' + r.word + ' is not served'); continue; }
  if (r.verdict !== 'PLURAL') {
    if (!r.note) plBad.push('line ' + r.line + ' ' + r.word + ' (' + r.verdict + ') has no note');
    else if (!FR.some((f) => f.word === r.word) && W.get(r.word).y !== +r.was) ownOff.push(r.word + ' ' + W.get(r.word).y + '≠' + r.was);
    continue;
  }
  if (!W.has(r.base)) { plBad.push('line ' + r.line + ' base ' + r.base + ' is not served'); continue; }
  if (!STEP[r.form] || !shape(r.word, r.base, r.form)) { plBad.push('line ' + r.line + ' ' + r.word + ' is not ' + r.base + ' + ' + r.form); continue; }
  const want = Math.min(9, W.get(r.base).y + STEP[r.form]);
  if (W.get(r.word).y !== want) plOff.push(r.word + ' ' + W.get(r.word).y + '≠' + want + ' (' + r.base + ' ' + W.get(r.base).y + ', ' + r.form + ')');
}
ok(PL.length > 0 && !plBad.length, 'R3 plural-bands.tsv is well formed (' + PL.length + ' rows read)', plBad.slice(0, 8).join('; '));
const missing = [];
for (const w of W.keys()) {
  if (!/^[a-z]+s$/.test(w) || plSeen.has(w)) continue;
  const c = [];
  if (!/ss$/.test(w)) c.push(w.slice(0, -1));
  if (/(s|x|z|ch|sh|o)es$/.test(w)) c.push(w.slice(0, -2));
  if (/ies$/.test(w)) c.push(w.slice(0, -3) + 'y');
  if (/ves$/.test(w)) c.push(w.slice(0, -3) + 'f', w.slice(0, -3) + 'fe');
  const b = c.find((x) => x !== w && W.has(x));
  if (b) missing.push(w + '←' + b);
}
ok(!missing.length, 'R3 every served -s form of a served base has a row (read it, write its row)', missing.slice(0, 10).join(', ') + (missing.length > 10 ? ' … ' + missing.length : ''));
ok(!ownOff.length, 'R3 an OWN or NOT word keeps its own band (no frequency row moved it)', ownOff.slice(0, 10).join(', ') + (ownOff.length > 10 ? ' … ' + ownOff.length : ''));
ok(!plOff.length, 'R3 every plural sits one band above its base (simple s) or two (complex)', plOff.slice(0, 10).join(', ') + (plOff.length > 10 ? ' … ' + plOff.length : ''));
const both = FR.filter((r) => plSeen.has(r.word) && plSeen.get(r.word).verdict === 'PLURAL').map((r) => r.word);
ok(!both.length, 'R2/R3 no plural is also given a frequency band (the plural rule decides it)', both.slice(0, 8).join(', '));

/* the owner's examples */
const pin = (w, b, k) => W.has(w) && W.has(b) && W.get(w).y === Math.min(9, W.get(b).y + k);
ok(pin('gloves', 'glove', 1) && pin('cows', 'cow', 1), 'pins: gloves and cows sit one band above glove and cow');
ok(pin('churches', 'church', 2) && pin('babies', 'baby', 2) && pin('knives', 'knife', 2) && pin('children', 'child', 2),
  'pins: churches, babies, knives and children sit two bands above church, baby, knife and child');

console.log(fails ? '\nFAIL ' + fails : '\nband rules hold');
process.exit(fails ? 1 : 0);
