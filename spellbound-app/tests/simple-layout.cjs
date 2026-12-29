/* BEE SIMPLE (app3-simple.js, 23 Dec 2026): a simpler layout over the same app, under the same rules as the full one.

   Owner: "create a sub app within bizzing bee that is more simplistic but uses all of bee's resources without creating
   new"; then, while it was being built: "Check the UI and see if text fits in the boxes". Driven for real, over http:
     THE FRAME — #/simple opens it and the address follows the tabs; the five tabs are a bar on a phone and a rail on a
       desktop; an address of the layout that left (#/home, #/original, #/practice, #/play, #/library) opens its place here, and nothing of
       that layout is drawn; a page that fits does not scroll and the rail ends at the window's foot;
     ONE NEXT STEP — at most one honey button on any tab, exactly one on Today and on Learn; Today opens on the swipe cards,
       then Today's ten, then the next stop, and the honey button is the first of them not done;
     THE SAME APP UNDERNEATH — Start beside Today's ten opens Today's ten (today.js) with NO tab on the page and one close button;
       a right answer pays exactly one `answer` coin and writes the mastery record, a miss HOLDS on the miss panel until
       Next (today.js's own scoring, unchanged); the X comes back to Today; the tab labels are in Today's ten's
       shownWords (a word the page prints is never drawn); Learn's Start opens the stop the Atlas's own frontier names,
       Learn is a painted road whose locked cells open nothing under a finger or a stale tap; Review's number is Home's homeDueWords; every tab draws
       with the boot word tier held back (the split guard names scrSimple as word-free — this is the proof);
     A PLACE FOR EVERYTHING ("ensure there is a place to park assets that are critical, like the games and library") — every
       tab of the full app has a door here and every card of Play and tool of the Library has a tile on Explore, read
       from the app's own lists (a new one with no door fails); every tile opens by a real tap; "Family plan" is on
       exactly the tiles whose tap asks for it; a game's painted stage starts under the close bar; the X and a game's
       own way back both land on Explore, and no second back pill stands beside the X; homework shows while some is set;
     SWIPE ("swipe must be there") — by real touches: left and right turn the five tabs and stop at both ends, a scroll, a
       short drag and the browser's own edge swipe turn nothing, nothing turns inside Today's ten (a slide to the right there
       is not the browser's Back either: it threw the child out of the word on a touch-screen laptop), a redraw under the
       finger loses no swipe; a lesson's cards,
       the sayings turn the same way; ← → do the tabs from a keyboard;
     TEXT FITS — at 360 · 390 · 768 · 1024 · 1280, light and dusk, and at 360/390 with the Large text size (the app
       zooms 1.28×, so a 360 phone lays out at 281px): every tab and state, the nine regions of Learn, a long name, a
       long revision list, two spellers, Today's ten asking / missed / finished, a stop opened from Learn. For every
       piece of text: each line inside the box it sits in (a button, a block, a chip — anything with a fill, a border or
       a clip); no word broken across two lines (a break at a hyphen or a dot is allowed); no two pieces of text on top
       of each other. For every box: inside the box that holds it. No page wider than the screen. Every control at
       least 44px both ways.
     THE TWO WAYS IN — ?demo#/simple (the link a grown-up is handed) opens the layout with the sample speller, her label one line
       across the whole width; #/simple on a device with no speller goes through setup, the first word and into the first
       stop's walk, all in this layout.
     A LABEL THAT WOULD OVERFLOW GETS SMALLER ("if it overflows reduce font size"), never under 13px, and the layout stays.
   Proved by breaking (a scratch root of symlinks, ONE file replaced, SB_ROOT), each watched to fail its own check:
     fit — a region's number column back beside its name at Large text · the next-stop button 100% wide with margins · the stop
       page's title back over its Map pill · words broken anywhere · a number over its label · sbsFit off · sbsFitWord off ·
       the bees' pictures unconstrained;
     frame — the tab labels out of shownWords · two honey buttons and Today's ten's own head shown;
     fonts — the easy-font rule out · the miss panel's labels at their own row height; late meanings — today.js fill() off;
     places — a Library tool left out · no plan label · stageFit blind to the close bar · Play and the Library not mapped to
       Explore · the back pills beside the X · no homework row · no door to the painted map;
     swipe — turned the wrong way · no edge guard · any short drag counts · decks unwired and reversed · tabs that wrap round ·
       the browser's Back left on in a drill · the touch's end heard on root, not on the node it began on;
     ways in — the sample's label left to the desktop grid (it took the rail's column) · its whole text back on a phone · the
       address not kept through setup · setup ending on the full app's stop page · an X beside the first word · the first
       word's button its old colour.
   Run: node tests/simple-layout.cjs   (SKIP_FIT=1 leaves out the fit section, ONLY=ways runs just the two ways in: for such a proof, and never exits 0)        */
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { until } = require('./lib/wait.cjs');
const { EASY, fontCheck, wordFit, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const D = 864e5, NOW = Date.now();
const KID = (extra) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40,
  lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} },
  missed: [{ w: 'island', ts: NOW - 3 * D, n: 1 }, { w: 'friend', ts: NOW - 2 * D, n: 1 }, { w: 'castle', ts: NOW - 60e3, n: 1 }] }, extra || {});
