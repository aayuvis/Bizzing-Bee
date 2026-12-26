/* TODAY'S PICTURES ARRIVE WITH ITS WORDS (audit v4 B6: "avatar and journey banners blank for ~6 s"; Today since 25 Dec 2026).

   The first screen's pictures were asked for only when it was drawn — after ~1MB of script. On a phone network the words
   sat over empty frames for seconds. For a speller who has been here before:
     1. each drawing of Today notes the pictures its first screen showed (device key homeArt, via the store) — only those on
        screen, only from avatars/ and app-art/;
     2. next visit, index.html's parse-time peek preloads exactly those, so they are fetched alongside the scripts and are on
        screen when the words first paint; with no note yet it asks for the one picture Today always shows, the pile of cards;
     3. Today's first-screen pictures are not loading="lazy" (a lazy image above the fold waits);
     4. Today needs no Atlas file (road to 4.5, P1.13 step 3): the next stop is read from the road, a boot script — neither
        trail.js nor trail-data.js is asked for, through load and a second after;
     5. a new visitor and ?demo preload nothing.
   Measured at 1.6 Mbit/s, 150 ms, over tests/lib/serve.cjs with the scripts minified as they ship.
   Proved by breaking on the original Home, 11–13 Oct 2026 (the note not read, the no-note preload taken out, FIRST restored).
   Was tests/home-first-paint.cjs until the original layout left.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/today-first-paint.cjs                  */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { serve } = require('./lib/serve.cjs');
const SRC = process.env.SRC || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey',
  trail: { lap: 1, chk: { '1:meadow:4': 1, '1:meadow:8': 1 }, st: {}, seen: {}, done: Object.fromEntries([...Array(11)].map((_, i) => ['u' + (i + 1), { 1: 1 }])) } };

