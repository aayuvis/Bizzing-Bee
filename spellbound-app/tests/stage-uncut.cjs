/* A FULL-SCREEN PART IS NEVER CUT BY WHAT IT SITS IN — @check   (owner, 25 Dec 2026, a picture of an iPhone: "no game is loading")

   Every stage game, and the swipe cards, opened blank on an iPhone: 4px of the game on top, the world's painting under it. The game is
   position:fixed, but the page behind it had been shrunk to 4px (0px under the cards) AND given overflow:hidden on <body> or #root; WebKit
   clips a fixed child to such a box, Chromium does not, so no Chromium picture shows it. What can be held here is the arrangement:
     1. each game and each full-screen part, opened on a phone and on a tablet, day and dusk: every box between it and <html> that hides its
        overflow is as tall and as wide as the window. (<html>'s own overflow is the window's and cuts nothing.)
     2. the page behind a stage still does not scroll;
     3. the same engine rounds scrollWidth one pixel over clientWidth under #root's zoom: a heading a pixel "over" keeps its size (sbsFit);
     4. a short page's frame is the window's height, no strip under it.
   The engine itself: tools/webkit-shot.py.   Run: node tests/stage-uncut.cjs                                                           */
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { serve } = require('./lib/serve.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const seed = { theme: 'aurora', mode: 'dusk', activeIdx: 0, children: [{ name: 'Ada', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'aurora', coins: 50, xp: 400, lists: { default: { xp: 300 } }, activeList: 'default', missed: [], unlockedThemes: ['spellbound', 'aurora'] }] };
const SETS = [
  [['Mock Bee, lobby', "set({nav:'mockbee',screen:'app'})"], ['Mock Bee, stage', 'app.mbStart()'], ['Mock Analogy Bee', "app.mbQuit();app.playCard('mockAnalogy')"], ['Spelling Gym', "app.playCard('gym')"], ['Gym round', "document.querySelector('[data-act=hubMode]').click()"]],
  [['Word Lore', "app.playCard('lore')"], ['Lore round', "document.querySelector('[data-act=hubMode]').click()"], ['Hive Mind', "app.playCard('hive')"], ['Daily Bee', "app.playCard('dailyBee')"], ['Daily Buzz', "app.playCard('dailyBuzz')"]],
  [['Swipe cards', "set({nav:'swipe',screen:'app'})"], ["a list's cards", "app.lsUncut()"], ['Type Blaster', "app.playCard('typeBlaster')"], ['Blaster round', "[...document.querySelectorAll('.arc-menu button,.arc-play button')].find(b=>/^start$/i.test(b.innerText.trim())).click()"]]];
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p)) }), errs = [], got = [];
  const room = async (w, h, mode) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    await ctx.addInitScript((s) => { try { if (!localStorage.getItem('sb_saas_v2')) localStorage.setItem('sb_saas_v2', JSON.stringify(s)); } catch (e) {} }, Object.assign({}, seed, { mode }));
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(`http://127.0.0.1:${srv.port}/index.html`);
    await pg.waitForFunction(() => typeof app === 'object' && !!window.SB_LAZY, null, { timeout: 30000 });
    await pg.evaluate(() => { state.screen = 'app'; app.lsUncut = () => { const ws = ['chalk', 'fern', 'bray', 'maple', 'plank', 'gravel', 'saddle', 'velvet', 'pebble', 'thicket']; app.openMyLists();
        SB_LAZY.need(['scrLists', 'words1'], () => { const k = ownSave(active(), null, 'Week 1', ws); app.openMyLists(typeof k === 'string' ? k : Object.keys(active().builtLists)[0]); setTimeout(() => { const b = document.querySelector('.ml .sbs-go'); if (b) b.click(); }, 600); }); };
      /* the full-screen box on top (one under a game is covered, and may be cut), and every box round it that would cut it */
      window.cut = () => { const top = document.elementFromPoint(innerWidth / 2, innerHeight / 2), big = [...document.querySelectorAll('body *')].filter((e) => { if (!e.contains(top)) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.position === 'fixed' && c.pointerEvents !== 'none' && c.visibility !== 'hidden' && r.height > innerHeight * .8 && r.width > innerWidth * .8; });
        const bad = []; big.forEach((e) => { for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const c = getComputedStyle(p), r = p.getBoundingClientRect();
          if ((c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.clipPath !== 'none') && (r.top > 1 || r.left > 1 || r.bottom < innerHeight - 1 || r.right < innerWidth - 1)) bad.push((p.id ? '#' + p.id : p.tagName.toLowerCase() + '.' + p.className) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); } });
        window.scrollTo(0, 400); const moved = window.scrollY; window.scrollTo(0, 0); return { n: big.length, what: big.map((e) => String(e.className).split(' ')[0]).join(' '), bad, moved }; }; });
    return pg; };
  const run = async (set, w, h, mode) => { const pg = await room(w, h, mode);
    for (const [name, js] of set) { let r = { n: 0 }; await pg.evaluate(js + ";'x'").catch((e) => errs.push(name + ': ' + e.message.split('\n')[0]));
      for (let i = 0; i < 60; i++) { await pg.waitForTimeout(150); r = await pg.evaluate(() => cut()); if (r.n && i > 2) break; } got.push([`${name}, ${w} wide, ${mode}`, r]); } await pg.context().close(); };
  await Promise.all(SETS.map((s) => run(s, 390, 844, 'dusk'))); await Promise.all(SETS.map((s) => run(s, 820, 1180, 'light')));
  got.forEach(([n, r]) => ok(r.n > 0 && !r.bad.length && !r.moved, `${n}: ${r.n ? (r.what + (r.bad.length ? ' is cut by ' + r.bad.join(', ') : ' whole')) : 'nothing full-screen opened'}${r.moved ? '; the page behind it scrolled ' + r.moved : ''}`));
  /* 3 and 4 */
  const pg = await room(390, 844, 'light'); const o = await pg.evaluate(async () => { const W = (ms) => new Promise((r) => setTimeout(r, ms)); state.sTab = 'me'; set({ nav: 'simple', screen: 'app' }); for (let i = 0; i < 60 && !document.querySelector('.sbs-h2'); i++) await W(100);
    const size = () => [...document.querySelectorAll('.sbs-h,.sbs-h2')].map((e) => parseFloat(getComputedStyle(e).fontSize)), before = size(), d = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollWidth');
    Object.defineProperty(Element.prototype, 'scrollWidth', { configurable: true, get() { return Math.max(d.get.call(this), this.clientWidth + 1); } }); sbsFit(); const after = size(); Object.defineProperty(Element.prototype, 'scrollWidth', d);
    const f = document.querySelector('.sbs').getBoundingClientRect(); return { before, after, frame: Math.round(f.height), win: innerHeight, plain: document.documentElement.classList.contains('vh-plain') }; });
  ok(o.before.length >= 2 && o.before.join() === o.after.join(), `headings a rounding pixel over their box keep their size (${o.after.join(', ')})`);
  ok(o.frame >= o.win - 1 && !o.plain, `the frame is at least the window's height (${o.frame} of ${o.win})`);
  ok(!errs.length, 'no page error' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); await srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nnothing cuts a game'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
