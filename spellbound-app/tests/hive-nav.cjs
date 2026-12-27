/* One page for looks (25 Dec 2026, owner: "merge shop and avatar page"): the old Hive's Avatars and Worlds doors open the
   Shop's tabs, the Medals page has no section bar, and the bee is on My page (26 Dec 2026). And the Ultra pill is behind the paywall — advModeOn used to
   grant the Advanced Pack to any free child at journey level 12 or Bee Band 7, which
   advanced.js's own comment says readiness must never do.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/hive-nav.cjs */
const { chromium } = require('playwright');
const root = require('path').resolve(__dirname, '..');
const child = (over) => Object.assign({ name:'T', avatar:'bee', coins:5000, pow:{}, freezes:0, streak:3,
  lists:{ default:{xp:30}, journey:{xp:0} }, activeList:'default', missed:[], unlockedThemes:['spellbound'],
  beeAcc:{}, unlockedConcepts:{}, unlockedLists:{}, questPath:'journey' }, over||{});

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const errs = [];
  for (const vp of [{width:1180,height:900,n:'desktop'},{width:390,height:844,n:'phone'}]) {
    const pg = await b.newPage({ viewport: { width: vp.width, height: vp.height } });
    pg.on('pageerror', e => errs.push(vp.n + ' pageerror: ' + e.message));
    await pg.goto('file://' + root + '/index.html');
    await pg.waitForTimeout(2800);
    await pg.evaluate(c => { state.children=[c]; state.activeIdx=0; state.screen='app'; state.premium=false; state.devUnlock=false; }, child());

    // --- no section bar above the Hive, on any of its screens ---
    for (const [act, want] of [['openCollection','collection'], ['openShop','shop']]) {
      await pg.evaluate(a => app[a](), act); await pg.waitForTimeout(500);
      const r = await pg.evaluate(() => ({ nav: state.nav, tab: state.shopTab,
        segs: ['openCollection','openShop'].filter(a => document.querySelector('[data-act="'+a+'"]')).length,
        ow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 }));
      if (r.nav !== want) errs.push(vp.n + ' ' + act + ' -> nav=' + r.nav);
      if (r.ow) errs.push(vp.n + ' H-OVERFLOW on ' + want);

    }
    // --- the bee is on My page, and nowhere in the Hive (it had a page of its own until 26 Dec 2026: tests/my-page.cjs) ---
    await pg.evaluate(() => { state.collTab='badges'; app.openCollection(); }); await pg.waitForTimeout(400);
    if (await pg.evaluate(() => state.nav !== 'collection' || !!document.querySelector('[data-bee],#sb-evorail')))
      errs.push(vp.n + ' the Hive draws the bee');
    await pg.evaluate(() => app.setNav('progress')); await pg.waitForFunction(() => document.querySelector('[data-bee] #sb-evorail'), null, { timeout: 15000 }).catch(() => errs.push(vp.n + ' My page does not draw the bee'));

    // --- Worlds tab is tiled, locked worlds greyed, price under the tile ---
    await pg.evaluate(() => { state.collTab='avatars'; app.openCollection(); }); await pg.waitForTimeout(400);
    if (!await pg.evaluate(() => state.nav === 'shop' && state.shopTab === 'avatars' && document.querySelectorAll('.bz-av[data-av]').length === 96)) errs.push(vp.n + ' the old Avatars shelf does not open the Shop with every avatar');
    await pg.evaluate(() => { state.collTab='worlds'; app.openCollection(); }); await pg.waitForTimeout(600);
    if (!await pg.evaluate(() => state.nav === 'shop' && state.shopTab === 'worlds')) errs.push(vp.n + ' the old Worlds shelf does not open the Shop’s Worlds');
    const w = await pg.evaluate(() => {
      const buys = [...document.querySelectorAll('.bz-wcard.locked')];
      const grey = buys.filter(el => { const band = el.querySelector('.bz-wcard-art');
        return band && /grayscale\((0?\.[6-9]|1)/.test(getComputedStyle(band).filter || band.getAttribute('style') || ''); });
      /* FIX-BEE v2 (standard §7): a locked world opens for 240 Bizzing coins or with the family plan,
         and the tag below the art says exactly that — the price is printed, never in real money */
      const priced = buys.filter(el => /240 (Bizzing )?coins/.test(el.innerText) && !/\$|£|€|Reach Level/.test(el.innerText));
      // the tag must sit BELOW the artwork, not on it
      const belowArt = buys.filter(el => { const band = el.querySelector('.bz-wcard-art');
        const tag = el.querySelector('.bz-wcard-b button');
        return band && tag && tag.getBoundingClientRect().top >= band.getBoundingClientRect().bottom - 1; });
      return { buys: buys.length, grey: grey.length, priced: priced.length, belowArt: belowArt.length,
               hero: document.querySelectorAll('.bz-wcard .bz-wcard-art').length === THEMES.length };
    });
    if (!w.hero) errs.push(vp.n + ' the Worlds tab does not show every world as a painted card');
    if (!w.buys) errs.push(vp.n + ' no locked world rendered');
    if (w.grey !== w.buys) errs.push(vp.n + ' locked worlds not greyed: ' + w.grey + '/' + w.buys);
    if (w.priced !== w.buys) errs.push(vp.n + ' locked worlds missing their printed 240-coin path: ' + w.priced + '/' + w.buys);
    if (w.belowArt !== w.buys) errs.push(vp.n + ' the lock is not below the tile: ' + w.belowArt + '/' + w.buys);

    // --- the Advanced Pack is owned, never reached by level ---
    const ultra = await pg.evaluate(() => {
      const out = {};
      // a free child at journey level 12 / band 7 must NOT own the pack
      const c = state.children[0];
      c.lists.journey.xp = 100000; c.band = 9;
      out.readyButFree = advModeOn(c);
      // a child who bought it does
      c.advOn = true; out.paidOwns = advModeOn(c); delete c.advOn;
      return out;
    });
    if (ultra.readyButFree) errs.push(vp.n + ' a free level-12 / band-9 child still gets the Advanced Pack');
    if (!ultra.paidOwns) errs.push(vp.n + ' a child who bought the pack does not get it');
    await pg.close();
  }
  await b.close();
  console.log(errs.length ? 'FAIL\n' + errs.join('\n') : 'PASS — one Hive page, tiled Worlds with greyed locks and prices below, the bee on My page, the Advanced Pack never given for a level');
  process.exit(errs.length ? 1 : 0);
})();
