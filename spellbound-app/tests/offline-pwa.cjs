/* OFFLINE AND INSTALLABLE (FIX-BEE N1, family standard §11).

   The app promised "works offline" and did — but only when the FOLDER was opened from disk.
   Served from Pages, a phone with no signal got nothing. sw.js now keeps what the app has
   fetched, and manifest.json + icons/ make it installable.

   Proved here, over a real http origin (a service worker will not run under file://):
   1. the manifest is valid and installable: name, start_url inside scope, display
      standalone, theme colour matching the page's, PNG icons that exist at 192 and 512 and
      ARE those sizes (read from the PNG header, not the manifest's word for it), a
      maskable one, an apple-touch-icon;
   2. a first visit installs the worker, which takes control and is handed what the page
      already fetched (the warm-up), into a cache named for the ?v= stamp; a stale stamp's
      cache is dropped once what had not changed has come across (tests/release-cost.cjs);
   3. THEN THE NETWORK GOES — the context is set offline AND the server is shut — and a
      reload still boots to Home with the speller's name on it; the opening page boots too;
   4. under file:// nothing is registered and nothing throws;
   5. A DEPLOY (24 Dec 2026): a device that has the app opens it once after the stamp moved, and then it opens offline.
      The new worker starts an empty cache as it drops the old one, and the page used to hand its files to the OLD one:
      after every deploy the app did not open offline until the second visit. Proved by breaking: index.html without
      its controllerchange line → "the new worker holds the page" and "offline, right after a deploy" both fail.
      And the outgoing worker is given NO work: with the list handed to whatever worker was active, the new one was still
      waiting to take over after 15 s in 3 runs of 6 (this check failed on it); 12 of 12 took over in under 2 s without.
   Run: node tests/offline-pwa.cjs                                                        */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { serve } = require('./lib/serve.cjs');
const SRC = process.env.SRC || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const seed = { theme: 'spellbound', mode: 'light', premium: false, activeIdx: 0, pin: '1234',
  children: [{ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'spellbound', coins: 50, xp: 40, level: 3,
    lists: { default: { xp: 30 } }, activeList: 'default', missed: [], unlockedThemes: ['spellbound'] }] };
const pngSize = f => { const b = fs.readFileSync(f); return b.slice(1, 4).toString() === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };

