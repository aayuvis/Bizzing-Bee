/* BACK STAYS IN THE APP, AND EVERY SCREEN HAS AN ADDRESS (FIX-BEE B6, family standard §4).

   There was no hash routing: one dummy history entry sent every Back to Home, deep links did
   not exist, and a second Back on Home left the app. Now state is mirrored into the hash after
   every render (family-shell.js) and popstate maps it back through the same openers a tap uses:
     · each tab and each main screen has its own route (#/simple[/<tab>], #/atlas, #/stop/u1, #/shop/…,
       #/concepts/n);
     · Back retraces them in order, closes a layer (Settings, a PIN) before it leaves a screen, stops a drill it
       leaves, and at the bottom of the stack climbs back onto Today instead of leaving the app;
     · #/atlas and #/stop/u1 open where they say; a locked stop is NOT opened by its address;
     · #/continue (the Hive's link) goes where Learn's Start goes, into the next stop's walk — and Back from there is
       Today;
     · ?from=hive shows "Back to my day" on Today, pointing at the Hive, and nowhere inside a drill;
     · (FIX2) a typed address is never swallowed by a PIN dialog or any other layer, and #/journeys opens Word
       Journeys rather than a PIN over the screen beneath;
     · the daily game is a screen in the shell, #/daily: its board inside #root under the one close button, Back to
       Explore with nothing left standing, its letters kept over a re-render and a return.
   MOVED to the five tabs 25 Dec 2026 (owner: "original layout then can go"): the walk goes by the tabs a child taps now.
   It also holds the ADDRESSES OF WHAT LEFT the app that day: each opens the page that took over, never a blank one.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/hash-nav.cjs                         */
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..') + '/index.html';
const HIVE = 'https://aayuvis.github.io/Bizzing_Schedule/';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, band: 3, bandSeed: 3,
  lists: { journey: { xp: 30 } }, activeList: 'journey',
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 85 } }, chk: {}, seen: {}, st: { 'u1:1': { l: 1, w: 1, p: 90 }, 'u2:1': { l: 1, p: 85 } }, elap: 1, edone: {}, echk: {} } };

