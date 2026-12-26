/* THE FRONT DOOR, WALKED ONCE BY A NEW FAMILY: landing → account → setup → first word → the five tabs → The Book Series.

   Nothing on the way may be missing its picture. It once was: `--exclude=./app-art/spines` sat in both deploy scripts for
   seventeen days, so every published build drew 23 book titles over 23 broken images, and nothing caught it — the deploy's
   asset step greps for LITERAL paths and those were built from a table, a missing <img> is loud on screen and silent
   everywhere else, and every headless test loaded the SOURCE folder, where the files had always been. The deploy scripts
   count the art trees now; this is the same check from the app's side. Point it at what was actually published with

     SHELF_SRC=/path/to/gh-pages-worktree node tests/front-door.cjs

   (The painted shelf itself left with the original layout, 25 Dec 2026; The Book Series opens its own page of covers. This
   was tests/shelf-art.cjs.)                                                                                          */
'use strict';
const { chromium } = require('playwright');
const SRC = process.env.SHELF_SRC || require('path').resolve(__dirname, '..');
let fails = 0;
const ok = (b, msg) => { console.log((b ? '  OK   ' : '  FAIL ') + msg); if (!b) fails++; };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const pg = await b.newPage({ viewport: { width: 1320, height: 940 } });
  const errs = [], failed = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  pg.on('requestfailed', r => {
    const u = r.url();
    if (!/raw\.githubusercontent|\/voice\//.test(u)) failed.push(u.split('/').pop().slice(0, 50));
  });
  console.log('\n  tree: ' + SRC + '\n');
  await pg.goto('file://' + SRC + '/index.html');
  await pg.waitForTimeout(7000);

  const vis = 'x => x && x.offsetParent !== null';
  await pg.evaluate(() => {
    const b = [...document.querySelectorAll('a,button')].find(x => /start free/i.test(x.textContent || ''));
    if (b) b.click();
  });
  await pg.waitForTimeout(2500);
  await pg.evaluate(() => {
    const set = (el, v) => { if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set([...document.querySelectorAll('input')].find(x => /email/i.test(x.type + x.placeholder + x.name)), 'parent@example.com');
    set([...document.querySelectorAll('input')].find(x => x.type === 'password'), 'hunter2hunter2');
    const go = [...document.querySelectorAll('button')].find(x => /create account/i.test(x.textContent || ''));
    if (go) go.click();
  });
  await pg.waitForTimeout(4000);

  /* onboarding is three steps and onbNext REFUSES each one until its choice is made
     — a name, then a world (the Hive only LOOKS preselected), then a daily goal. */
  for (let i = 0; i < 8; i++) {
    await pg.evaluate(() => {
      const vis = el => el && el.offsetParent !== null;
      const t = [...document.querySelectorAll('input[type=text],input:not([type])')].find(vis);
      if (t && !t.value) { t.value = 'Ahana'; t.dispatchEvent(new Event('input', { bubbles: true })); }
      const band = [...document.querySelectorAll('button,label,[role=button]')].find(x => vis(x) && /school bee age/i.test(x.textContent || ''));
      if (band) band.click();
      const world = [...document.querySelectorAll('[data-act="onbWorld"]')].find(vis);
      if (world) world.click();
      const goal = [...document.querySelectorAll('[data-act="pickGoal"]')].find(vis);
      if (goal) goal.click();
      const nx = [...document.querySelectorAll('[data-act="onbNext"]')].filter(vis).pop();
      if (nx) nx.click();
    });
    await pg.waitForTimeout(2200);
    if (await pg.evaluate(() => [...document.querySelectorAll('button,a')].some(x => /^Explore$/i.test((x.textContent || '').trim())))) break;
  }
  await pg.waitForTimeout(3000);

  /* setup ends on the first word, which owns the screen; the tabs are there once it is left for Today */
  const first = await pg.evaluate(() => state.nav); await pg.evaluate(() => app.openSimple('today')); await pg.waitForTimeout(1500);
  ok(first === 'firstword', `setup ends on the first word (${first})`);
  const home = await pg.evaluate(() => [...document.querySelectorAll('button,a')]
    .map(x => (x.textContent || '').trim())
    .filter(t => /^(Today|Learn|Review|Explore|Me)$/.test(t)));   // brief 4.5 decision 1 (10 Oct 2026): six tabs, the Word Gym under the Atlas; Analogies released by the owner the same day
  ok(new Set(home).size === 5, `the five tabs are there after onboarding — ${[...new Set(home)].join(' · ') || 'NONE'}`);
  /* every tab, then the books from Explore, by the child's own taps */
  for (const t of ['learn', 'review', 'me', 'explore']) { await pg.locator(`.sbs-tab[data-arg="${t}"]:visible`).first().click(); await pg.waitForTimeout(700); }
  await pg.locator('.sbs-tile[data-act="openBooks"]').first().click();
  await pg.waitForFunction(() => state.nav === 'reader' && !!document.querySelector('.rd-shelf') || !!state.pinDlg || !!state.showTiers, null, { timeout: 20000 }).catch(() => {});
  let gate = await pg.evaluate(() => state.nav !== 'reader');
  if (gate) await pg.evaluate(() => { state.pinDlg = null; state.showTiers = null; SB_LAZY.need('reader', () => SB_READER.shelf()); });   // a free family meets the grown-ups' door; the page behind it is looked at all the same
  await pg.waitForFunction(() => { const i = [...document.querySelectorAll('.rd-shelf img')]; return i.length > 0; }, null, { timeout: 20000 }).catch(() => {});
  await pg.evaluate(async () => { for (const i of document.querySelectorAll('.rd-shelf img')) { i.loading = 'eager'; } }); await pg.waitForTimeout(3000);
  const shelf = await pg.evaluate(() => { const im = [...document.querySelectorAll('.rd-shelf img')]; return { n: im.length, books: document.querySelectorAll('.rd-shelf button').length, loaded: im.filter((x) => x.complete && x.naturalWidth > 0).length,
    broken: im.filter((x) => x.complete && x.naturalWidth === 0).map((x) => x.src.split('/').pop()).slice(0, 6) }; });
  await b.close();

  ok(shelf.books >= 20, `The Book Series shows its volumes (${shelf.books} books, ${shelf.n} covers${gate ? '; a free family is asked for the family plan first' : ''})`);
  ok(shelf.n > 0 && shelf.loaded === shelf.n, shelf.broken.length ? `${shelf.broken.length} cover(s) failed to load: ${shelf.broken.join(', ')}` : `every cover loaded (${shelf.loaded}/${shelf.n})`);
  const art = [...new Set(failed)].filter(f => /\.(png|jpg|jpeg|webp|svg)$/i.test(f));
  ok(!art.length, art.length ? `art that 404ed on the way: ${art.slice(0, 6).join(', ')}` : 'no art 404ed anywhere on the route');
  ok(!errs.length, 'no page errors from landing to the books' + (errs.length ? ': ' + errs[0] : ''));

  console.log(fails ? `\n${fails} FAILED\n` : '\nall good\n');
  process.exit(fails ? 1 : 0);
})();
