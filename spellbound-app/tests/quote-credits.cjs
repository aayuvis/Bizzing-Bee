/* QUOTE CREDITS — the name under a quote is the right name, or an honest "we do not know".                @check
   473 of the 5,189 quotes carried a famous name that was wrong, disputed or untraceable (owner, 25 Dec 2026: "Correct
   the crediting"). tools/quotes/credits.json lists each one with its old and its new credit; tools/quotes/credit.cjs
   applies it. (The "Who said …?" questions about them left with general trivia, the same day.) What this holds:
     · no quote on the ledger stands under its old credit, and each one stands under its new credit;
     · an "Author unknown" line never names a real author in its place, and says who usually gets the credit or
       where the line comes from.
   Proved by breaking: one old credit put back → "stands under its old credit" fails.
   Run: node tests/quote-credits.cjs                                                                              */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['quotes.js', 'quotes-lib.js']) vm.runInContext(read(f), ctx);
const Q = ctx.SB_QUOTES, L = JSON.parse(read('tools/quotes/credits.json'));
const k = (q, a) => q + '\u0001' + a, have = new Map(Q.map((q) => [k(q.q, q.a), q]));
const show = (a) => a.length + (a.length ? ': ' + a.slice(0, 4).join('; ') : '');

ok(L.quotes.length > 400 && Q.length > 5000, `the ledger and the quotes are read (${L.quotes.length} credits, ${Q.length} quotes)`);
const old = L.quotes.filter((r) => r.a !== r.was && have.has(k(r.q, r.was))).map((r) => r.was + ' — ' + r.q.slice(0, 40));
ok(!old.length, 'no quote on the ledger stands under its old credit — ' + show(old));
const lost = L.quotes.filter((r) => !r.drop).filter((r) => { const q = have.get(k(r.to || r.q, r.a)); return !q || (q.who || '') !== (r.who || '') || (r.m && q.m !== r.m); }).map((r) => r.a + ' — ' + r.q.slice(0, 40));
ok(!lost.length, 'each one stands under its new credit — ' + show(lost));
const bare = Q.filter((q) => /^author unknown$/i.test(q.a) && !(q.who || '').trim()).map((q) => q.q.slice(0, 40));
ok(!bare.length, 'an unknown author still says who usually gets the credit, or where the line comes from — ' + show(bare));
console.log(fails ? `\n${fails} FAILED` : '\nall quote credits hold'); process.exit(fails ? 1 : 0);
