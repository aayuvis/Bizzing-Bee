/* A RELEASE COSTS A PHONE WHAT IT CHANGED (25 Dec 2026)   @browser

   Every address carries the one ?v= stamp, so a release that changed one line gave every file a new address, and a phone that had
   the app downloaded all 11.9 MB of it again. The deploy writes files.json (tools/site-tree.cjs: what is in each file) and sw.js
   answers a new address with a copy it has, when that copy's own bytes have the fingerprint the release gives the file. Held here on
   a real http origin that lets nothing be cached by the browser itself, so every file sent twice is seen. Five visits:
     A  a speller opens the app and walks its tabs; the worker holds what was fetched;
     B  a release that changed app3.js and one picture: those two, the page, the worker and the list come over the wire and no other
        file she had; the new app3.js is the one that runs; the new picture is the one kept; what she had and did not ask for on this
        visit is carried across too; the old release's cache is gone;
     C  a release that changed nothing, with one damaged copy in her cache: that file alone is fetched again, whole;
     D  a release whose list is another release's (a server half way through a deploy): the list is not believed, everything is
        fetched, and the changed app3.js is the one that runs. A list may save a download; it can never serve an old file.
   Proved by breaking (one fault each in sw.js, in a scratch root, SB_ROOT; every one watched to fail):
     kin() not comparing the copy's own bytes → B runs the old app3.js · the list's stamp not compared → D runs the old one ·
     carry() only deleting the older caches → B and C send the 8 world pictures again · coreOf() always the worker's own cache → B
     sends 54 files again · kin() never asked → B sends 67 again.
   A red "the new worker is not in charge" (B, C, D) is the app's: sw.js asks to take over more than once, because asked once it was left waiting in 4 runs of 18
     with six of this test at a time on four cores (30 Dec 2026). To prove a change there, run six at a time; one alone never showed it.
   Run: node tests/release-cost.cjs   (~45 s)                                                                                 */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..'), GIT = path.join(__dirname, '..');
