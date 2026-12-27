/* THE READER'S PICTURES SHIP WITH THE APP — @check  (stamp 20261225c)

   The covers, chapter openers, poem plates and dividers of the in-app reader used to stream from the books repo's own
   GitHub Pages site. That repo holds the printed books and goes private, and a private repo's site goes off. They are in
   reader-art/ now (tools/art/reader-art.py). A picture that is not there hides itself or falls back to a world banner, so a
   lost one makes no noise anywhere. This walks EVERY page of EVERY volume and holds:
     1. every picture a page asks for is a file in reader-art/ (nothing is asked for in vain);
     2. every file there is asked for by some page (no dead weight on a site with a 250 MB line);
     3. they are WebP, none over 180 KB, and the folder is a ratchet: lower it, never raise it;
     4. the whole shelf, a chapter, a poem and a notes page really paint, and no picture comes from another host.
   Run: node tests/reader-art.cjs                                                                              */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { serve } = require('./lib/serve.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const KB = 1024, MB = 1024 * 1024, CEIL = { one: 180 * KB, folder: 21.8 * MB };
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const some = (a) => (a.length ? ' — ' + a.slice(0, 6).join(' · ') + (a.length > 6 ? ` … (${a.length})` : '') : '');
(async () => {
  const have = fs.readdirSync(path.join(ROOT, 'reader-art')), size = have.map((f) => fs.statSync(path.join(ROOT, 'reader-art', f)).size);
  const srv = await serve(ROOT);
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p)) });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const away = [];
  await ctx.route('**/*', (rt) => { const u = new URL(rt.request().url()); if (/^https?:$/.test(u.protocol) && u.port !== String(srv.port)) { if (rt.request().resourceType() === 'image') away.push(u.href); return rt.abort(); } return rt.continue(); });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(`http://localhost:${srv.port}/index.html`); await pg.waitForFunction(() => typeof state === 'object' && typeof app === 'object' && !!app.openBook, null, { timeout: 30000 });
  const r = await pg.evaluate(async () => {
    const W = (ms) => new Promise((z) => setTimeout(z, ms)); const until = async (f) => { for (let i = 0; i < 150 && !f(); i++) await W(200); return !!f(); };
    state.children = [{ name: 'R', avatar: 'bee', coins: 0, pow: {}, age: 11, lists: { default: { xp: 10 } }, activeList: 'default', missed: [], unlockedThemes: ['spellbound'], unlockedConcepts: {}, unlockedLists: {},
      questPath: 'journey', trail: { lap: 1, done: {}, chk: {}, seen: {}, elap: 1, edone: {}, echk: {} } }];
    state.activeIdx = 0; state.screen = 'app'; state.devUnlock = true; app.openBook('book-01');
    await until(() => window.SB_READER && state.nav === 'reader' && window.SB_POEMS && window.SB_ULTRA && window.SB_EPONYMS && window.SB_FIG && window.SB_CHAMPION);
    /* every page of every volume, drawn off the screen: which pictures does it name? */
    const asked = {}, vols = Object.keys(SB_READER.vols); let pages = 0, thin = [];
    const box = new DOMParser(); const imgs = (h, at) => { const d = box.parseFromString(h, 'text/html'); d.querySelectorAll('img').forEach((i) => { const s = i.getAttribute('src'); if (!/^app-art\//.test(s) && !/^avatars\//.test(s) && !/^data:/.test(s)) (asked[s] = asked[s] || at); }); return d; };
    const keep = [state.readerBook, state.readerCh, state.readerPg];
    for (const s of vols) { state.readerBook = s; state.readerCh = null; state.readerPg = 0; const n = imgs(SB_READER.view(), s).querySelectorAll('[data-act="readerCh"]').length; if (!n && s !== 'book-quiz') thin.push(s);
      for (let c = 0; c < n; c++) { state.readerCh = c; for (let p = 0, of = 1; p < of && p < 500; p++) { state.readerPg = p; const d = imgs(SB_READER.view(), s + ' ch ' + (c + 1) + ' p ' + (p + 1)); of = +((d.body.textContent.match(/page \d+ of (\d+)/) || [])[1] || 1); pages++; } } }
    [state.readerBook, state.readerCh, state.readerPg] = keep;
    /* and on the screen: do they paint? */
    const paint = async (sel) => { const L = [...document.querySelectorAll(sel)]; L.forEach((i) => { i.loading = 'eager'; }); await until(() => L.every((i) => i.complete)); return { n: L.length, bad: L.filter((i) => !i.naturalWidth || i.style.display === 'none' || !/reader-art\//.test(i.currentSrc)).map((i) => i.getAttribute('src')) }; };
    const shown = {}; app.openBooks(); await W(300); shown.shelf = await paint('.rd-cv img');
    app.readerOpen('book-03'); app.readerCh(0); await W(250); shown.opener = await paint('.coach-card img[src*="reader-art"]');
    app.readerOpen('book-lines'); app.readerCh(0); await W(150); app.readerPg('next'); await W(250); shown.poem = await paint('.coach-card img[src*="reader-art"]');
    app.readerPg(999); await W(250); shown.notes = await paint('.coach-card img[src*="reader-art"]');
    return { asked, pages, thin, vols: vols.length, shown };
  });
  await b.close(); await srv.close();
  const names = Object.keys(r.asked), files = new Set(have.map((f) => 'reader-art/' + f));
  ok(r.pages > 1000 && !r.thin.length, `walked ${r.pages} pages of ${r.vols} volumes` + some(r.thin));
  ok(names.length > 380 && names.every((s) => files.has(s)), `each of the ${names.length} pictures the pages ask for is in reader-art/` + some(names.filter((s) => !files.has(s)).map((s) => s + ' (' + r.asked[s] + ')')));
  ok([...files].every((f) => r.asked[f]), `each of the ${have.length} files there is asked for by a page` + some([...files].filter((f) => !r.asked[f])));
  ok(have.every((f) => /\.webp$/.test(f)) && size.every((s) => s <= CEIL.one), `all WebP, none over ${CEIL.one / KB} KB (heaviest ${(Math.max(...size) / KB).toFixed(0)} KB)`);
  const tot = size.reduce((a, s) => a + s, 0); ok(tot <= CEIL.folder, `reader-art/ is ${(tot / MB).toFixed(2)} MB — ceiling ${(CEIL.folder / MB).toFixed(1)} MB`);
  for (const [k, n] of [['shelf', 22], ['opener', 1], ['poem', 1], ['notes', 1]]) ok(r.shown[k].n === n && !r.shown[k].bad.length, `${k}: ${r.shown[k].n} picture${n > 1 ? 's' : ''} painted on the screen` + some(r.shown[k].bad));
  ok(!away.length, 'no picture was asked for from another host' + some(away));
  ok(!errs.length, 'no page error' + some(errs));
  console.log(fails ? `\n${fails} FAILED` : '\nthe reader has all its pictures, and they are its own'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
