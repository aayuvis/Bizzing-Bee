/* A PICTURE THAT FAILS ONCE STILL ARRIVES (24 Dec 2026, the owner's iPhone, on the opening page: "Images not loading").   @browser

   The screenshot: one of the opening page's pictures was the browser's broken box with its alt text in it, the next frame was
   empty, and a minute later pictures loaded. The files were fine. What was wrong is that nothing ever asked a second time:
   a picture whose one request failed stayed broken until the page was reloaded (since 23 Dec, when a background redraw stopped
   throwing the same HTML away, not even by accident), and sw.js answered every picture through a cache that, if it would not
   open, read or write, turned a working network into a failed request. The rules held here, on a real http origin:
     §1 a picture whose request is cut half way is asked for again and appears — no reload, no touch, no redraw — on the
        opening page and inside the app, and the broken box and its alt text are never on screen meanwhile;
     §2 a picture that is truly missing is asked for four times and no more, however long the page stands; a redraw may ask once;
        it leaves a clean frame of its own size (the alt text stays for a screen reader); it comes when the connection does; and
        a picture with its own onerror gets one more try, then its own fallback, once;
     §3 THE WORKER: with a cache that will not open, will not read, will not write or never answers, the picture arrives, and so
        does the whole page when it is opened again; a fetch that fails, or a 503, gets one more try; a bad stored copy is replaced; and a
        good one is still served without the network;
     §4 a picture on screen whose request is never answered (neither in nor failed) is asked for beside it and appears; one that
        came is asked for once;
     §5 a redraw while a picture is on its way neither loses it nor asks twice, and one after it has come draws it at once.
   THE LISTENERS (index.html, before any script, so the inline block stays small and its reasons live here). An <img>'s `error`
   does not bubble but can be captured at the document, so one pair of listeners serves every picture the app draws. A failed one
   is asked for again after 0.4 s, 2.5 s and 9 s under a new address (?again=n): no request that failed, and no bad stored copy,
   can answer that, and sw.js fetches it past every cache and keeps it under the picture's own name. The count is kept per ADDRESS
   (T: n = times asked again, w = the pictures waiting for the next time), so ten copies of one avatar are one more request, and a
   redraw starts nothing over. `error` is stopped while tries are left, so a picture's own onerror hears only the last one. Back
   online or back on the tab, what is still data-lost is asked for once more. Every 4 s the pictures on screen that are neither in
   nor failed are counted; at the third count (8-12 s) one is asked for beside the first, which is not thrown away.
   Not covered: this is Chromium; the phone was Safari, and what cut its request is not known. CSS background pictures and the
   canvas games' sprites (new Image()) have no listener of ours: they have the worker's second try only.

   Proved by breaking (one file in a scratch root, SB_ROOT). On the code of the morning of the 24th 23 checks fail (all of §1,
   §2 and §3; §4's first; §5's second). One break at a time — index.html: the listeners taken out -> §1, §2 and §3's bad copy;
   no limit on asking -> §2 (over 1,300 requests in 15 s); the count kept on the <img> and not on the address -> §2 (redraws ask
   without end); the img[data-lost] rule gone -> §1 and §2; the picture's own onerror not held back -> §2 (called twice); no
   `online` listener -> §2; the 4 s watch gone -> §4; the watch deaf to `complete` -> §4 (asked twice). sw.js: look() that may
   fail -> §3 (the next page draws nothing); look() that may hang -> §3; a write the answer waits for -> §3; no second try -> §3; a
   5xx let be -> §3; ?again ignored -> §3 (the bad copy stays). app3.js: the opening page always drawn data-lsrc -> §5.
   Run:  node tests/pictures-arrive.cjs        ONLY=1,3 for a proof run (never exits 0). ~25 s.                               */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { until } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean), on = (n) => !ONLY.length || ONLY.includes(String(n));
