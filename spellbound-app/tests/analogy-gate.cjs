/* THE ANALOGY GATE (owner, 10 Oct 2026; released the same day). @check

   "Until all analogy content is reviewed and authored, please keep it out" — then released. One line decides:
   window.SB_ANL_RELEASED (app3.js). Open, every child has the Analogy Atlas, Mock Analogy Bee and the Link Finder; shut,
   only a device in tester mode has them, and tester mode is behind the grown-up PIN. On the five tabs (25 Dec 2026):
     THE RELEASE (node, tests/lib/analogy-release.cjs — also tests/analogy-release.cjs in the data gate): while the line is
       true, every item in analogy-data.js must carry three passes in analogy-review/analogy-review.json;
     OPEN: the three tiles are on Explore, and a tap on each opens it, at its own address;
     SHUT (the line turned off in the page): no tile, no search place, no typed address, no opener and no setNav reaches an
       analogy screen — each lands on a tab — and not one analogy file is fetched; opened cold, the same;
     TESTER MODE: ?tester=1 asks for the PIN (cancelled or wrong, nothing changes; right, the address asked for opens and the
       query leaves the address bar); switched off in Settings or by ?tester=0 it is gone again.
   Proved by breaking (10 Oct 2026, each run recorded): `window.SB_ANL_RELEASED=true;` with an empty ledger → the release
   check fails naming all 1,592 items; family-shell.js's askTester switching tester mode on without pinGate → the PIN checks
   fail; playCardShown showing Mock Analogy Bee to everyone → the tile, the stale tap and the search place fail.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/analogy-gate.cjs                                         */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const W = require('./lib/wait.cjs');
const R = require('./lib/analogy-release.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const URL = 'file://' + ROOT + '/index.html';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 0, lists: { journey: { xp: 30 } }, activeList: 'journey', missed: [],
  trail: { lap: 1, done: { u1: { 1: 90 } }, chk: {}, seen: {}, st: { 'u1:1': { l: 1, w: 1, p: 90 } }, elap: 1, edone: {}, echk: {} } };
const NAVS = ['analogy', 'anlbee', 'anltool'];
/* o.shut turns the release line off as app3.js runs, so the gate is the app's own from the first paint */
async function open(b, o) {
  o = o || {};
  const ctx = await b.newContext(o.phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
  if (o.shut) await ctx.addInitScript(() => Object.defineProperty(window, 'SB_ANL_RELEASED', { get: () => false, set: () => {}, configurable: true }));
  await ctx.addInitScript(([k, t]) => { if (!localStorage.getItem('t_seed')) {
    localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] }));
    if (t) localStorage.setItem('sb_tester', '1'); localStorage.setItem('t_seed', '1'); } }, [KID, !!o.tester]);
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(URL + (o.q || '') + (o.hash || '')); await W.booted(pg);
  await W.until(pg, () => state.screen === 'app' && !!document.querySelector('.sbs'), null, 30000);
  return { ctx, pg, errs };
}
const seen = (pg) => pg.evaluate((N) => ({ nav: state.nav, tab: state.sTab, h: location.hash, search: location.search, anl: N.includes(state.nav), screen: !!document.querySelector('.anl-page,.anl-board,.anl-field,.anl-tbox,.anl-stepper'),
  data: !!window.SB_ANALOGY, pin: !!document.querySelector('[data-pin-dlg]'), tester: !!state.tester, stored: SB_STORE.get('tester') }), NAVS);
const tiles = async (pg) => { await pg.evaluate(() => app.openSimple('explore')); await W.until(pg, () => state.sTab === 'explore' && document.querySelectorAll('.sbs-tile').length > 8, null, 20000); await W.frames(pg, 3);
  return pg.evaluate(() => [...document.querySelectorAll('.sbs-tile')].map((t) => t.textContent.trim()).filter((t) => /analog|link finder/i.test(t)).sort()); };
