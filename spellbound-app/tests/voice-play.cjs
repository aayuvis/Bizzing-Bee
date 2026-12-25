/* A WORD IS NEVER ASKED IN SILENCE — @check   (owner, 25 Dec 2026: "cannot hear word 3 or 4 on today's 10")

   The recording of that word (bray) was whole and loud. What failed was the playing: an iPhone or iPad lets a NEW Audio sound only
   from a tap, and after a right answer Today's ten says the next word from a timer; and a clip that fails to load was handed to the
   device voice, which wants a tap too. app3.js voicePlay / voiceReady put it right; this holds them, on a Chromium that asks a tap for
   every new element (--autoplay-policy=user-gesture-required) and on the hosted address, where a word streams from GitHub:
     1. the browser here does refuse a new Audio with no tap (else nothing below means anything);
     2. Today's ten: word 1 is said from the tap, and words 2, 3 and 4, each reached by a right answer long after it, are said too;
        and word 1 is its recording though the list of recordings (voice-words.js) was not in when the page opened;
     3. the day's recordings are fetched before they are asked: with the network then cut, the next words still sound;
     4. a clip that fails once is asked for again, past the kept copies (`again`), and plays; one that never answers does too;
     5. a clip that is really gone is said by the device voice, once;
     6. a page opened straight on a word, no tap yet: the Hear button lights up, and a tap on it says the word;
     7. nobody plays a word by a bare new Audio: only voicePlay and the four narrations named here.
   Playwright's evaluate counts as a tap, so each part waits out its tap (5 s) inside the page. Not covered: Safari itself.
   Run: node tests/voice-play.cjs                                                                                      */
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const { serve } = require('./lib/serve.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), HOST = 'bee.test', RAW = 'raw.githubusercontent.com';
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const TEN = ['chalk', 'fern', 'bray', 'maple', 'plank', 'gravel', 'saddle', 'velvet', 'pebble', 'thicket'];
const seed = { theme: 'spellbound', mode: 'light', activeIdx: 0, children: [{ name: 'Ada', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'spellbound', coins: 5, xp: 40, lists: { default: { xp: 30 } }, activeList: 'default', missed: [], unlockedThemes: ['spellbound'] }] };
(async () => {
  /* 7 — read, not run */
  const bare = []; for (const f of fs.readdirSync(ROOT).filter((x) => /\.js$/.test(x))) fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').forEach((l, i) => { if (/new Audio\(/.test(l) && !/^\s*(via|\*|\/\/)/.test(l)) bare.push([f, i + 1, l.trim()]); });
  const NAMED = [[/^app3\.js$/, /_vpMem\.get\(src\)|new Audio\(u\)|new Audio\('data:audio\/wav|voice\/ap\/|clip\.url/], [/^app3-walk\.js$/, /clip\.url/], [/^app3-tools\.js$/, /_vtA/], [/^saga2\.js$/, /voice\/d\//]];
  const odd = bare.filter(([f, , l]) => !NAMED.some(([a, b]) => a.test(f) && b.test(l))); ok(bare.length >= 5 && !odd.length, `no word is played by a bare new Audio (${bare.length} lines read)` + odd.map((x) => ' — ' + x[0] + ':' + x[1]).join(''));

  const srv = await serve(ROOT);
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p)), args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`, '--autoplay-policy=user-gesture-required'] });
  const room = async (saved) => {                                    /* a page of its own: how the clips' host behaves is `net.mode` */
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), net = { mode: () => 'ok', asked: [] };
    await ctx.route((u) => u.hostname !== HOST, async (rt) => { const u = new URL(rt.request().url()); if (u.hostname !== RAW) return rt.abort();
      const w = u.pathname.split('/').pop().replace('.mp3', ''), again = u.searchParams.has('again'), m = net.mode(w, again); net.asked.push(w + (again ? '+' : ''));
      if (m === 'gone') return rt.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' }); if (m === 'cut') return rt.abort(); if (m === 'hang') return;
      return rt.fulfill({ status: 200, contentType: 'audio/mpeg', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(ROOT, 'voice/w', w + '.mp3')) }); });
    await ctx.route((u) => u.hostname === HOST && /voice-words\.js$/.test(u.pathname), async (rt) => { await new Promise((r) => setTimeout(r, 1300)); await rt.continue().catch(() => {}); });   /* 1.3 MB on a phone is not there at once */
    await ctx.addInitScript((s) => { try { if (!localStorage.getItem('sb_saas_v2')) localStorage.setItem('sb_saas_v2', JSON.stringify(s)); } catch (e) {}
      window.__heard = []; window.__tts = []; const P = HTMLMediaElement.prototype, p0 = P.play; P.play = function () { const a = this, r = p0.call(a); if (r) r.then(() => __heard.push({ n: a.src, t: a.duration }), () => {}); return r; };
      try { speechSynthesis.speak = (u) => { __tts.push(u.text); }; } catch (e) {} }, saved || seed);
    const pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', (e) => pg.errs.push(e.message));
    if (saved) await ctx.addInitScript(() => { window.__lit = 0; setInterval(() => { if (document.querySelector('.td-tool.td-tap')) window.__lit = 1; }, 50); });
    await pg.goto(`http://${HOST}:${srv.port}/index.html${saved ? '#/today' : ''}`); if (saved) return { ctx, pg, net };   /* the word is the page's first screen, and nobody has tapped */
    await pg.waitForFunction(() => typeof app === 'object' && typeof voicePlay === 'function' && !!window.SB_LAZY, null, { timeout: 30000 });
    await pg.evaluate((ten) => { window.W = (ms) => new Promise((r) => setTimeout(r, ms)); window.until = async (f, ms) => { for (const t = Date.now(); Date.now() - t < (ms || 6000);) { if (f()) return true; await W(60); } return false; };
      state.screen = 'app'; active().today = { d: todayKey(), ws: ten.map((w) => ({ w, d: 'a thing', s: '', p: '', y: 2, h: '', due: 0 })), i: 0, res: [], coins: 0, done: 0, st: 'ask', typed: '' }; save();
      /* which word is sounding? the player's memory knows a blob by its path */
      window.nameOf = (src) => { for (const [k, v] of _vpMem) if (v === src) return k.split('/').pop().replace('.mp3', ''); return String(src).split('?')[0].split('/').pop().replace('.mp3', ''); }; }, TEN);
    return { ctx, pg, net }; };
  const right = (n) => { const T = SB_TODAY.rec(); T.typed = T.ws[T.i].w; SB_TODAY.check(); };

  const A = await room(), B = await room(), D = await room(), C = await room(await A.pg.evaluate(() => JSON.parse(localStorage.getItem('sb_saas_v2'))));
  B.net.mode = (w, again) => (w === 'bray' ? (again ? 'ok' : 'cut') : w === 'fern' ? (again ? 'ok' : 'hang') : w === 'maple' ? 'gone' : 'ok');
  const walk = A.pg.evaluate(async () => { const o = { list: !!window.SB_WVOICE };
    app.openToday(); await until(() => window.SB_TODAY && state.nav === 'today' && __heard.length > 0, 15000); await until(() => __heard.some((h) => !/^data:/.test(h.n)), 6000); o.first = __heard.filter((h) => !/^data:/.test(h.n)).map((h) => nameOf(h.n)); o.tts = __tts.slice(); await until(() => _vpMem.size >= 10, 8000); o.ahead = _vpMem.size; await W(5600);
    try { await new Audio('voice/w/plank.mp3').play(); o.refused = 'played'; } catch (e) { o.refused = e.name; }
    window.__heard.length = 0; o.said = []; return o; });
  const steps = async (pg, n) => pg.evaluate(async (n) => { await W(5600); __heard.length = 0; __tts.length = 0; const at = SB_TODAY.rec().i;      /* the tap of this evaluate has run out */
    for (let k = 0; k < n; k++) { const T = SB_TODAY.rec(); T.typed = T.ws[T.i].w; SB_TODAY.check(); await until(() => __heard.length > k, 5000); await W(500); }
    return { heard: __heard.map((h) => nameOf(h.n)), tts: __tts.slice(), at, tap: !!document.querySelector('.td-tap') }; }, n);
  const troubled = B.pg.evaluate(async () => { await new Promise((r) => lazyNeed('audio', r)); const o = {}, one = async (w, ms) => { __heard.length = 0; __tts.length = 0; say(w); await until(() => __heard.length || __tts.length, ms); await W(700); return { heard: __heard.map((h) => nameOf(h.n)), tts: __tts.slice() }; };
    o.cut = await one('bray', 6000); o.hang = await one('fern', 9000); o.gone = await one('maple', 6000); return o; });
  const cold = (async () => {                                  /* a page opened on the word itself: nothing here touches it (an evaluate would be its tap) until it has shown what it does */
    await C.pg.waitForTimeout(9000);
    const o = await C.pg.evaluate(() => ({ lit: __lit, before: __heard.length, tts: __tts.length })); await C.pg.click('.td-tool[data-act="tdHear"]'); await C.pg.waitForTimeout(900);
    return Object.assign(o, await C.pg.evaluate(() => ({ off: !document.querySelector('.td-tap'), heard: __heard.length }))); })();
  const stale = D.pg.evaluate(async () => { await new Promise((r) => lazyNeed('audio', r)); __heard.length = 0; say('chalk'); say('gravel'); say('saddle'); await W(1500); return { last: nameOf((__heard[__heard.length - 1] || {}).n), tts: __tts.slice() }; });
  const o = await walk; const s1 = await steps(A.pg, 3); A.net.mode = () => 'cut'; const s2 = await steps(A.pg, 2);
  const t = await troubled, c = await cold, d = await stale; const errs = [A, B, C, D].flatMap((r) => r.pg.errs); await b.close(); await srv.close();

  ok(o.refused === 'NotAllowedError', `this browser refuses a new Audio with no tap, as a phone does (${o.refused})`);
  ok(!o.list && o.first.join() === 'chalk' && !o.tts.length, `Today's ten opens before the list of recordings is in, and word 1 is still its recording (${o.first.join(' ')}${o.tts.length ? '; the device voice said ' + o.tts : ''})`);
  ok(s1.heard.join(' ') === 'fern bray maple' && !s1.tts.length && !s1.tap, `after each right answer, no tap, the next word is said: ${s1.heard.join(', ') || 'nothing'}` + (s1.tts.length ? ' — the device voice said ' + s1.tts : ''));
  ok(o.ahead >= 10 && s2.heard.join(' ') === 'plank gravel' && !s2.tts.length, `the ten recordings were in memory first (${o.ahead}): with the network cut the next two still sound: ${s2.heard.join(', ') || 'nothing'}`);
  ok(t.cut.heard.join() === 'bray' && !t.cut.tts.length && B.net.asked.includes('bray+'), `a clip that fails once is asked for again and plays (${JSON.stringify(t.cut)})`);
  ok(t.hang.heard.join() === 'fern' && !t.hang.tts.length, `so does one that never answers (${JSON.stringify(t.hang)})`);
  ok(!t.gone.heard.length && t.gone.tts.join() === 'maple', `one that is really gone is said by the device voice, once (${JSON.stringify(t.gone)})`);
  ok(c.lit === 1 && c.before === 0 && c.off && c.heard >= 1, `opened straight on a word: the Hear button lights up, and a tap says the word (${JSON.stringify(c)})`);
  ok(d.last === 'saddle' && !d.tts.length, `three taps in a row: only the last word is left sounding (${d.last})`);
  ok(!errs.length, 'no page error' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nevery word asked is a word heard'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
