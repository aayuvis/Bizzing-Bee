/* A TAP IS NEVER LOST TO A REDRAW NOBODY ASKED FOR, in Chromium.                                @check
   render() makes every button new. A file landing (boot-lazy softRender) or a note leaving (app3 scheduleToast) between finger down
   and finger up replaced the button under the finger, and the browser threw the click away: in the first seconds of a visit a tap
   could do nothing (found 25 Dec 2026, when family-switch lost a button in a full run). SB_PRESSED holds those two until the click is handled.
     1. A real file lands while the mouse is down on a tab: the page is not redrawn under it, the click works, and the redraw comes after.
     2. The same while a note's time runs out.
     3. A press that never ends does not stop the page: the redraw comes once 1.2 s are up (with the file's own landing, under 3 s).
     4. A press that becomes a scroll (pointercancel) lets it through at once.
   Proved by breaking (one file each in a scratch root): softRender not asking SB_PRESSED → 1 fails; scheduleToast not asking → 2 fails;
   no 1.2 s limit → 3 fails; no pointercancel → 4 fails.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/press-kept.cjs */
'use strict';
const { chromium } = require('playwright'), path = require('path'), { booted, until } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 12, lists: { journey: { xp: 30 } }, activeList: 'journey', unlockedThemes: ['spellbound'] };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined }), errs = [];
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
  await ctx.addInitScript((k) => { try { if (localStorage.getItem('t_seed')) return; localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] })); localStorage.setItem('t_seed', '1'); } catch (e) {} }, KID);
  const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto('file://' + ROOT + '/index.html'); await booted(pg);
  await until(pg, () => !!document.querySelector('.sbs-tab'), null, 20000);
  /* small files with nothing to wait for: they land while the finger is down. The list once began with 'buzz' and 'kudos', names boot-lazy no
     longer knew: need() calls back at once for those and redraws nothing, so check 1 passed with no file landing (26 Dec 2026). A name it does not know throws. */
  const SOFT = ['etymSrc', 'avatarArt', 'scrTools', 'adv', 'scrTeach', 'scrHw', 'circuitCases'];
  const tab = (t) => pg.locator('.sbs-tab[data-arg="' + t + '"]:visible').first();
  /* the mouse goes down on a tab; `S.e` is the very button, S.gone() says it was replaced */
  const down = async (t) => { const r = await tab(t).boundingBox(); await pg.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await pg.mouse.down();
    await pg.evaluate(() => { window.__e = [...document.querySelectorAll('.sbs-tab')].filter((e) => e.offsetParent); window.__gone = () => !window.__e[0].isConnected; }); };
  /* a file nobody waits for lands, and what it draws is new (a redraw with nothing new is skipped: scroll-steady) */
  const land = () => pg.evaluate((L) => { const odd = L.find((x) => !SB_LAZY.reg[x]); if (odd) throw new Error('boot-lazy has no file ' + odd); const g = L.find((x) => !SB_LAZY.ready(x)); if (!g) return ''; active().name = 'A' + (window.__n = (window.__n || 0) + 1); window.__in = 0; SB_LAZY.need(g, () => { window.__in = 1; }); return g; }, SOFT);
  const gone = () => pg.evaluate(() => window.__gone());

  await pg.waitForTimeout(600); await down('me'); const g1 = await land(); const in1 = await until(pg, () => window.__in === 1, null, 15000); await pg.waitForTimeout(350); const kept = !(await gone());
  await pg.mouse.up(); await until(pg, () => state.sTab === 'me', null, 1500);
  ok(g1 && in1 && kept && await pg.evaluate(() => state.sTab === 'me'), `a file (${g1}) landing under a pressed button does not replace it, and the click opens Me`);

  await pg.evaluate(() => { state.toast = 'Saved'; scheduleToast(250); render(); }); await down('learn'); await pg.waitForTimeout(500); const kept2 = await pg.evaluate(() => state.toast === 'Saved' && !window.__gone());
  await pg.mouse.up(); await until(pg, () => state.sTab === 'learn', null, 1500);
  ok(kept2 && await pg.evaluate(() => state.sTab === 'learn'), 'a note whose time runs out under a pressed button waits, and the click opens Learn');
  ok(await until(pg, () => !state.toast, null, 1500), 'and the note leaves right after');

  await pg.evaluate(() => app.simpleTab('today'));   /* the greeting shows the name `land` changes, so there is something new to draw */
  await down('me'); const t0 = Date.now(), g3 = await land(); const back = await until(pg, () => window.__in === 1 && window.__gone(), null, 6000), ms = Date.now() - t0; await pg.mouse.up();
  ok(g3 && back && ms < 3000, `a press that never ends does not stop the page (${g3} drawn after ${ms} ms)`);

  await pg.waitForTimeout(500); await down('learn'); const g4 = await land(); await until(pg, () => window.__in === 1, null, 15000);
  const quick = await pg.evaluate(() => { window.dispatchEvent(new PointerEvent('pointercancel')); return !SB_PRESSED(); }); await pg.mouse.up();
  ok(g4 && quick, 'a press that turns into a scroll lets the redraw through at once');
  ok(await until(pg, () => window.__gone(), null, 3000), 'and the page is drawn with what landed');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nevery tap counts while the page loads'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
