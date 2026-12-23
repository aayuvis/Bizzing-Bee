/* THE FIVE-TAB LAYOUT IS WHAT EVERY DEVICE OPENS (23 Dec 2026). Owner: "then i would go ahead and replace originial with the new one
   and put original in archive somewhere", then "Wire the new app into bizzing bee.com".
   The layout's own screens are simple-layout's, simple-walk's, swipe-cards', my-lists', simple-worlds' and simple-review's. This one holds the SWITCH:
     1. a stranger's whole first visit — the landing, setup, the first word, the first lesson — by real taps, at the plain address;
     2. a speller who has been here (no choice on the device: everyone on the day it changes) opens straight on Today. No frame of
        the original is ever drawn, on a fast line or while the layout's own file is still on the wire;
     3. a device a grown-up put back on the original stays there, visit after visit, and never fetches the new layout to get there;
     4. the switch is behind the grown-up PIN, works both ways, is kept, and changes no word, coin or stop;
     5. the addresses: #/original, #/simple, #/home, #/continue, and a game's and a tool's own, open in the layout the device has;
     6. the way back to the Hive (?from=hive) is on Today, and nowhere when the child did not come from it;
     7. the opening page shows the app as it is: its pictures load, and they are the ones qa/app-shots.cjs takes.
   Proved by breaking (one file changed in a scratch root, SB_ROOT; the parts that fail in brackets): the default back to the original
   [1, 2]; no wait frame, so the old shell stands in while the layout's file is on the wire [2: blank → ORIGINAL → new]; the parse-time
   peek reading '1' whatever the device says [3: the next visit fetched the new layout]; openOriginal not keeping its choice [3, 4];
   openOriginal adding a coin [4]; Continue opening the Atlas's own stop page [5]; the Hive's door drawn nowhere [6]; a picture named on
   the opening page that qa/app-shots.cjs does not take [7]. Eight, all red.
   Served over http (tests/lib/serve.cjs). ONLY=<part number,…> runs some of it (never exits 0).
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/new-default.cjs                                     */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, part = (n) => !ONLY || ONLY.includes(String(n));
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, mast: { rhythm: { b: 3, ok: 3, t: 1 } } };
/* every frame of the page's life: which layout stood on it */
const WATCH = () => { const L = window._seen = []; const t = () => { const r = document.getElementById('root'), has = (s) => !!(r && r.querySelector(s));
  const k = has('.sb-fam-bar,.sb-header-sticky,.sb-tabbar,.sb-home') ? 'ORIGINAL' : has('.sbs .sbs-page') ? 'new' : has('.sb-late') ? 'wait' : 'blank'; if (L[L.length - 1] !== k) L.push(k); requestAnimationFrame(t); }; requestAnimationFrame(t); };
