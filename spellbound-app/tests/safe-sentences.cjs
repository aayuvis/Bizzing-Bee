/* EVERY SENTENCE A CHILD HEARS WAS READ BY A PERSON (20 Dec 2026, the word audit). @check

   Owner: the audit found unsafe example sentences ("limply": a body hanging from a tree; "gave": a black eye), and the
   sweep came first. A keyword screen (tools/word-review/safe-screen.cjs) was tried first and its recall measured: of a
   random 1,500 sentences it did NOT flag, 33 (2.2%) still needed rewriting ("He kicked the proverbial bucket.", "He
   belted his opponent.", "Some men dislike brainy women.") — so EVERY served sentence was read against
   tools/word-review/SAFE-GUIDE.md (tools/word-review/SAFE.md has the counts). The OK ones are rows of
   tools/word-review/safe-ledger.tsv (`word TAB shash TAB OK`, shash = the first 10 hex of the sha1 of the sentence);
   the rest were rewritten or dropped in tools/word-review/sentences.tsv and applied by apply-sentences.cjs, and their
   new sentences have ledger rows too. Here, over the corpus loaded as the page loads it (tools/feed-corpus.cjs):
     1. THE LEDGERS: sentences.tsv is `word TAB sentence TAB why` ("-" = no sentence), one row a word, none on a
        cards.tsv word (cards.tsv owns those); safe-ledger.tsv is `word TAB shash TAB OK`, one row a word, in order.
     2. READ: every served sentence has a safe-ledger row for the word with THAT sentence's hash — a sentence added or
        changed by any tool or regeneration is unread until someone reads it (the screen's groups are named in the
        failure, to say where to look first).
     3. NO STALE ROW: every safe-ledger row names a served word whose served sentence has its hash.
     4. SERVED: the page's first copy of each sentences.tsv word has the row's sentence (or none, for "-").
     5. KEPT FOR A REGENERATION: qc-corpus-fixes.json has the row's sentence once (or a sentencesDeleted row for "-").
     6. THE SENTENCE RULES (RULES.md) on every new sentence: it uses the word or a regular inflection (S1), it is
        whole — a capital, an end mark, 6–28 words (S3) — and it never carries the record's misspelling (S8).
   Proved by breaking (20 Dec 2026), each a scratch root of symlinks with ONE file replaced (SB_ROOT), the tree untouched:
     limply's old sentence put back in words-data-2.js → 3 fail (2 "changed since read", 3 stale, 4 served);
     a new sentence on a read word (zebras) → 2 fail (2, 3); a sentences.tsv row the page does not serve (limpet) →
     2 fail (4, 5); limply's qc-corpus-fixes.json row taken out → 1 fails (5); a ledger row for a word not served →
     1 fails (3); limply's row rewritten "The towel hung there." → 3 fail (4, 5, and 6: S1, S3 4 words); a ledger row
     written twice → 1 fails (1).
   Run: node tests/safe-sentences.cjs                                                                           */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..'), ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : APP;
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const show = (a, n = 4) => (a.length ? ' — ' + a.slice(0, n).join(' | ') + (a.length > n ? ' …' : '') : '');

