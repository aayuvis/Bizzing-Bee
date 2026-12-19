/* EVERY WORD'S BAND FOLLOWS THE BAND RULES (19 Dec 2026).   @check

   Owner: "While at it check banding for all words", then "Words should be in their bands irrespective of their status
   and singular or plural" (which withdrew the same day's "simple s one band above the base, complex two" rule). The
   rules are tools/word-review/BANDS.md; the verdicts are two READ ledgers that tools/word-review/apply-bands.cjs writes
   into the served shards. In node:
     R1  every served record's band `y` is an integer 1–9;
     R2  every row of freq-bands.tsv (a word banded 3+ bands away from its frequency band, or a plural's base two off,
         read) is well formed, names a served word, and the served band is the row's band — FREQ, SET and KEEP alike;
     R3  plural-bands.tsv (every served -s form of a served base, read once: PLURAL · OWN · NOT, and `was`, the band
         before the withdrawn +1/+2 rule) is well formed — a PLURAL row's spelling matches its form (an `irr` row is
         any other spelling of its base), OWN and NOT rows carry a note — and EVERY row's word carries its own band:
         its frequency row's band, else `was`. A plural is banded as any word; a new -s form needs no row (R2 bands it).
   The pins: children, teeth, feet and men sit in band 1, their own band (the withdrawn rule had them at 3); gloves,
   churches, babies and knives carry the band they had before it.
   Proved by breaking (a scratch root of symlinks with ONE file replaced, SB_ROOT pointed at it), each watched to fail:
     · the +1/+2 rule's shards (a5cabd64b) → 4 fail (R2: 40 read words it moved; R3: 5,201 plurals off their
       own band; both pins);
     · gloves' band put to 4 in words-data.js → 2 fail (R3; the gloves pin);
     · one FREQ row's band moved by one in freq-bands.tsv → 2 fail (a FREQ row's band is its frequency band; the
       served band is not the row's);
     · the first record of words-data-2.js given band 10 → 1 fails (R1);
     · churches' form written `s` in plural-bands.tsv → 1 fails (the spelling does not match the form);
     · scissors' (OWN) `was` raised by two → 1 fails (R3: it no longer carries its own band).
   An earlier version (the +1/+2 rule) also failed on eleven plural-only nouns re-read as OWN — tweezers, trousers,
   pyjamas … — still at the band that rule gave them; that check is now part of R3's "own band" for every row.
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
const FORMS = ['s', 'es', 'ies', 'ves', 'irr'];
const shape = (w, b, form) => form === 's' ? w === b + 's' && !/ss$/.test(w)
  : form === 'es' ? w === b + 'es' : form === 'ies' ? /y$/.test(b) && w === b.slice(0, -1) + 'ies'
  : form === 'ves' ? (/f$/.test(b) && w === b.slice(0, -1) + 'ves') || (/fe$/.test(b) && w === b.slice(0, -2) + 'ves')
  : form === 'irr' ? w !== b && !shape(w, b, 's') && !shape(w, b, 'es') && !shape(w, b, 'ies') && !shape(w, b, 'ves') : false;
const FRW = new Map(FR.map((r) => [r.word, r]));
const ownOf = (r) => { const f = FRW.get(r.word); return f && f.verdict !== 'NAME' ? +f.band : +r.was; };
const plBad = [], plSeen = new Set(), plOff = [];
for (const r of PL) {
  if (r.cols !== 6 || !['PLURAL', 'OWN', 'NOT'].includes(r.verdict) || plSeen.has(r.word) || !(+r.was >= 1 && +r.was <= 9)) plBad.push('line ' + r.line + ' ' + r.word);
  plSeen.add(r.word);
  if (!W.has(r.word)) { plBad.push('line ' + r.line + ' ' + r.word + ' is not served'); continue; }
  if (r.verdict !== 'PLURAL' && !r.note) plBad.push('line ' + r.line + ' ' + r.word + ' (' + r.verdict + ') has no note');
  if (r.verdict === 'PLURAL') {
    if (!W.has(r.base)) { plBad.push('line ' + r.line + ' base ' + r.base + ' is not served'); continue; }
    if (!FORMS.includes(r.form) || !shape(r.word, r.base, r.form)) { plBad.push('line ' + r.line + ' ' + r.word + ' is not ' + r.base + ' + ' + r.form); continue; }
  }
  if (W.get(r.word).y !== ownOf(r)) plOff.push(r.word + ' ' + W.get(r.word).y + '≠' + ownOf(r) + (r.verdict === 'PLURAL' ? ' (' + r.base + ' ' + W.get(r.base).y + ')' : ''));
}
ok(PL.length > 0 && !plBad.length, 'R3 plural-bands.tsv is well formed (' + PL.length + ' rows read)', plBad.slice(0, 8).join('; '));
ok(!plOff.length, 'R3 every plural, he/she form and look-alike carries its own band (its frequency row\'s, else the band it had)', plOff.slice(0, 10).join(', ') + (plOff.length > 10 ? ' … ' + plOff.length : ''));

/* the owner's examples */
const at = (w, y) => W.has(w) && W.get(w).y === y;
const keeps = (w) => { const r = PL.find((x) => x.word === w); return !!r && W.has(w) && W.get(w).y === ownOf(r); };
ok(['children', 'teeth', 'feet', 'men'].every((w) => at(w, 1)), 'pins: children, teeth, feet and men sit in band 1, their own band',
  ['children', 'teeth', 'feet', 'men'].map((w) => w + ' ' + (W.get(w) || {}).y).join(', '));
ok(['gloves', 'cows', 'churches', 'babies', 'knives'].every(keeps), 'pins: gloves, cows, churches, babies and knives carry their own band, not their base\'s + 1 or + 2',
  ['gloves', 'cows', 'churches', 'babies', 'knives'].map((w) => w + ' ' + (W.get(w) || {}).y).join(', '));

console.log(fails ? '\nFAIL ' + fails : '\nband rules hold');
process.exit(fails ? 1 : 0);
