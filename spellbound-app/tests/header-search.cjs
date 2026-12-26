/* THE SEARCH, one tap from every tab: the magnifier opens a page with the box already in hand; type, see suggestions,
   Enter opens the Finder on the query, a suggestion opens that word's card, the close button (and a tab) puts it away.
   MOVED from the original layout's top bar 25 Dec 2026 (owner: "original layout then can go").
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/header-search.cjs */
const { chromium } = require('playwright');
const root = require('path').resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const errs = [];
  for (const vp of [{width:1180,height:900,n:'desktop'},{width:390,height:844,n:'phone'}]) {
    const pg = await b.newPage({ viewport: { width: vp.width, height: vp.height } });
    pg.on('pageerror', e => errs.push(vp.n + ' pageerror: ' + e.message));
    await pg.goto('file://' + root + '/index.html');
    await pg.waitForTimeout(3200);
    await pg.evaluate(() => { state.children=[{name:'T',avatar:'bee',coins:900,pow:{},age:9,
      lists:{default:{xp:30}},activeList:'default',missed:[],unlockedThemes:['spellbound'],
      unlockedConcepts:{},unlockedLists:{},questPath:'journey'}];
      state.activeIdx=0; state.screen='app'; app.simpleTab('today'); });
    await pg.waitForTimeout(700);

    for (const t of ['today', 'learn', 'review', 'explore', 'me']) { await pg.evaluate((t) => app.simpleTab(t), t); await pg.waitForTimeout(150);
      const s = await pg.evaluate(() => { const e = document.querySelector('.sbs-seek'); if (!e) return 0; const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); });
      if (s < 44) errs.push(vp.n + ' ' + t + ': no magnifier, or one under 44px (' + s + ')'); }
    const find = async () => { await pg.evaluate(() => app.simpleTab('today')); await pg.waitForTimeout(200); await pg.click('.sbs-seek'); await pg.waitForSelector('.sbs-fbox input'); };
    await find();
    if (!await pg.evaluate(() => document.activeElement === document.querySelector('.sbs-fbox input'))) errs.push(vp.n + ': the box is not in hand when the page opens');
    const w = await pg.evaluate(() => Math.round(document.querySelector('.sbs-fbox').getBoundingClientRect().width));
    if (w < 150) errs.push(vp.n + ': search bar only ' + w + 'px wide');

    // typing shows suggestions, and the caret survives the re-render
    /* Since FIX-BEE N2 the second word shard is lazy: focusing the search asks for it (a door
       in boot-lazy.js), and "irid…" lives in it. Wait for it the way a child would wait a
       moment for the list to fill, then type. */
    await pg.evaluate(() => new Promise(r => SB_LAZY.need('words', r)));
    await pg.keyboard.type('irid', { delay: 45 });
    await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => ({
      val: document.querySelector('.sbs-fbox input').value,
      focused: document.activeElement === document.querySelector('.sbs-fbox input'),
      caret: document.querySelector('.sbs-fbox input').selectionStart,
      rows: [...document.querySelectorAll('.sbs-hit b')].map(e => e.textContent.trim()),
      seeAll: !!document.querySelector('[data-act="simpleAll"]'),
      ow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    }));
    if (r.val !== 'irid') errs.push(vp.n + ': input holds "' + r.val + '" after typing "irid"');
    if (!r.focused) errs.push(vp.n + ': the input lost focus while typing (render clobbered it)');
    if (r.caret !== 4) errs.push(vp.n + ': caret jumped to ' + r.caret);
    if (!r.rows.length) errs.push(vp.n + ': no suggestions for "irid"');
    if (r.rows.length && !r.rows.some(x => /^irid/i.test(x))) errs.push(vp.n + ': suggestions do not start with the query — ' + r.rows.join(','));
    if (r.rows.length > 7) errs.push(vp.n + ': ' + r.rows.length + ' suggestions (capped at 7)');
    if (!r.seeAll) errs.push(vp.n + ': no "see all matches" row');
    if (r.ow) errs.push(vp.n + ': H-OVERFLOW with the dropdown open');

    // arrow-down then Enter takes the highlighted suggestion
    await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(250);
    const hi = await pg.evaluate(() => { const e = document.querySelector('.sbs-hit.on'); return e ? e.querySelector('b').textContent.trim() : null; });
    if (!hi) errs.push(vp.n + ': ArrowDown did not highlight a suggestion');
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(700);
    const afterPick = await pg.evaluate(() => ({ nav: state.nav, sel: state.finderSel && state.finderSel.w, hq: state.hq }));
    if (afterPick.nav !== 'finder') errs.push(vp.n + ': Enter on a suggestion landed on nav=' + afterPick.nav);
    if (hi && afterPick.sel && afterPick.sel.toLowerCase() !== hi.toLowerCase())
      errs.push(vp.n + ': picked "' + hi + '" but opened "' + afterPick.sel + '"');
    if (afterPick.hq) errs.push(vp.n + ': the bar did not clear after picking');

    // plain Enter (no highlight) opens the Finder on the typed query
    await find();
    await pg.keyboard.type('quixotic', { delay: 30 });
    await pg.waitForTimeout(400);
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(700);
    const afterGo = await pg.evaluate(() => ({ nav: state.nav, q: state.finderQ, hq: state.hq }));
    if (afterGo.nav !== 'finder') errs.push(vp.n + ': Enter did not open the Finder');
    if (afterGo.q !== 'quixotic') errs.push(vp.n + ': the Finder opened on "' + afterGo.q + '"');
    if (afterGo.hq) errs.push(vp.n + ': the bar did not clear on Enter');

    // the close button puts the page away, and it opens empty the next time
    await find(); await pg.keyboard.type('bee', { delay: 30 });
    await pg.waitForTimeout(400);
    if (!await pg.evaluate(() => !!document.querySelector('.sbs-hits'))) errs.push(vp.n + ': no suggestions for "bee"');
    await pg.click('[data-act="simpleFind"][data-arg="close"]'); await pg.waitForTimeout(300);
    if (await pg.evaluate(() => !!document.querySelector('.sbs-fbox') || !document.querySelector('.sbs-tab'))) errs.push(vp.n + ': the close button did not bring the tab back');
    await pg.click('.sbs-seek'); await pg.waitForTimeout(300);
    if (await pg.evaluate(() => document.querySelector('.sbs-fbox input').value)) errs.push(vp.n + ': the last search was still in the box');
    await pg.close();
  }
  await b.close();
  console.log(errs.length ? 'FAIL\n' + errs.join('\n') : 'PASS — a real search bar: live suggestions, arrow keys, Enter to the Finder, taps to the word');
  process.exit(errs.length ? 1 : 0);
})();
