#!/usr/bin/env node
/* apply-cards.cjs — the cards the 19 Dec 2026 word audit rewrote, applied from one READ ledger: cards.tsv.

   Owner: "For the words that show only rare meaning add the common meaning and reclassify in bands". The band pass
   (freq-bands.tsv) found 64 cards that showed a rare sense of a common word — lettuce as "money", settle as "a bench",
   collect as a church prayer — and banded each as the word children know. This puts the card on that sense too. Each
   row of cards.tsv is `word ps d s themes note`; for every served copy of the word this writes:

     words-data.js / words-data-2.js   `d` and `ps` (word-stores, round-trip safe); `s` on a words-data-2.js record
     words-data-s.js                   `s` for a boot-tier record — its pair replaced, or inserted in boot order (the
                                       page merges the pairs in order, in a 64-record window: boot-lazy AFTER.sents)
     qc-corpus-fixes.json              one `definitions` row {w,d} and one `sentences` row {w,s} per word, so a
                                       regeneration of the shards re-applies it; a `sentencesDeleted` row for the word
                                       goes (it named the OLD sentence: hydra's)
     tools/theme-review/ledger.tsv     the word's row: the hash of the definition the page now serves, and the subject
                                       themes kept for the new sense (`themes`, "-" none). Then run tools/theme-tags.cjs.

   A word only in words-extra.js (a literal) is refused — none of the 64 are. The band is NOT written here: it is
   freq-bands.tsv's row, applied by apply-bands.cjs. Idempotent; --dry prints the plan and writes nothing.
   After it: node tools/theme-tags.cjs → node tools/word-review/apply-bands.cjs → node tools/wordband/build.cjs →
   build-curriculum → build-feed → build-placement → theme-tags --check; guard tests/card-fixes.cjs.          */
'use strict';
const fs = require('fs'), path = require('path');
const { open, APP } = require('../word-stores.cjs');

const DRY = process.argv.includes('--dry');
const HERE = __dirname;

function cards(root) {
  const p = path.join(root || APP, 'tools', 'word-review', 'cards.tsv');
  return fs.readFileSync(p, 'utf8').split('\n').map((ln, i) => ({ ln, i })).filter(({ ln }) => ln && ln[0] !== '#').map(({ ln, i }) => {
    const v = ln.split('\t');
    return { line: i + 1, n: v.length, word: v[0], ps: v[1], d: v[2], s: v[3], themes: v[4] == null ? '' : v[4], note: v[5] == null ? '' : v[5] };
  });
}

