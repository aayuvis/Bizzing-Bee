/* PICTURES HOLD STILL WHILE A CHILD SCROLLS (owner, 23 Dec 2026: "When I scroll the photos glitch").   @browser

   Two faults, both measured on a phone (390x844, 9 Mbps, 4x slower CPU) scrolling just after a tab opened:
     1. every background file that landed redrew the whole page (root.innerHTML) with the SAME HTML — 19 times in 16 s — and
        each redraw threw away every picture and drew it again (blank tiles, the hopping cell starting over);
     2. Learn's painting was sized in dvh, so it swelled 16% (scale 1.036 -> 1.198) as the address bar slid away.
   The rules held here:
     §1 scrolling a tab while files land replaces no picture and leaves no picture blank (Learn, Explore; and the full app's
        Library, whose page is drawn by the same render());
     §2 a background redraw with the same HTML touches nothing; one with different HTML still draws; a redraw the child caused
        always draws;
     §3 every picture of a tab is asked for soon after it opens — none waits for the finger — and never on a data-saver line;
     §4 nothing that sizes a picture in the simple layout is measured in dvh or svh (headless Chrome has no address bar to
        slide, so this reads the page's own rules), and no picture there carries decoding="async";
     §5 no idle file STARTS while the page is being scrolled; the queue goes on after.

   Proved by breaking (one file in a scratch root, SB_ROOT): the guard in render() taken out -> §1 and §2 fail; the mascot's
   clip-path number left in the comparison -> §1 and §2 fail; a soft redraw that never draws -> §2 fails ("different HTML");
   the painting back in dvh -> §4; decoding="async" back on a tile -> §4; sbsWarm not called -> §3; sbsWarm deaf to
   data-saver -> §3; `scroll` out of boot-lazy's busy list -> §5.
   Run:  node tests/scroll-steady.cjs        ONLY=1,4 for a proof run (never exits 0). ~45 s.                               */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean), on = (n) => !ONLY.length || ONLY.includes(String(n));
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html?demo#/';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (route, o) => { o = o || {};
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(route + ': ' + e.message));
    await p.addInitScript((save) => { window.__sc = 0; addEventListener('scroll', () => { window.__sc = performance.now(); }, true); window.__land = []; addEventListener('sb-lazy', (e) => __land.push([performance.now(), e.detail]));
      if (save) Object.defineProperty(navigator, 'connection', { value: { saveData: true, addEventListener() {} } }); }, !!o.saveData);
    const s = await c.newCDPSession(p);
    if (o.slow) { await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 }); }
    await p.goto(URL + route, { waitUntil: 'domcontentloaded' });
    return { c, p, s }; };
  const drag = async (p, s, up) => { const a = up ? 250 : 700, z = up ? 700 : 250;
    await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 30, y: a }] });
    for (let k = 1; k <= 12; k++) { await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 30, y: a + (z - a) * k / 12 }] }); await p.waitForTimeout(12); }
    await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const PICS = '#root img';

  if (on(1)) {
    console.log('\n1. Scrolling while files land');
    const walk = async (name, route, ready, tab) => {
      const { c, p, s } = await open(route, { slow: true });
      if (tab) { await p.waitForSelector('.sbs-tab:visible'); await p.locator(`.sbs-tab[data-arg=${tab}]:visible`).first().tap(); }
      else { await p.waitForTimeout(900); await p.touchscreen.tap(4, 4); }   /* the first touch starts the idle queue, as a child's does */
      await p.waitForSelector(ready); await p.waitForTimeout(500);
      const t0 = await p.evaluate((q) => { window.__pic = [...document.querySelectorAll(q)]; window.__gone = 0; window.__blank = 0; window.__top = 0; const seen = new WeakSet();
        const tick = () => { const now = new Set(document.querySelectorAll(q)); __gone = Math.max(__gone, __pic.filter((i) => !now.has(i)).length); __top = Math.max(__top, scrollY);
          now.forEach((i) => { if (i.complete && i.naturalWidth) seen.add(i); });
          const src = window.__src = window.__src || {}; now.forEach((i) => { const k = i.getAttribute('src'); if (!k) return; const done = i.complete && i.naturalWidth > 0; if (!done && src[k]) __blank++; if (done) src[k] = 1; });
          window.__raf = requestAnimationFrame(tick); }; tick(); return performance.now(); }, PICS);
      /* a flick, then a look: files start only in a pause (boot-lazy QUIET_MS, 0.45 s). A page with a moving world draws every frame, so a flick coasts 0.46 s after the
         finger lifts, as on a phone; the still page of before never coasted here, and a fixed 420 ms was a pause by luck (29 Dec 2026: two files in nine flicks) */
      for (let i = 0; i < 9; i++) { await drag(p, s, i % 4 > 1); await p.waitForFunction(() => performance.now() - __sc > 560, null, { timeout: 4000 }).catch(() => {}); }
      await p.waitForTimeout(700);
      const r = await p.evaluate((t) => ({ gone: __gone, n: __pic.length, blank: __blank, top: Math.round(__top), land: __land.filter((x) => x[0] > t).length }), t0);
      ok(r.top > 250 && r.land >= 3 && r.n >= 3, `${name}: the page scrolled (${r.top}px) while ${r.land} files landed, over ${r.n} pictures`);
      ok(r.gone === 0, `${name}: no picture was replaced (${r.gone} of ${r.n})`);
      ok(r.blank === 0, `${name}: no picture that had been drawn went blank (${r.blank} times)`);
      await c.close(); };
    await Promise.all([walk('Learn', 'simple', '.sbs-paint img', 'learn'), walk('Explore', 'simple', '.sbs-tile img', 'explore')]);
    await Promise.all([walk('The full Library', 'library', '#root .sb-content img')]);
  }

  if (on(2) || on(4)) {
    const { c, p } = await open('simple'); await p.waitForSelector('.sbs-tab:visible'); await p.locator('.sbs-tab[data-arg=explore]:visible').first().tap();
    await p.waitForSelector('.sbs-tile img');
    await p.evaluate(() => new Promise((r) => { let n = __land.length, t = 0; const f = () => { if (__land.length === n) { if (++t > 8) return r(); } else { t = 0; n = __land.length; } setTimeout(f, 200); }; f(); }));   /* files quiet for 1.6 s */
    if (on(2)) {
      console.log('\n2. What a background redraw may touch');
      const r = await p.evaluate(() => { const q = () => document.querySelector('.sbs-tile img'), soft = () => { window.SB_RENDER_SOFT = 1; render(); window.SB_RENDER_SOFT = 0; }; const out = {};
        render(); let a = q(); soft(); soft(); soft(); out.same = q() === a;
        const was = state.mode; state.mode = was === 'dusk' ? 'light' : 'dusk'; soft(); const look = document.querySelector('.sbs').getAttribute('data-sbs-look'); out.diff = q() !== a && look === (state.mode === 'dusk' ? 'dusk' : 'light'); state.mode = was; soft(); out.back = document.querySelector('.sbs').getAttribute('data-sbs-look') === (was === 'dusk' ? 'dusk' : 'light');
        a = q(); render(); out.hard = q() !== a; return out; });
      ok(r.same, 'the same HTML: the page is left alone');
      ok(r.diff && r.back, 'different HTML: the page is drawn, there and back');
      ok(r.hard, 'a redraw the child caused is always drawn');
    }
    if (on(4)) {
      console.log('\n4. What sizes a picture');
      const seen = [], art = [];
      for (const t of ['today', 'learn', 'review', 'explore', 'me']) { await p.evaluate((x) => app.simpleTab(x), t); await p.waitForTimeout(200);
        const r = await p.evaluate(() => { const hit = [], rules = []; const eat = (l) => [...l].forEach((x) => { if (x.cssRules && x.cssRules.length) eat(x.cssRules); if (x.selectorText && x.style) rules.push(x); });
          [...document.styleSheets].forEach((s) => { try { eat(s.cssRules); } catch (e) {} });
          const pics = [...document.querySelectorAll('.sbs-page img')];
          /* a picture, and every box between it and the page: none may take its height or width from a moving unit */
          pics.forEach((i) => { for (let e = i; e && !e.matches('.sbs-page'); e = e.parentElement) rules.forEach((x) => { if (/\d[ds]v[hwib]/.test(['height', 'min-height', 'max-height', 'width', 'aspect-ratio', 'inset', 'top'].map((k) => x.style.getPropertyValue(k)).join(' ')) && e.matches(x.selectorText)) hit.push(x.selectorText); }); });
          return { hit: [...new Set(hit)], n: pics.length, async: pics.filter((i) => /app-art\//.test(i.getAttribute('src') || '') && i.getAttribute('decoding') === 'async').length }; });
        seen.push(...r.hit); art.push([t, r.n, r.async]); }
      ok(art.reduce((a, x) => a + x[1], 0) >= 20, 'pictures were read on the tabs: ' + art.map((x) => x[0] + ' ' + x[1]).join(', '));
      ok(!seen.length, 'no picture is sized by a unit that moves with the address bar' + (seen.length ? ': ' + seen.join(' | ') : ''));
      ok(art.every((x) => !x[2]), 'no painted picture may arrive late (decoding="async")');
    }
    await c.close();
  }

  if (on(3)) {
    console.log('\n3. The pictures are in before the child scrolls to them');
    for (const saveData of [false, true]) { const { c, p } = await open('simple', { saveData }); await p.waitForSelector('.sbs-tab:visible'); await p.locator('.sbs-tab[data-arg=explore]:visible').first().tap(); await p.waitForSelector('.sbs-tile img'); await p.waitForTimeout(2500);
      const r = await p.evaluate(() => { const a = [...document.querySelectorAll('.sbs-page img')]; return { n: a.length, lazy: a.filter((i) => i.loading === 'lazy').length, in: a.filter((i) => i.complete && i.naturalWidth).length }; });
      if (saveData) ok(r.lazy === r.n, `data-saver: every picture still waits its turn (${r.lazy} of ${r.n} lazy)`); else ok(r.n >= 10 && r.lazy === 0 && r.in === r.n, `Explore: ${r.in} of ${r.n} pictures in, untouched and unscrolled`);
      await c.close(); }
  }

  if (on(5)) {
    console.log('\n5. The idle queue waits for the finger');
    const { c, p } = await open('simple', { slow: true }); await p.waitForSelector('.sbs-tab:visible');
    await p.evaluate(() => { window.__start = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.tagName === 'SCRIPT') __start.push(performance.now()); }))).observe(document.head, { childList: true }); });
    await p.locator('.sbs-tab[data-arg=explore]:visible').first().tap(); await p.waitForSelector('.sbs-tile img'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => new Promise((res) => { const t0 = performance.now(); let y = 0, d = 6; const f = () => { y += d; if (y > 500 || y < 0) d = -d; scrollTo(0, y); if (performance.now() - t0 < 3500) return requestAnimationFrame(f);
      const t1 = performance.now(); setTimeout(() => res({ during: __start.filter((t) => t > t0 + 150 && t < t1).length, after: __start.filter((t) => t >= t1).length }), 2600); }; f(); }));
    ok(r.during === 0, `no file started in 3.5 s of scrolling (${r.during})`); ok(r.after > 0, `the queue went on after it (${r.after} files)`);
    await c.close();
  }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(bad ? `\n${bad} FAILED` : ONLY.length ? '\nproof run: ok, but not a full run' : '\nPictures hold still.'); process.exit(bad || ONLY.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