async function typed(pg, hash) { await pg.evaluate((h) => { location.hash = h; }, hash);
  await W.until(pg, ([h, N]) => location.hash !== h || N.includes(state.nav), [hash, NAVS], 8000).catch(() => {}); await W.frames(pg, 3); await pg.waitForTimeout(200); return seen(pg); }
const pin = async (pg, digits) => { await W.until(pg, () => !!document.querySelector('[data-pin-dlg]'), null, 15000).catch(() => {}); for (const d of digits) await pg.keyboard.press(d); await W.frames(pg, 4); };

(async () => {
  /* ---- THE RELEASE: the node half (the same rule the data gate runs) ---- */
  const rel = R.check(ROOT), released = rel.flag.value === true;
  ok(rel.flag.sites.length === 1 && (rel.flag.value === true || rel.flag.value === false), `the release is one line, SB_ANL_RELEASED=${rel.flag.value} (${rel.flag.sites.join(', ')})`);
  ok(!rel.bad.length, released ? `released: all ${rel.total} items carry three passes${rel.bad.length ? ` — ${rel.bad.length} do not` : ''}` : `gated: no analogy item reaches a child without tester mode (${rel.total} items)`);

  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const errs = [];
  const walk = async (o, f) => { const { ctx, pg, errs: e } = await open(b, o); try { await f(pg); } catch (x) { ok(false, 'the walk ran to its end — ' + (x && x.message)); } errs.push(...e); await ctx.close(); };
  let WANT = null;

  /* ================= OPEN ================= */
  const doors = async (pg, who, press) => { WANT = await tiles(pg);
    ok(WANT.length >= 2 && WANT.some((t) => /Mock Analogy/i.test(t)) && WANT.some((t) => /^Analogies/i.test(t)), `${who}: Explore carries ${WANT.join(' and ')}`);
    for (const [name, nav, sel, h] of [['Analogies', 'analogy', '.anl-board .anl-stop', /^#\/analogies/], ['Mock Analogy Bee', 'anlbee', '.anl-field', /^#\/anlbee/]]) {
      await tiles(pg); await pg.locator('.sbs-tile', { hasText: name }).first()[press]();
      await W.until(pg, ([n, s]) => state.nav === n && !!document.querySelector(s), [nav, sel], 30000).catch(() => {}); const S = await seen(pg);
      ok(S.nav === nav && S.screen && h.test(S.h), `${who}: a tap on ${name} opens it (${S.nav}, ${S.h})`); } };
  if (released) for (const phone of [true, false]) await walk({ phone }, async (pg) => { await doors(pg, phone ? 'a child, phone' : 'a child, desk', phone ? 'tap' : 'click');
    if (phone) return;
    let S = await typed(pg, '#/analogies/clock'); await W.until(pg, () => !!document.querySelector('.anl-btn[data-arg="clockgo"]'), null, 10000).catch(() => {});
    ok(S.nav === 'analogy' && await pg.evaluate(() => !!document.querySelector('.anl-btn[data-arg="clockgo"]')), 'typed #/analogies/clock opens Against the Clock');
    await typed(pg, '#/links/big'); await W.until(pg, () => state.anlTool && state.anlTool.w === 'big', null, 10000).catch(() => {});
    ok(await pg.evaluate(() => state.nav === 'anltool' && !!state.anlTool && state.anlTool.w === 'big'), 'typed #/links/big opens the Link Finder on "big"'); });

  /* ================= SHUT ================= */
  await walk({ shut: true, phone: true }, async (pg) => { const t = await tiles(pg);
    ok(!t.length, `shut: Explore draws no analogy tile (${t.join(', ') || 'none'})`);
    const places = await pg.evaluate(() => placeIndex().map((p) => p.t)); ok(places.length > 20 && !places.some((x) => /analog|link finder/i.test(x)), `shut: search offers no analogy place (${places.length} places)`);
    const bad = [], A = ['#/analogies', '#/analogies/ponds', '#/analogies/ponds-same/learn', '#/analogies/clock', '#/anlbee', '#/links', '#/links/big', '#/links/link/same', '#/analogy', '#/anltool'];
    for (const h of A) { const S = await typed(pg, h); if (S.anl || S.screen || S.nav !== 'simple') bad.push(`${h} → ${S.nav} ${S.h}`); }
    const calls = ['app.openAnalogies("clock")', 'app.openAnlBee()', 'app.openAnlTool("big")', 'app.playCard("mockAnalogy")', ...NAVS.map((n) => `app.setNav("${n}")`)];
    for (const c of calls) { await pg.evaluate((c) => { (0, eval)(c); }, c); await W.frames(pg, 3); const S = await seen(pg); if (S.anl || S.screen || S.nav !== 'simple') bad.push(c + ' → ' + S.nav); }
    ok(!bad.length, `shut: ${A.length} typed addresses and ${calls.length} openers all land on a tab` + (bad.length ? ': ' + bad.join(' | ') : ''));
    ok(!(await seen(pg)).data, 'shut: and not one analogy file was fetched'); });
  for (const h of ['#/anlbee', '#/links/big']) await walk({ shut: true, hash: h }, async (pg) => { await pg.waitForTimeout(600); const S = await seen(pg);
    ok(!S.anl && !S.screen && !S.data && S.nav === 'simple', `shut: ${h} opened cold lands on ${S.tab || 'today'} (${S.h}), no analogy screen`); });

  /* ================= TESTER MODE, with the line shut: the PIN is the only way in ================= */
  await walk({ shut: true, q: '?tester=1', hash: '#/anlbee' }, async (pg) => { await W.until(pg, () => !!document.querySelector('[data-pin-dlg]'), null, 15000).catch(() => {});
    let S = await seen(pg); ok(S.pin && !S.anl && !S.screen, `?tester=1#/anlbee as a child: the grown-up PIN, not the bee (${S.nav}, PIN ${S.pin})`);
    ok(!/tester=/.test(S.search), `the query leaves the address bar (${S.search || 'none'})`);
    await pg.keyboard.press('Escape'); await W.frames(pg, 3); S = await seen(pg);
    ok(!S.pin && !S.tester && S.stored !== '1' && !S.anl && !(await tiles(pg)).length, 'cancelled: no tester mode, no tile, no bee'); });
  await walk({ shut: true, q: '?tester=1' }, async (pg) => { await pin(pg, '9999'); const S = await seen(pg);
    ok(!S.tester && S.stored !== '1' && !(await tiles(pg)).length, 'a wrong PIN: tester mode stays off'); });
  await walk({ shut: true, q: '?tester=1', hash: '#/anlbee' }, async (pg) => { await pin(pg, '1234'); await W.until(pg, () => state.nav === 'anlbee' && !!document.querySelector('.anl-field'), null, 30000).catch(() => {});
    let S = await seen(pg); ok(S.tester && S.stored === '1' && S.nav === 'anlbee' && S.screen && !/tester=/.test(S.search), `the right PIN: tester mode on (kept on the device), and the address asked for opens (${S.h})`);
    const t = await tiles(pg); ok(t.length >= 2 && (!WANT || t.join() === WANT.join()), `and Explore has the tiles (${t.join(', ')})`);
    await pg.evaluate(() => app.toggleTester()); await W.frames(pg, 3); S = await seen(pg);
    ok(!S.tester && S.stored === '0' && !(await tiles(pg)).length, 'switched off in Settings: tester mode and the tiles go');
    S = await typed(pg, '#/anlbee'); ok(!S.anl && !S.screen, `and #/anlbee lands on a tab again (${S.nav})`); });
  await walk({ shut: true, tester: true, q: '?tester=0' }, async (pg) => { await W.until(pg, () => !state.tester, null, 10000).catch(() => {}); const S = await seen(pg);
    ok(!S.tester && S.stored === '0' && !(await tiles(pg)).length && !/tester=/.test(S.search), '?tester=0 switches tester mode off, no PIN needed'); });

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
