#!/usr/bin/env node
/* apply-sentences.cjs — example sentences the word audit changed, applied from one READ ledger: sentences.tsv.

   Owner, 20 Dec 2026: the unsafe-sentence sweep first ("yes" to the plan: the sweep, then bands 1–4). Each row of
   tools/word-review/sentences.tsv is `word TAB sentence TAB why`; a sentence of "-" means the word keeps no
   sentence (SAFE-GUIDE.md's DROP). For every served copy of the word this writes:

     words-data.js / words-data-2.js   `s` (word-stores, round-trip safe) — set, or deleted for "-"
     words-data-s.js                   the boot tier's [word, sentence] pair: replaced, inserted in boot order (the
                                       page merges the pairs in order in a 64-record window), or removed for "-"
     words-extra.js                    the record's `s:"…"` on its own line (a literal, one record a line)
     qc-corpus-fixes.json              one `sentences` row {w,s} (and its `sentencesDeleted` row dropped), or for "-"
                                       one `sentencesDeleted` row {w,why} (and its `sentences` row dropped), so a
                                       regeneration of the shards re-applies it

   A word whose served sentence is written by words-patch.js (its SENT table) is refused: change it there. The
   reader's verdicts are tools/word-review/safe-ledger.tsv (safe-screen.cjs says which sentences need one); this
   tool does not write them. Idempotent; --dry prints the plan and writes nothing. Afterwards: node
   tools/build-feed.cjs (My Feed's sentence cards are cut from the corpus), then tests/safe-sentences.cjs.   */
'use strict';
const fs = require('fs'), path = require('path');
const { open, APP } = require('../word-stores.cjs');

const DRY = process.argv.includes('--dry');

function rows(root) {
  const p = path.join(root || APP, 'tools', 'word-review', 'sentences.tsv');
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').split('\n').map((ln, i) => ({ ln, i })).filter(({ ln }) => ln && ln[0] !== '#').map(({ ln, i }) => {
    const v = ln.split('\t');
    return { line: i + 1, n: v.length, word: v[0], s: v[1], why: v[2] == null ? '' : v[2], del: v[1] === '-' };
  });
}

const XS = /([,{])s:"(?:[^"\\]|\\.)*"/;