async function open(b, url, errs, vp) {
  const ctx = await b.newContext({ viewport: vp || { width: 1180, height: 900 } });
  await ctx.addInitScript(k => { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] })); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_seed', '1'); } }, KID);
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(url); await pg.waitForTimeout(3000);
  await pg.evaluate(() => new Promise(r => SB_LAZY.need('atlas', r)));   // the Atlas curriculum is lazy
  return { ctx, pg };
}
/* off the app entirely (Back left it) there is no `state` — report the page we landed on */
const where = pg => pg.evaluate(() => typeof state === 'undefined' ? { url: location.href, h: location.hash, screen: null } : ({ h: location.hash, url: location.href, screen: state.screen, nav: state.nav, tv: state.trailView, tu: state.trailUnit || state.trailReturn,
  tab: state.sTab, settings: !!state.settingsOpen, sel: !!state.conceptSel, act: state.trailAct, stop: state.trailStop }));

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const errs = [];

  /* ---- 1. every screen writes its own route, by real taps ---- */
  let { ctx, pg } = await open(b, URL, errs);
  const seen = {};
  const see = async (k) => { await pg.waitForTimeout(900); seen[k] = (await where(pg)).h; };
  const tab = async (k) => { await pg.locator('.sbs-tab[data-arg="' + k + '"]:visible').click(); await see(k); };
  await see('today'); await tab('learn');
  await pg.evaluate(() => app.trailUnit('u3')); await see('stop');
  await pg.evaluate(() => { location.hash = '#/atlas'; }); await see('atlas');
  await pg.locator('.sbs-x').click(); await tab('explore');
  await pg.locator('.sbs-tile[data-arg="concepts"]').click(); await see('concepts');
  await pg.locator('.sbs-x').click(); await tab('me');
  await pg.evaluate(() => app.openShop()); await see('shop');
  ok(/^#\/simple$|^#\/simple\/today$/.test(seen.today) && seen.learn === '#/simple/learn' && seen.stop === '#/stop/u3' && /^#\/atlas/.test(seen.atlas) && seen.explore === '#/simple/explore'
    && seen.concepts === '#/concepts' && seen.me === '#/simple/me' && /^#\/shop/.test(seen.shop), 'each screen has its own route: ' + Object.values(seen).join(' '));

  /* ---- 2. Back retraces them, inside the app ---- */
  const back = async () => { await pg.goBack({ timeout: 4000 }).catch(() => null); await pg.waitForTimeout(900); return where(pg); };
  const spot = (w) => w.nav === 'simple' ? w.tab : w.nav === 'trail' ? w.tv === 'unit' ? w.tu : 'atlas' : w.nav;
  let w, path_ = [];
  for (let i = 0; i < 12 && (w = await back(), path_.push(spot(w)), spot(w) !== 'today'); i++);
  const lean = path_.filter((x, i) => x !== path_[i - 1]).join(' ');
  ok(/^me explore concepts explore .*atlas u3 learn today$/.test(lean), `Back walks the Shop → Me → Explore → Concepts → Explore → the Atlas → the stop → Learn → Today (${lean})`);
  w = await back(); w = await back(); w = await back();
  ok(w.url.indexOf('index.html') > 0 && w.screen === 'app' && spot(w) === 'today', 'three more Backs on Today never leave the app (' + w.url.split('/').pop() + ')');

  /* ---- 3. a layer closes before the screen goes ---- */
  await pg.evaluate(() => { location.hash = '#/atlas'; }); await pg.waitForTimeout(900);
  /* this household has a PIN, so Settings asks for it first */
  await pg.evaluate(() => { app.setNav('settings'); '1234'.split('').forEach(k => app.pinKey(k)); }); await pg.waitForTimeout(400);
  const hs = (await where(pg)).h;
  w = await back();
  ok(hs === '#/settings' && !w.settings && w.nav === 'trail' && w.h === '#/atlas', 'Settings is #/settings, and Back closes it onto the screen beneath (' + hs + ' → ' + w.h + ')');

  /* ---- 4. Back out of a drill stops it ---- */
  await pg.evaluate(() => app.trailUnit('u3')); await pg.waitForTimeout(700);
  await pg.evaluate(() => app.trailPractice()); await pg.waitForTimeout(1500);
  const d1 = await where(pg);
  w = await back();
  ok(d1.nav === 'train' && d1.h === '#/practice/drill' && w.nav === 'trail' && w.tu === 'u3' && w.h === '#/stop/u3',
    `a drill has its route (${d1.h}); Back stops it and returns to the stop (${w.h})`);
  await ctx.close();

  /* ---- 5. deep links open where they say, through the same gates ---- */
  ({ ctx, pg } = await open(b, URL + '#/atlas', errs));
  w = await where(pg);
  ok(w.nav === 'trail' && w.tv === 'map' && w.h === '#/atlas', '#/atlas opens the Atlas');
  await ctx.close();
  ({ ctx, pg } = await open(b, URL + '#/stop/u2', errs));
  w = await where(pg);
  ok(w.nav === 'trail' && w.tv === 'unit' && w.tu === 'u2', '#/stop/u2 opens that stop');
  await ctx.close();
  ({ ctx, pg } = await open(b, URL + '#/stop/u40', errs));
  w = await where(pg);
  ok(!(w.tv === 'unit' && w.tu === 'u40'), 'an address cannot open a locked stop (#/stop/u40 stays shut — ' + w.h + ')');
  await ctx.close();
  ({ ctx, pg } = await open(b, URL + '#/continue', errs));
  await pg.waitForTimeout(800);
  w = await where(pg);
  await pg.waitForFunction(() => state.nav === 'walk' && !!document.querySelector('.wk-card'), null, { timeout: 30000 }).catch(() => null); w = await where(pg);
  ok(w.nav === 'walk' && w.h === '#/walk' && await pg.evaluate(() => active().walk.uid === SB_NEXT_STEP().arg), `#/continue goes where Learn's Start goes — into the next stop's walk (${w.h})`);
  w = await back(); if (spot(w) !== 'today') w = await back();
  ok(spot(w) === 'today' && w.screen === 'app', 'and Back from there walks back to Today, not out to the Hive');
  await ctx.close();

  /* ---- 6. ?from=hive: the way home to the family's day ---- */
  ({ ctx, pg } = await open(b, URL.replace('index.html', 'index.html?from=hive'), errs, { width: 390, height: 844 }));
  const chip = () => pg.evaluate((h) => { const a = [...document.querySelectorAll('#root a')].find((e) => e.getAttribute('href') === h); if (!a) return null; a.scrollIntoView({ block: 'center' }); const r = a.getBoundingClientRect();
    return { txt: a.textContent.trim(), vis: r.width > 0 && r.height >= 44, ow: document.documentElement.scrollWidth > innerWidth + 1 }; }, HIVE);
  const c1 = await chip();
  ok(!!c1 && /my day/i.test(c1.txt) && c1.vis && !c1.ow, '?from=hive shows "Back to my day" on Today, pointing at the Hive, with no overflow at 390px (' + JSON.stringify(c1) + ')');
  await pg.evaluate(() => { location.hash = '#/continue'; }); await pg.waitForFunction(() => state.nav === 'walk', null, { timeout: 30000 }).catch(() => null);
  ok(await pg.evaluate(() => state.nav === 'walk'), 'and #/continue goes into the next stop from there');
  await pg.evaluate(() => app.trailUnit(SB_NEXT_STEP().arg)); await pg.waitForTimeout(600);
  await pg.evaluate(() => app.trailPractice()); await pg.waitForTimeout(1500);
  ok(await pg.evaluate(() => state.nav === 'train') && !(await chip()), 'and no way out to the Hive stands inside a drill');
  await ctx.close();

  /* ---- 7. (FIX2 #5) no screen is ever trapped under a layer ----
     #/journeys put a grown-up PIN over the Word Finder, and every address typed after it was
     swallowed by that dialog and pushed back. Word Journeys is a child's own earned tales and
     opens for them; a NEW address closes whatever layer is up and goes where it says; Back still
     closes a layer first and stays, because Back is not an address. */
  ({ ctx, pg } = await open(b, URL + '#/journeys', errs));
  const layers = () => pg.evaluate(() => ({ h: location.hash, nav: state.nav, tab: state.sTab, pin: !!state.pinDlg, card: !!state.wordCard, tiers: !!state.showTiers,
    modal: !!document.querySelector('[data-pin-dlg],[data-act="closeTiers"],[data-act="closePaywall"]') }));
  let L = await layers();
  ok(L.nav === 'journeys' && !L.pin && !L.modal && L.h === '#/journeys', `#/journeys opens Word Journeys for a child, with no PIN in front of it (${L.nav}${L.pin ? ', PIN up' : ''})`);
  const go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(1100); return layers(); };
  await pg.evaluate(() => app.setNav('parent')); await pg.waitForTimeout(250);
  const pinUp = (await layers()).pin;
  L = await go('#/atlas');
  const t1 = pinUp && L.nav === 'trail' && !L.pin && !L.modal && L.h === '#/atlas';
  L = await go('#/library');
  const t2 = L.nav === 'simple' && L.tab === 'explore' && !L.pin && L.h === '#/simple/explore';
  ok(t1 && t2, `with a PIN dialog left open, a typed address closes it and goes there — and so does the next (${t1 ? '✓' : '✗'}${t2 ? '✓' : '✗'} ${L.h})`);
  await pg.evaluate(() => { state.wordCard = { w: 'necessary' }; state.showTiers = true; render(); }); await pg.waitForTimeout(200);
  L = await go('#/figurative');
  ok(L.nav === 'figurative' && !L.card && !L.tiers && !L.pin && !L.modal, 'every other layer goes with it: the word card and the plan sheet are gone and the page asked for is on screen (' + JSON.stringify(L) + ')');
  await pg.evaluate(() => app.setNav('parent')); await pg.waitForTimeout(250);
  await pg.evaluate(() => { const a = document.createElement('a'); a.href = '#/figurative'; document.body.appendChild(a); a.click(); a.remove(); }); await pg.waitForTimeout(700);
  L = await layers();
  ok(L.nav === 'figurative' && !L.pin && !L.modal, 'a link to the screen already beneath the dialog uncovers it too');
  await pg.evaluate(() => app.setNav('parent')); await pg.waitForTimeout(250);
  w = await back(); L = await layers();
  ok(!L.pin && L.nav === 'figurative' && L.h === '#/figurative', 'Back with the PIN open still only closes it and stays on the page (' + L.h + ')');
  await ctx.close();

  /* ---- 8. (audit v4) an address to a gated tool meets the same lock as a tap on its tile ----
     #/vocab, #/typing, #/ipatrain (and #/trivtrain, a page that left the app on 25 Dec 2026) went through setNav and drew the page
     for a free child, skipping the plan lock and the PIN in front of the plan sheet; #/adv drew
     the Advanced Pack's sales page with no PIN. Each now goes through the opener its tile taps. */
  {
    ({ ctx, pg } = await open(b, URL, errs));
    const GATED = { vocab: 'vocab', typing: 'typing', ipatrain: 'ipatrain', adv: 'adv' };
    const look = () => pg.evaluate(() => ({ nav: state.nav, pin: !!state.pinDlg, tiers: !!state.showTiers, closer: !!document.querySelector('[data-act="closeTiers"],[data-act="closePaywall"]') }));
    const calm = () => pg.evaluate(() => { state.pinDlg = null; state.showTiers = false; state.showPaywall = false; state._planOk = false; app.setNav('home'); });
    for (const tier of ['free', 'regional']) {
      await pg.evaluate(t => { active().tier = t === 'free' ? undefined : t; active().addons = {}; }, tier);
      for (const [route, nav] of Object.entries(GATED)) {
        await calm(); await pg.waitForTimeout(150);
        await pg.evaluate(r => { location.hash = '#/' + r; }, route); await pg.waitForTimeout(700);
        const r = await look();
        if (tier === 'free' || route === 'adv') ok(r.nav !== nav && r.pin && !r.closer, `${tier}: #/${route} meets the lock its tile meets — the PIN, and no ${nav} screen and no plan sheet under it (${JSON.stringify(r)})`);
        else ok(r.nav === nav && !r.pin, `${tier}: #/${route} opens its screen (${r.nav})`);
      }
      /* the Quotes & Poems page left on 26 Dec 2026: its address opens Explore, for every plan, with no lock over it */
      await calm(); await pg.waitForTimeout(150); await pg.evaluate(() => { location.hash = '#/quotes'; }); await pg.waitForTimeout(700); const q = await look();
      ok(q.nav !== 'quotes' && !q.pin && !q.tiers && await pg.evaluate(() => state.sTab === 'explore' && !!document.querySelector('.sbs-tile')), `${tier}: #/quotes, a page that left, opens Explore (${JSON.stringify(q)})`);
    }
    await ctx.close();
  }
  /* THE DAILY GAME IS A SCREEN IN THE SHELL (audit v4 N2): an address, its board inside #root, nothing left standing after
     Back. Its board is 6 rows × the day's word, and it loads lazily. */
  ({ ctx, pg } = await open(b, URL + '#/simple/explore', errs, { width: 390, height: 844 }));
  const daily = () => pg.evaluate(() => ({ h: location.hash, nav: state.nav, tab: state.sTab, x: document.querySelectorAll('#root .sbs-x').length, tabs: document.querySelectorAll('#root .sbs-tab').length,
      inRoot: document.querySelectorAll('#root #db-host .db-grid:not(.db-mini) .db-cell').length, want: window.SB_DBEE ? 6 * SB_DBEE.len() : -1,
      loose: [...document.body.children].filter(e => /(^|\s)db-/.test(e.className || '')).length,
      row0: [...document.querySelectorAll('#db-host .db-grid:not(.db-mini) .db-row[data-r="0"] .db-cell')].map(c => c.textContent).join('') }));
  const board = () => pg.waitForFunction(() => !!document.querySelector('#root #db-host .db-grid') && window.SB_DBEE && SB_DBEE.len() > 0, null, { timeout: 60000 }).catch(() => null);
  await pg.locator('.sbs-tile[data-arg="dailyBee"]').click(); await board();
  let D = await daily();
  ok(D.h === '#/daily' && D.nav === 'daily' && D.x === 1 && !D.tabs && D.want >= 24 && D.inRoot === D.want && !D.loose,
    'Daily Bee opens as a screen in the shell — #/daily, one close button, nothing drawn over the app (' + JSON.stringify(D) + ')');
  for (const k of 'cat') await pg.keyboard.press(k);
  await pg.evaluate(() => render()); await pg.waitForFunction(() => !!document.querySelector('#db-host .db-grid'), null, { timeout: 5000 }).catch(() => null);
  D = await daily();
  ok(D.row0 === 'cat', 'letters typed on a keyboard land on the board and survive a re-render of the screen (' + D.row0 + ')');
  await back(); D = await daily();
  ok(D.h === '#/simple/explore' && D.nav === 'simple' && !D.inRoot && !D.loose, 'Back goes to Explore and leaves nothing of Daily Bee on screen (' + D.h + ')');
  await pg.evaluate(() => { location.hash = '#/daily'; }); await board();
  D = await daily();
  ok(D.nav === 'daily' && D.inRoot === D.want && D.row0 === 'cat', 'the address #/daily opens it directly, today\'s letters still there (' + D.nav + ')');

  /* ---- 9. THE ADDRESSES OF WHAT LEFT (25 Dec 2026): an old link or an old home-screen shortcut opens the page that took over ---- */
  const LEFT = { practice: 'mylists', home: 'today', library: 'explore', original: 'today', play: 'explore', quest: 'mylists', feed: 'swipe', buzz: 'daily', forge: 'explore', bizz: 'explore', trivtrain: 'lore' }, lost = [];
  for (const [r, to] of Object.entries(LEFT)) {
    await pg.evaluate((r) => { location.hash = '#/' + r; }, r); await pg.waitForTimeout(900);
    const g = await pg.evaluate(() => ({ at: state.nav === 'simple' ? state.sTab : state.nav, n: document.querySelector('#root').innerText.trim().length })); if ((to !== g.at) || g.n < 40) lost.push(r + ' → ' + JSON.stringify(g)); }
  ok(!lost.length, 'every address of a page that left opens the page that took over ' + lost.join('; '));
  await ctx.close();

  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
