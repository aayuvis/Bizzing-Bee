#!/usr/bin/env node
/* THE OPENING PAGE'S PICTURES OF THE APP (23 Dec 2026). "This is the actual app — not a mock-up": so they are photographs of the
   sample speller (?demo) in the layout every child opens, taken from the running app. Four, at 1200 × 834:
     app-today   Today, the next step on top       app-learn   the road, a region on its painting
     app-word    a swipe card with a word on it    mockbee     the Mock Spelling Bee, on stage
   The games' own pictures are qa/shots.cjs's. RETAKE THESE WHEN A SCREEN IN THEM CHANGES:
     SB_CHROME=/opt/pw-browsers/chromium node qa/app-shots.cjs && python3 tools/art/webp.py app-art/shots/{app-today,app-learn,app-word,mockbee}.jpg */
const path = require('path'), R = path.resolve(__dirname, '..'), OUT = path.join(R, 'app-art', 'shots');
const { chromium } = require('playwright'), { until } = require(R + '/tests/lib/wait.cjs'), { serve } = require(R + '/tests/lib/serve.cjs');
(async () => {
  const srv = await serve(R), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const pg = await (await b.newContext({ viewport: { width: 1200, height: 834 } })).newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message));
  await pg.goto(srv.url + 'index.html?demo#/simple');
  if (!await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs-page'), null, 25000)) throw new Error('the app did not open');
  await pg.addStyleTag({ content: '.sb-demo-bar{display:none!important}' });   /* the sample's own label is not part of a child's screen */
  const shot = async (n, ms) => { await pg.waitForTimeout(ms || 900); await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 95 }); console.log(n); };
  await shot('app-today');
  await pg.evaluate(() => app.simpleTab('learn')); await shot('app-learn');
  await pg.evaluate(() => { app.simpleTab('today'); app.openSwipe(); });
  if (!await until(pg, () => !!document.querySelector('.sw-top'), null, 30000)) throw new Error('no swipe card'); await shot('app-word');
  await pg.evaluate(() => { app.simpleBack(); app.mbOpen(); }); await until(pg, () => !!document.querySelector('[data-act="mbStart"]'), null, 30000);
  /* the sample speller is a Mira and so is one of the bee's cast: another name for this one picture. Then her own turn. */
  await pg.evaluate(() => { active().name = 'Ava'; app.mbStart(); });
  await until(pg, () => !!document.querySelector('.mb-stage input, .mb-stage .mb-type, .mb-stage [data-act="mbHear"], .mb-stage [data-act="mbSay"]'), null, 45000); await shot('mockbee', 700);
  await b.close(); process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
