/* THE CARDS THAT SHOWED A RARE SENSE NOW SHOW THE WORD CHILDREN KNOW (19 Dec 2026, the word audit). @check

   Owner: "For the words that show only rare meaning add the common meaning and reclassify in bands". The band pass
   found 64 served cards whose meaning was a rare sense of a common word (lettuce "money", settle "a bench", collect a
   church prayer, torpedo a hired gunman) and banded each as the word children know; tools/word-review/cards.tsv
   rewrote them (meaning, part of speech, sentence, subject themes), tools/word-review/apply-cards.cjs applies them.
   Here, over the corpus loaded as the page loads it (tools/feed-corpus.cjs):
     1. THE LEDGER: six columns, one row a word, a real part of speech, subject themes that exist.
     2. THE CARD RULES (tools/word-review/RULES.md) on every row: the meaning never uses the word, its stem or its
        parts (D1, D1b), agrees with the part of speech (D3), is one plain meaning (D4: no ";", no brackets, no
        "e.g."), ≤ 100 characters (D5), house style (D8: lowercase start, no full stop); the sentence uses the word or
        a regular inflection (S1), is whole — a capital, an end mark, 6–28 words (S3) — and never carries the
        record's misspelling (S8).
     3. SERVED: the page's first copy of each word has the row's meaning, part of speech and sentence.
     4. KEPT FOR A REGENERATION: qc-corpus-fixes.json has the row's definition and sentence, and no sentencesDeleted
        row for the word.
     5. THEMES: the theme ledger's row hashes the definition the page serves and keeps the row's themes, and the word
        carries exactly those subject tags.
     6. BANDS: every row was banded (a freq-bands.tsv row), and no freq-bands.tsv note still says "fix card".
   Proved by breaking — each fault in a scratch root of symlinks with ONE file replaced, SB_ROOT pointing at it:
     the lettuce record's old meaning ("informal terms for money") put back in words-data-2.js → 2 fail (served;
       the theme row's hash no longer matches the definition the page serves);
     a cards.tsv meaning that uses its own word ("a tool called a wrench, …") → 3 fail (D1, and the page and
       qc-corpus-fixes.json no longer match the row);
     germ's boot sentence taken out of words-data-s.js → fails (served: germ has no sentence);
     qc-corpus-fixes.json's settle definition row dropped → fails (kept);
     a freq-bands.tsv note put back to "fix card" → fails (bands: antique);
     the theme ledger keeping "economy" for lettuce again → fails (the row; the tag check fails too once
       theme-tags.cjs has written it).
   Run: node tests/card-fixes.cjs                                                                              */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..'), ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : APP;
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const show = (a, n = 4) => (a.length ? ' — ' + a.slice(0, n).join(' | ') + (a.length > n ? ' …' : '') : '');