function apply(root, dry) {
  const R = root || APP, rows = cards(R), errs = [], did = [];
  const J = ['words-data.js', 'words-data-2.js'].map((f) => open(f, R)), SO = open('words-data-s.js', R);
  const SB = SO.get('SB_SENT_BOOT');
  if (!Array.isArray(SB)) throw new Error('words-data-s.js: no SB_SENT_BOOT');
  const boot = [], b2 = [];
  J[0].records().forEach((a) => a.forEach((r) => { if (r && r.w) boot.push(r); }));
  J[1].records().forEach((a) => a.forEach((r) => { if (r && r.w) b2.push(r); }));
  const order = new Map(); boot.forEach((r, i) => { if (!order.has(r.w)) order.set(r.w, i); });
  const xt = fs.readFileSync(path.join(R, 'words-extra.js'), 'utf8');
  const fixP = path.join(R, 'qc-corpus-fixes.json'), fixT = fs.readFileSync(fixP, 'utf8'), fix = JSON.parse(fixT);
  if (JSON.stringify(fix, null, 1) !== fixT) throw new Error('qc-corpus-fixes.json does not round-trip through JSON.stringify(x, null, 1) — refusing to edit it');
  const set = (r, k, v, where) => { if (r[k] !== v) { did.push([where, r.w, k]); r[k] = v; } };

  for (const c of rows) {
    if (c.n !== 6) { errs.push('cards.tsv line ' + c.line + ': ' + c.n + ' columns, not 6'); continue; }
    const inB = boot.filter((r) => r.w === c.word), in2 = b2.filter((r) => r.w === c.word);
    if (!inB.length && !in2.length) {
      errs.push('cards.tsv line ' + c.line + ': "' + c.word + '" is ' + (new RegExp('\\{w:"' + c.word + '"').test(xt) ? 'only in words-extra.js (refused)' : 'not served'));
      continue;
    }
    inB.forEach((r) => { set(r, 'd', c.d, 'words-data.js'); set(r, 'ps', c.ps, 'words-data.js'); if ('s' in r) set(r, 's', c.s, 'words-data.js'); });
    in2.forEach((r) => { set(r, 'd', c.d, 'words-data-2.js'); set(r, 'ps', c.ps, 'words-data-2.js'); set(r, 's', c.s, 'words-data-2.js'); });
    if (inB.length) {
      const at = SB.findIndex((p) => p[0] === c.word);
      if (at >= 0) { if (SB[at][1] !== c.s) { SB[at][1] = c.s; did.push(['words-data-s.js', c.word, 's']); } }
      else {
        const me = order.get(c.word);
        let k = SB.findIndex((p) => order.has(p[0]) && order.get(p[0]) > me); if (k < 0) k = SB.length;
        SB.splice(k, 0, [c.word, c.s]); did.push(['words-data-s.js', c.word, 's (inserted)']);
      }
    }
    const up = (list, val, key) => {
      const hit = list.filter((x) => x.w === c.word);
      if (!hit.length) { list.push({ w: c.word, [key]: val }); did.push(['qc-corpus-fixes.json', c.word, key + ' (added)']); }
      hit.forEach((x) => { if (x[key] !== val) { x[key] = val; did.push(['qc-corpus-fixes.json', c.word, key]); } });
    };
    up(fix.definitions, c.d, 'd'); up(fix.sentences, c.s, 's');
    const dl = fix.sentencesDeleted.length; fix.sentencesDeleted = fix.sentencesDeleted.filter((x) => x.w !== c.word);
    if (fix.sentencesDeleted.length !== dl) did.push(['qc-corpus-fixes.json', c.word, 'sentencesDeleted (dropped)']);
  }
  if (errs.length) return { errs, did, rows };
  if (!dry) {
    J.forEach((o) => o.save()); SO.save();
    const t = JSON.stringify(fix, null, 1); if (t !== fixT) fs.writeFileSync(fixP, t);
  }
  /* the theme ledger, from the definition the page now serves (after words-patch) */
  const T = require(path.join(R, 'tools', 'theme-tags.cjs'));
  const lp = path.join(R, 'tools', 'theme-review', 'ledger.tsv'), lt = fs.readFileSync(lp, 'utf8');
  const head = lt.split('\n').filter((l) => l && l[0] === '#'), body = lt.split('\n').filter((l) => l && l[0] !== '#');
  const S = dry ? null : T.served(R), live = new Map();
  if (S) S.recs.forEach((r, i) => { if (S.live.has(i) && !live.has(r.w)) live.set(r.w, S.live.get(i)); });
  const mine = new Set(rows.map((c) => c.word));
  const kept = body.filter((l) => !mine.has(l.split('\t')[0]));
  const fresh = rows.map((c) => c.word + '\t' + T.dhash(S ? live.get(c.word) : c.d) + '\t' + (c.themes || '-'));
  const next = head.concat(kept.concat(fresh).sort()).join('\n') + (lt.endsWith('\n') ? '\n' : '');
  if (next !== lt) { did.push(['tools/theme-review/ledger.tsv', rows.length + ' rows', 'rewritten']); if (!dry) fs.writeFileSync(lp, next); }
  return { errs, did, rows };
}

module.exports = { apply, cards };

if (require.main === module) {
  const r = apply(null, DRY);
  if (r.errs.length) { console.error(r.errs.join('\n')); process.exit(1); }
  const by = {}; r.did.forEach(([f]) => { by[f] = (by[f] || 0) + 1; });
  console.log((DRY ? '[dry] ' : '') + r.rows.length + ' cards; ' + r.did.length + ' changes' + (r.did.length ? ': ' + Object.entries(by).map(([f, n]) => f + ' ' + n).join(', ') : ' (already applied)'));
}
