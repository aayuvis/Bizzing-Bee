/* THE HARDER WORDS BORROWED FROM THE LONG LIST (24 Dec 2026). @check

   Owner: "since we have a dearth of hard and harder words borrow from the ancillary long list … into the main list", then "We can make th recording of the
   words". tools/word-review/BORROWED.md says how they were chosen; tests/rewrite-cards.cjs holds their cards to the card rules, their sentences' safety rows,
   their themes and the regeneration rows. Here, over the corpus as the page loads it:
     1. THE LEDGER: eleven columns, one row a word, plain letters, a respelling with exactly one stressed syllable (or one syllable), rarity 1–9, odds 1–100, a real
        bee level, and a misspelling that is not the word.
     2. SERVED ONCE, AS WRITTEN: one record, with the row's respelling, origin, rarity, odds, level and misspelling, and its origin's theme tag.
     3. HARDER IS WHAT THEY ARE: each has a step a reader's grade made; none is on step 1, and at least nine in ten are on step 3 or above.
     4. A CHILD MEETS THEM: at every age, the levels above Easy can ask some of them.
   Proved by breaking (24 Dec 2026, one file each in a scratch root, SB_ROOT): a respelling edited in the shard · a word served twice · two stressed syllables in
   the ledger · a word nobody graded. Each fails here. (A meaning that uses its own word fails tests/rewrite-cards.cjs.)
   Run: node tests/borrowed-words.cjs                                                                                                                       */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..'), ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : APP;
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const show = (a, n = 5) => (a.length ? ' — ' + a.length + ': ' + a.slice(0, n).join(' | ') + (a.length > n ? ' …' : '') : '');

const C = require(path.join(APP, 'tools', 'feed-corpus.cjs')).load(ROOT);
const B = require(path.join(APP, 'tools', 'word-review', 'apply-borrowed.cjs')), rows = B.rows(ROOT);
const { SB_BAND } = require('./lib/word-scale.cjs').load(ROOT, C.DATA);

/* 1 — the ledger */
const NT = /^(Open|Primary|Junior|Senior|Advanced|Mixed|North South Finals)\b/;
const shape = rows.filter((r) => r.n !== 11 || !/^[a-z]{4,}$/.test(r.w) || !/^[1-9]$/.test(r.y) || !(+r.bp >= 1 && +r.bp <= 100) || !NT.test(r.nt) || r.m === r.w).map((r) => r.w);
const stress = rows.filter((r) => { const s = r.p.split('-'); return !/^[A-Za-z'-]+$/.test(r.p) || s.length > 1 && s.filter((x) => x === x.toUpperCase() && /[A-Z]/.test(x)).length !== 1; }).map((r) => r.w + ' ' + r.p);
ok(rows.length >= 2900 && new Set(rows.map((r) => r.w)).size === rows.length && !shape.length, `borrowed.tsv: ${rows.length} rows, one a word, each field of the right shape` + show(shape));
ok(!stress.length, 'every respelling is plain letters with one stressed syllable' + show(stress));

/* 2 — served once, as written */
const by = new Map(); C.DATA.forEach((r) => { if (r && r.w) { const k = r.w.toLowerCase(); if (!by.has(k)) by.set(k, []); by.get(k).push(r); } });
const off = [];
for (const r of rows) {
  const got = by.get(r.w) || []; if (got.length !== 1) { off.push(r.w + ' ' + got.length + ' records'); continue; }
  const g = got[0], want = B.record(r), bad = ['p', 'o', 'y', 'bp', 'm', 'nt'].filter((k) => g[k] !== want[k]), tag = B.tagOf(r.o);
  if (bad.length) off.push(r.w + ' ' + bad.join('/')); else if (tag && !(g.t || []).includes(tag)) off.push(r.w + ' without its origin tag ' + tag);
}
ok(!off.length, 'the page serves each once, with its respelling, origin, rarity, odds, level and misspelling as written' + show(off));

/* 3 — harder is what they are */
const L = new Map(fs.readFileSync(path.join(ROOT, 'tools', 'wordband', 'steps.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => { const v = l.split('\t'); return [v[0], v]; }));
const unread = rows.filter((r) => !L.has(r.w) || !/^\d+$/.test(L.get(r.w)[1])).map((r) => r.w), n = [0, 0, 0, 0, 0, 0, 0];
rows.forEach((r) => { n[SB_BAND.of(r.w)]++; });
ok(!unread.length, 'every one has a grade a reader gave it' + show(unread));
ok(!n[1] && n[3] + n[4] + n[5] + n[6] >= .9 * rows.length, `none is a first word, and they are the harder steps: ${[1, 2, 3, 4, 5, 6].map((s) => 'step ' + s + ' ' + n[s]).join(' · ')}`);

/* 4 — a child meets them */
const thin = [];
for (const age of [8, 10, 12, 15]) for (const lv of ['medium', 'hard', 'champ']) { const w = SB_BAND.win({ age }, lv, 0); let k = 0; for (let s = w.lo; s <= w.hi; s++) k += n[s]; if (k < (lv === 'medium' ? 10 : 400)) thin.push(age + ' ' + lv + ' ' + k); }
ok(!thin.length, 'at every age Medium can ask some of them, and Hard and Champ hundreds' + show(thin));

console.log(fails ? `\n${fails} FAILED` : '\nall good');
process.exit(fails ? 1 : 0);