const T = require('../tools/site-tree.cjs');
let bad = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) bad++; };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const SRC_STAMP = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/SB_ASSET_V="\?v=([0-9a-z]+)"/)[1];
const PIC = 'app-art/play/gym.webp', OTHER = 'app-art/play/lore.webp', KEPT = 'app-art/map-meadow.webp', HURT = 'icons.js';
const KID = { theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [{ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 50, lists: { journey: { xp: 60 } }, activeList: 'journey', trail: { lap: 1, done: { u1: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } }] };

/* a release: its stamp, the files it changed, and the stamp its list says */
let now = null; const hits = {}, plain = {};
const bytes = (f) => now.over[f] || fs.readFileSync(path.join(ROOT, f));
const listing = () => { const f = {}; for (const n of T.shipped(GIT).filter(T.LISTED)) if (fs.existsSync(path.join(ROOT, n))) f[n] = now.over[n] ? T.print(now.over[n]) : (plain[n] = plain[n] || T.print(fs.readFileSync(path.join(ROOT, n)))); return JSON.stringify({ v: now.says || now.v, f }); };
const release = (v, changed, says) => { const over = {}; if (changed) { over['app3.js'] = Buffer.concat([fs.readFileSync(path.join(ROOT, 'app3.js')), Buffer.from(`\n;window.__rel=${JSON.stringify(v)};`)]); over[PIC] = fs.readFileSync(path.join(ROOT, OTHER)); }
  now = { v, over, says }; now.list = listing(); for (const k in hits) delete hits[k]; };

(async () => {
  const srv = http.createServer((q, r) => { let f = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html', b;
    try { b = f === 'files.json' ? Buffer.from(now.list) : f === 'index.html' ? Buffer.from(fs.readFileSync(path.join(ROOT, f), 'utf8').split('?v=' + SRC_STAMP).join('?v=' + now.v)) : bytes(f); } catch (e) { r.writeHead(404); return r.end(); }
    const h = hits[f] = hits[f] || { n: 0, bytes: 0 }; h.n++; h.bytes += b.length;
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': b.length }); r.end(b); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL_ = `http://127.0.0.1:${srv.address().port}/index.html`;
  const br = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 } });      // one context, a new page a visit: the caches live as long as it does
  await ctx.addInitScript((k) => { try { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify(k)); localStorage.setItem('t_seed', '1'); } } catch (e) {} }, KID);
  const errs = []; let pg = null;
  const until = async (fn, a, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(fn, a).catch(() => 0)) return true; await pg.waitForTimeout(200); } return false; };
  /* one visit: the page, its five tabs, and then the worker of this release in charge with the older caches gone */
  const visit = async (walk) => { if (pg) await pg.close(); pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL_);
    const up = await until(() => typeof state !== 'undefined' && state.screen === 'app' && !!document.querySelector('.sbs-page'), 0, 20000);
    if (walk) for (const t of ['learn', 'review', 'explore', 'me', 'today']) { await pg.evaluate((t) => app.simpleTab(t), t); await pg.waitForTimeout(500); }
    const mine = await until((v) => (((navigator.serviceWorker.controller || {}).scriptURL || '').endsWith('v=' + v)), now.v, 20000);
    const alone = await until(async (v) => { const k = (await caches.keys()).filter((x) => /^bee-core-/.test(x)); return k.length === 1 && k[0] === 'bee-core-' + v; }, now.v, 20000);
    /* what is still on its way (the idle queue) is let in: the count is of whole visits */
    for (let i = 0, last = -1; i < 40; i++) { const n = Object.values(hits).reduce((s, h) => s + h.n, 0); if (n === last) break; last = n; await pg.waitForTimeout(700); }
    return { up, mine, alone, rel: await pg.evaluate(() => window.__rel || '') }; };
  const inCache = (u) => pg.evaluate(async ([v, u]) => { const r = await (await caches.open('bee-core-' + v)).match(new URL(u, location.href).href); if (!r) return ''; const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer())); return [...d.slice(0, 5)].map((n) => n.toString(16).padStart(2, '0')).join(''); }, [now.v, u]);
  const kb = (l) => Math.round(l.reduce((s, f) => s + hits[f].bytes, 0) / 1024);

  /* ---- A ---- */
  release('20990101a'); const a1 = await visit(1); await pg.evaluate((u) => fetch(u).then((r) => r.blob()), KEPT); const a2 = await visit(1);
  const had = new Set(Object.keys(hits)); await pg.waitForTimeout(500);
  const holds = await pg.evaluate(async () => (await (await caches.open((await caches.keys()).find((k) => /^bee-core-/.test(k)))).keys()).map((r) => new URL(r.url).pathname.slice(1)));
  ok(a1.up && a2.up && a2.mine && holds.length > 60 && [PIC, KEPT, 'app3.js'].every((f) => holds.includes(f)), `A: the app is open and the worker holds what was fetched (${holds.length} files)`);

  /* ---- B: two files changed ---- */
  release('20990102a', true); const b1 = await visit(1), MUST = ['index.html', 'sw.js', 'files.json', 'app3.js', PIC];
  const again = Object.keys(hits).filter((f) => holds.includes(f) && !MUST.includes(f) && !/\.mp3$/.test(f));
  ok(b1.up && b1.mine && b1.rel === '20990102a', `B: the release's own app3.js is the one that runs (${b1.rel || 'the old one'})`);
  ok(!again.length && (hits['app3.js'] || { n: 0 }).n === 1, `B: of the ${holds.length} files she had, only what changed came again: ${kb(MUST.filter((f) => hits[f]))} KB of ${kb(Object.keys(hits))} KB sent before compression` + (again.length ? `; sent again: ${again.length} files, ${kb(again)} KB (${again.slice(0, 5).join(', ')})` : ''));
  ok(await inCache(PIC + '?v=' + now.v) === T.print(now.over[PIC]), 'B: the changed picture is the one kept');
  ok(b1.alone && !hits[KEPT] && await inCache(KEPT) === T.print(bytes(KEPT)), 'B: a file she had and did not ask for this time came across, and the old release\'s cache is gone');

  /* ---- C: nothing changed; one copy damaged ---- */
  await pg.evaluate(async ([v, f]) => { const c = await caches.open('bee-core-' + v), u = new URL(f + '?v=' + v, location.href).href; await c.put(u, new Response('window.SB_ICON=function(){return "";};', { headers: { 'Content-Type': 'text/javascript' } })); }, [now.v, HURT]);
  const over = now.over; release('20990103a'); now.over = over; now.list = listing(); const c1 = await visit(1);
  const c2 = Object.keys(hits).filter((f) => holds.includes(f) && !['index.html', 'sw.js', 'files.json'].includes(f) && !/\.mp3$/.test(f));
  ok(c1.up && c2.join() === HURT && await inCache(HURT + '?v=' + now.v) === T.print(bytes(HURT)), `C: a release that changed nothing sends nothing, and a damaged copy is fetched again (${c2.join(', ') || 'nothing'})`);

  /* ---- D: a list that is another release's ---- */
  release('20990104a', true, '20990103a'); now.list = (() => { const o = JSON.parse(now.list); o.f['app3.js'] = T.print(over['app3.js']); return JSON.stringify(o); })(); const d1 = await visit(0);
  ok(d1.up && d1.rel === '20990104a' && hits['app3.js'].n >= 1 && (hits['saga2.css'] || { n: 0 }).n >= 1, `D: a list that is not this release's is not believed: everything is fetched, and the new app3.js runs (${d1.rel || 'none'})`);
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await br.close(); srv.close();
  console.log(bad ? `\n${bad} FAILED` : '\na release costs what it changed'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e.stack || e)); process.exit(1); });
