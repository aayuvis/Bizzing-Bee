#!/usr/bin/env node
/* apply-bands.cjs — the BAND RULES of the 19 Dec 2026 word audit, applied from two READ ledgers.

   A record's `y` is its band: 1 = the commonest words … 9 = the rarest. With length and morphology it decides
   which age band meets the word (tools/wordband/formula.cjs), so a word banded too rare reaches a child years late
   and a word banded too common reaches them too soon. The rules (tools/word-review/BANDS.md says why each one):

     R1  every served record carries an integer band 1–9;
     R2  the band agrees with how common the word is — a word banded 3 or more bands away from its frequency band
         (wordfreq 3.1.1, scaled to the served corpus's own band sizes; tools/word-review/BANDS.md) was READ, and
         tools/word-review/freq-bands.tsv holds the verdict: FREQ take the frequency band · SET a band the reader
         chose · KEEP the band is right (the frequency counts a name, a brand, another sense) · NAME a name;
     R3  owner, 19 Dec: "Keep the plural but put plural with simple s one band above the base word" and "complex
         plurals 2 levels above". tools/word-review/plural-bands.tsv holds every served word that is spelled as a
         base word's -s form — the plural, or a verb's he/she/it form, which is the same spelling — and its verdict:
         PLURAL (y = base's y + 1 for form `s`, + 2 for `es` / `ies` / `ves` / `irr`, at most 9) · OWN a word of its
         own that only looks like that plural (news, species, physics, scissors, data) · NOT no inflection at all; an
         OWN or NOT word keeps its own band (`was`), unless freq-bands.tsv gives it one.
         A complex form's band is computed from its base AFTER R2, so a base that moved takes its plural with it.

   Ledgers: `#` lines are comments.
     plural-bands.tsv   word TAB base TAB form TAB verdict TAB was TAB note     (was = the band before 19 Dec)
     freq-bands.tsv     word TAB verdict TAB was TAB f TAB band TAB note       (f = the frequency band)

   Over the served corpus's band field only: words-data.js and words-data-2.js (word-stores, round-trip safe) and
   words-extra.js (a hand-written literal, one record a line — its `y:N` rewritten in place). Every copy of a word
   is set alike. The 130k library (words-full.js) is not touched: it is the dictionary, not the spelling list.
   Nothing else is: qc-corpus-fixes.json has no band field, words-patch.js never writes one.

   Idempotent. --dry prints what it would change and writes nothing. After it: node tools/wordband/build.cjs →
   node tools/build-curriculum.cjs → node tools/build-feed.cjs → node tools/build-placement.cjs, then
   node tests/band-rules.cjs and node tests/word-band.cjs. A regeneration of the shards from the library undoes
   it — re-run this after one.                                                                              */
'use strict';
const fs = require('fs'), path = require('path');
const { open, APP } = require('../word-stores.cjs');

const DRY = process.argv.includes('--dry');
const HERE = __dirname;
const STEP = { s: 1, es: 2, ies: 2, ves: 2, irr: 2 };

function ledger(file, cols) {
  const p = path.join(HERE, file);
  return fs.readFileSync(p, 'utf8').split('\n').map((ln, i) => ({ ln, i })).filter(({ ln }) => ln && ln[0] !== '#').map(({ ln, i }) => {
    const v = ln.split('\t'), o = { line: i + 1 };
    cols.forEach((c, k) => { o[c] = v[k] == null ? '' : v[k]; });
    return o;
  });
}
const PLURAL = () => ledger('plural-bands.tsv', ['word', 'base', 'form', 'verdict', 'was', 'note']);
const FREQ = () => ledger('freq-bands.tsv', ['word', 'verdict', 'was', 'f', 'band', 'note']);

/* the served band records: every copy of a headword, in the page's order (words-data.js, the words-extra.js lines
   words-data.js lacks, words-data-2.js) — the first copy is the one the page serves */
