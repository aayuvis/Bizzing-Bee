/* focus-keep.cjs — a background redraw keeps the keyboard focus; a redraw the child caused does not (app3 render,
   "A BACKGROUND REDRAW KEEPS THE FOCUS", 14 Oct 2026).

   Why: render() rebuilds #root, so every button is new after a redraw. A file landing in the first seconds (boot-lazy's
   softRender) took a keyboard user's focus off the button they were on and dropped it on <body> — their Enter landed
   nowhere (kudos' desktop walk caught it in full runs 6 and 8). A redraw marked SB_RENDER_SOFT now puts the focus back
   on the same control (the nth [data-act] with the same data-act and data-arg). A redraw the child CAUSED is left as it
   was: a button keeping the focus after its own click would act twice on the drills' global Enter.

   1. Focus Today's Continue, land a real lazy file: the soft redraw happens, and the focus is on the same control after it.
   2. Enter on it then does what the control does (the keyboard user is not lost).
   3. A redraw the child caused (render() with no soft mark) does not put the focus back.
   4. Restoring never scrolls the page (focus({preventScroll:true})).

   5. THE REDRAW A SCREEN ASKS FOR WHEN ITS FILE LANDS (`lazyNeed(file, render)`) is the same kind (29 Dec 2026): my-lists failed one full run in many because the second
      word file landed on a list's last card, the plain render() dropped the focus, and Enter did nothing. The file is held back here until that very card.
   6. On that card Enter is the button though the focus was lost (a redraw the child caused); held down, it does not run on into the test. A finger that is down holds the redraw.

   Proved by breaking (29 Dec 2026): `if(cb===render) cb=landed` gone → 5 and the finger fail; `landed` without SB_PRESSED → the finger fails; the swipe cards' Enter on the
     last card gone → 6 fails; without its `!e.repeat` → "held down" fails.
   Proved by breaking (14 Oct 2026, scratch roots of symlinks with ONE file replaced, FK_ROOT=…):
     app3 without the restore                          → 1 and 2 fail
     the restore on every redraw (soft mark ignored)   → 3 fails
     boot-lazy not marking its redraw                  → 1 and 2 fail
   Run: node tests/focus-keep.cjs                                                                               */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { booted, until } = require('./lib/wait.cjs'); const { serve } = require('./lib/serve.cjs');