const PHONE = { n: 'phone', w: 390, h: 844, m: 1 }, DESK = { n: 'desk', w: 1280, h: 800 };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m, serviceWorkers: 'block' });
    await ctx.addInitScript(WATCH);
    if (o.kept) await ctx.addInitScript((k) => { for (const x in k) localStorage.setItem(x, k[x]); }, o.kept);
    else if (o.kid !== false) await ctx.addInitScript(([k, s]) => { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] })); if (s) localStorage.setItem('sb_simple', s); }, [KID, o.stored || '']);
    const asked = []; ctx.on('request', (r) => asked.push(r.url().replace(/\?.*$/, '').split('/').pop()));
    if (o.slow) await ctx.route(/app3-simple\.js/, async (r) => { await new Promise((z) => setTimeout(z, 1800)); r.continue(); });
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL + (o.at || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('#root > div'), null, 20000);
    return { ctx, pg, asked }; };
  const drawn = (pg) => until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 20000);
  /* a background file that lands redraws the page: a control replaced while it is being scrolled to is found again */
  const tap = async (pg, vp, sel) => { const l = pg.locator(sel).first();
    for (let i = 0; ; i++) { try { await l.scrollIntoViewIfNeeded({ timeout: 8000 }); break; } catch (e) { if (i > 3 || !/not attached/.test(e.message)) throw e; } }
    if (vp.m) await l.tap(); else await l.click(); };
  const kept = (pg) => pg.evaluate(() => Object.assign({}, localStorage));

  /* 1. a stranger */
  if (part(1)) await Promise.all([PHONE, DESK].map(async (vp) => { const { ctx, pg } = await open(vp, { kid: false });
    ok(await pg.evaluate(() => state.screen === 'landing'), `${vp.n}: a new device opens on the opening page`);
    await tap(pg, vp, '[data-act="goSignup"]'); await until(pg, () => state.screen === 'onboarding', null, 8000); await tap(pg, vp, '[data-inp="onDraftName"]'); await pg.keyboard.type('Ada');
    for (let i = 0; i < 8 && await pg.evaluate(() => state.screen === 'onboarding'); i++) { const k = await pg.evaluate(() => onbKey()); await tap(pg, vp, '.sb-onb-next'); await until(pg, (k) => state.screen !== 'onboarding' || onbKey() !== k, k, 20000); }
    await until(pg, () => state.nav === 'firstword' && !!document.querySelector('.sbs input'), null, 25000);
    const w = await pg.evaluate(() => ({ nav: state.nav, sbs: !!document.querySelector('.sbs'), word: state.fw && state.fw.w && (state.fw.w.w || state.fw.w) }));
    ok(w.nav === 'firstword' && w.sbs, `${vp.n}: setup ends on the first word, in the new layout`);
    await pg.locator('.sbs input').first().fill(String(w.word)); await pg.keyboard.press('Enter'); await until(pg, () => !!document.querySelector('[data-act="fwGo"],[data-act="fwNext"],[data-act="fwDone"],[data-act="fwLesson"]'), null, 8000);
    const go = await pg.evaluate(() => { const e = [...document.querySelectorAll('.sbs button')].find((x) => /first lesson/i.test(x.innerText)); return e && e.getAttribute('data-act'); });
    if (go) { await tap(pg, vp, `[data-act="${go}"]`); await until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card'), null, 30000); }
    ok(!!go && await pg.evaluate(() => state.nav === 'walk'), `${vp.n}: and one tap more is inside the first stop`);
    await pg.evaluate(() => app.simpleBack()); await drawn(pg);
    const seen = await pg.evaluate(() => window._seen); ok(!seen.includes('ORIGINAL') && await pg.evaluate(() => state.nav === 'simple' && SB_STORE.get('simple') !== '0'), `${vp.n}: the X goes to Today, and the original was never on the screen (${seen.join(' → ')})`);
    await ctx.close(); }));

  /* 2. everyone on the day it changes: a speller on the device and no choice made */
  if (part(2)) await Promise.all([[PHONE, 0], [DESK, 0], [PHONE, 1], [DESK, 1]].map(async ([vp, slow]) => { const { ctx, pg } = await open(vp, { slow }); await drawn(pg); await pg.waitForTimeout(700);
    const s = await pg.evaluate(() => ({ seen: window._seen, nav: state.nav, tab: state.sTab || 'today', name: document.querySelector('.sbs').innerText.includes('Ahana'), hash: location.hash }));
    ok(s.nav === 'simple' && s.tab === 'today' && !s.seen.includes('ORIGINAL') && s.name && (!slow || s.seen.includes('wait')), `${vp.n}${slow ? ', the layout’s file 1.8 s late' : ''}: a speller with no choice on the device opens on Today, and never sees the original go by (${s.seen.join(' → ')})`);
    await ctx.close(); }));

  /* 3 + 4. the grown-ups' switch */
  if (part(3) || part(4)) for (const vp of [PHONE, DESK]) { const { ctx, pg } = await open(vp); await drawn(pg);
    const rec = () => pg.evaluate(() => { const c = active(); return JSON.stringify([c.name, c.coins, c.mast, c.missed, c.trail.done]); }), r0 = await rec();
    await pg.evaluate(() => app.openSettings()); await until(pg, () => !!document.querySelector('[data-act="setGrownOpen"]'), null, 8000);
    ok(await pg.evaluate(() => !document.querySelector('[data-act="toggleOriginal"]')), `${vp.n}: Settings offers a child no switch of layout`);
    await tap(pg, vp, '[data-act="setGrownOpen"]'); await until(pg, () => !!state.pinDlg, null, 5000); await pg.evaluate(() => '1234'.split('').forEach((k) => app.pinKey(k)));
    await until(pg, () => !!document.querySelector('[data-act="toggleOriginal"]'), null, 8000); await tap(pg, vp, '[data-act="toggleOriginal"]');
    await until(pg, () => !!document.querySelector('.sb-fam-bar') && !document.querySelector('.sbs'), null, 15000);
    const o = await pg.evaluate(() => ({ nav: state.nav, st: SB_STORE.get('simple'), set: state.settingsOpen, tabs: NAV_TABS().length, bar: !!document.querySelector('.sb-fam-bar') }));
    ok(o.nav === 'home' && o.st === '0' && !o.set && o.bar && o.tabs >= 5, `${vp.n}: behind the PIN, "Original layout" brings the original back on its Home`);
    ok(await rec() === r0, `${vp.n}: and the words, coins and stops are the same ones`);
    const k = await kept(pg); await ctx.close();
    const n = await open(vp, { kept: k }); await until(n.pg, () => !!document.querySelector('.sb-fam-bar'), null, 15000); await n.pg.waitForTimeout(500);
    ok(await n.pg.evaluate(() => state.nav === 'home' && !window._seen.includes('new')) && !n.asked.includes('app3-simple.js'), `${vp.n}: the next visit is still the original, and the new layout’s code was not fetched for it`);
    await n.pg.evaluate(() => app.openSettings()); await tap(n.pg, vp, '[data-act="setGrownOpen"]'); await until(n.pg, () => !!state.pinDlg, null, 5000); await n.pg.evaluate(() => '1234'.split('').forEach((k) => app.pinKey(k)));
    await until(n.pg, () => !!document.querySelector('[data-act="toggleOriginal"]'), null, 8000); await tap(n.pg, vp, '[data-act="toggleOriginal"]'); await drawn(n.pg);
    ok(await n.pg.evaluate(() => state.nav === 'simple' && SB_STORE.get('simple') === '1' && !document.querySelector('.sb-fam-bar')), `${vp.n}: the same row brings the new layout back`);
    await n.ctx.close(); }

  /* 5. the addresses */
  if (part(5)) { const see = async (at, o) => { const { ctx, pg } = await open(PHONE, Object.assign({ at }, o || {})); await until(pg, () => !!document.querySelector('.sbs, .sb-fam-bar') && !document.querySelector('.sb-late'), null, 20000); await pg.waitForTimeout(1500);
      const r = await pg.evaluate(() => ({ nav: state.nav, tab: state.sTab, neu: !!document.querySelector('.sbs'), old: !!document.querySelector('.sb-fam-bar'), x: !!document.querySelector('.sbs-x'), st: SB_STORE.get('simple'), hash: location.hash })); await ctx.close(); return r; };
    const [orig, simp, home, cont, gym, medals, stay, back] = await Promise.all([see('#/original'), see('#/simple/learn'), see('#/home'), see('#/continue')]).then(async (a) => a.concat(await Promise.all([see('#/gym'), see('#/collection'), see('#/collection', { stored: '0' }), see('#/simple', { stored: '0' })])));
    ok(orig.old && !orig.neu && orig.st === '0', `#/original opens the original, and the device keeps it (${JSON.stringify(orig)})`);
    ok(simp.neu && simp.tab === 'learn' && simp.st === '1', '#/simple/learn opens the Learn tab');
    ok(home.neu && home.nav === 'simple' && !home.old, '#/home (every old bookmark) is Today');
    ok(cont.neu && cont.nav === 'walk' && !cont.old, `#/continue (the Hive's link) is inside the next stop (${cont.nav})`);
    ok(gym.neu && gym.x && gym.nav === 'gym' && medals.neu && medals.x && medals.nav === 'collection', 'a game’s and a shelf’s own address open in the new layout’s frame, with its X');
    ok(stay.old && !stay.neu && stay.nav === 'collection', 'the same address on a device kept on the original opens in the original');
    ok(back.neu && back.st === '1', 'and #/simple brings that device to the new layout'); }

  /* 6. the way back to the Hive */
  if (part(6)) { const q = async (at, vp) => { const { ctx, pg } = await open(vp, { at }); await drawn(pg); const r = await pg.evaluate(() => { const L = () => [...document.querySelectorAll('.sbs-main a[data-door="hive"]')].map((a) => [a.innerText.trim(), a.href, Math.round(a.getBoundingClientRect().height)]);
        const t = L(); app.simpleTab('me'); return { today: t, me: L(), url: SB_SHELL.HIVE_URL }; }); await ctx.close(); return r; };
    const a = await q('?from=hive', PHONE), c = await q('', PHONE);
    ok(a.today.length === 1 && /my day/i.test(a.today[0][0]) && a.today[0][1].startsWith(a.url) && a.today[0][2] >= 44, `a child who came from the Hive has one way back on Today (${JSON.stringify(a.today)})`);
    ok(!c.today.length && c.me.length === 1 && c.me[0][1].startsWith(c.url) && c.me[0][2] >= 44, `one who did not sees none there, and Me has the door (${JSON.stringify(c.me)})`); }

  /* 7. the opening page's pictures */
  if (part(7)) { const { ctx, pg } = await open(DESK, { kid: false });
    const want = await pg.evaluate(() => SB_SHOTS.map((x) => x[0])), took = [...require('fs').readFileSync(path.join(ROOT, 'qa/app-shots.cjs'), 'utf8').matchAll(/shot\('([\w-]+)'/g)].map((m) => m[1]);
    ok(want.length >= 3 && want.every((n) => took.includes(n)), `every picture of the app on the opening page is one qa/app-shots.cjs takes (${want.join(', ')})`);
    const got = []; for (const n of want) { await pg.evaluate((n) => { const i = [...document.querySelectorAll('img')].find((x) => (x.getAttribute('data-lsrc') || x.src).includes('/' + n + '.webp')); if (i) i.scrollIntoView({ block: 'center' }); }, n);
      got.push(await until(pg, (n) => { const i = [...document.querySelectorAll('img')].find((x) => x.src.includes('/' + n + '.webp')); return !!i && i.complete && i.naturalWidth === 1200; }, n, 8000)); }
    ok(got.every(Boolean), 'and each of them loads when it is scrolled to'); await ctx.close(); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fails ? `\n${fails} FAILED` : ONLY ? '\n(part of it) ok' : '\nALL OK'); process.exit(fails || ONLY ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