const TODAY = '/app-art/shots/app-today.webp', LEARN = '/app-art/shots/app-learn.webp', LAST = '/app-art/shots/mockbee.webp';
let bad = 0;

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT);
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  /* a part has its own origin (so its own worker and caches) in front of the static server, and counts what is asked for.
     `rule(path, nth, req, res, go)` returns true when it has dealt with a request; `sw` is put before sw.js's own text. */
  const stage = async (o) => {
    const s = { hits: {}, rule: o.rule, sw: o.sw || '', lines: [] };
    s.ok = (c, m) => { s.lines.push((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
    const front = http.createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname, n = s.hits[p] = (s.hits[p] || 0) + 1;
      if (p === '/sw.js') { r.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-cache' }); return r.end(s.sw + '\n' + fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')); }
      const go = () => http.get({ host: '127.0.0.1', port: srv.port, path: q.url }, (u) => { r.writeHead(u.statusCode, Object.assign({}, u.headers, { 'Cache-Control': 'no-store' })); u.pipe(r); }).on('error', () => r.destroy());
      if (!s.rule || !s.rule(p, n, q, r, go)) go(); });
    await new Promise((r) => front.listen(0, '127.0.0.1', r));
    s.url = `http://127.0.0.1:${front.address().port}/index.html`;
    s.c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: o.worker ? 'allow' : 'block' });
    s.tab = async () => { s.p = await s.c.newPage(); s.p.on('pageerror', (e) => errs.push(e.message)); return s.p; };
    /* §1: how many frames in a row a broken box was on show (the event that hides it may come a frame after the failure) */
    await s.c.addInitScript(() => { window.__broken = 0; const run = new WeakMap(); const f = () => { for (const i of document.images) { const x = i.getAttribute('src') && i.complete && !i.naturalWidth && +getComputedStyle(i).opacity > 0;
      const k = x ? (run.get(i) || 0) + 1 : 0; run.set(i, k); if (k > window.__broken) window.__broken = k; } requestAnimationFrame(f); }; requestAnimationFrame(f); }); await s.tab();
    /* settled: the redraws of the page's own start are over, so none of them can be what brings a picture back */
    s.open = async (route) => { const p = s.p; await p.goto(s.url + (route || ''), { waitUntil: 'load' }); await until(p, () => typeof render === 'function' && document.querySelector('#root').children.length > 0); await s.quiet(); };
    s.quiet = () => s.p.evaluate(() => new Promise((res) => { let t = setTimeout(res, 700); const m = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { m.disconnect(); res(); }, 700); }); m.observe(document.getElementById('root'), { childList: true }); setTimeout(res, 6000); }));
    s.see = (f) => s.p.evaluate((f) => { const i = [...document.images].find((i) => (i.getAttribute('src') || i.dataset.lsrc || '').includes(f)); scrollTo(0, i.getBoundingClientRect().top + scrollY - 200); }, f.slice(1));
    s.read = (f) => s.p.evaluate((f) => { const i = [...document.images].find((i) => (i.src || i.dataset.lsrc || '').includes(f)); if (!i) return null; const r = i.parentElement.getBoundingClientRect();
      return { src: i.getAttribute('src'), done: i.complete, w: i.naturalWidth, opacity: +getComputedStyle(i).opacity, alt: i.alt, h: Math.round(r.height) }; }, f);
    s.arrives = (f, ms) => until(s.p, (f) => [...document.images].some((i) => i.src.includes(f) && i.complete && i.naturalWidth > 0 && getComputedStyle(i).opacity === '1'), f, ms);
    s.end = async (title) => { await s.c.close(); front.closeAllConnections(); front.close(); console.log('\n' + title); s.lines.forEach((l) => console.log(l)); };
    return s; };
  const cut = (r) => { r.writeHead(200, { 'Content-Type': 'image/webp', 'Content-Length': 35138 }); r.write(Buffer.alloc(600)); setTimeout(() => r.destroy(), 30); return true; };
  const jobs = [];

  if (on(1)) jobs.push(async () => {
    const s = await stage({ rule: (p, n, q, r) => p === TODAY && n === 1 && cut(r) }); await s.open(); await s.see(TODAY);
    const came = await s.arrives(TODAY, 8000); const i = await s.read(TODAY);
    s.ok(came && s.hits[TODAY] === 2, `opening page: the picture whose request was cut is asked for again and is there (${s.hits[TODAY]} requests, ${i.w}px wide)`);
    s.ok(await s.p.evaluate(() => __broken) <= 2, `and its broken box was never on show (${await s.p.evaluate(() => __broken)} frames in a row)`);
    await s.end('1a. A picture that fails once: the opening page');
  }, async () => {
    let which = ''; const s = await stage({ rule: (p, n, q, r) => { if (!/\.(webp|png|jpg)$/.test(p) || !/app-art\//.test(p)) return false; if (s.arm && !which) which = p; return p === which && n === 1 && cut(r); } });
    await s.open('?demo#/simple'); await until(s.p, () => document.querySelector('.sbs-tab')); s.arm = true;
    await s.p.locator('.sbs-tab[data-arg=explore]:visible').first().tap(); await until(s.p, () => document.querySelector('.sbs-tile img'));
    const all = await until(s.p, () => { const a = [...document.querySelectorAll('.sbs-page img')]; return a.length > 8 && a.every((i) => i.complete && i.naturalWidth && getComputedStyle(i).opacity === '1'); }, null, 9000);
    s.ok(all && !!which && s.hits[which] >= 2, `in the app (Explore): ${which || 'no picture was cut'} was cut, and every picture of the tab is there (${s.hits[which]} requests)`);
    s.ok(await s.p.evaluate(() => __broken) <= 2, 'and no broken box was on show');
    await s.end('1b. A picture that fails once: inside the app');
  });

  if (on(2)) jobs.push(async () => {
    let gone = true; const s = await stage({ rule: (p, n, q, r) => { if (gone && (p === LEARN || p === '/no-such-picture.webp')) { r.writeHead(404); r.end(); return true; } } }); await s.open();
    /* its own fallback: a picture nobody has, with an onerror */
    await s.p.evaluate(() => { window.__own = 0; const d = document.createElement('div'); d.innerHTML = '<img src="no-such-picture.webp" alt="" onerror="__own++">'; document.body.appendChild(d); });
    await s.see(LEARN);
    const own = await until(s.p, () => __own > 0, null, 6000);
    await until(s.p, () => 0, null, 14500); let i = await s.read(LEARN); const n0 = s.hits[LEARN];
    s.ok(n0 === 4, `a picture that is not there is asked for four times and then let be (${n0} requests in 15 s)`);
    s.ok(i.opacity === 0 && i.h > 150 && /\S/.test(i.alt), `it leaves a clean frame of its own size, the alt text kept for a screen reader (opacity ${i.opacity}, frame ${i.h}px, "${i.alt}")`);
    s.ok(own && await s.p.evaluate(() => __own) === 1 && s.hits['/no-such-picture.webp'] === 2, `one with its own onerror: one more try, then its own fallback, once (${s.hits['/no-such-picture.webp']} requests, called ${await s.p.evaluate(() => __own)}×)`);
    for (let k = 0; k < 4; k++) { await s.p.evaluate(() => render()); await s.p.waitForTimeout(250); }
    await s.p.waitForTimeout(3200); i = await s.read(LEARN);
    s.ok(s.hits[LEARN] - n0 <= 4 && i.opacity === 0, `four redraws of the page ask for it at most once each, and the frame stays clean (${s.hits[LEARN] - n0} more requests)`);
    gone = false; await s.p.evaluate(() => window.dispatchEvent(new Event('online')));
    s.ok(await s.arrives(LEARN, 5000), 'back online, what was missing is asked for and comes');
    await s.end('2. A picture that is truly missing');
  });

  const FAULT = { 'will not open': "caches.open=function(){return Promise.reject(new DOMException('full','QuotaExceededError'))};",
    'will not read': "Cache.prototype.match=function(){return Promise.reject(new DOMException('lost','UnknownError'))};",
    'will not write': "Cache.prototype.put=function(){throw new Error('put')};",
    'never answers': 'caches.open=function(){return new Promise(function(){})};' };
  /* the size of the copy kept under a picture's own name, once it is `n` (a promise inside until() is always truthy) */
  const kept = async (s, u, n) => { let z = 0; for (const t0 = Date.now(); Date.now() - t0 < 5000; await s.p.waitForTimeout(80)) { z = await s.p.evaluate((u) => caches.match(u).then((x) => (x ? x.blob().then((y) => y.size) : 0)), u.slice(1)); if (z === n) return true; } return false; };
  const governed = (s) => until(s.p, () => !!navigator.serviceWorker.controller, null, 15000);
  if (on(3)) { for (const [k, sw] of Object.entries(FAULT)) jobs.push(async () => {
    const s = await stage({ worker: true, sw }); await s.open(); const inCharge = await governed(s); await s.see(TODAY); const first = await s.arrives(TODAY, 9000);
    const next = await s.tab(); await next.goto(s.url, { waitUntil: 'commit' });   /* a second tab: this page's own first load is under the worker */
    const drawn = await until(s.p, () => typeof render === 'function' && [...document.querySelectorAll('#root img')].some((i) => /app-today/.test(i.outerHTML)), null, 15000);
    let again = false; if (drawn) { await s.see(TODAY); again = await s.arrives(TODAY, 9000); }
    s.ok(inCharge && first, 'the worker is in charge and the picture arrives'); s.ok(drawn && again, 'a page opened under it is drawn, and the picture with it');
    await s.end(`3. A worker whose cache ${k}`);
  }); jobs.push(async () => {
    /* the first fetch of LAST fails inside the worker, as a dropped connection does (a server that hangs up is retried by Chromium itself) */
    const s = await stage({ worker: true, sw: `(function(){var f=self.fetch,n=0;self.fetch=function(r){if(String(r&&r.url||r).indexOf('${LAST}')>=0&&!n++)return Promise.reject(new TypeError('Load failed'));return f.apply(self,arguments)}})();`,
      rule: (p, n, q, r) => p === LEARN && n === 1 && (r.writeHead(503), r.end(), true) });
    await s.open(); const inCharge = await governed(s); const get = (u) => s.p.evaluate((u) => fetch(u).then((r) => r.blob().then((x) => r.status + ':' + x.size), (e) => String(e)), u.slice(1));
    const size = (u) => fs.statSync(path.join(ROOT, u)).size;
    const a = await get(LAST), c = await get(LEARN);
    s.ok(inCharge && a === '200:' + size(LAST), 'a fetch that fails gets one more try from the worker (' + a + ')');
    s.ok(c === '200:' + size(LEARN), 'and so does a 503 (' + c + ')');
    const stored = await kept(s, LEARN, size(LEARN)), n1 = s.hits[LEARN], d = await get(LEARN);
    s.ok(stored && d === c && s.hits[LEARN] === n1, 'the copy it kept answers the next time, without the network');
    /* a copy that is no picture, kept under the picture's name */
    await s.p.evaluate(async (u) => { const k = (await caches.keys()).find((x) => /^bee-core-/.test(x)); await (await caches.open(k)).put(new URL(u, location.href).href, new Response('sign in to the wifi', { headers: { 'Content-Type': 'text/html' } })); }, TODAY.slice(1));
    await s.see(TODAY); const came = await s.arrives(TODAY, 8000);
    const healed = await kept(s, TODAY, size(TODAY));
    s.ok(came && healed, `a stored copy that is no picture: the picture comes (${came}) and the copy is replaced (${healed})`);
    await s.end('3. The worker, and a request that fails');
  }); }

  if (on(4)) jobs.push(async () => {
    const s = await stage({ rule: (p, n) => p === TODAY && n === 1 }); await s.open(); await s.see(TODAY); const came = await s.arrives(TODAY, 20000), others = Object.entries(s.hits).filter(([p, n]) => /\/shots\//.test(p) && p !== TODAY);
    s.ok(came && s.hits[TODAY] === 2, `a picture on screen that is never answered is asked for beside the first and comes (${s.hits[TODAY]} requests)`);
    s.ok(others.length > 0 && others.every((x) => x[1] === 1), `one that came is asked for once (${others.map((x) => x[0].split('/').pop() + ' ' + x[1]).join(', ')})`);
    await s.end('4. A picture that neither comes nor fails');
  });

  if (on(5)) jobs.push(async () => {
    const s = await stage({ rule: (p, n, q, r, go) => p === TODAY && (setTimeout(go, 1500), true) }); await s.open(); await s.see(TODAY);
    for (const t0 = Date.now(); !s.hits[TODAY] && Date.now() - t0 < 8000;) await s.p.waitForTimeout(20);
    const asked = s.hits[TODAY];
    for (let k = 0; k < 3; k++) { await s.p.evaluate(() => render()); await s.p.waitForTimeout(150); }
    const came = await s.arrives(TODAY, 8000);
    s.ok(asked === 1 && came && s.hits[TODAY] === 1, `three redraws while it is on its way: it comes, asked for once (${s.hits[TODAY]} requests)`);
    const at = await s.p.evaluate((f) => { render(); const i = [...document.images].find((i) => (i.getAttribute('src') || i.dataset.lsrc || '').includes(f)); return i && i.getAttribute('src'); }, TODAY.slice(1));
    s.ok(!!at, 'a redraw after it has come draws it at once, not an empty frame first');
    await s.end('5. A redraw');
  });

  await Promise.all(jobs.map((j) => j().catch((e) => { bad++; console.log('  FAIL ' + (e && e.stack || e)); })));
  const real = errs.filter((e) => !/Failed to fetch|Load failed|NetworkError/.test(e));
  console.log(real.length ? '\n  FAIL page errors: ' + real.slice(0, 3).join(' | ') : '\n  ok   no page errors'); if (real.length) bad++;
  await b.close(); srv.close();
  console.log(bad ? `\n${bad} FAILED` : ONLY.length ? '\nproof run: ok, but not a full run' : '\nThe pictures arrive.'); process.exit(bad || ONLY.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
