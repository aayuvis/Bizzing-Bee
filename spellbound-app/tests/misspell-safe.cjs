/* NO MISSPELLING SHOWS A CHILD AN OBSCENITY, A SEXUAL WORD OR A SLUR (20 Dec 2026, the word audit). @check

   A record's `m` is shown: app3's realMiss prints it under the word ("Often misspelled …"), Spot the Error asks a child
   to find it (gym.js misspell), the Word Doctor files it. kid-safe.js screens the headword and the meaning, never `m`,
   and the live list carried country → an obscenity, pawn and prawns → "porn(s)", spas → "spaz", wonk → "wank", pub →
   "pube", cox → "cocks", kicked → a slur, rapper → "raper" — and the library (every word a lookup shows) 113 more,
   come → "cum" among them. tools/word-review/misspell-fixes.tsv replaced all 122 (word, misspelling) pairs with
   another misspelling, applied by tools/word-review/apply-misspell.cjs. Here, with the screen in
   tools/word-review/miss-screen.cjs:
     1. THE SCREEN ITSELF: cox's "cocks", country's, kicked's and spas's are caught; cockpit's "cockpitt" and puberty's
        "pubertee" (a stem the word already holds) and killometer / gass (whole-word lists are not this list) are not.
     2. EVERY served misspelling passes — the corpus as the page loads it (tools/feed-corpus.cjs).
     3. EVERY misspelling in the library source (words-full.js, words-hard.js) and the vocabulary list
        (nsf-vocab26-data.js) passes. The library's chunks are cut from words-full.js and tests/library-chunks.cjs
        holds them to it byte for byte.
     4. THE LEDGER: every row's replacement is plain lower-case letters (Spot the Error takes only those), is not the
        word (so trickAnal's "+7 for a recorded misspelling", and the curriculum, do not move), passes the screen; and no
        store still carries a row's old misspelling.

   Proved by breaking (20 Dec 2026; each a scratch root of symlinks with ONE file copied and changed, SB_ROOT at it):
     - words-data-2.js: countryman's misspelling put back → 2 fail (served; "no store still carries");
     - words-full.js: pawnshops' misspelling made "pornshop" (no ledger row) → 1 fails (the library);
     - misspell-fixes.tsv: cox's replacement made "cocks" → 1 fails (the ledger); pub's made "pub" → 1 fails;
     - miss-screen.cjs: the "stem the word already holds" condition taken out → 4 fail (the spared check, and
       cockpitt / dickins / racoon / fagotting all over the stores and the ledger);
     - miss-screen.cjs: "cock" taken off CRUDE → 1 fails (the caught check).
       The first run of those two passed: the test read the screen from the checkout, not the tree under test. */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..'), ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : APP;
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const show = (a, n = 5) => (a.length ? ' — ' + a.slice(0, n).join(' | ') + (a.length > n ? ' … (' + a.length + ')' : '') : '');

const { screen } = require(path.join(ROOT, 'tools', 'word-review', 'miss-screen.cjs')).load(ROOT);   /* the screen is under test: read it from the tree */
const { open } = require(path.join(APP, 'tools', 'word-stores.cjs'));
const C = require(path.join(APP, 'tools', 'feed-corpus.cjs')).load(ROOT);

/* 1 — the screen */
const caught = [['cox', 'cocks'], ['country', 'cuntry'], ['kicked', 'kiked'], ['spas', 'spaz'], ['pawns', 'porns'], ['come', 'cum'], ['whop', 'wop']];
const spared = [['cockpit', 'cockpitt'], ['puberty', 'pubertee'], ['kilometer', 'killometer'], ['gas', 'gass'], ['scrap', 'scrapp'], ['dopey', 'dopy']];
ok(caught.every(([w, m]) => screen(w, m)), 'the screen catches a crude misspelling the error brings in' + show(caught.filter(([w, m]) => !screen(w, m)).map((x) => x.join(' → '))));
ok(spared.every(([w, m]) => !screen(w, m)), 'and spares one whose stem the word already holds, or that only a whole-word list would name' + show(spared.filter(([w, m]) => screen(w, m)).map(([w, m]) => w + ' → ' + m + ': ' + screen(w, m))));

/* 2, 3 — every store */
const scan = (recs, where) => { const out = []; for (const r of recs) { if (!r || !r.w || !r.m) continue; const why = screen(r.w, r.m); if (why) out.push(where + ' ' + r.w + ' → "' + r.m + '" (' + why + ')'); } return out; };
const served = scan(C.DATA, 'served');
ok(!served.length, 'no served misspelling shows a child an obscenity, a sexual word or a slur (' + C.DATA.filter((r) => r && r.m).length + ' read)' + show(served));
const arrays = (v) => (Array.isArray(v) ? [v] : v && typeof v === 'object' ? ['nsf', 'words'].filter((k) => Array.isArray(v[k])).map((k) => v[k]) : []);
const stores = {};
for (const f of ['words-full.js', 'words-hard.js', 'nsf-vocab26-data.js']) stores[f] = [].concat(...open(f, ROOT).parts.map((p) => arrays(p.v)).flat());
const lib = [].concat(...Object.entries(stores).map(([f, recs]) => scan(recs, f)));
ok(!lib.length, 'nor any in the library or the vocabulary list (' + Object.values(stores).reduce((n, a) => n + a.filter((r) => r && r.m).length, 0) + ' read)' + show(lib));

/* 4 — the ledger */
const LP = path.join(ROOT, 'tools', 'word-review', 'misspell-fixes.tsv');
const rows = fs.existsSync(LP) ? fs.readFileSync(LP, 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t')) : [];
const lbad = [];
for (const r of rows) {
  const [w, was, now] = r;
  if (r.length !== 4 || !w || !was || !now) { lbad.push('a short row: ' + r.join(' / ')); continue; }
  if (!/^[a-z]+$/.test(now)) lbad.push(w + ' → "' + now + '" is not plain letters');
  if (now.toLowerCase() === w.toLowerCase()) lbad.push(w + ' → its own word');
  const why = screen(w, now); if (why) lbad.push(w + ' → "' + now + '": ' + why);
}
ok(rows.length >= 122 && !lbad.length, 'the ledger\'s ' + rows.length + ' replacements are plain letters, never the word, and pass the screen' + show(lbad));
const olds = new Set(rows.map((r) => r[0] + '\t' + r[1])), still = [];
for (const [where, recs] of [['served', C.DATA]].concat(Object.entries(stores))) for (const r of recs) if (r && r.w && olds.has(r.w + '\t' + r.m)) still.push(where + ' ' + r.w + ' "' + r.m + '"');
ok(!still.length, 'and no store still carries a misspelling the ledger replaced (run node tools/word-review/apply-misspell.cjs)' + show(still));

console.log(fails ? `\n${fails} FAILED` : '\nall good');
process.exit(fails ? 1 : 0);