const LONG_MISSED = ['incomprehensibilities', 'antidisestablishment', 'counterrevolutionaries', 'electroencephalograph', 'uncharacteristically',
  'interdisciplinary', 'acknowledgement', 'conscientiousness', 'onomatopoeia', 'mischievous', 'rhythm', 'necessary', 'separate', 'accommodate',
  'bureaucracy', 'liaison', 'questionnaire', 'surveillance', 'entrepreneur', 'pharaoh'].map((w, i) => ({ w, ts: NOW - (2 + i) * D, n: 1 }));

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT);
  const URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' });
  const errs = [];
  const open = async (kids, vp, opts) => {
    opts = opts || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m });
    await ctx.addInitScript(([ks, mode, size, font]) => { try { if (!localStorage.getItem('t_seed')) {
      localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode, pin: '1234', tz: size || 'normal', af: font || 'std', activeIdx: 0, children: ks }));
      localStorage.setItem('t_seed', '1'); } } catch (e) {} }, [kids, opts.mode || 'light', opts.size, opts.font]);
    if (opts.hold) await ctx.route(/words-data\.js/, () => {});   /* the boot word tier never arrives */
    let free = null; if (opts.late) { const gate = new Promise((r) => { free = r; }); await ctx.route(/words-data-2\.js/, async (r) => { await gate; r.continue(); }); }
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto(URL + (opts.hash || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('#root > div'), null, 20000);
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (opts.font === 'easy' ? EASY : '') });
    return { ctx, pg, free };
  };
  const tab = async (pg, t) => { await pg.evaluate((t) => app.simpleTab(t), t); await until(pg, (t) => !!document.querySelector('.sbs .sbs-page') && state.sTab === t, t, 8000); };
  const honey = (pg) => pg.evaluate(() => { const root = document.querySelector('.sbs'); if (!root) return -1;
    const acc = getComputedStyle(root).getPropertyValue('--s-acc').trim(); const probe = document.createElement('i'); probe.style.background = acc; root.appendChild(probe);
    const col = getComputedStyle(probe).backgroundColor; probe.remove();
    return [...root.querySelectorAll('button,[data-act]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).backgroundColor === col; })
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()); });

  /* ================= 0. the two ways in: the sample speller, and a device with no speller yet ================= */
  for (const vp of [{ n: 'phone', w: 390, h: 844, m: 1 }, { n: 'small phone', w: 360, h: 740, m: 1 }, { n: 'desk', w: 1280, h: 800 }]) {
    /* ?demo#/simple is the link a grown-up is handed: it opens the layout at once, with the sample's label above it */
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m }), pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto(URL + '?demo#/simple'); await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 20000);
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });   /* as open() does: the next stop's cell hops, and a box read mid-hop is out of its cell */
    const bad = [], seen = async (what) => { await pg.waitForTimeout(250); const f = await pg.evaluate(fitCheck);
      const g = await pg.evaluate(() => { const q = (s) => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; }; window.scrollTo(0, 0);
        const B = q('.sb-demo-bar'), R = q('.sbs-rail'), M = q('.sbs-main'), a = q('.sb-demo-bar a'), vw = document.documentElement.clientWidth;
        return { say: (document.querySelector('.sb-demo-bar') || {}).innerText || '', wide: !!B && B.left <= 0 && B.right >= vw - 1 && B.height <= 60, over: !!B && document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2).closest('.sb-demo-bar') !== null,
          rail: !R || (R.width <= 300 && R.top >= B.bottom - 1 && M.left >= R.right - 1), main: M.width >= (R ? vw - 301 : Math.min(vw, 1000) - 1), href: document.querySelector('.sb-demo-bar a').getAttribute('href') }; });
      if (f.bad.length) bad.push(what + ': ' + f.bad.slice(0, 2).join('; ')); if (!/Sample/.test(g.say) || !/Nothing here is saved/.test(g.say) || !g.wide || !g.over || !g.rail || !g.main || g.href !== 'index.html') bad.push(what + ': ' + JSON.stringify(g)); };
    for (const t of ['today', 'learn', 'review', 'explore', 'me']) { await tab(pg, t); await seen(t); }
    await tab(pg, 'learn'); await pg.click('.sbs-now .sbs-go'); await until(pg, () => !!document.querySelector('.wk-card .wk-next'), null, 30000); await seen('a stop\'s walk');
    ok(!bad.length, `${vp.n}: ?demo#/simple opens the layout with the sample speller; her label is one line across the whole width, above the tabs and never over or under them, on five tabs and in a walk` + (bad.length ? '\n         ' + bad.slice(0, 4).join('\n         ') : ''));
    await ctx.close();
    if (vp.w === 360) continue;
    /* #/simple with no speller on the device: setup, the first word and the first stop, and never the full layout */
    const c2 = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m }), p2 = await c2.newPage(); p2.on('pageerror', (e) => errs.push(e.message));
    await p2.goto(URL + '#/simple'); await until(p2, () => state.screen === 'landing' && !!document.querySelector('#root > div'), null, 20000);
    await p2.getByText('Start free').first().click(); await until(p2, () => state.screen === 'onboarding', null, 8000); await p2.fill('input[type=text],input:not([type])', 'Sam');
    for (let i = 0; i < 9 && await p2.evaluate(() => state.screen === 'onboarding'); i++) { await p2.locator('button:visible', { hasText: /^(Continue|Start spelling)/ }).last().click(); await p2.waitForTimeout(400); }
    await until(p2, () => state.nav === 'firstword' && !!document.querySelector('.fw-in'), null, 30000);
    const fw = await p2.evaluate(() => ({ sbs: !!document.querySelector('.sbs-focus .fw-card'), out: document.querySelectorAll('.sbs-tab,.sbs-x,.sb-fam-bar,.sb-tabbar').length })), ff = await p2.evaluate(fitCheck), h1 = [].concat(await honey(p2));
    ok(fw.sbs && fw.out === 0 && !ff.bad.length && h1.join() === 'Check', `${vp.n}: #/simple with no speller yet: setup ends in this layout; the first word owns the screen — no tab, no X, one honey button (${h1.join(' | ')}) ${ff.bad.slice(0, 3).join('; ')}`);
    await p2.fill('.fw-in', 'zz'); await p2.press('.fw-in', 'Enter'); await until(p2, () => !!document.querySelector('.fw-card .sb-miss'), null, 5000); const fm = await p2.evaluate(fitCheck);
    await p2.fill('.fw-in', await p2.evaluate(() => state.fw.w)); await p2.press('.fw-in', 'Enter'); await until(p2, () => state.fw.done && !!document.querySelector('.fw-go'), null, 5000); const fd = await p2.evaluate(fitCheck);
    ok(!fm.bad.length && !fd.bad.length, `${vp.n}: the first word missed, then right: the text fits ${fm.bad.concat(fd.bad).slice(0, 3).join('; ')}`);
    await p2.click('.fw-go'); await until(p2, () => state.nav === 'walk' && !!document.querySelector('.wk-card .wk-next'), null, 30000);
    ok(await p2.evaluate(() => (active().walk || {}).uid === SB_NEXT_STEP().arg && !document.querySelector('.sb-fam-bar')), `${vp.n}: and "Start your first lesson" is inside the first stop's walk`);
    await c2.close();
  }
  if (process.env.ONLY === 'ways') { await b.close(); srv.close(); console.log(`\nPARTIAL RUN (ways in): ${fails} failed`); process.exit(fails ? 1 : 2); }

  /* ================= 1. the frame, the one next step, the same app underneath (phone, then desktop) ================= */
  for (const vp of [{ n: 'phone', w: 390, h: 844, m: 1 }, { n: 'desk', w: 1280, h: 800 }]) {
    const { ctx, pg } = await open([KID()], vp, { hash: '#/simple' });
    await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000);
    const fr = await pg.evaluate(() => ({ fam: !!document.querySelector('.sb-fam-bar,.sb-tabbar,.sb-header-sticky'), bar: getComputedStyle(document.querySelector('.sbs-bar')).display, rail: getComputedStyle(document.querySelector('.sbs-rail')).display,
      tabs: [...document.querySelectorAll(innerWidth < 900 ? '.sbs-bar .sbs-tab' : '.sbs-rail .sbs-tab')].map((t) => t.innerText.trim().toLowerCase()), hash: location.hash }));
    ok(!fr.fam && fr.tabs.join() === 'today,learn,review,explore,me' && (vp.n === 'phone' ? fr.bar === 'flex' && fr.rail === 'none' : fr.rail === 'flex' && fr.bar === 'none'),
      `${vp.n}: #/simple draws the simple frame — five tabs as a ${vp.n === 'phone' ? 'bottom bar' : 'left rail'}, no family top bar (${fr.tabs.join(' ')})`);
    for (const t of ['today', 'learn', 'review', 'explore', 'me']) {
      await tab(pg, t); const h = await honey(pg), hash = await pg.evaluate(() => location.hash);
      const want = t === 'today' || t === 'learn' || t === 'review' ? 1 : 0;
      ok(h.length === want, `${vp.n} ${t}: ${want ? 'exactly one honey button' : 'no honey button'} (${h.join(' | ') || 'none'}) — address ${hash}`);
    }
    if (vp.n === 'phone') {
      /* Review's number is Home's */
      await tab(pg, 'review');
      const rv = await pg.evaluate(() => ({ n: +document.querySelector('.sbs-num').textContent, due: homeDueWords(active()).length, chips: [...document.querySelectorAll('.sbs-chips')][0].querySelectorAll('.sbs-chip').length }));
      ok(rv.n === rv.due && rv.chips === rv.due && rv.due === 2, `Review: the number and the chips are Home's homeDueWords (${rv.n} · ${rv.chips} chips · ${rv.due} due)`);
      /* Learn is a road: the child stands on the Atlas's frontier; a locked cell under a real finger opens nothing and says why */
      await tab(pg, 'learn');
      await until(pg, () => ((document.querySelector('.sbs-paint img') || {}).naturalWidth || 0) > 0, null, 8000);   /* the painting is a file on its way: under the suite's load it had not landed when it was read. One that never lands still fails below */
      const ln = await pg.evaluate(() => { const s = [...document.querySelectorAll('.sbs-row')];
        return { now: s.findIndex((e) => e.classList.contains('sbs-now')), locked: s.filter((e) => e.classList.contains('locked')).length, said: s.filter((e) => e.classList.contains('locked') && e.getAttribute('aria-disabled') === 'true' && /opens when/.test(e.getAttribute('aria-label'))).length,
          walked: s.filter((e) => e.querySelector('.sbs-hex.walked')).length, me: !!document.querySelector('.sbs-now .sbs-hav svg, .sbs-now .sbs-hav img'), art: (document.querySelector('.sbs-paint img') || {}).naturalWidth > 0 }; });
      ok(ln.now === 2 && ln.walked === 2 && ln.locked > 3 && ln.said === ln.locked && ln.me && ln.art, `Learn: a painted road — two stops walked, the child's own avatar on the third, ${ln.locked} locked cells that say when they open`);
      const lb = await pg.evaluate(() => { const e = document.querySelectorAll('.sbs-row.locked')[1]; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }); await pg.touchscreen.tap(lb.x + lb.width / 2, lb.y + lb.height / 2); await pg.waitForTimeout(500);   /* a finger, not .tap(): Playwright waits for aria-disabled to clear */
      ok(await pg.evaluate(() => state.nav === 'simple'), 'Learn: a finger on a locked cell opens nothing');
      const lockedK = await pg.evaluate(() => document.querySelector('.sbs-row.locked').dataset.k); await pg.evaluate((k) => app.simpleStop(k), lockedK); await pg.waitForTimeout(400);
      ok(await pg.evaluate(() => state.nav === 'simple' && !state.wkAsk), 'Learn: nor does a stale tap');
      await tab(pg, 'learn'); const seen = await pg.evaluate(async () => { document.querySelector('.sbs-road').style.marginTop = '1600px'; window.scrollTo(0, 0); app.simpleTab('learn'); await new Promise((r) => setTimeout(r, 200)); const r = document.querySelector('.sbs-now').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
      ok(seen, 'Learn opens with the cell the child stands on in view');
      await pg.click('.sbs-row.sbs-now .sbs-go');
      await until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card .wk-next'), null, 30000);
      const st = await pg.evaluate(() => { const n = SB_NEXT_STEP(); return { unit: active().walk.uid, arg: n.arg, tabs: document.querySelectorAll('.sbs-tab').length, x: document.querySelectorAll('.sbs-x').length }; });
      ok(st.unit === st.arg && st.tabs === 0 && st.x === 1, `Learn: one tap on Start is INSIDE the stop the Atlas's own next step names (${st.unit}), full screen — no tab, one close button (tests/simple-walk.cjs walks it)`);
      await pg.evaluate((u) => app.trailUnit(u), st.unit); await until(pg, () => state.nav === 'trail' && !!state.trailUnit, null, 15000);
      { const f = await pg.evaluate(fitCheck); ok(!f.bad.length, `phone: the stop's own page ("More at this stop") fits its frame (${f.n} lines) ${f.bad.slice(0, 4).join('; ')}`); }
      await pg.click('.sbs-x'); await until(pg, () => state.nav === 'simple', null, 8000);
      ok(await pg.evaluate(() => state.sTab === 'learn' && !!document.querySelector('.sbs-bar .sbs-tab[aria-current="page"]')), 'the X comes back to the tab it left (Learn)');
    }
    /* the honey button on Today is the pile of swipe cards; the ten stand right under it with a quiet Start */
    await tab(pg, 'today');
    const td = await pg.evaluate(() => { const y = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : -1; }; return { go: document.querySelector('.sbs-block.sbs-now .sbs-go').dataset.act, a: y('.sbs-pile'), b: y('[data-act="openToday"]'), c: y('.sbs-learn') }; });
    ok(td.go === 'openSwipe' && td.a > 0 && td.a < td.b && td.b < td.c, `${vp.n}: Today opens on the swipe cards, then Today's ten, then the next stop (tests/swipe-cards.cjs plays them)`);
    await pg.click('.sbs-block [data-act="openToday"]');
    await until(pg, () => state.nav === 'today' && !!document.querySelector('.td-in'), null, 20000);
    const t0 = await pg.evaluate(() => ({ tabs: document.querySelectorAll('.sbs-tab').length, x: !!document.querySelector('.sbs-x'), back: [...document.querySelectorAll('.sbs .td-page .sb-phead')].filter((e) => e.getBoundingClientRect().height).length,
      shown: (() => { const s = SB_TODAY.shownWords(active()); return ['today', 'learn', 'review', 'explore', 'me'].filter((w) => w.length < 3 || s.has(w)).length; })(), coins: active().coins }));
    ok(t0.tabs === 0 && t0.x && t0.back === 0, `${vp.n}: Start opens Today's ten full screen — no tab, one close button, its own back pill stepped aside`);
    ok(t0.shown === 5, `${vp.n}: the tab labels are words Today's ten never draws (shownWords holds today, learn, review, explore)`);
    if (vp.n === 'phone') { const f = await pg.evaluate(fitCheck); ok(!f.bad.length, `phone: Today's ten asking fits (${f.n} lines) ${f.bad.slice(0, 4).join('; ')}`); }
    /* a right answer, typed and checked by key */
    const w0 = await pg.evaluate(() => { const T = SB_TODAY.rec(); return T.ws[T.i].w; });
    await pg.fill('.td-in', w0); await pg.press('.td-in', 'Enter');
    await until(pg, () => SB_TODAY.rec().res.length === 1, null, 8000);
    const r1 = await pg.evaluate((w) => { const c = active(), m = c.mast && c.mast[nkey(w)]; return { ok: SB_TODAY.rec().res[0].ok, coins: c.coins, mast: !!(m && m.ok) }; }, w0);
    ok(r1.ok && r1.coins === t0.coins + 1 && r1.mast, `${vp.n}: a right answer is scored as Today's ten scores it — one coin (${t0.coins} → ${r1.coins}), a mastery record`);
    await pg.keyboard.press('Enter'); await until(pg, () => SB_TODAY.rec().st === 'ask' && SB_TODAY.rec().i === 1, null, 8000);
    /* a miss holds */
    await pg.fill('.td-in', 'qqqq'); await pg.press('.td-in', 'Enter');
    await until(pg, () => SB_TODAY.rec().res.length === 2, null, 8000); await pg.waitForTimeout(900);
    const m1 = await pg.evaluate(() => ({ st: SB_TODAY.rec().st, i: SB_TODAY.rec().i, next: !!document.querySelector('.td-next'), coins: active().coins }));
    ok(m1.st === 'miss' && m1.i === 1 && m1.next && m1.coins === r1.coins, `${vp.n}: a miss holds on the miss panel until Next, and pays nothing`);
    if (vp.n === 'phone') { const f = await pg.evaluate(fitCheck); ok(!f.bad.length, `phone: Today's ten with a miss held fits (${f.n} lines) ${f.bad.slice(0, 4).join('; ')}`); }
    await pg.click('.sbs-x'); await until(pg, () => state.nav === 'simple' && !!document.querySelector('.sbs-page'), null, 8000);
    const back = await pg.evaluate(() => ({ tab: state.sTab, txt: (document.querySelector('.sbs-block [data-act="openToday"]') || document.body).closest('.sbs-block,body').innerText.replace(/\s+/g, ' ') }));
    ok(back.tab === 'today' && /Carry on/.test(back.txt || '') && /words done/.test(back.txt || ''), `${vp.n}: the X comes back to Today, which says the ten are under way (${back.txt})`);
    if (vp.n === 'desk') {
      /* the addresses of the layout that left (24 Dec 2026: "replace originial with the new one"; 25 Dec: "original layout then can go") */
      { const out = []; for (const [h, nav, tab] of [['#/home', 'simple', 'today'], ['#/original', 'simple', 'today'], ['#/play', 'simple', 'explore'], ['#/library', 'simple', 'explore'], ['#/practice', 'mylists'], ['#/quest', 'mylists']]) { await pg.evaluate((h) => { app.simpleTab('me'); location.hash = h; }, h);
          if (!await until(pg, ([n, t]) => state.nav === n && (!t || state.sTab === t) && !!document.querySelector('.sbs'), [nav, tab], 8000)) out.push(h + ' → ' + await pg.evaluate(() => state.nav + '/' + state.sTab)); }
        ok(!out.length && await pg.evaluate(() => !app.openOriginal && !app.toggleOriginal && !document.querySelector('.sb-fam-bar,.sb-tabbar,.sb-header-sticky,.sb-drawer')), 'desk: every address of the layout that left opens its place here ' + out.join('; ')); }
      /* a page that fits does not scroll, and the rail ends where the window does: #root is drawn at 1.09, and a frame sized to a bare 100dvh
         scrolled every short page 72px into nothing and hung the rail's foot below the glass. Review is the short page: with a world moving over it (29 Dec 2026) it is
         883px of real content, so it is read at 800, where it may scroll and the rail must still end, and at 1000, where it must fit */
      { const out = []; for (const [n, go] of [['Review at 800', () => app.simpleTab('review')], ['Review', () => app.simpleTab('review')], ['a tool', () => app.setNav('figurative')], ['a game on its stage', () => app.mbOpen()]]) { await pg.setViewportSize({ width: 1280, height: n === 'Review' ? 1000 : 800 }); await pg.evaluate(go); await until(pg, () => state.nav !== 'mockbee' || !!document.querySelector('.sb-stage'), null, 20000); await pg.waitForTimeout(500);
          const z = await pg.evaluate(() => { const m = document.querySelector('.sbs-main'), l = m && m.lastElementChild, r = document.querySelector('.sbs-rail'); return { over: document.scrollingElement.scrollHeight - innerHeight, fits: !!document.querySelector('.sb-stage') || !l || l.getBoundingClientRect().bottom + scrollY < innerHeight - 60, rail: r ? Math.round(r.getBoundingClientRect().bottom - innerHeight) : 0 }; });
          if ((z.fits && z.over > 1) || z.rail > 1 || (n === 'Review' && !z.fits)) out.push(n + ' ' + JSON.stringify(z)); await pg.evaluate(() => app.simpleBack()); await until(pg, () => state.nav === 'simple', null, 8000); }
        ok(!out.length, 'desk: a page that fits does not scroll, and the rail ends at the window’s foot ' + out.join('; ')); }
      await pg.evaluate(() => app.simpleTab('today'));
      /* the next visit: a fresh browser started from exactly what this one saved, at the plain address (never a same-tab reload here) */
      const kept = await pg.evaluate(() => Object.assign({}, localStorage)), c2 = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
      await c2.addInitScript((k) => { for (const x in k) localStorage.setItem(x, k[x]); }, kept);
      const p2 = await c2.newPage(); p2.on('pageerror', (e) => errs.push(e.message)); await p2.goto(URL);
      await until(p2, () => !!document.querySelector('.sbs .sbs-page'), null, 20000);
      ok(await p2.evaluate(() => state.nav === 'simple' && (state.sTab || 'today') === 'today' && !!document.querySelector('.sbs-main .sbs-now')), 'desk: the next visit opens on Today'); await c2.close();
      /* keyboard: Tab to the one honey button, Enter opens what it names */
      await pg.evaluate(() => { document.activeElement && document.activeElement.blur(); });
      let hit = false; for (let i = 0; i < 24 && !hit; i++) { await pg.keyboard.press('Tab'); hit = await pg.evaluate(() => !!document.activeElement && document.activeElement.matches('.sbs-block.sbs-now .sbs-go')); }
      if (hit) { await pg.keyboard.press('Enter'); await until(pg, () => state.nav === 'swipe' && !!document.querySelector('.sw-top'), null, 15000).catch(() => {}); }
      ok(hit && await pg.evaluate(() => state.nav === 'swipe'), 'desk: the keyboard reaches the one honey button and Enter opens it');
    }
    await ctx.close();
  }

  /* ================= 2. word-free: every tab draws with the boot word tier held back ================= */
  { const { ctx, pg } = await open([KID()], { w: 390, h: 844, m: 1 }, { hold: true });
    await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000);
    const got = [];
    for (const t of ['today', 'learn', 'review', 'explore', 'me']) { await tab(pg, t); got.push(await pg.evaluate(() => !!document.querySelector('.sbs .sbs-h') && !document.querySelector('.sb-hive-loader,[class*="hive-load"]'))); }
    ok(got.every(Boolean) && await pg.evaluate(() => !SB_LAZY.ready('words1')), `the five tabs draw while the boot word tier has not arrived (${got.join(',')})`);
    await ctx.close(); }

  /* ================= 2b. the fonts: one family, readable sizes, and the child's own font setting obeyed ================= */
  for (const font of ['std', 'easy']) { const { ctx, pg } = await open([KID()], { w: 390, h: 844, m: 1 }, { font });
    await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000); const seen = new Set(), small = [], caps = []; let loaded = false;
    const look = async () => { const f = await pg.evaluate(fontCheck); f.fam.forEach((x) => seen.add(x)); small.push(...f.small); caps.push(...f.caps); loaded = loaded || f.loaded; };
    for (const t of ['today', 'learn', 'review', 'explore', 'me']) { await tab(pg, t); await look(); }
    await pg.evaluate(() => app.openToday()); await until(pg, () => !!document.querySelector('.td-in'), null, 20000); await look();
    await pg.fill('.td-in', 'zzq'); await pg.press('.td-in', 'Enter'); await until(pg, () => !!document.querySelector('.sb-miss'), null, 8000); await look();
    const rows = await pg.evaluate(() => { const mid = (e) => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; }, col = document.querySelector('.sb-mdcol').children, lab = document.querySelectorAll('.sb-mdl'); return [...lab].map((l, i) => +Math.abs(mid(l) - mid(col[i])).toFixed(1)); });
    ok(rows.length === 2 && rows.every((d) => d <= 2), `fonts (${font}): on a miss, "You" and "Word" sit level with their own row of letters (off by ${rows.join('px, ')}px)`);
    const want = font === 'easy' ? 'Verdana' : 'Hanken Grotesk';
    ok([...seen].join() === want && (font === 'easy' || loaded), `fonts (${font}): titles, text, numbers and the spelling box are all ${want}${font === 'std' ? ', loaded' : ' — the easy-to-read setting wins'} (${[...seen].join(', ')})`);
    ok(!small.length && !caps.length, `fonts (${font}): nothing under 13px, nothing set in capitals ${[...new Set(small.concat(caps))].slice(0, 4).join('; ')}`);
    await ctx.close(); }

  /* ================= 2c. a due word from the second word file gets its meaning when the file lands ================= */
  { const { ctx, pg, free } = await open([KID({ missed: [{ w: 'accommodate', ts: NOW - 3 * D, n: 1 }] })], { w: 390, h: 844, m: 1 }, { late: true });
    await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000);
    await pg.evaluate(() => app.openToday()); await until(pg, () => !!document.querySelector('.td-in'), null, 20000);
    const a = await pg.evaluate(() => ({ w: SB_TODAY.rec().ws[0].w, mean: !!document.querySelector('.td-mean') }));
    await pg.fill('.td-in', 'acco'); free(); await until(pg, () => !!document.querySelector('.td-mean'), null, 30000).catch(() => {});
    const z = await pg.evaluate(() => ({ mean: (document.querySelector('.td-mean') || {}).innerText || '', typed: document.querySelector('.td-in').value }));
    ok(a.w === 'accommodate' && !a.mean && z.mean.length > 12 && !/accommodat/i.test(z.mean) && z.typed === 'acco', `a due word whose record arrives late gains its meaning, the typing kept ("${z.mean}", typed "${z.typed}")`);
    await ctx.close(); }

  /* ================= 2d. every part of the full app has a place here ================= */
  for (const vp of [{ n: 'phone', w: 390, h: 844, m: 1 }, { n: 'desk', w: 1280, h: 800, m: 0 }]) { const { ctx, pg } = await open([KID()], vp);
    await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000); await pg.evaluate(() => new Promise((r) => SB_LAZY.need('scrGames', r)));
    await tab(pg, 'explore');
    const want = await pg.evaluate(() => playCardsShown().map((o) => o.k).concat(LIB_DOORS.map((d) => 'lib-' + d[3]), ['books'], anlOpen() ? ['analogy'] : []));
    const got = await pg.evaluate(() => [...document.querySelectorAll('.sbs-tile')].map((t) => t.dataset.door));
    ok(want.length > 13 && want.join() === got.join(), `${vp.n}: Explore holds every Play card and every Library tool (${got.length} tiles${want.filter((k) => !got.includes(k)).length ? '; missing ' + want.filter((k) => !got.includes(k)).join(' ') : ''})`);
    if (vp.n === 'phone') {
      for (const [t, sel, nav] of [['review', '[data-act="openGym"]', /^gym$/], ['learn', '.sbs-hrow [data-act="openMyLists"]', /^mylists$/], ['me', '[data-act="openShop"][data-arg="avatars"]', /^shop$/], ['me', '[data-act="openMedals"]', /^collection$/], ['learn', '[data-act="openTrail"]', /^trail$/]]) {
        await tab(pg, t); await pg.click('.sbs-page ' + sel); await until(pg, () => state.nav !== 'simple', null, 20000).catch(() => {}); const n = await pg.evaluate(() => state.nav), X = pg.locator('.sbs-focus .sbs-x:visible, .sbs-focus .sb-stage .sg-exit:visible').first(); await X.waitFor({ timeout: 15000 }); await X.click();   // a painted game carries the X in its own bar
        ok(nav.test(n) && await pg.evaluate((t) => state.nav === 'simple' && state.sTab === t, t), `${t}: ${sel.replace(/\[data-(act|arg)=|[\]"]/g, ' ').trim()} opens ${n}, and the X comes back to ${t}`); } }
    /* any word at all is looked up from the search, which is on every tab (Explore's own "Look up any word" button did the same and left, 25 Dec 2026) */
    if (vp.n === 'phone') { await tab(pg, 'explore'); await pg.click('.sbs-page [data-act="simpleFind"]'); await pg.fill('.sbs-fbox input', 'quokka'); await pg.press('.sbs-fbox input', 'Enter');
      const fi = await until(pg, () => state.nav === 'finder' && state.finderQ === 'quokka', null, 20000); await pg.locator('.sbs-focus .sbs-x:visible').first().click(); const bk = await pg.evaluate(() => state.nav + '/' + state.sTab);
      ok(fi && bk === 'simple/explore', `explore: a word typed in the search opens its look-up, and the X comes back (${bk})`); }
    const bad = [], locks = []; let stages = 0;
    for (const k of got) { await tab(pg, 'explore'); const tile = pg.locator(`.sbs-tile[data-door="${k}"]`), lock = await tile.evaluate((e) => e.classList.contains('locked'));   /* a locator: a lazy file landing redraws the page under a held handle */
      await pg.evaluate(() => { window._opened = 0; const o = window.open; window.open = () => { window._opened = 1; return {}; }; }); await tile.click();
      const how = await pg.waitForFunction(() => state.pinDlg || state.showTiers ? 'gate' : window._opened ? 'site' : document.querySelector('.arc-menu,.arc-play') ? 'arcade' : state.nav !== 'simple' && document.querySelector('.sbs-x') && !document.querySelector('.sb-hive-loader,[class*="hive-load"]') ? 'frame' : '', null, { timeout: 30000, polling: 50 }).then((h) => h.jsonValue()).catch(() => 'nothing');
      if ((how === 'gate') !== lock) bad.push(`${k}: ${how}${lock ? ' behind a plan label' : ''}`); if (lock) locks.push(k);
      if (how === 'nothing') bad.push(k + ' opens nothing');
      if (how === 'gate') { await pg.evaluate(() => { state.pinDlg = null; state.showTiers = false; render(); }); continue; }
      if (how === 'arcade') { await pg.evaluate(() => arcadeClose()); if (!await pg.evaluate(() => state.nav === 'simple' && state.sTab === 'explore')) bad.push(k + ': closing the game leaves Explore'); continue; }
      if (how !== 'frame') continue;
      await pg.waitForTimeout(350);
      const f = await pg.evaluate(() => { const ways = [...document.querySelectorAll('.sbs-focus .sbs-x, .sbs-focus .sb-stage .sg-exit')].filter((e) => e.getClientRects().length), W = ways[0];   // a painted game carries the X in its own bar, and the frame's steps aside
        const x = W ? W.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, t = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2), st = document.querySelector('.sb-stage'); ways.forEach((e) => e.setAttribute('data-way', ''));
        return { ways: ways.length, free: !!(t && W && W.contains(t)), under: st ? Math.round(st.getBoundingClientRect().top - document.querySelector('.sbs-fbar').getBoundingClientRect().bottom) : null,
          pills: [...document.querySelectorAll('.sbs-mainf [aria-label="Back to Home"],.sbs-mainf [aria-label="Back to Library"]')].filter((e) => e.getClientRects().length).length }; });
      if (f.under != null) { stages++; if (f.under < -1) bad.push(`${k}: its stage starts ${-f.under}px under the close bar`); }
      if (f.ways !== 1) bad.push(k + ': ' + f.ways + ' ways out on screen, not one'); if (!f.free) bad.push(k + ': something covers the X'); if (f.pills) bad.push(k + ': a second way out beside the X');
      await pg.click('[data-way]'); if (!await pg.evaluate(() => state.nav === 'simple' && state.sTab === 'explore')) bad.push(k + ': the X does not come back to Explore'); }
    ok(!bad.length && stages >= 4 && locks.length > 0, `${vp.n}: all ${got.length} open by a tap and come back to Explore; "Family plan" on exactly the ${locks.length} that ask for it; ${stages} painted stages start under the close bar${bad.length ? '\n         ' + bad.join('\n         ') : ''}`);
    const back = await pg.evaluate(() => { const r = []; for (const f of [() => app.openGames(), () => app.setNav('explore')]) { app.simpleTab('today'); f(); r.push(state.nav + '/' + state.sTab); } return r.join(' '); });
    ok(back === 'simple/explore simple/explore', `${vp.n}: a game's own "back to Play" and a tool's "back to the Library" land on Explore (${back})`);
    await ctx.close(); }
  for (const items of [[{ id: 'h1', kind: 'words', t: 'Words: The Meadow, 2', at: '2026-12-20', due: null, done: null, res: null, by: 'grown-up', words: [{ w: 'island' }, { w: 'friend' }], got: [], src: 'level' }], []]) {
    const { ctx, pg } = await open([KID({ hw: { items, seq: 1 } })], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000);
    const b = await pg.$('.sbs-page [data-act="openHomework"]'); let nav = ''; if (b) { await b.click(); await until(pg, () => state.nav === 'homework', null, 20000).catch(() => {}); nav = await pg.evaluate(() => state.nav); }
    ok(items.length ? nav === 'homework' : !b, items.length ? 'homework a grown-up set stands on Today and opens My Homework' : 'no homework set: no homework row'); await ctx.close(); }

  /* ================= 2e. swipe, by real touches ================= */
  { const { ctx, pg } = await open([KID()], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000);
    const cdp = await ctx.newCDPSession(pg);
    const swipe = async (x0, y0, x1, y1) => { const at = (x, y) => [{ x, y }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x0, y0) });
      for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x0 + (x1 - x0) * i / 5, y0 + (y1 - y0) * i / 5) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pg.waitForTimeout(90); };
    const L = () => swipe(300, 420, 110, 430), R = () => swipe(110, 420, 300, 430), now = () => pg.evaluate(() => state.nav + '/' + state.sTab);
    await tab(pg, 'today'); const seen = [];
    for (let i = 0; i < 5; i++) { await L(); seen.push(await pg.evaluate(() => state.sTab)); } for (let i = 0; i < 5; i++) { await R(); seen.push(await pg.evaluate(() => state.sTab)); }
    ok(seen.join(' ') === 'learn review explore me me explore review learn today today', `a swipe turns the tabs both ways and stops at each end (${seen.join(' ')})`);
    ok(await pg.evaluate(() => state.nav === 'simple' && !document.querySelector('.arc-menu,.arc-play')), 'a swipe across a card never opens the card');
    /* a file lands and the page is redrawn while the finger is down: the node it began on has left the page, and its touchend never bubbles */
    await tab(pg, 'today'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 420 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 250, y: 421 }] });
    const gone = await pg.evaluate(() => { const was = document.elementFromPoint(300, 420); render(); return !was.isConnected; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 110, y: 424 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pg.waitForTimeout(90);
    ok(gone && await now() === 'simple/learn', `a swipe still turns the tab when the page is redrawn under the finger (${await now()})`);
    const still = []; for (const [w, a] of [['a scroll', [200, 600, 180, 300]], ['a short drag', [220, 420, 190, 420]], ["the browser's edge swipe", [6, 420, 220, 425]]]) { await tab(pg, 'learn'); await swipe(...a); if (await now() !== 'simple/learn') still.push(w); }
    ok(!still.length, `a scroll, a short drag and the browser's edge swipe turn nothing ${still.join(', ')}`);
    await tab(pg, 'today'); const keys = []; for (const k of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) { await pg.keyboard.press(k); keys.push(await pg.evaluate(() => state.sTab)); }
    ok(keys.join(' ') === 'learn review learn', `the arrow keys turn the tabs too (${keys.join(' ')})`);
    await pg.evaluate(() => app.openToday()); await until(pg, () => !!document.querySelector('.td-in'), null, 20000); await L(); await R();
    const ten = await now() + ' ' + await pg.evaluate(() => SB_TODAY.rec() && SB_TODAY.rec().st);
    ok(ten === 'today/learn ask', `a swipe inside Today's ten turns nothing: the word stays (${ten})`); await pg.click('.sbs-x');
    const deck = async (name, openIt, sel, idx) => { await pg.evaluate(openIt); await pg.waitForSelector(sel, { timeout: 30000 }); await pg.evaluate((q) => document.querySelector(q).scrollIntoView({ block: 'center' }), sel); await pg.waitForTimeout(150);
      const box = await pg.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { y: r.y, height: r.height }; }, sel), y = Math.min(780, Math.max(120, box.y + box.height / 2)), go = (l) => l ? swipe(300, y, 110, y + 4) : swipe(110, y, 300, y + 4);
      const a = [await pg.evaluate(idx)]; for (const l of [1, 1, 0]) { await go(l); a.push(await pg.evaluate(idx)); }
      ok(a.join() === '0,1,2,1', `${name}: left is the next card, right the one before (${a.join(' ')})`); };
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need('concepts', () => SB_LAZY.need('scrLib', r))));
    await deck('a lesson', () => { loadConcepts(); app.openConcept(0); }, '[data-swipe="lesson"]', () => state.conceptStep || 0);
    await pg.evaluate(() => { const b = document.querySelector('[data-act="conceptStepGo"]:last-of-type'); app.conceptStepGo(b.dataset.arg); }); const end = await pg.evaluate(() => state.conceptStep); await swipe(300, 420, 110, 424);
    ok(await pg.evaluate((e) => state.conceptStep === e, end), `a lesson's last card is the last (card ${end})`);
    await ctx.close(); }

  /* ================= 3. text fits, everywhere ================= */
  const VPS = [{ w: 360, h: 760, m: 1 }, { w: 390, h: 844, m: 1 }, { w: 768, h: 1024, m: 1 }, { w: 1024, h: 768 }, { w: 1280, h: 800 }];
  const runs = [];
  for (const vp of VPS) for (const mode of ['light', 'dusk']) runs.push({ vp, mode });
  runs.push({ vp: VPS[0], mode: 'light', size: 'large' }, { vp: VPS[1], mode: 'dusk', size: 'large' },
    { vp: VPS[0], mode: 'light', font: 'easy' }, { vp: VPS[1], mode: 'light', font: 'easy' }, { vp: VPS[4], mode: 'light', font: 'easy' }, { vp: VPS[1], mode: 'light', font: 'easy', size: 'large' }, { vp: VPS[0], mode: 'light', font: 'easy', size: 'large' });
  let shots = 0, shrunk = null; const fitBad = [];
  if (process.env.SKIP_FIT) runs.length = 0;   /* the proofs of the other sections only: such a run can never pass (below) */
  for (const R of runs) {
    const tag = `${R.vp.w}${R.size ? ' large text' : ''}${R.font ? ' easy font' : ''} ${R.mode}`;
    const kids = [KID({ name: 'Maximiliana', missed: LONG_MISSED.concat([{ w: 'castle', ts: NOW - 60e3, n: 1 }]) }), KID({ name: 'Ahana' })];
    const { ctx, pg } = await open(kids, R.vp, { mode: R.mode, size: R.size, font: R.font });
    await until(pg, () => !!document.querySelector('.sbs .sbs-page'), null, 15000);
    const check = async (what) => { await pg.waitForTimeout(60); const f = await pg.evaluate(fitCheck); shots++; if (f.bad.length) fitBad.push(`${tag} · ${what}: ${f.bad.slice(0, 3).join('; ')}`); };
    for (const t of ['today', 'review', 'explore', 'me']) { await tab(pg, t); await check(t);
      if (t === 'explore' && R.font && R.size && R.vp.w === 360) shrunk = await pg.evaluate(() => { const T = [...document.querySelectorAll('.sbs-tile')].slice(0, 2).map((e) => e.getBoundingClientRect()), F = [...document.querySelectorAll('.sbs-tt b')].map((e) => [e.textContent, parseFloat(getComputedStyle(e).fontSize)]);
        return { two: Math.abs(T[0].top - T[1].top) < 1, small: F.filter((f) => f[1] < 16), least: Math.min(...F.map((f) => f[1])), whole: F.filter((f) => f[1] === 16).length }; }); }
    await tab(pg, 'learn');
    const regions = await pg.evaluate(() => [...document.querySelectorAll('.sbs-region')].map((e) => e.getAttribute('data-arg')));
    for (const r of regions) { await pg.evaluate((r) => app.simpleRegion(r), r); await check('learn · ' + r); }
    /* Today in its other states: day one, under way, done */
    await pg.evaluate(() => { const c = active(); c.fr = todayKey(); state.sTab = 'today'; render(); }); await check('today · day one');
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need('today', r)));
    await pg.evaluate(() => { const c = active(); delete c.fr; SB_TODAY.build(c); const T = c.today; T.res = [{ w: T.ws[0].w, ok: true }, { w: T.ws[1].w, ok: false }]; T.i = 2; render(); }); await check('today · under way');
    await pg.evaluate(() => app.openToday()); await until(pg, () => !!document.querySelector('.td-in'), null, 15000);
    for (const w of ['cat', 'incomprehensibilities']) { await pg.fill('.td-in', w); await pg.waitForTimeout(40); const f = await pg.evaluate(wordFit); if (f.over > 1 || f.size < (w === 'cat' ? 29 : 13)) fitBad.push(`${tag} · typing "${w}": ${f.over}px over at ${f.size}px`); }
    await check("today's ten · a long word typed"); await pg.press('.td-in', 'Enter'); await until(pg, () => !!document.querySelector('.sb-miss'), null, 8000); await check("today's ten · a miss"); await pg.evaluate(() => app.simpleBack());
    /* the pile half way, the day's rounds done, and a week with bars */
    await pg.evaluate(() => { const c = active(), C = Array.from({ length: 12 }, (_, i) => ({ k: 'word', art: 'app-art/feed/word.webp', w: 'x', done: i < 5 ? 1 : 0 })); c.swipe = { d: todayKey(), r: 1, at: 5, n: 5, cards: C, seen: {}, miss: {} };
      c.activity = Array.from({ length: 7 }, (_, i) => ({ kind: 'swipe', label: 'Swipe cards', ts: Date.now() - i * 864e5, done: 12, right: 128 })); state.nav = 'simple'; app.simpleTab('today'); }); await check('today · cards half way');
    await pg.evaluate(() => { const S = active().swipe; S.r = 4; S.at = 12; S.n = 48; render(); }); await check('today · cards all done');
    await pg.evaluate(() => { app.simpleFind(); app.hqType('incomprehensib'); }); await check('search · a long word'); await pg.evaluate(() => { app.hqType('qzx'); }); await check('search · nothing'); await pg.evaluate(() => app.simpleTab('today'));
    await pg.evaluate(() => { const T = active().today; T.res = T.ws.map((w, i) => ({ w: w.w, ok: i % 3 !== 0 })); T.i = T.ws.length; T.done = true; render(); }); await check('today · done');
    /* Today's ten finished, full screen; and none due on Review */
    await pg.evaluate(() => app.openToday()); await until(pg, () => !!document.querySelector('.td-fin'), null, 15000); await check("today's ten · finished");
    await pg.evaluate(() => { const c = active(); c.missed = []; c.mast = {}; state.nav = 'simple'; app.simpleTab('review'); }); await check('review · nothing due');
    await ctx.close();
  }
  ok(!fitBad.length, `text fits in every box: ${shots} screens at ${VPS.map((v) => v.w).join(' · ')} (light, dusk; large text at 360 and 390; the easy font at 360, 390 and 1280), a 21-letter word whole in the spelling box` + (fitBad.length ? '\n         ' + fitBad.slice(0, 12).join('\n         ') + (fitBad.length > 12 ? `\n         … ${fitBad.length - 12} more` : '') : ''));

  if (!process.env.SKIP_FIT) ok(shrunk && shrunk.two && shrunk.small.length > 0 && shrunk.whole > 0 && shrunk.least >= 13, `a word wider than its box gets smaller and the layout stays: two tiles across at 360 with the easy font at Large text (${shrunk && shrunk.small.map((f) => f[0] + ' ' + f[1] + 'px').join(', ')}; ${shrunk && shrunk.whole} names keep 16px)`);
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  if (process.env.SKIP_FIT) { console.log(`\nPARTIAL RUN (SKIP_FIT): ${fails} failed, the fit section was not run`); process.exit(fails ? 1 : 2); }
  console.log(fails ? `\n${fails} FAILED` : '\nBee Simple: one frame over the same app, one next step a screen, and every word fits its box');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
