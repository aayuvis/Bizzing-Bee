/* credit.cjs — puts the right name under the quotes, and rewords the trivia questions that said "X said".
   The ledger is tools/quotes/credits.json. A quote is matched by its exact words AND its old credit, so the same line
   under another name is left alone. quotes-lib.js is one JSON array and is rewritten as such; quotes.js is written by
   hand, so only the a:"…" and who:"…" of an entry change (or the entry is cut). The trivia goes through word-stores'
   openTrivia, which keeps the shards, trivia-all.json and byLevel in step. A second run changes nothing.
   Run: node tools/quotes/credit.cjs   (tests/quote-credits.cjs holds the result) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { openTrivia, APP } = require('../word-stores.cjs');
const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'credits.json'), 'utf8'));
const key = (q, a) => q + '\u0001' + a, M = new Map(L.quotes.map((r) => [key(r.q, r.was), r]));
if (M.size !== L.quotes.length) throw new Error('credits.json: a quote is listed twice');
const file = (f) => path.join(APP, f), read = (f) => fs.readFileSync(file(f), 'utf8');
const load = (t) => { const c = {}; c.window = c; vm.runInNewContext(t, c); return JSON.parse(JSON.stringify(c.SB_QUOTES)); };
let hits = 0;
const fix = (q) => { const r = M.get(key(q.q, q.a)); if (!r) return q; if (r.drop) { hits++; return null; }
  const o = Object.assign({}, q, { a: r.a }); if (r.to) o.q = r.to; if (r.m) o.m = r.m; if (r.who) o.who = r.who; else delete o.who;
  if (JSON.stringify(o) !== JSON.stringify(q)) hits++; return o; };

/* quotes-lib.js: concat(<JSON>) */
{ const t = read('quotes-lib.js'), a = t.indexOf('[{'), z = t.lastIndexOf(']'), arr = JSON.parse(t.slice(a, z + 1));
  if (JSON.stringify(arr) !== t.slice(a, z + 1)) throw new Error('quotes-lib.js does not round-trip');
  const out = JSON.stringify(arr.map(fix).filter(Boolean));
  if (out !== t.slice(a, z + 1)) fs.writeFileSync(file('quotes-lib.js'), t.slice(0, a) + out + t.slice(z + 1)); }

/* quotes.js: an entry starts at the margin with {q: or {c: and runs to the next one */
{ const t = read('quotes.js'), was = load(t), J = JSON.stringify, parts = t.split(/^(?= {2}\{[qc]:)/m), head = parts.shift();
  if (parts.length !== was.length) throw new Error('quotes.js: ' + parts.length + ' entries for ' + was.length + ' quotes');
  const out = head + parts.map((e, i) => { const r = M.get(key(was[i].q, was[i].a)); if (!r) return e;
    const old = 'a:' + J(was[i].a), who = 'who:' + J(was[i].who);
    if (r.drop || r.to || r.m || !e.includes(old) || !e.includes(who)) throw new Error('quotes.js: change this entry by hand: ' + was[i].q);
    return e.replace(old, () => 'a:' + J(r.a)).replace(who, () => 'who:' + J(r.who)); }).join('');
  if (J(load(out)) !== J(was.map(fix))) throw new Error('quotes.js: the edit changed something else');
  if (out !== t) fs.writeFileSync(file('quotes.js'), out); }
console.log('quotes: ' + hits + ' credits set');

const T = openTrivia(); let n = 0;
for (const r of L.trivia) if (!T.edit(r.id, (q) => { if (q.q !== r.q || q.f !== r.f) { q.q = r.q; q.f = r.f; n++; } })) throw new Error('trivia: no question ' + r.id);
console.log('trivia: ' + n + ' copies reworded, ' + T.save() + ' files written');