const ROOT = process.env.FK_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const SEED = { theme: 'spellbound', mode: 'light', premium: false, activeIdx: 0, pin: '1234',
  children: [{ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'fox', theme: 'spellbound', coins: 12, lists: {}, unlockedThemes: ['spellbound'] }] };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p)) });
  const errs = [];
  {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('t_fk')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_fk', '1'); } } catch (e) {} }, SEED);
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + ROOT + '/index.html'); await booted(pg);
  const NAV = 'simple', ACT = 'simpleGo', SEL = `.sb-content [data-act="${ACT}"]`;
  await until(pg, ([n, q]) => state.screen === 'app' && state.nav === n && !!document.querySelector(q), [NAV, SEL], 20000);
  /* count redraws, and which were soft */
  await pg.evaluate(() => { const r0 = window.render; window.__soft = 0; window.__hard = 0;
    window.render = function () { if (window.SB_RENDER_SOFT) window.__soft++; else window.__hard++; return r0.apply(this, arguments); }; });
  const on = () => pg.evaluate((q) => { const a = document.activeElement; return { act: a && a.getAttribute && a.getAttribute('data-act'), body: a === document.body, same: a === document.querySelector(q) }; }, SEL);

  /* 1. a real file landing while the focus is on Continue */
  const group = await pg.evaluate(() => ['etymSrc', 'avatarArt', 'scrTools', 'adv', 'scrTeach'].find(g => SB_LAZY.reg[g] && !SB_LAZY.ready(g)) || 'none left');
  await pg.focus(SEL);
  const y0 = await pg.evaluate(() => window.scrollY);
  const soft0 = await pg.evaluate(() => window.__soft);
  /* a soft redraw whose HTML is what is drawn already is skipped (tests/scroll-steady.cjs): the name on the page changes as the file lands, so this one draws */
  await pg.evaluate((g) => { active().name = 'Ahana B'; const main = document.querySelector('.sb-content'); window.__main = main; window.__landed = 0; SB_LAZY.need(g, () => { window.__landed = 1; }); }, group);
  const redrew = await until(pg, (s0) => window.__landed && window.__soft > s0, soft0, 30000);
  await pg.waitForTimeout(100);
  const after = await on();
  const drawn = await pg.evaluate(() => window.__main !== document.querySelector('.sb-content'));
  ok(redrew && drawn && after.act === ACT && after.same, `a file landing (${group}) redraws Today softly, and the focus is still on Continue (${JSON.stringify(after)})`);
  /* 4. and the page did not move */
  ok(await pg.evaluate((y) => window.scrollY === y, y0), 'putting the focus back does not scroll the page');
  /* 2. Enter then does what Continue does */
  const nav0 = await pg.evaluate(() => state.nav);
  await pg.keyboard.press('Enter');
  const moved = await until(pg, (n) => state.nav !== n, nav0, 15000);
  ok(moved, `Enter on it then does what the control does (nav ${nav0} → ${await pg.evaluate(() => state.nav)})`);

  /* 3. a redraw the child caused does not put the focus back */
  await pg.evaluate(() => { app.setNav('home'); });
  await until(pg, (q) => !!document.querySelector(q), SEL, 15000);
  await pg.focus(SEL);
  await pg.evaluate(() => { window.SB_RENDER_SOFT = 0; render(); });
  const hard = await on();
  ok(hard.body && !hard.same, `a redraw the child caused leaves the focus where render() leaves it (on <body>: ${hard.body})`);

  await ctx.close(); }

  /* 5 and 6. the last card of a list, with the second word file landing on it */
  { const srv = await serve(ROOT), ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }); let go; const gate = new Promise((r) => { go = r; });
    const S2 = JSON.parse(JSON.stringify(SEED)); S2.children[0].builtLists = { o1: { label: 'Keys', ws: ['cat', 'lantern'], own: 1, at: 1 } }; S2.children[0].lists = { default: { xp: 30 } };
    await ctx.addInitScript((s) => { try { if (!localStorage.getItem('t_fk')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_fk', '1'); } } catch (e) {} }, S2);
    await ctx.route(/words-data-2\.js/, async (r) => { await gate; await r.continue(); });
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(srv.url + 'index.html'); await booted(pg); await pg.evaluate(() => app.openMyLists('o1'));
    const onNext = () => pg.evaluate(() => !!document.querySelector('.sw-fin') && document.activeElement === document.querySelector('.sw-fin .sw-next')), opened = (ms) => until(pg, () => state.nav === 'walk' && !state.wkCards && !!document.querySelector('.wk-card'), null, ms || 8000);
    const last = async () => { await until(pg, () => !!document.querySelector('[data-act="mlCards"]'), null, 20000); await pg.evaluate(() => { const c = active(); delete c.lwalk; delete c.builtLists.o1.p; delete c.builtLists.o1.w; app.openMyLists('o1'); });
      await until(pg, () => !!document.querySelector('[data-act="mlCards"]')); await pg.evaluate(() => document.querySelector('[data-act="mlCards"]').click()); await until(pg, () => !!document.querySelector('.sw-own .sw-top'), null, 20000);
      for (let i = 0; i < 2; i++) { await pg.evaluate(() => app.swNext()); await until(pg, (i) => state.wkCards && state.wkCards.i === i && !_swFly, i + 1); } await until(pg, () => !!document.querySelector('.sw-fin') && document.activeElement === document.querySelector('.sw-fin .sw-next'), null, 4000); };
    await last(); const held = await pg.evaluate(() => !scrReady('words2')), at0 = await onNext(); await pg.evaluate(() => { window.__fin = document.querySelector('.sw-fin'); }); go(); const land = await until(pg, () => scrReady('words2'), null, 30000); await pg.waitForTimeout(500); const kept = await onNext();
    await pg.keyboard.press('Enter'); const went = await opened(); ok(held && at0 && land && kept && went, `the second word file lands on a list's last card: the focus stays on "Take the test" and Enter opens it (${JSON.stringify({ held, at0, land, kept, went })})`);
    /* the keyboard's place lost to a redraw the child caused: Enter is still the button; held down, it is not */
    await pg.evaluate(() => app.openMyLists('o1')); await last(); await pg.evaluate(() => render()); const lost = await pg.evaluate(() => document.activeElement === document.body);
    await pg.evaluate(() => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true }))); await pg.waitForTimeout(400); const stood = await pg.evaluate(() => !!document.querySelector('.sw-fin')); await pg.keyboard.press('Enter');
    ok(lost && stood && await opened(), `with the focus lost, Enter on the last card still opens the test; held down, it stops there (${JSON.stringify({ lost, stood })})`);
    /* a finger on a button when the file lands: the button under it is the same one until it is up */
    const fin = await pg.evaluate(() => { const W = (n) => new Promise((r) => setTimeout(r, n)); return (async () => { app.simpleTab('today'); await W(400); const b = document.querySelector('.sb-content [data-act]'), n = window.SB_PRESSED; active().name = 'Ahana C'; let call = null; const need = SB_LAZY.need; SB_LAZY.need = (w, cb) => { call = cb; }; lazyNeed('x', render); SB_LAZY.need = need;
      window.SB_PRESSED = () => true; call(); const same = b.isConnected; window.SB_PRESSED = n; call(); return { same, drew: !b.isConnected }; })(); });
    ok(fin.same && fin.drew, `a file landing under a finger redraws nothing until it is up (${JSON.stringify(fin)})`);
    await ctx.close(); srv.close(); }

  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
