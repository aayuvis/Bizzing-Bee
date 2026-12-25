/* QUOTE CREDITS — the name under a quote is the right name, or an honest "we do not know".                @check
   473 of the 5,189 quotes carried a famous name that was wrong, disputed or untraceable, and 100 trivia questions
   asked "Who said …?" about them (owner, 25 Dec 2026: "Correct the crediting"). tools/quotes/credits.json lists each
   one with its old and its new credit; tools/quotes/credit.cjs applies it. What this holds:
     · no quote on the ledger stands under its old credit, and each one stands under its new credit;
     · each reworded question reads as the ledger says, and its answer does not stand in its text;
     · no other question says that somebody "said" or "wrote" a line on the ledger, unless the answer is "False" or the
       person the ledger names;
     · an "Author unknown" line never names a real author in its place, and says who usually gets the credit or
       where the line comes from.
   Proved by breaking: one old credit put back → "stands under its old credit" fails; one "Who said" put back → "reads as
   the ledger says" fails; the last question check caught t25974 (Shakespeare) the day it was written.
   Run: node tests/quote-credits.cjs                                                                              */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['quotes.js', 'quotes-lib.js']) vm.runInContext(read(f), ctx);
const items = []; ctx.SB_TRIVIA = { _add: (lv, a) => a.forEach((x) => items.push(x)) };
for (let i = 1; i <= 5; i++) vm.runInContext(read('trivia-q' + i + '.js'), ctx);
const Q = ctx.SB_QUOTES, L = JSON.parse(read('tools/quotes/credits.json'));
const k = (q, a) => q + '\u0001' + a, have = new Map(Q.map((q) => [k(q.q, q.a), q]));
const show = (a) => a.length + (a.length ? ': ' + a.slice(0, 4).join('; ') : '');

ok(L.quotes.length > 400 && L.trivia.length > 90 && Q.length > 5000, `the ledger and the quotes are read (${L.quotes.length} credits, ${L.trivia.length} questions, ${Q.length} quotes)`);
const old = L.quotes.filter((r) => r.a !== r.was && have.has(k(r.q, r.was))).map((r) => r.was + ' — ' + r.q.slice(0, 40));
ok(!old.length, 'no quote on the ledger stands under its old credit — ' + show(old));
const lost = L.quotes.filter((r) => !r.drop).filter((r) => { const q = have.get(k(r.to || r.q, r.a)); return !q || (q.who || '') !== (r.who || '') || (r.m && q.m !== r.m); }).map((r) => r.a + ' — ' + r.q.slice(0, 40));
ok(!lost.length, 'each one stands under its new credit — ' + show(lost));
const T = new Map(items.map((x) => [x.id, x])), off = L.trivia.filter((r) => { const q = T.get(r.id); return !q || q.q !== r.q || q.f !== r.f; }).map((r) => r.id);
ok(!off.length, 'each reworded question reads as the ledger says — ' + show(off));
const norm = (s) => String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const leak = L.trivia.map((r) => T.get(r.id)).filter((q) => q && !/^(true|false|going)$/i.test(q.c[0]) && (' ' + norm(q.q) + ' ').includes(' ' + norm(q.c[0]) + ' ')).map((q) => q.id);
ok(!leak.length, 'no reworded question holds its own answer — ' + show(leak));   /* "going": the pattern of the Tubman line is the question */
const lead = new Map(L.quotes.filter((r) => !r.drop && r.a !== r.was && norm(r.q).split(' ').length >= 6).map((r) => [norm(r.q).split(' ').slice(0, 8).join(' '), r.a]));
const says = items.filter((x) => x.th === 'quotes' && /\b(said|wrote|advised|joked|warned)\b[^']{0,24}'|^who (said|wrote|advised|joked)/i.test(x.q) && !L.trivia.some((r) => r.id === x.id))
  .filter((x) => { const m = x.q.match(/'(.+)/); const a = m && lead.get(norm(m[1]).split(' ').slice(0, 8).join(' ')); return a && x.c[0] !== a && x.c[0] !== 'False'; }).map((x) => x.id + ' ' + x.q.slice(0, 70));
ok(!says.length, 'no other question says that somebody said a line on the ledger — ' + show(says));
const bare = Q.filter((q) => /^author unknown$/i.test(q.a) && !(q.who || '').trim()).map((q) => q.q.slice(0, 40));
ok(!bare.length, 'an unknown author still says who usually gets the credit, or where the line comes from — ' + show(bare));
console.log(fails ? `\n${fails} FAILED` : '\nall quote credits hold'); process.exit(fails ? 1 : 0);
