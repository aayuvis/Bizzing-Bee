/* THE FIRST SCREEN, WHOEVER OPENS THE APP (23 Dec 2026; the five tabs are the only layout since 25 Dec 2026, owner: "original
   layout then can go"). The layout's own screens are simple-layout's, simple-walk's, swipe-cards', my-lists', simple-worlds' and
   simple-review's. This one holds the ways in:
     1. a stranger's whole first visit — the landing, setup, the first word, the first lesson — by real taps, at the plain address;
     2. a speller who has been here opens straight on Today, on a fast line or while the layout's own file is still on the wire,
        and nothing but a wait frame stands before it;
     3. a device a grown-up had put back on the original (its stored choice, sb_simple '0', is still on it) opens on Today too, with
        the same words, coins and stops, and Settings → Grown-ups offers no other layout;
     5. the addresses: #/original, #/simple, #/home, #/continue, and a game's and a tool's own;
     6. the way back to the Hive (?from=hive) is on Today, and nowhere when the child did not come from it;
     7. the opening page shows the app as it is: its pictures load, and they are the ones qa/app-shots.cjs takes.
   Proved by breaking (one file changed in a scratch root, SB_ROOT; the parts that fail in brackets): Continue opening the Atlas's
   own stop page [5]; the Hive's door drawn nowhere [6]; a picture named on the opening page that qa/app-shots.cjs does not take [7].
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
  const k = has('.sbs .sbs-page') ? 'new' : has('.sb-late') ? 'wait' : 'blank'; if (L[L.length - 1] !== k) L.push(k); requestAnimationFrame(t); }; requestAnimationFrame(t); };
const PHONE = { n: 'phone', w: 390, h: 844, m: 1 }, DESK = { n: 'desk', w: 1280, h: 800 };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m, serviceWorkers: 'block' });
    await ctx.addInitScript(WATCH);
    if (o.kid !== false) await ctx.addInitScript(([k, s]) => { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] })); if (s) localStorage.setItem('sb_simple', s); }, [KID, o.stored || '']);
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

  /* 1. a stranger */
  if (part(1)) await Promise.all([PHONE, DESK].map(async (vp) => { const { ctx, pg } = await open(vp, { kid: false });
    ok(await pg.evaluate(() => state.screen === 'landing'), `${vp.n}: a new device opens on the opening page`);
    await tap(pg, vp, '[data-act="goSignup"]'); await until(pg, () => state.screen === 'onboarding', null, 8000); await tap(pg, vp, '[data-inp="onDraftName"]'); await pg.keyboard.type('Ada');
    for (let i = 0; i < 8 && await pg.evaluate(() => state.screen === 'onboarding'); i++) { const k = await pg.evaluate(() => onbKey()); await tap(pg, vp, '.sb-onb-next'); await until(pg, (k) => state.screen !== 'onboarding' || onbKey() !== k, k, 20000); }
    await until(pg, () => state.nav === 'firstword' && !!document.querySelector('.sbs input'), null, 25000);
    const w = await pg.evaluate(() => ({ nav: state.nav, sbs: !!document.querySelector('.sbs'), word: state.fw && state.fw.w && (state.fw.w.w || state.fw.w) }));
    ok(w.nav === 'firstword' && w.sbs, `${vp.n}: setup ends on the first word`);
    await pg.locator('.sbs input').first().fill(String(w.word)); await pg.keyboard.press('Enter'); await until(pg, () => !!document.querySelector('[data-act="fwGo"],[data-act="fwNext"],[data-act="fwDone"],[data-act="fwLesson"]'), null, 8000);
    const go = await pg.evaluate(() => { const e = [...document.querySelectorAll('.sbs button')].find((x) => /first lesson/i.test(x.innerText)); return e && e.getAttribute('data-act'); });
    if (go) { await tap(pg, vp, `[data-act="${go}"]`); await until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card'), null, 30000); }
    ok(!!go && await pg.evaluate(() => state.nav === 'walk'), `${vp.n}: and one tap more is inside the first stop`);
    await pg.evaluate(() => app.simpleBack()); await drawn(pg);
    const seen = await pg.evaluate(() => window._seen); ok(await pg.evaluate(() => state.nav === 'simple' && (state.sTab || 'today') === 'today'), `${vp.n}: the X goes to Today (${seen.join(' → ')})`);
    await ctx.close(); }));

  /* 2. a speller on the device */
  if (part(2)) await Promise.all([[PHONE, 0], [DESK, 0], [PHONE, 1], [DESK, 1]].map(async ([vp, slow]) => { const { ctx, pg } = await open(vp, { slow }); await drawn(pg); await pg.waitForTimeout(700);
    const s = await pg.evaluate(() => ({ seen: window._seen, nav: state.nav, tab: state.sTab || 'today', name: document.querySelector('.sbs').innerText.includes('Ahana'), hash: location.hash }));
    ok(s.nav === 'simple' && s.tab === 'today' && s.name && (!slow || s.seen.includes('wait')), `${vp.n}${slow ? ', the layout’s file 1.8 s late, behind the wait frame' : ''}: a speller opens on Today (${s.seen.join(' → ')})`);
    await ctx.close(); }));

  /* 3. a device that was put back on the original */
  if (part(3)) for (const vp of [PHONE, DESK]) { const { ctx, pg } = await open(vp, { stored: '0' }); await drawn(pg);
    const s = await pg.evaluate(() => { const c = active(); return { nav: state.nav, tab: state.sTab || 'today', rec: [c.name, c.coins, Object.keys(c.trail.done).length, Object.keys(c.mast || {}).length] }; });
    ok(s.nav === 'simple' && s.tab === 'today' && s.rec.join() === ['Ahana', 40, 2, 1].join(), `${vp.n}: a device once put back on the original opens on Today, with the same words, coins and stops (${JSON.stringify(s)})`);
    await pg.evaluate(() => app.openSettings()); await until(pg, () => !!document.querySelector('[data-act="setGrownOpen"]'), null, 8000);
    await tap(pg, vp, '[data-act="setGrownOpen"]'); await until(pg, () => !!state.pinDlg, null, 5000); await pg.evaluate(() => '1234'.split('').forEach((k) => app.pinKey(k)));
    await until(pg, () => !state.pinDlg && document.querySelectorAll('[data-sec="grownups"] .bz-row').length > 1, null, 8000);
    const g = await pg.evaluate(() => ({ n: document.querySelectorAll('[data-sec="grownups"] .bz-row').length, old: /original layout/i.test(document.querySelector('[data-sec="grownups"]').innerText) }));
    ok(g.n > 1 && !g.old, `${vp.n}: and behind the PIN there is no other layout to choose (${g.n} rows)`); await ctx.close(); }

  /* 5. the addresses */
  if (part(5)) { const see = async (at, o) => { const { ctx, pg } = await open(PHONE, Object.assign({ at }, o || {})); await until(pg, () => !!document.querySelector('.sbs') && !document.querySelector('.sb-late'), null, 20000); await pg.waitForTimeout(1500);
      const r = await pg.evaluate(() => ({ nav: state.nav, tab: state.sTab, neu: !!document.querySelector('.sbs'), x: !!document.querySelector('.sbs-x'), hash: location.hash })); await ctx.close(); return r; };
    const [orig, simp, home, cont, gym, medals, prac] = await Promise.all([see('#/original'), see('#/simple/learn'), see('#/home'), see('#/continue')]).then(async (a) => a.concat(await Promise.all([see('#/gym'), see('#/collection'), see('#/practice')])));
    ok(orig.neu && orig.nav === 'simple' && (orig.tab || 'today') === 'today', `#/original (an old bookmark) is Today (${JSON.stringify(orig)})`);
    ok(simp.neu && simp.tab === 'learn', '#/simple/learn opens the Learn tab');
    ok(home.neu && home.nav === 'simple', '#/home (every old bookmark) is Today');
    ok(cont.neu && cont.nav === 'walk', `#/continue (the Hive's link) is inside the next stop (${cont.nav})`);
    ok(gym.neu && gym.x && gym.nav === 'gym' && medals.neu && medals.x && medals.nav === 'collection', 'a game’s and a shelf’s own address open full screen, with the X');
    ok(prac.neu && prac.nav === 'mylists', `#/practice (the old Word Gym page) is My lists (${prac.nav})`); }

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
