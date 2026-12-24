#!/usr/bin/env node
/* THE OPENING PAGE'S PICTURES OF THE APP (23 Dec 2026). "This is the actual app — not a mock-up": so they are photographs of the
   sample speller (?demo) in the layout every child opens, taken from the running app. Seven, at 1200 × 834:
     app-today   Today, the next step on top       app-learn   the road, a region on its painting
     app-word    a swipe card with a word on it    mockbee     the Mock Spelling Bee, on stage
     game-beeGrandPrix · game-honeycombRun · game-typeBlaster   the three arcade games, opened by their own door and played
   (24 Dec 2026: the games' old pictures outlived their redesign; qa/shots.cjs, which took them through a host of its own, is gone.)
   RETAKE THESE WHEN A SCREEN IN THEM CHANGES (names after the command take only those):
     SB_CHROME=/opt/pw-browsers/chromium node qa/app-shots.cjs && python3 tools/art/webp.py app-art/shots/*.jpg */
const path = require('path'), R = path.resolve(__dirname, '..'), OUT = path.join(R, 'app-art', 'shots');
const { chromium } = require('playwright'), { until } = require(R + '/tests/lib/wait.cjs'), { serve } = require(R + '/tests/lib/serve.cjs');
const ONLY = process.argv.slice(2), want = (n) => !ONLY.length || ONLY.includes(n);
/* the arcade: its door, Easy, Start, then a few seconds of play; `play` returns when the picture is worth taking */
const GAMES = {
  'game-beeGrandPrix': ['beeGrandPrix', async (pg) => { await pg.waitForTimeout(2500); for (let i = 0; i < 3; i++) { await pg.keyboard.down('ArrowUp'); await pg.waitForTimeout(1500); } }],
  'game-honeycombRun': ['honeycombRun', async (pg) => { await pg.waitForTimeout(2600); }],
  /* seven of its ten glitches blasted: the grey world has most of its colour back, and a word is half typed */
  'game-typeBlaster': ['typeBlaster', async (pg) => { if (!await until(pg, () => window._tb && _tb.state().started && !!_tb.target(), null, 15000)) throw new Error('the blaster did not start');
    await pg.evaluate(async () => { const key = (k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), W = (ms) => new Promise((r) => setTimeout(r, ms)), T = async () => { for (let i = 0; i < 200 && !(_tb.target() && !_tb.state().holding); i++) await W(50); return _tb.target(); };
      for (let n = 0; n < 7; n++) { const t = await T(); for (const ch of t) key(ch); key('Enter'); await W(500); }
      const t = await T(); await W(2200); for (const ch of t.slice(0, Math.ceil(t.length / 2))) key(ch); }); }],
};
(async () => {
  const srv = await serve(R), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const open = async (hash, ready) => { const pg = await (await b.newContext({ viewport: { width: 1200, height: 834 } })).newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message));
    await pg.addInitScript(() => { window.SB_DEBUG = true; }); await pg.goto(srv.url + 'index.html?demo' + hash); if (!await until(pg, ready, null, 25000)) throw new Error('the app did not open');
    await pg.addStyleTag({ content: '.sb-demo-bar{display:none!important}' }); return pg; };   /* the sample's own label is not part of a child's screen */
  const snap = async (pg, n) => { await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 95 }); console.log(n); };
  const app4 = async () => { if (!['app-today', 'app-learn', 'app-word', 'mockbee'].some(want)) return;
    const pg = await open('#/simple', () => typeof app === 'object' && !!document.querySelector('.sbs-page'));
    const shot = async (n, ms) => { await pg.waitForTimeout(ms || 900); if (want(n)) await snap(pg, n); };
    await shot('app-today');
    await pg.evaluate(() => app.simpleTab('learn')); await shot('app-learn');
    await pg.evaluate(() => { app.simpleTab('today'); app.openSwipe(); });
    if (!await until(pg, () => !!document.querySelector('.sw-top'), null, 30000)) throw new Error('no swipe card'); await shot('app-word');
    await pg.evaluate(() => { app.simpleBack(); app.mbOpen(); }); await until(pg, () => !!document.querySelector('[data-act="mbStart"]'), null, 30000);
    /* the sample speller is a Mira and so is one of the bee's cast: another name for this one picture. Then her own turn. */
    await pg.evaluate(() => { active().name = 'Ava'; app.mbStart(); });
    await until(pg, () => !!document.querySelector('.mb-stage input, .mb-stage .mb-type'), null, 60000); await shot('mockbee', 700); };
  const game = async (n) => { const [k, play] = GAMES[n], pg = await open('#/simple/explore', () => typeof app === 'object' && !!document.querySelector('[data-shelf="games"] .sbs-tile'));
    await pg.evaluate((k) => app.playCard(k), k); await pg.waitForSelector('.arcm-go'); await pg.evaluate(() => [...document.querySelectorAll('.arcm-d')].find((x) => /easy/i.test(x.textContent)).click()); await pg.click('.arcm-go');
    await play(pg); await snap(pg, n); };
  await Promise.all([app4(), ...Object.keys(GAMES).filter(want).map(game)]);
  await b.close(); process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
