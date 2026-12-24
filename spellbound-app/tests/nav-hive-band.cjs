/* My Hive is reached by the COINS PILL and heads the drawer — not by a nav tab and not by
   the old round face in the top-right, which read as a profile menu. The Bee Band sits on
   Home under "Bizzy’s tips" (was "Coach speaks" until 19 Dec 2026); nothing flashes.
   "Find your level" pulsed a shadow ring and hopped 1.5px twice every four seconds, then
   only sheened; since FIX-BEE B2 it is not on Home at all (placement is in onboarding).
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/nav-hive-band.cjs */
require('./lib/original.cjs');   /* its subject is the original layout's own bar, Home or tabs, kept behind the grown-ups' switch (23 Dec 2026) */
const { chromium } = require('playwright');
const root = require('path').resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const errs = [];
  for (const vp of [{width:1180,height:1000,n:'desktop'},{width:390,height:844,n:'phone'}]) {
    const pg = await b.newPage({ viewport: { width: vp.width, height: vp.height } });
    pg.on('pageerror', e => errs.push(vp.n + ' pageerror: ' + e.message));
    await pg.goto('file://' + root + '/index.html');
    await pg.waitForTimeout(2800);
    // a speller who has NOT taken the placement — the calibrating state
    await pg.evaluate(() => { state.children=[{name:'T',avatar:'bee',coins:900,pow:{},age:9,
      lists:{default:{xp:2}},activeList:'default',missed:[],unlockedThemes:['spellbound'],
      unlockedConcepts:{},unlockedLists:{},questPath:'journey'}];
      state.activeIdx=0; state.screen='app'; app.setNav('home'); });
    await pg.waitForTimeout(900);

    const r = await pg.evaluate(() => {
      const tabs = [...document.querySelectorAll('[data-act="setNav"][data-arg]')]
        .filter(e => e.closest('.sb-topnav') || e.closest('.sb-tabbar'))
        .map(e => e.dataset.arg);
      const band = document.querySelector('[data-act="startLevelTest"],[data-act="setNav"][data-arg="beeband"]');
      const rings = document.querySelector('[data-act="openCoachDesk"]');
      const out = { tabs, txt: document.body.innerText,
        ow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
        hiveTab: tabs.includes('collection'),
        coinsToHive: !!document.querySelector('[data-act="openWallet"].bz-coinchip'),
        roundFace: !!document.querySelector('.sb-hdr-ico.round'),
        bandInHeader: !!(band && band.closest('header, .sb-hdr, [class*="hdr"]')),
        placementCta: !!document.querySelector('.sb-content [data-act="startLevelTest"], .sb-content .sb-band-call'),
        nestedButton: !!document.querySelector('button button') };
      if (band && rings) { const br = band.getBoundingClientRect(), rr = rings.getBoundingClientRect();
        out.bandBelowRings = br.top >= rr.bottom - 2;
        // the level must live INSIDE the daily-goal card, not beside it
        const card = rings.closest('.sb-card');
        out.sameCard = !!(card && card.contains(band));
        out.bandOnHome = true;
        const cs = getComputedStyle(band);
        out.bandAnim = cs.animationName;
        const af = getComputedStyle(band, '::after');
        out.sheen = af.animationName; }
      return out;
    });
    if (r.hiveTab) errs.push(vp.n + ': My Hive is back in the nav bar — it belongs on the coins pill and the drawer');
    if (!r.coinsToHive) errs.push(vp.n + ': the coin chip in the header does not open the wallet');
    if (r.roundFace) errs.push(vp.n + ': the round Bizzy button is still in the header');
    if (!r.bandOnHome) errs.push(vp.n + ': the Bee Band is not on Home');
    if (r.bandBelowRings === false) errs.push(vp.n + ': the band is not below the rings');
    if (r.sameCard === false) errs.push(vp.n + ': the spelling level is outside the daily-goal card');
    if (r.nestedButton) errs.push(vp.n + ': a button is nested inside a button (invalid, and the inner one will not fire)');
    if (r.ow) errs.push(vp.n + ': H-OVERFLOW on Home');
    if (!/Bizzy’s tips/.test(r.txt)) errs.push(vp.n + ': the rings card does not say "Bizzy’s tips"');
    if (/what Bizzy makes of it/.test(r.txt)) errs.push(vp.n + ': the old vague wording survived');
    if (r.bandAnim && r.bandAnim !== 'none') errs.push(vp.n + ': the band tile still animates itself (' + r.bandAnim + ') — it should only sheen');
    /* FIX-BEE B2 (Oct 2026) reverses the sheen: "Find your level · Start" was the third call to
       action on Home. Placement moved into onboarding, so the strip is a quiet link to the level
       page — no Start, no sheen, nothing that competes with the one Continue. */
    if (r.sheen && r.sheen !== 'none') errs.push(vp.n + ': the level strip still sheens (::after animation = ' + r.sheen + ') — it is a quiet link now');
    if (r.placementCta) errs.push(vp.n + ': "Find your level" is still a call to action on Home — placement belongs in onboarding');

    /* FIX-BEE v2 (standard §1.1, §3): the coin chip opens the WALLET (balance + where the coins came
       from + the way to the Shop), and the drawer runs in the family order: My page · Shop ·
       Collection · Medals first. */
    await pg.evaluate(() => { const p=document.querySelector('[data-act="openWallet"].bz-coinchip'); if (p) p.click(); });
    await pg.waitForTimeout(600);
    if (!(await pg.evaluate(() => !!state.walletOpen && !!document.querySelector('.bz-sheet .bz-ledger, .bz-sheet .bz-empty')))) errs.push(vp.n + ': the coin chip did not open the wallet history');
    await pg.evaluate(() => { state.walletOpen=false; app.setNav('home'); state.drawerOpen=true; render(); });
    await pg.waitForTimeout(500);
    const first = await pg.evaluate(() => [...document.querySelectorAll('aside nav .bz-dr-row')].slice(0,4).map(r => (r.querySelector('.bz-dr-l')||{}).textContent).join(' · '));
    if (first !== 'My page · Shop · Collection · Medals') errs.push(vp.n + ': the drawer starts "' + first + '", not My page · Shop · Collection · Medals');
    await pg.close();
  }
  await b.close();
  console.log(errs.length ? 'FAIL\n' + errs.join('\n') : 'PASS — wallet on the coin chip, the drawer in the family order, band sits under Bizzy’s tips on Home as a quiet link, no placement call to action');
  process.exit(errs.length ? 1 : 0);
})();