(async () => {
  const srv = await serve(SRC, { minify: process.env.MINIFY !== '0' });
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await ctx.addInitScript(k => { try { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'dusk', pin: '1234', activeIdx: 0, children: [k] }));
      localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_seed', '1'); } } catch (e) {}
    /* the moment Today's words first paint, which of its pictures are already on screen */
    const M = window._fp = {}; const tick = () => { const pg = document.querySelector('#root .sbs-page');
      if (pg) { M.text = performance.now(); M.stop = !!pg.querySelector('[data-act="simpleGo"]');
        M.atText = [...pg.querySelectorAll('img')].filter(i => i.getBoundingClientRect().top < innerHeight).map(i => (i.complete && i.naturalWidth ? '+' : '-') + i.getAttribute('src')); }
      else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, KID);
  const visit = async () => {
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    /* every request as it STARTS (a resource-timing entry appears only once the response is in — on this slow line an
       Atlas fetch begun at DOMContentLoaded would still be in flight, and missed) */
    const asked = []; pg.on('request', q => asked.push(q.url().replace(/^.*\//, '').replace(/\?.*/, '')));
    const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.clearBrowserCache');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await pg.goto(srv.url + 'index.html', { waitUntil: 'commit' });
    await pg.waitForFunction(() => window._fp && window._fp.text, null, { timeout: 45000, polling: 200 }).catch(() => {});
    await pg.waitForTimeout(600);
    /* past `load`, and a second more: anything a first screen asks for on its own has been asked for by then */
    await pg.waitForFunction(() => document.readyState === 'complete', null, { timeout: 45000 }).catch(() => {}); await pg.waitForTimeout(1000);
    const r = await pg.evaluate(() => { const nav = performance.getEntriesByType('navigation')[0]; const R = performance.getEntriesByType('resource');
      const at = re => { const e = R.find(x => re.test(x.name)); return e ? { start: Math.round(e.startTime), end: Math.round(e.responseEnd) } : null; };
      return { fp: window._fp, dcl: Math.round(nav.domContentLoadedEventStart), load: Math.round(nav.loadEventStart), app3: at(/\/app3\.js/), trail: at(/\/trail-data\.js/), trailJs: at(/\/trail\.js/),
        hint: SB_STORE.getJSON('homeArt', null), links: [...document.querySelectorAll('link[rel="preload"][as="image"]')].map(l => l.getAttribute('href')),
        lazy: [...document.querySelectorAll('#root .sbs-page img')].filter(i => i.getBoundingClientRect().top < innerHeight && i.loading === 'lazy').map(i => i.getAttribute('src')),
        imgs: Object.fromEntries(R.filter(x => /\/(avatars|app-art)\//.test(x.name)).map(x => [x.name.replace(/^.*?\/(avatars|app-art)\//, '$1/').replace(/\?.*/, ''), Math.round(x.startTime)])) }; });
    r.atlas = asked.filter(u => u === 'trail.js' || u === 'trail-data.js');
    await pg.close(); return r;
  };

  /* ---- visit 1: no note yet; Today writes one ---- */
  const v1 = await visit(), pile = 'app-art/feed/word.webp';
  ok(Array.isArray(v1.hint) && v1.hint.length >= 1 && v1.hint.every(u => /^(avatars|app-art)\/[a-z0-9/._-]+\.(png|webp|jpe?g)$/i.test(u)) && v1.hint.includes(pile),
    'Today notes the pictures on its first screen (' + JSON.stringify(v1.hint) + ')');
  ok(!v1.lazy.length, 'none of Today\'s first-screen pictures is loading="lazy"' + (v1.lazy.length ? ' — ' + v1.lazy.join(', ') : ''));
  ok(v1.links.length === 1 && v1.links[0] === pile && (v1.fp.atText || []).includes('+' + pile),
    `with no note yet, the pile of cards is preloaded with the scripts and is there when the words paint (${v1.links.join(', ') || 'nothing preloaded'}; ${(v1.fp.atText || []).join(' ')})`);
  ok(!v1.atlas.length && !v1.trail && !v1.trailJs && v1.fp.stop, `the next stop is on Today at first paint, read from the road — neither trail-data.js nor trail.js is asked for, through load and a second after (${v1.atlas.length ? 'asked: ' + v1.atlas.join(', ') : 'not asked'})`);

  /* ---- visit 2: the note is preloaded with the scripts ---- */
  const v2 = await visit();
  ok(v1.hint && v1.hint.every(u => v2.links.includes(u)) && v2.links.length === v1.hint.length, 'the next visit preloads exactly those pictures (' + v2.links.join(', ') + ')');
  const early = (v1.hint || []).filter(u => v2.imgs[u] != null && v2.app3 && v2.imgs[u] < v2.app3.end);
  ok(v1.hint && early.length === v1.hint.length, `they are fetched alongside the scripts, before app3.js has even arrived (${(v1.hint || []).map(u => u.split('/').pop() + ' @' + v2.imgs[u]).join(', ')}; app3 done @${v2.app3 && v2.app3.end})`);
  const atText = v2.fp.atText || [];
  ok(atText.length >= 1 && atText.every(s => s[0] === '+'), 'and when Today\'s words first paint, every picture on the screen is already there (' + atText.join(' ') + ')');

  /* ---- a new visitor and ?demo preload nothing ---- */
  for (const [label, url] of [['new visitor', 'index.html'], ['?demo', 'index.html?demo']]) {
    const c2 = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    if (label === '?demo') await c2.addInitScript(() => { try { localStorage.setItem('sb_home_art', JSON.stringify(['app-art/w-meadow-r2.webp'])); } catch (e) {} });
    const p2 = await c2.newPage(); p2.on('pageerror', e => errs.push(e.message));
    await p2.goto(srv.url + url); await p2.waitForTimeout(2500);
    const n = await p2.evaluate(() => document.querySelectorAll('link[rel="preload"][as="image"]').length);
    ok(n === 0, `${label}: no picture is preloaded (${n})`);
    await c2.close();
  }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
