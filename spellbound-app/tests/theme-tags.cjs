/* THEME JOURNEYS HOLD WORDS THAT WERE READ, NOT GUESSED (19 Dec 2026).   @check

   Owner: "I went to theme journey and within that human body and medicine and it had words like Eric … and
   analogy in this theme … please check all words and their theme classification". The baked subject tags came
   from a keyword tagger; 44,851 served words were then read against tools/theme-review/GUIDE.md and the verdicts
   are tools/theme-review/ledger.tsv, which tools/theme-tags.cjs writes into the served shards. This holds, in node:
     · the ledger is well formed: every row a word, a definition hash and only subject themes; no row twice;
     · every ledger row still matches a served record (a definition that changed is a word to read again);
     · the served shards say exactly what the ledger says — `theme-tags.cjs --check` is clean — and no served
       record carries a subject tag the ledger has never seen;
     · the faults the owner found stay fixed: "eric", "analogy", "orb", "size" and "tortoise" are not in Human
       Body, and Human Body still has its body words ("tooth", "rib");
     · app3's own themeWords (run from the shipped source): a SUBJECT theme reads the served corpus only, never
       the 130k library (whose tags are the old tagger's), while an origin theme still deepens into it.
   Proved by breaking (a scratch root of symlinks with ONE file replaced, SB_ROOT pointed at it):
     · "body" added to eric's tags in words-data-2.js by hand → 2 fail (the shards differ; the pins);
     · themeWords reading themePool() for every theme again → 2 fail (a library-only word joins Human Body, so
       themeWords' Human Body is not the shards');
     · the ledger row for "tooth" deleted → 1 fails (a served word carries a subject tag nobody read);
     · a ledger row keeping a theme that does not exist ("anatomy") → 2 fail (the ledger is malformed; the shards
       differ from it).
   Run: node tests/theme-tags.cjs                                                                           */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const T = require(path.join(__dirname, '..', 'tools', 'theme-tags.cjs'));
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };

/* 1 — the ledger */
const { L, SUBJ, errs } = T.readLedger(ROOT);
ok(SUBJ.size >= 50, `${SUBJ.size} subject themes (a definition classifier, no origin field, no eponym tag)`);
ok(L.size > 40000 && !errs.length, `the ledger holds ${L.size} read words, well formed${errs.length ? ' — ' + errs.slice(0, 3).join('; ') : ''}`);

/* 2 — the served shards say what the ledger says */
const p = T.plan(ROOT);
ok(!p.changes.length, `the served shards carry exactly the ledger's subject themes (${p.changes.length} records differ${p.changes.length ? ': ' + p.changes.slice(0, 4).map((c) => c.r.w + ' ' + JSON.stringify(c.r.t) + ' → ' + JSON.stringify(c.next)).join('; ') : ''})`);
ok(!p.unreviewed.length, `no served word carries a subject tag the ledger has not read (${p.unreviewed.length}${p.unreviewed.length ? ': ' + p.unreviewed.slice(0, 4).join('; ') : ''})`);
const { recs, live } = T.served(ROOT);
const seen = new Set();
recs.forEach((r, i) => { if (r && r.w && live.has(i)) seen.add(r.w + '\t' + T.dhash(live.get(i))); });
const stale = [...L.keys()].filter((k) => !seen.has(k));
ok(!stale.length, `every ledger row matches a served word and its definition (${stale.length} stale${stale.length ? ': ' + stale.slice(0, 4).map((k) => k.split('\t')[0]).join(', ') : ''})`);

/* the page's corpus: served records, after words-patch, with their tags */
const nsf = [];
recs.forEach((r, i) => { if (r && r.w && live.has(i)) nsf.push(Object.assign({}, r, { d: live.get(i) })); });
const inTheme = (id) => new Set(nsf.filter((r) => (r.t || []).indexOf(id) >= 0).map((r) => r.w));

/* 3 — the owner's faults */
const body = inTheme('body');
const wrong = ['eric', 'analogy', 'orb', 'size', 'tortoise'].filter((w) => body.has(w));
ok(!wrong.length, `Human Body holds none of eric, analogy, orb, size, tortoise${wrong.length ? ' — it holds ' + wrong.join(', ') : ''}`);
ok(body.has('tooth') && body.has('rib') && body.size > 1000, `Human Body keeps its body words (tooth, rib; ${body.size} words)`);

/* 4 — app3's own themeWords: a subject theme never reads the library */
const app3 = fs.readFileSync(path.join(ROOT, 'app3.js'), 'utf8');
const A = app3.indexOf('function themeDefs('), Z = app3.indexOf('function themeKey(', A);
ok(A > 0 && Z > A, 'app3.js carries themeDefs … themeWords');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'themes-data.js'), 'utf8'), ctx);
vm.runInContext('function active(){ return null; }\nfunction bandAllows(){ return true; }\n' + app3.slice(A, Z) + '\n;window.__T={themeWords};', ctx);
const origin = ctx.SB_THEMES.themes.find((t) => t.ore && !t.tag);
const fakeBody = { w: 'zzlibraryonly', d: 'a bone of the human body', t: ['body'] };
const fakeOrigin = { w: 'zzlibraryorigin', d: 'a word', o: origin ? origin.ore.split('|')[0].replace(/[^A-Za-z ]/g, '') : '', t: [] };
ctx.SB_DATA = { nsf };
ctx.SB_FULL = nsf.concat([fakeBody, fakeOrigin]);
const tw = (id) => ctx.__T.themeWords(id).map((r) => r.w);
const bw = tw('body');
ok(bw.length > 1000 && bw.indexOf('zzlibraryonly') < 0, `a subject theme reads the served corpus only, never the library (${bw.length} words; the library-only record ${bw.indexOf('zzlibraryonly') < 0 ? 'stays out' : 'got in'})`);
const ow = origin ? tw(origin.id) : [];
ok(!!origin && ow.indexOf('zzlibraryorigin') >= 0, `an origin theme (${origin && origin.id}) still deepens into the library once it is loaded`);
const app3Body = new Set(bw);
const off = [...body].filter((w) => !app3Body.has(w)).concat(bw.filter((w) => !body.has(w)));
ok(!off.length, `themeWords' Human Body is the shards' Human Body (${off.length} differ${off.length ? ': ' + off.slice(0, 4).join(', ') : ''})`);

console.log(fails ? `theme-tags: ${fails} FAILED` : 'theme-tags: all OK');
process.exit(fails ? 1 : 0);