const C = require(path.join(APP, 'tools', 'feed-corpus.cjs')).load(ROOT);
const { screen, shash } = require(path.join(APP, 'tools', 'word-review', 'safe-screen.cjs'));
const tsv = (f) => { const p = path.join(ROOT, 'tools', 'word-review', f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t')) : null; };
const SR = tsv('sentences.tsv') || [], LR = tsv('safe-ledger.tsv') || [], CR = tsv('cards.tsv') || [];

/* 1 — the ledgers */
const cardW = new Set(CR.map((r) => r[0]));
const sBad = SR.filter((r) => r.length !== 3 || !r[0] || !r[1] || cardW.has(r[0])).map((r) => r[0] + (cardW.has(r[0]) ? ' (a cards.tsv word)' : ' (' + r.length + ' columns)'));
const sw = SR.map((r) => r[0]);
ok(!sBad.length && new Set(sw).size === sw.length, `sentences.tsv: ${SR.length} rows, one a word, three columns, none on a cards.tsv word` + show(sBad));
const lBad = LR.filter((r) => r.length !== 3 || !/^[0-9a-f]{10}$/.test(r[1]) || r[2] !== 'OK').map((r) => r.join(' '));
const lw = LR.map((r) => r[0]), sorted = lw.every((w, i) => !i || lw[i - 1] < w);
ok(LR.length > 0 && !lBad.length && new Set(lw).size === lw.length && sorted, `safe-ledger.tsv: ${LR.length} rows, one a word, in order, "word shash OK"` + show(lBad));

/* 2 — read; 3 — no stale row */
const L = new Map(LR.map((r) => [r[0], r[1]]));
const unread = [];
let nServed = 0;
for (const w of Object.keys(C.WORD)) {
  const s = C.WORD[w].s; if (!s) continue;
  nServed++;
  if (L.get(w) !== shash(s)) { const g = screen(s); unread.push(w + (g.length ? ' [' + g.join(',') + ']' : '') + ' "' + s.slice(0, 60) + '…"' + (L.has(w) ? ' (changed since read)' : '')); }
}
ok(!unread.length, `every served sentence was read (${nServed}, each with a safe-ledger row for that exact sentence)` + show(unread));
const stale = LR.filter((r) => { const x = C.WORD[r[0]]; return !x || !x.s || shash(x.s) !== r[1]; }).map((r) => r[0] + (C.WORD[r[0]] ? (C.WORD[r[0]].s ? ' (sentence changed)' : ' (no sentence)') : ' (not served)'));
ok(!stale.length, 'no safe-ledger row is stale: each names a served word and the hash of the sentence it serves' + show(stale));

/* 4 — served; 5 — kept */
const off = [];
for (const [w, s] of SR) {
  const r = C.WORD[w]; if (!r) { off.push(w + ' not served'); continue; }
  if (s === '-' ? !!r.s : r.s !== s) off.push(w + (s === '-' ? ' still has a sentence' : ' serves "' + String(r.s || '').slice(0, 40) + '…"'));
}
ok(!off.length, `the page serves each sentences.tsv row as written (${SR.length} words)` + show(off));
const fix = JSON.parse(fs.readFileSync(path.join(ROOT, 'qc-corpus-fixes.json'), 'utf8')), kept = [];
for (const [w, s] of SR) {
  const ss = fix.sentences.filter((x) => x.w === w), dd = fix.sentencesDeleted.filter((x) => x.w === w);
  if (s === '-') { if (ss.length || dd.length !== 1) kept.push(w + ' (no sentence)'); }
  else if (ss.length !== 1 || ss[0].s !== s || dd.length) kept.push(w);
}
ok(!kept.length, 'qc-corpus-fixes.json carries each change once, so a regeneration of the shards re-applies it' + show(kept));

/* 6 — the sentence rules */
const lc = (s) => String(s).toLowerCase(), tokens = (s) => lc(s).match(/[a-z]+(?:['’-][a-z]+)*/g) || [];
const INFL = (w) => { const b = lc(w); return [b, b + 's', b + 'es', b + 'ed', b + 'd', b + 'ing', b.replace(/e$/, '') + 'ing', b.replace(/y$/, 'ies'), b.replace(/y$/, 'ied'), b + b.slice(-1) + 'ed', b + b.slice(-1) + 'ing', b + 'r', b + 'er', b + 'st', b + 'est']; };
const rule = [];
for (const [w, s] of SR) {
  if (s === '-') continue;
  const why = [], st = tokens(s), rec = C.WORD[w] || {};
  if (!INFL(w).some((f) => st.includes(f)) && !lc(s).includes(lc(w))) why.push('S1');
  const n = s.split(/\s+/).filter(Boolean).length;
  if (!/^[A-Z‘'"“]/.test(s) || !/[.!?]['"’”]?$/.test(s) || n < 6 || n > 28) why.push('S3 (' + n + ' words)');
  if (rec.m && st.includes(lc(rec.m))) why.push('S8 ' + rec.m);
  if (why.length) rule.push(w + ': ' + why.join(', '));
}
ok(!rule.length, 'every new sentence keeps the sentence rules: it uses the word, it is whole (6–28 words), it never carries the misspelling' + show(rule));

console.log(fails ? `\n${fails} FAILED` : '\nall good');
process.exit(fails ? 1 : 0);