const C = require(path.join(APP, 'tools', 'feed-corpus.cjs')).load(ROOT);
const T = require(path.join(APP, 'tools', 'theme-tags.cjs'));
const rows = fs.readFileSync(path.join(ROOT, 'tools', 'word-review', 'cards.tsv'), 'utf8').split('\n')
  .filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const PS = new Set(['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'plural noun']);
const SUBJ = new Set(T.subjects(ROOT));

/* 1 — the ledger */
const shape = rows.filter((r) => r.length !== 6 || !PS.has(r[1]) || !r[2] || !r[3] || !(r[4] === '-' || r[4].split(',').every((k) => SUBJ.has(k))));
const words = rows.map((r) => r[0]);
ok(rows.length === 66 && !shape.length && new Set(words).size === words.length,
  `cards.tsv: ${rows.length} rows, one a word, six columns, a real part of speech, subject themes that exist` + show(shape.map((r) => r[0])));

/* 2 — the card rules */
const lc = (s) => String(s).toLowerCase();
const tokens = (s) => lc(s).match(/[a-z]+/g) || [];
const stem = (w) => w.replace(/(ically|ation|ness|ment|ing|ers|er|ed|es|ly|s|e|y)$/, '');
function selfUse(w, d) {
  const st = stem(w), hits = [];
  for (const t of tokens(d)) {
    if (t === w || t.startsWith(w) || (st.length >= 3 && t.startsWith(st)) || (t.length >= 4 && w.startsWith(stem(t)) && stem(t).length >= 4)) hits.push(t);
    else if (t.length >= 3 && t !== w && (w.startsWith(t) || w.endsWith(t)) && w.length - t.length >= 2) hits.push(t + ' (a part)');
  }
  return hits;
}
const INFL = (w) => [w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w.replace(/e$/, '') + 'ing', w.replace(/y$/, 'ies'), w.replace(/y$/, 'ied')];
const rule = [];
for (const [w, ps, d, s] of rows) {
  const rec = C.WORD[w] || {}, why = [];
  const self = selfUse(w, d); if (self.length) why.push('D1 ' + self.join(','));
  if (/^to /.test(d) !== (ps === 'verb')) why.push('D3 ' + ps + ' "' + d.slice(0, 24) + '…"');
  if (/^(a|an|the) /.test(d) && /^(adjective|adverb|interjection)$/.test(ps)) why.push('D3 ' + ps + ' glossed as a thing');
  if (/[;()]|\be\.g\./.test(d)) why.push('D4');
  if (d.length > 100) why.push('D5 ' + d.length + ' chars');
  if (!/^[a-z]/.test(d) || /\.$/.test(d) || /\s{2}/.test(d)) why.push('D8');
  const st = tokens(s); if (!INFL(w).some((f) => st.includes(f))) why.push('S1');
  const n = s.split(/\s+/).filter(Boolean).length;
  if (!/^[A-Z‘'"]/.test(s) || !/[.!?]['"’”]?$/.test(s) || n < 6 || n > 28) why.push('S3 (' + n + ' words)');
  if (rec.m && st.includes(lc(rec.m))) why.push('S8 ' + rec.m);
  if (why.length) rule.push(w + ': ' + why.join(', '));
}
ok(!rule.length, 'every rewritten card keeps the card rules: no word in its own meaning, the part of speech it says, one plain meaning ≤ 100 characters, a whole sentence that uses the word and not its misspelling' + show(rule));

/* 3 — served */
const miss = [], off = [];
for (const [w, ps, d, s] of rows) {
  const r = C.WORD[w]; if (!r) { miss.push(w); continue; }
  const bad = [r.d !== d && 'd', r.ps !== ps && 'ps', r.s !== s && 's'].filter(Boolean);
  if (bad.length) off.push(w + ' ' + bad.join('/') + (r.d !== d ? ' ("' + String(r.d).slice(0, 30) + '…")' : ''));
}
ok(!miss.length && !off.length, `the page serves each card as written — meaning, part of speech and sentence (${rows.length} words)` + show(miss.map((w) => w + ' not served').concat(off)));

/* 4 — kept for a regeneration */
const fix = JSON.parse(fs.readFileSync(path.join(ROOT, 'qc-corpus-fixes.json'), 'utf8')), kept = [];
for (const [w, , d, s] of rows) {
  const dd = fix.definitions.filter((x) => x.w === w), ss = fix.sentences.filter((x) => x.w === w);
  if (dd.length !== 1 || dd[0].d !== d) kept.push(w + ' definition');
  if (ss.length !== 1 || ss[0].s !== s) kept.push(w + ' sentence');
  if (fix.sentencesDeleted.some((x) => x.w === w)) kept.push(w + ' still in sentencesDeleted');
}
ok(!kept.length, 'qc-corpus-fixes.json carries each definition and sentence once, so a regeneration of the shards re-applies them' + show(kept));

/* 5 — themes */
const S = T.served(ROOT), live = new Map(), tags = new Map();
S.recs.forEach((r, i) => { if (S.live.has(i) && !live.has(r.w)) { live.set(r.w, S.live.get(i)); tags.set(r.w, (r.t || []).filter((k) => SUBJ.has(k))); } });
const L = fs.readFileSync(path.join(ROOT, 'tools', 'theme-review', 'ledger.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const lrow = [], ltag = [];
for (const [w, , , , th] of rows) {
  const want = th === '-' ? [] : th.split(','), mine = L.filter((x) => x[0] === w);
  if (mine.length !== 1 || mine[0][1] !== T.dhash(live.get(w)) || mine[0][2] !== th) lrow.push(w + (mine.length === 1 ? (mine[0][1] !== T.dhash(live.get(w)) ? ' hash' : ' kept ' + mine[0][2]) : ' ' + mine.length + ' rows'));
  const have = (tags.get(w) || []).slice().sort().join(','), exp = want.slice().sort().join(',');
  if (have !== exp) ltag.push(w + ' carries ' + (have || 'none') + ', not ' + (exp || 'none'));
}
ok(!lrow.length, 'the theme ledger has one row a word, on the definition the page serves, keeping the themes of the new sense' + show(lrow));
ok(!ltag.length, 'and the page carries exactly those subject tags (run node tools/theme-tags.cjs after apply-cards)' + show(ltag));

/* 6 — bands */
const F = fs.readFileSync(path.join(ROOT, 'tools', 'word-review', 'freq-bands.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const fw = new Set(F.map((r) => r[0])), noband = words.filter((w) => !fw.has(w)), left = F.filter((r) => /fix card/i.test(r[5] || '')).map((r) => r[0]);
ok(!noband.length && !left.length, 'every rewritten card was banded for its new sense (a freq-bands.tsv row), and no band note still asks for a card fix' + show(noband.map((w) => w + ' has no band row').concat(left.map((w) => w + ' says fix card'))));

console.log(fails ? `\n${fails} FAILED` : '\nall good');
process.exit(fails ? 1 : 0);