function apply(root, dry) {
  const R = root || APP, list = rows(R), errs = [], did = [];
  const J = ['words-data.js', 'words-data-2.js'].map((f) => open(f, R)), SO = open('words-data-s.js', R);
  const SB = SO.get('SB_SENT_BOOT');
  if (!Array.isArray(SB)) throw new Error('words-data-s.js: no SB_SENT_BOOT');
  const boot = [], b2 = [];
  J[0].records().forEach((a) => a.forEach((r) => { if (r && r.w) boot.push(r); }));
  J[1].records().forEach((a) => a.forEach((r) => { if (r && r.w) b2.push(r); }));
  const order = new Map(); boot.forEach((r, i) => { if (!order.has(r.w)) order.set(r.w, i); });
  const xp = path.join(R, 'words-extra.js'), xt = fs.readFileSync(xp, 'utf8'), xl = xt.split('\n');
  const patch = fs.readFileSync(path.join(R, 'words-patch.js'), 'utf8');
  const sentT = (patch.match(/var SENT = Object\.assign\(Object\.create\(null\), \{([\s\S]*?)\n {2}\}\);/) || ['', ''])[1];
  const patched = new Set((sentT.match(/^\s+([a-z-]+):/gm) || []).map((k) => k.trim().slice(0, -1)));
  const fixP = path.join(R, 'qc-corpus-fixes.json'), fixT = fs.readFileSync(fixP, 'utf8'), fix = JSON.parse(fixT);
  if (JSON.stringify(fix, null, 1) !== fixT) throw new Error('qc-corpus-fixes.json does not round-trip through JSON.stringify(x, null, 1) — refusing to edit it');
  const seen = new Set(), cardW = new Set(require('./apply-cards.cjs').cards(R).map((c) => c.word));

  for (const c of list) {
    if (cardW.has(c.word)) { errs.push('sentences.tsv line ' + c.line + ': "' + c.word + '" is a cards.tsv word (change its sentence there)'); continue; }
    if (c.n !== 3) { errs.push('sentences.tsv line ' + c.line + ': ' + c.n + ' columns, not 3'); continue; }
    if (seen.has(c.word)) { errs.push('sentences.tsv line ' + c.line + ': "' + c.word + '" twice'); continue; }
    seen.add(c.word);
    if (patched.has(c.word)) { errs.push('sentences.tsv line ' + c.line + ': "' + c.word + '" has its sentence in words-patch.js SENT (change it there)'); continue; }
    const inB = boot.filter((r) => r.w === c.word), in2 = b2.filter((r) => r.w === c.word);
    const inX = []; xl.forEach((ln, i) => { if (ln.startsWith('  {w:' + JSON.stringify(c.word) + ',') || ln.match(new RegExp('^\\s*\\{w:' + JSON.stringify(c.word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ','))) inX.push(i); });
    if (!inB.length && !in2.length && !inX.length) { errs.push('sentences.tsv line ' + c.line + ': "' + c.word + '" is not served'); continue; }
    const setS = (r, where) => {
      if (c.del) { if ('s' in r) { delete r.s; did.push([where, c.word, 's (deleted)']); } }
      else if (r.s !== c.s) { r.s = c.s; did.push([where, c.word, 's']); }
    };
    inB.forEach((r) => { if ('s' in r) setS(r, 'words-data.js'); });
    in2.forEach((r) => setS(r, 'words-data-2.js'));
    inX.forEach((i) => {
      const ln = xl[i], has = XS.test(ln);
      const out = c.del ? ln.replace(XS, '$1').replace('{,', '{').replace(',,', ',')
        : has ? ln.replace(XS, (m, a) => a + 's:' + JSON.stringify(c.s)) : ln.replace(/^(\s*\{w:"[^"]+")/, '$1,s:' + JSON.stringify(c.s));
      if (out !== ln) { xl[i] = out; did.push(['words-extra.js', c.word, c.del ? 's (deleted)' : 's']); }
    });
    if (inB.length) {
      const at = SB.findIndex((p) => p[0] === c.word);
      if (c.del) { if (at >= 0) { SB.splice(at, 1); did.push(['words-data-s.js', c.word, 's (deleted)']); } }
      else if (at >= 0) { if (SB[at][1] !== c.s) { SB[at][1] = c.s; did.push(['words-data-s.js', c.word, 's']); } }
      else if (!inB.some((r) => 's' in r)) {
        const me = order.get(c.word);
        let k = SB.findIndex((p) => order.has(p[0]) && order.get(p[0]) > me); if (k < 0) k = SB.length;
        SB.splice(k, 0, [c.word, c.s]); did.push(['words-data-s.js', c.word, 's (inserted)']);
      }
    }
    const S0 = fix.sentences.length, D0 = fix.sentencesDeleted.length;
    if (c.del) {
      fix.sentences = fix.sentences.filter((x) => x.w !== c.word);
      const hit = fix.sentencesDeleted.filter((x) => x.w === c.word);
      if (!hit.length) fix.sentencesDeleted.push({ w: c.word, why: c.why });
      hit.forEach((x) => { if (x.why !== c.why) { x.why = c.why; did.push(['qc-corpus-fixes.json', c.word, 'sentencesDeleted']); } });
    } else {
      fix.sentencesDeleted = fix.sentencesDeleted.filter((x) => x.w !== c.word);
      const hit = fix.sentences.filter((x) => x.w === c.word);
      if (!hit.length) fix.sentences.push({ w: c.word, s: c.s });
      hit.forEach((x) => { if (x.s !== c.s) { x.s = c.s; did.push(['qc-corpus-fixes.json', c.word, 'sentences']); } });
    }
    if (fix.sentences.length !== S0 || fix.sentencesDeleted.length !== D0) did.push(['qc-corpus-fixes.json', c.word, 'rows']);
  }
  if (errs.length) return { errs, did, rows: list };
  if (!dry) {
    J.forEach((o) => o.save()); SO.save();
    const x = xl.join('\n'); if (x !== xt) fs.writeFileSync(xp, x);
    const t = JSON.stringify(fix, null, 1); if (t !== fixT) fs.writeFileSync(fixP, t);
  }
  return { errs, did, rows: list };
}

module.exports = { apply, rows };

if (require.main === module) {
  const r = apply(null, DRY);
  if (r.errs.length) { console.error(r.errs.join('\n')); process.exit(1); }
  const by = {}; r.did.forEach(([f]) => { by[f] = (by[f] || 0) + 1; });
  console.log((DRY ? '[dry] ' : '') + r.rows.length + ' sentences; ' + r.did.length + ' changes' + (r.did.length ? ': ' + Object.entries(by).map(([f, n]) => f + ' ' + n).join(', ') : ' (already applied)'));
}