function stores(root) {
  const R = root || APP, J = ['words-data.js', 'words-data-2.js'].map((f) => open(f, R));
  const copies = new Map(), put = (w, c) => { if (!copies.has(w)) copies.set(w, []); copies.get(w).push(c); };
  J[0].records().forEach((a) => a.forEach((r) => { if (r && r.w) put(r.w, { get: () => r.y, set: (y) => { r.y = y; } }); }));
  const xp = path.join(R, 'words-extra.js'), xl = fs.readFileSync(xp, 'utf8').split('\n');
  xl.forEach((ln, i) => {
    const m = ln.match(/^\s*\{w:"([^"]+)"/); if (!m) return;
    const yy = ln.match(/[,{]y:(\d+)/);
    put(m[1], { get: () => (yy ? +xl[i].match(/[,{]y:(\d+)/)[1] : undefined), set: (y) => {
      const out = xl[i].replace(/([,{])y:\d+/, (s, a) => a + 'y:' + y);
      if (out === xl[i] && !yy) throw new Error('apply-bands: words-extra.js line ' + (i + 1) + ' has no band to set');
      xl[i] = out; } });
  });
  J[1].records().forEach((a) => a.forEach((r) => { if (r && r.w) put(r.w, { get: () => r.y, set: (y) => { r.y = y; } }); }));
  return {
    has: (w) => copies.has(w),
    y: (w) => (copies.has(w) ? copies.get(w)[0].get() : undefined),
    set(w, y) { let n = 0; for (const c of copies.get(w)) if (c.get() !== y) { c.set(y); n++; } return n; },
    save() { let n = 0; for (const o of J) n += o.save(); const t = xl.join('\n');
      if (t !== fs.readFileSync(xp, 'utf8')) { fs.writeFileSync(xp, t); n++; } return n; },
  };
}

function apply(root, dry) {
  const S = stores(root), errs = [], moved = { freq: 0, plural: 0 }, rows = [];
  for (const r of FREQ()) {
    if (!S.has(r.word)) { errs.push('freq-bands.tsv:' + r.line + ' ' + r.word + ' is not served'); continue; }
    if (r.verdict === 'NAME') continue;
    const b = +r.band;
    if (!(b >= 1 && b <= 9 && b === Math.floor(b))) { errs.push('freq-bands.tsv:' + r.line + ' band "' + r.band + '"'); continue; }
    const was = S.y(r.word); if (S.set(r.word, b)) { moved.freq++; rows.push(['R2', r.word, was, b]); }
  }
  for (const r of PLURAL()) {
    if (r.verdict !== 'PLURAL') continue;
    if (!S.has(r.word) || !S.has(r.base)) { errs.push('plural-bands.tsv:' + r.line + ' ' + r.word + ' / ' + r.base + ' not served'); continue; }
    if (!STEP[r.form]) { errs.push('plural-bands.tsv:' + r.line + ' form "' + r.form + '"'); continue; }
    const want = Math.min(9, S.y(r.base) + STEP[r.form]), was = S.y(r.word);
    if (S.set(r.word, want)) { moved.plural++; rows.push(['R3', r.word, was, want]); }
  }
  /* an OWN or NOT row is a word of its own: it keeps the band it had (its `was`), unless a frequency row moved it —
     so a word read as a plural once and as its own word later goes back, rather than keeping the plural's band */
  const fr = new Set(FREQ().map((r) => r.word));
  for (const r of PLURAL()) {
    if (r.verdict === 'PLURAL' || fr.has(r.word)) continue;
    const b = +r.was;
    if (!S.has(r.word) || !(b >= 1 && b <= 9 && b === Math.floor(b))) { errs.push('plural-bands.tsv:' + r.line + ' ' + r.word + ' was "' + r.was + '"'); continue; }
    const was = S.y(r.word); if (S.set(r.word, b)) { moved.plural++; rows.push(['R3', r.word, was, b]); }
  }
  if (errs.length) throw new Error('apply-bands refused:\n  ' + errs.slice(0, 30).join('\n  '));
  const files = dry ? 0 : S.save();
  return { moved, rows, files };
}

module.exports = { apply, PLURAL, FREQ, STEP };

if (require.main === module) {
  const { moved, rows, files } = apply(null, DRY);
  console.log((DRY ? '[dry] ' : '') + 'R2 frequency: ' + moved.freq + ' records moved · R3 plurals: ' + moved.plural + ' moved' + (DRY ? '' : ' · ' + files + ' file(s) written'));
  rows.slice(0, 12).forEach((r) => console.log('  ' + r.join(' ')));
}