(async () => {
  /* ---- 1. the manifest ---- */
  const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  const link = (html.match(/<link rel="manifest" href="([^"]+)"/) || [])[1];
  ok(!!link && fs.existsSync(path.join(SRC, link)), 'index.html links a manifest that exists' + (link ? ' (' + link + ')' : ''));
  let man = {};
  try { man = JSON.parse(fs.readFileSync(path.join(SRC, link || 'manifest.json'), 'utf8')); ok(true, 'the manifest is valid JSON'); } catch (e) { ok(false, 'the manifest is valid JSON — ' + e.message); }
  ok(man.name && man.short_name && man.short_name.length <= 12, `it has a name and a short name that fits under an icon ("${man.short_name}")`);
  ok(man.display === 'standalone', 'display is standalone');
  const scope = new URL(man.scope || './', 'https://x.test/app/'), start = new URL(man.start_url || '', 'https://x.test/app/');
  ok(man.start_url != null && start.href.startsWith(scope.href), 'start_url sits inside scope');
  const themeMeta = (html.match(/<meta name="theme-color" content="([^"]+)"/) || [])[1];
  ok(man.theme_color && man.theme_color.toLowerCase() === String(themeMeta).toLowerCase(), `theme_color ${man.theme_color} matches the page's <meta theme-color> (${themeMeta})`);
  ok(/^#[0-9a-f]{6}$/i.test(man.background_color || ''), 'background_color is set (the launch splash)');
  const icons = man.icons || [];
  for (const want of [192, 512]) {
    const ic = icons.find(i => i.sizes === `${want}x${want}` && /any/.test(i.purpose || 'any') && i.type === 'image/png');
    const f = ic && path.join(SRC, ic.src); const sz = f && fs.existsSync(f) && pngSize(f);
    ok(!!sz && sz[0] === want && sz[1] === want, `a ${want}×${want} PNG icon exists and really is ${want}×${want}` + (sz ? ` (${sz.join('×')})` : ''));
  }
  const mk = icons.find(i => /maskable/.test(i.purpose || ''));
  const mks = mk && fs.existsSync(path.join(SRC, mk.src)) && pngSize(path.join(SRC, mk.src));
  ok(!!mks && mks[0] >= 512, 'a maskable icon exists for Android launchers');
  const ati = (html.match(/<link rel="apple-touch-icon" href="([^"]+)"/) || [])[1];
  ok(!!ati && fs.existsSync(path.join(SRC, ati)), 'an apple-touch-icon is linked and exists (iOS ignores the manifest\'s icons)');
  const stamp = (html.match(/SB_ASSET_V="\?v=([0-9a-z]+)"/) || [])[1];

  /* ---- 2. first visit installs and warms the worker ---- */
  const srv = await serve(SRC);
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  /* a PERSISTENT profile (13 Oct 2026): this context reloads offline and reads the speller back. An off-the-record context can
     start a reloaded page on EMPTY storage under load (pin-mandatory measured it: off-the-record 3 of 48 reloads empty, on-disk 0 of 72) */
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sb-offline-profile-'));
  const ctx = await chromium.launchPersistentContext(dir, { viewport: { width: 390, height: 844 },
    executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('sb_t_seeded')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_t_seeded', '1'); } } catch (e) {} }, seed);
  const pg = ctx.pages()[0] || await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(srv.url + 'index.html');
  await pg.evaluate(() => caches.open('bee-core-20250101a').then(c => c.put('stale', new Response('old build'))));
  const t0 = Date.now(); let st = {};
  while (Date.now() - t0 < 30000) {
    st = await pg.evaluate(async () => {
      const keys = await caches.keys(); const core = keys.find(k => /^bee-core-/.test(k) && k !== 'bee-core-20250101a');
      const n = core ? (await (await caches.open(core)).keys()).length : 0;
      const has = core ? !!(await (await caches.open(core)).match(location.href.split('#')[0].split('?')[0])) : false;
      const app3 = core ? (await (await caches.open(core)).keys()).some(r => /app3\.js/.test(r.url)) : false;
      return { ctrl: !!navigator.serviceWorker.controller, keys, core, n, has, app3, regs: (await navigator.serviceWorker.getRegistrations()).map(r => r.active && r.active.scriptURL) };
    });
    if (st.ctrl && st.has && st.app3 && st.n > 20 && !st.keys.includes('bee-core-20250101a')) break;
    await pg.waitForTimeout(500);
  }
  ok(st.ctrl, 'a first visit installs the service worker and it takes control (' + (st.regs || []).join(', ') + ')');
  ok(st.core === 'bee-core-' + stamp, `its cache is named for the ?v= stamp (${st.core}, stamp ${stamp})`);
  ok(st.has && st.app3 && st.n > 20, `the warm-up put what the page had already fetched into it (${st.n} entries, the page and app3.js among them)`);
  ok(!(st.keys || []).includes('bee-core-20250101a'), 'a stale stamp\'s cache is dropped once the new worker has taken over what had not changed');
  /* THE CHILD'S FIRST TAP (road to 4.5, P1.13): the boot word tier is no longer a boot script — boot-lazy's idle queue,
     which the first tap starts, fetches it first (the words1 bundle), and the worker keeps it as it arrives. A device
     that has never been tapped online has no words offline; one that has, has them. Asked for here as that queue would. */
  await pg.evaluate(() => new Promise(r => SB_LAZY.need('words1', r)));
  const t1 = Date.now(); let tier = false;
  while (Date.now() - t1 < 15000) { tier = await pg.evaluate(async () => { const k = (await caches.keys()).find(x => /^bee-core-/.test(x) && x !== 'bee-core-20250101a');
      const ks = k ? (await (await caches.open(k)).keys()).map(r => r.url) : []; return ['words-data.js', 'words-extra.js', 'words-patch.js', 'curriculum-ladder.js'].every(f => ks.some(u => u.indexOf('/' + f) >= 0)); });
    if (tier) break; await pg.waitForTimeout(300); }
  ok(tier, 'the boot word tier fetched at the first tap is kept by the worker (words-data, words-extra, words-patch, the ladder)');
  // let the deferred idle work settle, then cut the network both ways
  await pg.waitForTimeout(1500);
  await ctx.setOffline(true); await srv.close();

  /* ---- 3. offline: the reload still boots to Home ---- */
  await pg.reload({ waitUntil: 'load' }).catch(e => errs.push('reload: ' + e.message));
  await pg.waitForTimeout(3500);
  const home = await pg.evaluate(() => ({ screen: typeof state !== 'undefined' && state.screen, nav: typeof state !== 'undefined' && state.nav,
    named: /Ahana/.test(document.body.innerText), nav5: document.querySelectorAll('.sbs-tab').length }))
    .catch(e => ({ err: e.message }));
  /* the tier is not a boot script: asked for (as the first tap would), it comes from the cache */
  home.words = await pg.evaluate(() => new Promise(r => { const t = setTimeout(() => r(-1), 10000); SB_LAZY.need('words1', () => { clearTimeout(t); r((window.SB_DATA && SB_DATA.nsf || []).length); }); })).catch(() => -2);
  ok(home.screen === 'app' && home.nav === 'simple' && home.named, `offline, a reload boots to Home with the speller's name on it (${JSON.stringify(home)})`);
  ok(home.nav5 >= 5 && home.words > 100, `and the app is all there — the nav, and the boot word tier from the cache when asked (${home.words} words)`);
  /* the returning speller's tab closes first: still open, it saves its household back (the tier landing above re-renders
     it), and a "visitor with no profile on this device" would then find one */
  await pg.close();
  const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push(e.message));
  await p2.addInitScript(() => { try { localStorage.removeItem('sb_saas_v2'); localStorage.setItem('sb_t_seeded', '1'); } catch (e) {} });
  await p2.goto('http://127.0.0.1:' + srv.port + '/index.html').catch(e => errs.push('fresh: ' + e.message));
  await p2.waitForTimeout(3000);
  const land = await p2.evaluate(() => ({ screen: typeof state !== 'undefined' && state.screen })).catch(e => ({ err: e.message }));
  ok(land.screen === 'landing', 'offline, a visitor with no profile on this device still gets the opening page (' + JSON.stringify(land) + ')');
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });

  /* ---- 4. file:// registers nothing ---- */
  const c2 = await b.newContext();
  const p3 = await c2.newPage(); const ferrs = []; p3.on('pageerror', e => ferrs.push(e.message));
  await p3.goto('file://' + SRC + '/index.html'); await p3.waitForTimeout(3200);
  const fr = await p3.evaluate(async () => ({ sw: !!(navigator.serviceWorker && (await navigator.serviceWorker.getRegistrations()).length) })).catch(() => ({ sw: false }));
  ok(!fr.sw && !ferrs.length, 'under file:// no worker is registered and nothing throws' + (ferrs.length ? ' — ' + ferrs[0] : ''));
  await c2.close();

  /* ---- 5. a deploy, one visit, then no network ---- */
  { let now = stamp; const s5 = await serve(SRC, { html: t => t.split('?v=' + stamp).join('?v=' + now) });
    const dir5 = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sb-offline-deploy-'));   /* it reloads: a profile on disk, as above */
    const c5 = await chromium.launchPersistentContext(dir5, { viewport: { width: 390, height: 844 }, executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p)) });
    const p5 = c5.pages()[0] || await c5.newPage(); p5.on('pageerror', e => errs.push(e.message));
    const holds = async v => { const t = Date.now(); let r = {}; while (Date.now() - t < 20000) {
      r = await p5.evaluate(async v => { const has = (await caches.keys()).includes('bee-core-' + v), us = has ? (await (await caches.open('bee-core-' + v)).keys()).map(q => q.url) : [];
        return { n: us.length, page: us.some(u => /\/(index\.html)?$/.test(u)), app3: us.some(u => u.includes('/app3.js?v=' + v)), ctrl: ((navigator.serviceWorker.controller || {}).scriptURL || '').endsWith('v=' + v) }; }, v).catch(() => ({}));
      if (r.page && r.app3 && r.ctrl && r.n > 20) return r; await p5.waitForTimeout(400); } return r; };
    await p5.goto(s5.url + 'index.html'); const h1 = await holds(stamp);
    now = 'nextdeploy1'; await p5.reload({ waitUntil: 'load' }); const h2 = await holds(now);
    ok(h1.page && h2.page && h2.app3 && h2.ctrl && h2.n > 20, `one visit after a deploy the new worker holds the page and its files (${JSON.stringify(h2)})`);
    await c5.setOffline(true); await s5.close(); await p5.reload({ waitUntil: 'load' }).catch(e => errs.push('reload: ' + e.message)); await p5.waitForTimeout(3000);
    const up = await p5.evaluate(() => ({ screen: typeof state !== 'undefined' && state.screen, v: window.SB_ASSET_V })).catch(e => ({ err: e.message }));
    ok(up.screen === 'landing' && up.v === '?v=nextdeploy1', 'and offline, right after a deploy, the app opens (' + JSON.stringify(up) + ')');
    await c5.close(); fs.rmSync(dir5, { recursive: true, force: true }); }
  await b.close();
  const real = errs.filter(e => !/Failed to fetch|NetworkError|ERR_INTERNET_DISCONNECTED|net::/.test(e));
  ok(!real.length, 'no page errors' + (real.length ? ' — ' + real.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\noffline and installable');
  process.exit(fails ? 1 : 0);
})();
