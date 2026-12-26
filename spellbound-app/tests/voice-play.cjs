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
     7. MOCK BEE with the list of recordings still on its way (a phone just after a release: 1.3 MB): the rival's word and the child's are their
        recordings, no tap near ("can't hear the words in mock bee": every word went to the device voice, which an iPhone keeps silent);
     8. NO LAG ("word pronunciations are laggy"): with 0.7 s on every clip's way, the Gym's second and third word and Hive Mind's next sounds are
        in memory before they are asked, and sound within 0.7 s of the word being on screen (fetched only then, the way alone is 0.7 s and the ask comes 0.2 s after the word);
     9. sw.js answers a player that asks for a piece of a clip with that piece (206), as an iPhone's player insists;
     10. nobody plays a word by a bare new Audio: only voicePlay and the four narrations named here.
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
  const NAMED = [[/^app3\.js$/, /new Audio\(c\[0\]\)|new Audio\(url\)|new Audio\('data:audio\/wav|voice\/ap\/|clip\.url/], [/^app3-walk\.js$/, /clip\.url/], [/^app3-tools\.js$/, /_vtA/], [/^saga2\.js$/, /voice\/d\//]];
  const odd = bare.filter(([f, , l]) => !NAMED.some(([a, b]) => a.test(f) && b.test(l))); ok(bare.length >= 5 && !odd.length, `no word is played by a bare new Audio (${bare.length} lines read)` + odd.map((x) => ' — ' + x[0] + ':' + x[1]).join(''));

  const srv = await serve(ROOT);
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p)), args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`, '--autoplay-policy=user-gesture-required'] });
  const room = async (saved, list) => {                                    /* a page of its own: how the clips' host behaves is `net.mode` */
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), net = { mode: () => 'ok', asked: [], list };
    await ctx.route((u) => u.hostname !== HOST, async (rt) => { const u = new URL(rt.request().url()); if (u.hostname !== RAW) return rt.abort();
      const w = u.pathname.split('/').pop().replace('.mp3', ''), again = u.searchParams.has('again'), m = net.mode(w, again); net.asked.push(w + (again ? '+' : ''));
      if (m === 'gone') return rt.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' }); if (m === 'cut') return rt.abort(); if (m === 'hang') return; if (net.slow) await new Promise((r) => setTimeout(r, net.slow));
      const f = path.join(ROOT, 'voice', path.normalize('/' + u.pathname.split('/voice/').pop())); if (!fs.existsSync(f)) return rt.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' });
      return rt.fulfill({ status: 200, contentType: 'audio/mpeg', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) }); });
    await ctx.route((u) => u.hostname === HOST && /voice-words\.js$/.test(u.pathname), async (rt) => { await new Promise((r) => setTimeout(r, net.list || 1300)); await rt.continue().catch(() => {}); });   /* 1.3 MB on a phone is not there at once */
    await ctx.addInitScript((s) => { try { if (!localStorage.getItem('sb_saas_v2')) localStorage.setItem('sb_saas_v2', JSON.stringify(s)); } catch (e) {}
      window.__heard = []; window.__tts = []; const P = HTMLMediaElement.prototype, p0 = P.play; P.play = function () { const a = this, r = p0.call(a); if (r) r.then(() => { if (!/^data:/.test(a.src)) __heard.push({ n: a.src, t: a.duration, at: performance.now() }); }, () => {});   /* the breath of silence that opens a player is not a word */ return r; };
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
  const E = await room(null, 90000), F = await room(); F.net.slow = 700;
  const bee = E.pg.evaluate(async () => { voiceOpen(); await until(() => _vpOpen, 4000); app.mbOpen('bee'); await until(() => window.SGUI && document.querySelector('.sb-stage'), 20000); app.mbStart(); const o = { rival: null, mine: null };
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && !o.mine;) { const g = state.mb, w = g && g.word && g.word.w, mine = g && g.phase === 'me', k = mine ? 'mine' : 'rival', tw = performance.now();
      if (w && (mine || (g.phase === 'practice' || g.phase === 'botSpell')) && !o[k]) { await until(() => __heard.some((h) => nameOf(h.n) === w), 9000); o[k] = { w, heard: __heard.some((h) => nameOf(h.n) === w), tts: __tts.includes(w) }; const h = __heard.find((h) => nameOf(h.n) === w); o[k].ms = h ? Math.max(0, Math.round(h.at - tw)) : -1; } await W(120); }
    o.list = !!window.SB_WVOICE; return o; });
  const quick = F.pg.evaluate(async () => { voiceOpen(); await until(() => _vpOpen, 4000); await new Promise((r) => lazyNeed('audio', r)); const o = { gym: [] }; app.openGym('warmup'); await until(() => window.SB_GYM && SB_GYM.peek().mode === 'warmup' && /ready|answer/.test(SB_GYM.peek().phase), 30000); await W(300); if (SB_GYM.peek().phase === 'ready') document.querySelector('[data-g="start"]').click();
    await until(() => SB_GYM.peek().phase === 'answer', 5000);
    for (let k = 0; k < 3; k++) { const w = SB_GYM.peek().word, t0 = performance.now(), had = _vpMem.has(wordSrc(w)[0]); await until(() => __heard.some((h) => nameOf(h.n) === w), 6000); const h = __heard.find((h) => nameOf(h.n) === w); o.gym.push({ w, had, ms: h ? Math.round(h.at - t0) : -1 });
      await W(1800); if (k < 2) { const i = document.querySelector('.gym-in'); if (i) { i.value = w; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); } await until(() => SB_GYM.peek().word !== w && SB_GYM.peek().phase === 'answer', 6000); } }
    /* Hive Mind speaks its riddles, Word Lore its words */
    app.openHive(); await until(() => window.SB_TRIVIA && state.nav === 'hive', 20000); await Promise.all([1, 2, 3, 4, 5].map((l) => new Promise((r) => SB_TRIVIA.need(l, r)))); SB_TRIVIA.questions = SB_TRIVIA.questions.filter((x) => x.clip);
    for (const [name, open] of [['hive', () => app.openHive('classic')], ['lore', () => app.openLore('meanings')]]) {
      open(); await until(() => state.qz && state.qz.hub === name && /^(intro|play)$/.test(state.qz.phase), 30000); if (state.qz.phase === 'intro') app.qzGo(); await until(() => state.qz.phase === 'play' && state.qz.qs && state.qz.qs.length, 15000);
      const L = state.qz.qs.slice(0, 8).map((x) => (x.clip ? 'voice/' + x.clip : x.say ? (wordSrc(x.say) || [])[0] : null)), all = L.filter(Boolean), r = { n: all.length };      /* a question whose answer is the word says nothing */
      const said = (s) => __heard.find((h) => nameOf(h.n) === s.split('/').pop().replace('.mp3', '')), pick = async () => { const i0 = state.qz.i; app.qzPick(SB_QHUB._cur().ans); await until(() => state.qz.i !== i0, 6000); };
      while (state.qz.i < 6 && !L[state.qz.i]) await pick(); const s0 = L[state.qz.i]; await until(() => said(s0), 6000); r.first = !!said(s0); await until(() => all.every((s) => _vpMem.has(s)), 6000); r.kept = all.filter((s) => _vpMem.has(s)).length;
      do await pick(); while (state.qz.i < 7 && !L[state.qz.i]); const s1 = L[state.qz.i], t1 = performance.now(); await until(() => said(s1), 4000); r.ms = said(s1) ? Math.max(0, Math.round(said(s1).at - t1)) : -1; o[name] = r; }
    return o; });
  const sw = (async () => { const ctx = await b.newContext(), pg = await ctx.newPage(); await pg.goto(`http://127.0.0.1:${srv.port}/index.html`); await pg.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 });
    const o = await pg.evaluate(async () => { const ask = async (h) => { const r = await fetch('voice/ann/open-1.mp3', h ? { headers: { Range: h } } : {}), b = await r.arrayBuffer(); return [r.status, b.byteLength, r.headers.get('content-range')]; }; const whole = await ask(); return { whole, two: await ask('bytes=0-1'), rest: await ask('bytes=100-') }; }); await ctx.close(); return o; })();
  const o = await walk; const s1 = await steps(A.pg, 3); A.net.mode = () => 'cut'; const s2 = await steps(A.pg, 2);
  const t = await troubled, c = await cold, d = await stale, mb = await bee, q = await quick, pc = await sw; const errs = [A, B, C, D, E, F].flatMap((r) => r.pg.errs); await b.close(); await srv.close();

  ok(o.refused === 'NotAllowedError', `this browser refuses a new Audio with no tap, as a phone does (${o.refused})`);
  ok(!o.list && o.first.join() === 'chalk' && !o.tts.length, `Today's ten opens before the list of recordings is in, and word 1 is still its recording (${o.first.join(' ')}${o.tts.length ? '; the device voice said ' + o.tts : ''})`);
  ok(s1.heard.join(' ') === 'fern bray maple' && !s1.tts.length && !s1.tap, `after each right answer, no tap, the next word is said: ${s1.heard.join(', ') || 'nothing'}` + (s1.tts.length ? ' — the device voice said ' + s1.tts : ''));
  ok(o.ahead >= 10 && s2.heard.join(' ') === 'plank gravel' && !s2.tts.length, `the ten recordings were in memory first (${o.ahead}): with the network cut the next two still sound: ${s2.heard.join(', ') || 'nothing'}`);
  ok(t.cut.heard.join() === 'bray' && !t.cut.tts.length && B.net.asked.includes('bray+'), `a clip that fails once is asked for again and plays (${JSON.stringify(t.cut)})`);
  ok(t.hang.heard.join() === 'fern' && !t.hang.tts.length, `so does one that never answers (${JSON.stringify(t.hang)})`);
  ok(!t.gone.heard.length && t.gone.tts.join() === 'maple', `one that is really gone is said by the device voice, once (${JSON.stringify(t.gone)})`);
  ok(c.lit === 1 && c.before === 0 && c.off && c.heard >= 1, `opened straight on a word: the Hear button lights up, and a tap says the word (${JSON.stringify(c)})`);
  ok(d.last === 'saddle' && !d.tts.length, `three taps in a row: only the last word is left sounding (${d.last})`);
  ok(!mb.list && mb.mine && mb.mine.heard && mb.mine.ms < 1800 && !mb.mine.tts && (!mb.rival || mb.rival.heard), `Mock Bee before the list of recordings is in: its words are their recordings, and hers comes as her turn opens, not after the announcer's line about the speller before (${JSON.stringify(mb)})`);
  ok(q.gym.length === 3 && q.gym[1].had && q.gym[2].had && q.gym[1].ms >= 0 && q.gym[1].ms < 700 && q.gym[2].ms >= 0 && q.gym[2].ms < 700, `the Gym's next words are in memory before they are asked, and sound at once (${q.gym.map((x) => x.w + ' ' + x.ms + ' ms').join(' · ')})`);
  for (const k of ['hive', 'lore']) ok(q[k].first && q[k].n >= 2 && q[k].kept === q[k].n && q[k].ms >= 0 && q[k].ms < 800, `${k === 'hive' ? "Hive Mind's riddles" : "Word Lore's words"}: the next ones are in memory before they are asked, and sound at once (${JSON.stringify(q[k])})`);
  ok(pc.whole[0] === 200 && pc.two[0] === 206 && pc.two[1] === 2 && pc.two[2] === `bytes 0-1/${pc.whole[1]}` && pc.rest[1] === pc.whole[1] - 100, `the offline worker answers a piece with that piece (${JSON.stringify(pc)})`);
  ok(!errs.length, 'no page error' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nevery word asked is a word heard'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
