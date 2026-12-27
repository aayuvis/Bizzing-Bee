/* SWIPE CARDS (app3-swipe.js, bee-feed.js hand / shown / pay, 23 Dec 2026): the pile that opens Bee Simple's Today.

   Owner: "swipe cards are needed … I can add the word of the hour in the swipes". Driven for real, over http:
     THE DOOR — Today's honey button is the pile, then Today's ten, then the next stop, as each is done; on a child's first day
       the first stop leads and the pile is quiet; a grown-up who switched the feed off gets no pile and no way in;
     THE DEAL — 240 rounds over three ages: twelve cards, the word of the hour first in the day's first round, every
       third one to spell, no card twice, the same child, day and round dealt the same (Math.random made to throw); a
       word that is asked is printed on no other card of its round and in no label; of two spellings one is the word
       and the other is no word at all; every word safe for the child;
     THE FINGER — by real touches: up or left is the next card, down or right the one before, a short push springs back; on two
       spellings left and right choose; a drag that began on a button is not a tap on it;
     WHAT COUNTS — a right answer pays one `answer` coin, once, however often the card is seen again; a miss HOLDS and pays
       nothing; no card writes mastery, a missed word or the practice pile; a missed word is dealt again three days on, not before;
     NEVER A LEAK — while letters are missing the word is nowhere on the page, in no text and no attribute;
     BY KEYBOARD — a whole round with no pointer: ← → choose, 1–4 pick, ↑ goes back, Enter goes on, Esc closes;
     HALF WAY — left at card 6, Today says so and the next visit opens card 6, with its answers kept;
     IT ENDS — after twelve: what was done, what comes back, the week in bars (the child's own activity, added up), one honey
       button that stops; four rounds a day, then none till tomorrow;
     TEXT FITS (tests/lib/fit.cjs) — every card of a round asked and answered, and the end: 360 · 390 · 768 · 1280, light and dusk,
       Large text, the easy font; nothing on a card is cut or scrolls; controls 44px.
   Proved by breaking (each one line in a scratch root, SB_ROOT; every one failed on the check it is named for): door — the feed's switch
     ignored, the pile leading on a first day; deal — Math.random for the side, `busy` dropped (a word asked printed on another card),
     the hour in every round, a card dealt twice, the wrong spelling made right, eleven cards; touch — a 10px push turning, a second
     answer, a miss that moves on, mastery and a missed word written, a miss back next day, the feed paying twice, the sides swapped,
     the click after a mouse drag let through, only the top card listening, a push during a flight dropped, `touch-action` off the pile;
     keys — the word in a label, no ↑, no Esc, no activity; half — the place forgotten, "Card 1"; end — five rounds, a short round,
     every word named as missed; fit — swFit never run.
   TWO THINGS THE PROOFS FOUND. (1) `until` answers true or false and never throws: a `.catch` on it is dead, and `ok(true)` after it says
     nothing. Read its answer. (2) A push "lost" now and then was no slow machine: a quick finger landed on the card BEHIND the one sliding in,
     whose touch-action was the browser's, and the push was taken for a scroll. The whole pile listens now.
   Run: node tests/swipe-cards.cjs   (ONLY=door|deal|touch|keys|half|end|fit runs one part, for a proof; AT="360 640" with fit, one phone; neither ever exits 0)
     EVERY CARD THERE IS (section 8, `ONLY=every`, ~3 min): all the feed could deal and 3,000 to spell, asked, right and wrong, at three tight screens. Breaks (23 Dec 2026): app3-swipe.js
     without `sw-last`, `sw-thin` and the sideways rules → 1,111 and 15,649 faces do not fit; without the "this chapter" clause in swFitsQ → 5 questions nobody could answer. */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const { EASY, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), ONLY = process.env.ONLY || '';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const D = 864e5, NOW = Date.now();
const KID = (extra) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 }, u3: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [{ w: 'island', ts: NOW - 3 * D, n: 1 }, { w: 'friend', ts: NOW - 2 * D, n: 1 }] }, extra || {});
const LEAK = (w) => { const hit = [], re = new RegExp("(^|[^a-z'])" + w + "([^a-z']|$)", 'i'), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && re.test(n.nodeValue)) hit.push('text "' + n.nodeValue.trim().slice(0, 40) + '"'); continue; }
    if (/^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) continue; for (const a of n.attributes) if (!/^(style|class|d|points|type|role|loading|viewbox|fill|stroke.*)$/i.test(a.name) && re.test(a.value)) hit.push(a.name + '="' + a.value.slice(0, 40) + '"'); }
  return hit; };
const AT = () => { const S = active().swipe, x = SB_SWIPE.card(); return { at: S.at, len: S.cards.length, r: S.r, n: S.n, k: x ? x.k : 'end', a: x && x.a != null ? x.a : null, ok: x && x.o ? x.ok : null, o: x && x.o ? x.o.length : 0, w: (x && x.g && x.w) || '', coins: active().coins, tf: ((document.querySelector('.sw-top') || {}).style || {}).transform || '' }; };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (kids, vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m });
    await ctx.addInitScript(([ks, o]) => { try { if (localStorage.getItem('t_seed')) return; if (o.kept) { for (const x in o.kept) localStorage.setItem(x, o.kept[x]); return; }
      localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.size || 'normal', af: o.font || 'std', fo: o.feedOff ? 1 : 0, activeIdx: 0, children: ks }));
      localStorage.setItem('t_seed', '1'); } catch (e) {} }, [kids, o]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL + (o.hash || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs'), null, 25000);
    if (!o.moving) await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (o.font === 'easy' ? EASY : '') });
    return { ctx, pg }; };
  const deck = (pg) => until(pg, () => state.nav === 'swipe' && !!document.querySelector('.sw-top') && !!active().swipe.cards.length, null, 25000);
  const at = (pg) => pg.evaluate(AT);
  const home = (pg) => until(pg, () => state.nav === 'simple' && !!document.querySelector('.sbs-page'), null, 8000);
  const part = (p) => !ONLY || ONLY === p;
  const PH = { w: 390, h: 844, m: 1 }, DK = { w: 1280, h: 800 };

  /* ================= 1. the door ================= */
  if (part('door')) for (const vp of [PH, DK]) { const tag = vp.m ? 'phone' : 'desk'; const { ctx, pg } = await open([KID()], vp); await home(pg);
    const lead = () => pg.evaluate(() => { const g = [...document.querySelectorAll('.sbs-page .sbs-go')].filter((e) => e.getClientRects().length); return g.map((e) => e.dataset.act).join(); });
    const order = [await lead()];
    await pg.evaluate(() => { active().swipe = { d: todayKey(), r: 1, at: 12, n: 12, cards: Array.from({ length: 12 }, () => ({ k: 'word', done: 1 })), seen: {}, miss: {} }; render(); }); order.push(await lead());
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need('today', r))); await pg.evaluate(() => { const c = active(); SB_TODAY.build(c); const T = c.today; T.res = T.ws.map((w) => ({ w: w.w, ok: true })); T.i = T.ws.length; T.done = true; render(); }); order.push(await lead());
    ok(order.join(' · ') === 'openSwipe · openToday · simpleGo', `${tag}: the honey button walks down Today as each is done: ${order.join(' · ')}`);
    await pg.evaluate(() => { const c = active(); delete c.today; delete c.swipe; c.fr = todayKey(); render(); });
    const d1 = await pg.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top; return { up: y('.sbs-learn') < y('.sbs-pile'), quiet: !document.querySelector('.sbs-pile .sbs-go') && !!document.querySelector('.sbs-pile [data-act="openSwipe"].sbs-btn') }; });
    ok(await lead() === 'simpleGo' && d1.up && d1.quiet, `${tag}: on the first day the first stop leads, and the cards wait under it`);
    await pg.evaluate(() => { delete active().fr; render(); }); const go = pg.locator('.sbs-pile .sbs-go'); const bx = await go.boundingBox(); if (vp.m) await pg.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); else await go.click(); await deck(pg);
    const s = await pg.evaluate(() => ({ hash: location.hash, tabs: document.querySelectorAll('.sbs-tab').length, x: document.querySelectorAll('.sbs-x').length, edge: document.querySelectorAll('.sbs-fbar .sw-edge i').length, small: [...document.querySelectorAll('.sbs button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 44 || r.height < 44); }).length, scroll: document.documentElement.scrollHeight - innerHeight }));
    ok(s.hash === '#/swipe' && !s.tabs && s.x === 1 && s.edge === 12 && !s.small && s.scroll <= 1, `${tag}: Start opens the pile full screen — one close button, twelve strokes, every control 44px, nothing to scroll (${JSON.stringify(s)})`);
    await pg.click('.sbs-x'); await home(pg); ok(await pg.evaluate(() => state.sTab === 'today'), `${tag}: the X comes back to Today`); await ctx.close();
    const off = await open([KID()], vp, { feedOff: true }); await home(off.pg); const no = await off.pg.evaluate(() => { const had = !!document.querySelector('.sbs-pile'); app.openSwipe(); const a = state.nav; state.nav = 'swipe'; render(); return { had, a, lead: [...document.querySelectorAll('.sbs-page .sbs-go')].map((e) => e.dataset.act).join() }; });
    const gone = await until(off.pg, () => state.nav === 'simple' && !!document.querySelector('.sbs-page') && !document.querySelector('.sw-top'), null, 5000); ok(!no.had && no.a === 'simple' && gone, `${tag}: the feed switched off by a grown-up takes the pile with it, by the door and by the address`); await off.ctx.close(); }

  /* ================= 2. the deal ================= */
  if (part('deal')) { const { ctx, pg } = await open([KID()], DK, { hash: '#/swipe' }); await deck(pg);
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need(['words2', 'wordband'], r))); await pg.waitForTimeout(400);
    const R = await pg.evaluate(async () => { const bad = { n: [], woh: [], twice: [], same: [], printed: [], spell: [], safe: [], plan: [] }, real = Math.random, ix = wordIndex(); let rounds = 0, asked = 0; const kinds = {}, wohW = nkey((wordOfHour() || {}).w || ''); app.simpleTab('today');   /* off the deck: a file landing redraws it, and a redraw deals */
      const T = Object.values(SW_T).concat(Object.values(SW_KIND)).join(' ').toLowerCase().match(/[a-z]+/g); const c = active();
      for (const [age, band] of [[8, '8-10'], [10, '8-10'], [13, '11-13']]) for (let i = 0; i < 20; i++) { c.age = age; c.ageBand = band; c.name = 'Kid' + age + '-' + i; delete c.swipe; delete c.feed; const k = 1 + (i * 7) % 40; c.trail.done = {}; for (let j = 1; j <= k; j++) c.trail.done['u' + j] = { 1: 90 };
        const snap = []; for (let again = 0; again < 2; again++) { delete c.swipe; delete c.feed; try { localStorage.removeItem('sb_feed'); } catch (e) {} Math.random = () => { throw new Error('Math.random in a deal'); };
          try { for (let r = 1; r <= 4; r++) { const id = c.name + ' r' + r; let S = null; for (let t = 0; t < 40 && !(S && S.cards); t++) { S = swDeal(c); if (S === 'wait' || !S) { if (!S) break; S = null; Math.random = real; await new Promise((z) => setTimeout(z, 100)); Math.random = () => { throw new Error('Math.random in a deal'); }; } }
            if (!S) { bad.n.push(id + ' none'); break; } const C = S.cards; if (again) { if (JSON.stringify(C) !== snap[r - 1]) bad.same.push(id); S.cards = []; S.at = 0; continue; } snap.push(JSON.stringify(C)); rounds++;
            if (C.length !== 12) bad.n.push(id + ' ' + C.length); if ((C[0].k === 'woh') !== (r === 1 && !!wohW) || C.slice(1).some((x) => x.k === 'woh')) bad.woh.push(id + ' ' + C.map((x) => x.k).join(','));
            const keys = C.map((x) => x.w || x.id); if (new Set(keys).size !== keys.length) bad.twice.push(id); C.forEach((x) => { kinds[x.k] = (kinds[x.k] || 0) + 1; }); if (C.filter((x) => x.g).length < 3) bad.plan.push(id + ' ' + C.filter((x) => x.g).length + ' to spell');
            C.forEach((x, n) => { if (!x.g) return; asked++; const re = new RegExp('(^|[^a-z])' + x.w + '([^a-z]|$)', 'i'); C.forEach((y, m) => { if (m !== n && re.test([y.t, y.q, y.b, y.s, y.after, y.w].concat(y.o || []).join(' '))) bad.printed.push(id + ' ' + x.w + ' on ' + (y.id || y.w)); }); if (T.includes(x.w)) bad.printed.push(id + ' ' + x.w + ' is a label');
              const right = x.k === 'two' ? x.w : x.g; if (x.o[x.ok] !== right || x.o.filter((o) => o === right).length !== 1 || x.w.substr(x.i, x.g.length) !== x.g) bad.spell.push(id + ' ' + x.w); x.o.forEach((o, q) => { if (q === x.ok) return; const wr = x.k === 'two' ? o : x.w.slice(0, x.i) + o + x.w.slice(x.i + x.g.length); if (ix[wr]) bad.spell.push(id + ' ' + wr + ' is a word'); });
              if (!kidSafe(ix[x.w], c)) bad.safe.push(id + ' ' + x.w); });
            S.cards = []; S.at = 0; } } catch (e) { bad.n.push(c.name + ' ' + e.message); } finally { Math.random = real; } } }
      return { bad, rounds, asked, kinds }; });
    const L = (a) => (a.length ? ': ' + a.length + ' — ' + a.slice(0, 4).join('; ') : '');
    ok(R.rounds === 240 && !R.bad.n.length, `${R.rounds} rounds dealt, twelve cards each (${Object.entries(R.kinds).map(([k, v]) => k + ' ' + v).join(' · ')})` + L(R.bad.n));
    ok(!R.bad.woh.length, 'the word of the hour opens the first round of a day, and no other' + L(R.bad.woh));
    ok(!R.bad.twice.length && !R.bad.plan.length, 'no card twice in a round, and three words to spell or more in each' + L(R.bad.twice.concat(R.bad.plan)));
    ok(!R.bad.same.length, 'the same child, day and round are dealt the same, with Math.random made to throw' + L(R.bad.same));
    ok(!R.bad.printed.length && R.asked > 700, `a word that is asked is on no other card of its round and in no label (${R.asked} words)` + L(R.bad.printed));
    ok(!R.bad.spell.length, 'one right answer a card, and a wrong spelling is never another word' + L(R.bad.spell)); ok(!R.bad.safe.length, 'every word asked is safe for the child' + L(R.bad.safe));
    await ctx.close(); }

  /* ================= 3. the finger, and what counts ================= */
  if (part('touch')) { const { ctx, pg } = await open([KID()], PH, { hash: '#/swipe', moving: true }); await deck(pg); const cdp = await ctx.newCDPSession(pg);
    /* on the page's own clock: a busy page hears the finger late (under load a fixed pause ended first, and nothing was lost: 0 of 72) */
    const settle = async () => { await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)))); await until(pg, () => !_swFly, null, 5000); await pg.evaluate(() => new Promise((r) => setTimeout(r, 240))); };
    const drag = async (dx, dy, from, steps) => { const p = from || { x: 195, y: 560 }; steps = steps || 6; const T = (x, y) => [{ x, y }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: T(p.x, p.y) });
      for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: T(p.x + dx * i / steps, p.y + dy * i / steps) }); await pg.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await settle(); };
    const got = [(await at(pg)).at]; await drag(0, -190); got.push((await at(pg)).at); await drag(0, 190); got.push((await at(pg)).at); await drag(0, 190); got.push((await at(pg)).at); await drag(-150, 8); got.push((await at(pg)).at); await drag(0, 190); got.push((await at(pg)).at);
    ok(got.join() === '0,1,0,0,1,0', `a finger: up is the next card, down the one before (never past the first), left is the next (${got.join(' ')})`);
    await drag(0, -30, null, 12); const sp = await at(pg); ok(sp.at === 0 && !sp.tf, 'a short push springs back');
    await pg.evaluate(() => { const S = active().swipe; S.at = S.cards.findIndex((x) => x.k === 'two'); render(); }); let t = await at(pg); const c0 = t.coins;
    await drag(t.ok === 0 ? -140 : 140, 4); let u = await at(pg); ok(u.at === t.at && u.a === t.ok && u.coins === c0 + 1, `two spellings: a push to the side the word is on chooses it, and pays one coin (${c0} → ${u.coins})`);
    await drag(0, -190); await drag(0, 190); await pg.evaluate(() => app.swPick(0)); u = await at(pg); ok(u.at === t.at && u.a === t.ok && u.coins === c0 + 1, 'seen again it is answered already: no second answer, no second coin');
    await pg.evaluate(() => { const S = active().swipe; S.at = S.cards.findIndex((x, i) => x.k === 'two' && x.a == null); render(); }); t = await at(pg); await drag(t.ok === 0 ? 140 : -140, 4); await pg.waitForTimeout(2600); u = await at(pg);
    ok(u.at === t.at && u.a === 1 - t.ok && u.coins === c0 + 1, 'the wrong one HOLDS on its card, and pays nothing');
    /* QUICK FINGERS: the next push begins the moment the last one ends, while a card is leaving and the next is sliding in. Three pushes, three cards */
    { const quick = async () => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 560 }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: 560 - 22 * i }] }); await pg.waitForTimeout(28); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
      const n = []; for (let k = 0; k < 4; k++) { await pg.evaluate(() => { active().swipe.at = 2; render(); }); await settle(); await quick(); await quick(); await quick(); await settle(); n.push((await at(pg)).at - 2); } ok(n.join() === '3,3,3,3', `three quick pushes, one straight after another, turn three cards (${n.join(' ')})`); }
    /* a drag that begins on an answer turns the card and answers nothing */
    await pg.evaluate(() => { const S = active().swipe; S.at = S.cards.findIndex((x) => x.k === 'gap'); render(); }); t = await at(pg); const bx = await pg.locator('.sw-o').first().boundingBox(); await drag(0, -190, { x: bx.x + bx.width / 2, y: bx.y + bx.height / 2 }); u = await at(pg);
    ok(u.at === t.at + 1 && await pg.evaluate((i) => active().swipe.cards[i].a == null, t.at), 'a push that begins on an answer turns the card and answers nothing');
    /* and by a mouse, where the browser does send a click at the end of a drag: the answer moves with the pointer */
    await pg.evaluate(() => { const S = active().swipe; S.at = S.cards.findIndex((x) => x.k === 'gap'); render(); }); await settle(); t = await at(pg); { const r = await pg.locator('.sw-o').first().boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x, y - 20, { steps: 3 }); await pg.mouse.up(); await settle(); u = await at(pg); const sprung = u.at === t.at && u.a == null; await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x, y - 190, { steps: 6 }); await pg.mouse.up(); await settle(); u = await at(pg);
      ok(sprung && u.at === t.at + 1 && await pg.evaluate((i) => active().swipe.cards[i].a == null, t.at), 'a mouse drag that begins on an answer, short or long, answers nothing either'); }
    const led = await pg.evaluate(() => { const c = active(); return { mast: Object.keys(c.mast || {}).length, missed: (c.missed || []).map((m) => m.w).sort().join(), hist: Object.keys(c.history || {}).length }; });
    ok(!led.mast && led.missed === 'friend,island', `choosing a spelling is not spelling it: no mastery and no missed word is written (${JSON.stringify(led)})`);
    /* a feed question pays through the feed, once */
    await pg.evaluate(() => { const S = active().swipe; S.at = S.cards.findIndex((x) => x.id && x.o); render(); }); t = await at(pg); const bo = await pg.locator('.sw-o').nth(t.ok).boundingBox(); await pg.touchscreen.tap(bo.x + bo.width / 2, bo.y + bo.height / 2); await pg.waitForTimeout(200); u = await at(pg); ok(u.a === t.ok && u.coins === t.coins + 1, 'a word question by a tap: answered, one coin');
    const twice = await pg.evaluate(() => { const x = SB_SWIPE.card(), n = active().coins; SB_FEED.pay(x.id); return active().coins - n; }); ok(twice === 0, 'and My Feed never pays for that card again');
    /* a missed word: not tomorrow, back on the third day */
    const back = await pg.evaluate(async () => { const c = active(), S = c.swipe, w = Object.keys(S.miss)[0], out = []; for (const ago of [1, 2, 3]) { S.miss = { [w]: swDay() - ago }; S.seen = { [w]: swDay() - ago }; c.missed = []; S.cards = []; S.at = 0; S.r = 1; let R = 'wait'; for (let i = 0; i < 60 && R === 'wait'; i++) { R = swDeal(c); if (R === 'wait') await new Promise((z) => setTimeout(z, 100)); } out.push(R && R.cards ? R.cards.some((x) => x.w === w && x.g) : 'none'); } return { w, out }; });
    ok(back.out.join() === 'false,false,true', `a missed word (${back.w}) is not dealt again after one day or two, and is after three (${back.out.join(' ')})`);
    await ctx.close(); }

  /* ================= 4. a whole round by keyboard, and no leak ================= */
  if (part('keys')) { const { ctx, pg } = await open([KID()], DK, { hash: '#/swipe' }); await deck(pg); const leaks = [], stuck = []; let asked = 0, up = false;
    for (let g = 0; g < 60; g++) { const s = await at(pg); if (s.k === 'end') break;
      if (s.k === 'gap' && s.a == null) { const h = await pg.evaluate(LEAK, s.w); if (h.length) leaks.push(s.w + ': ' + h.slice(0, 2).join(', ')); }
      if (s.k === 'two' && s.a == null) { const h = (await pg.evaluate(LEAK, s.w)).filter((x) => x !== 'text "' + s.w + '"'); if (h.length) leaks.push(s.w + ': ' + h.slice(0, 2).join(', ')); }
      if (s.a == null && s.o) { asked++; const wrong = asked === 2; if (s.k === 'two') await pg.keyboard.press((wrong ? 1 - s.ok : s.ok) === 0 ? 'ArrowLeft' : 'ArrowRight'); else await pg.keyboard.press(String((wrong ? (s.ok + 1) % s.o : s.ok) + 1)); if (!await until(pg, (i) => active().swipe.cards[i].a != null, s.at, 3000)) stuck.push('pick ' + s.k); }
      if (s.at === 4 && !up) { up = true; await pg.keyboard.press('ArrowUp'); if (!await until(pg, () => active().swipe.at === 3, null, 3000)) stuck.push('up'); continue; }
      await pg.waitForTimeout(60); await pg.keyboard.press(s.at % 2 ? 'Enter' : 'ArrowDown'); if (!await until(pg, (i) => active().swipe.at === i + 1, s.at, 3000)) stuck.push('next at ' + s.at + ' ' + s.k); }
    const e = await pg.evaluate(() => ({ end: !!document.querySelector('.sw-fin'), n: active().swipe.n, act: (active().activity || [])[0], q: active().swipe.cards.filter((x) => x.a != null).length, right: active().swipe.cards.filter((x) => x.r).length }));
    ok(e.end && !stuck.length && e.n === 12 && e.right === e.q - 1, `a whole round by keyboard: twelve cards, ${e.q} answered, one missed on purpose ${stuck.slice(0, 3).join('; ')}`);
    ok(!leaks.length, 'while it is asked the word is nowhere on the page' + (leaks.length ? ': ' + leaks.slice(0, 3).join(' | ') : ''));
    ok(e.act && e.act.kind === 'swipe' && e.act.done === e.q && e.act.right === e.right, `the round is written once in the child's activity (${e.act && e.act.right} of ${e.act && e.act.done})`);
    await pg.keyboard.press('Escape'); ok(await home(pg), 'Esc closes'); await ctx.close(); }

  /* ================= 5. half way, and the next visit ================= */
  if (part('half')) { const { ctx, pg } = await open([KID()], PH, { hash: '#/swipe' }); await deck(pg);
    for (let i = 0; i < 5; i++) { await pg.evaluate(() => { const x = SB_SWIPE.card(); if (x.o) app.swPick(x.ok); app.swNext(); }); await until(pg, (i) => active().swipe.at === i, i + 1, 4000); }
    await pg.click('.sbs-x'); await home(pg); const T = await pg.evaluate(() => { const p = document.querySelector('.sbs-pile'); return { t: p.innerText.replace(/\s+/g, ' '), e: [...p.querySelectorAll('.sbs-edge i')].filter((i) => i.className && i.className !== 'at').length }; });
    ok(/Card 6 of 12/.test(T.t) && /Carry on/.test(T.t) && T.e === 5, `Today says where the pile was left: "${T.t}", five strokes filled`);
    const kept = await pg.evaluate(() => Object.assign({}, localStorage)), was = await pg.evaluate(() => JSON.stringify(active().swipe.cards)); await ctx.close();
    const n = await open([], PH, { kept }); await home(n.pg); await n.pg.click('.sbs-pile .sbs-go'); await deck(n.pg); const s = await at(n.pg); ok(s.at === 5 && await n.pg.evaluate(() => JSON.stringify(active().swipe.cards)) === was, 'the next visit carries on at card 6, the same cards, the same answers');
    await n.ctx.close(); }

  /* ================= 6. it ends ================= */
  if (part('end')) { const ev = (d, r) => ({ kind: 'practice', label: 'x', ts: d, done: 10, right: r }), mon = new Date(); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    const { ctx, pg } = await open([KID({ activity: [ev(mon.getTime(), 7), ev(mon.getTime() - 7 * D, 9)] })], PH, { hash: '#/swipe' }); await deck(pg); const sums = [];
    const day = (new Date().getDay() + 6) % 7;
    for (let r = 1; r <= 4; r++) { await until(pg, () => active().swipe.cards.length > 0 && active().swipe.at === 0, null, 15000); for (let i = 0; i < 12; i++) { await pg.evaluate((i) => { const x = SB_SWIPE.card(); if (x.o) app.swPick(x.g && i < 4 ? (x.ok + 1) % x.o.length : x.ok); app.swNext(); }, i); await until(pg, (i) => active().swipe.at === i, i + 1, 4000); }
      await until(pg, () => !!document.querySelector('.sw-fin'), null, 4000);
      const e = await pg.evaluate(() => ({ t: document.querySelector('.sw-big').textContent, more: !!document.querySelector('[data-act="swMore"]'), go: [...document.querySelectorAll('.sbs .sbs-go')].map((e) => e.innerText).join(), wk: +(document.querySelector('.sbs-wn') || {}).textContent, bars: document.querySelector('.sbs-bars').getAttribute('aria-label'), right: active().activity.filter((a) => a.ts >= weekStartTs()).reduce((n, a) => n + a.right, 0), miss: active().swipe.cards.filter((x) => x.r === 0).map((x) => x.w), chips: [...document.querySelectorAll('.sw-fin .sbs-chip')].map((e) => e.innerText.trim()) })); sums.push(e);
      if (e.more) await pg.click('[data-act="swMore"]'); }
    ok(sums.map((e) => e.t).join() === '12,24,36,48' && sums.map((e) => e.more).join() === 'true,true,true,false' && sums.every((e) => /enough/.test(e.go) && e.go.split(',').length === 1), `a round ends: ${sums.map((e) => e.t).join(' · ')} done, four rounds and no fifth, one honey button that stops`);
    ok(sums.every((e) => e.wk === e.right) && (day === 0 || /^Monday 7/.test(sums[0].bars)) && !/undefined|NaN/.test(sums[0].bars), `the week's bars are the child's own right answers, last week's left out (${sums[3].wk}: ${sums[3].bars})`);
    ok(sums[0].miss.length > 0 && sums.every((e) => e.miss.join() === e.chips.join()), `the words missed are named as coming back (${sums[0].chips.join(', ')})`);
    await pg.click('.sw-fin .sbs-go'); await home(pg); const T = await pg.evaluate(() => { const p = document.querySelector('.sbs-pile'); return { t: p.innerText.replace(/\s+/g, ' '), b: p.querySelectorAll('.sbs-go,.sbs-btn').length }; });
    ok(/48 done today/.test(T.t) && /more tomorrow/.test(T.t) && !T.b, `Today says so and offers no more: "${T.t}"`);
    await pg.evaluate(() => app.swMore()); await pg.waitForTimeout(500); ok((await at(pg)).r === 4, 'nor does a stale tap deal a fifth round'); await ctx.close(); }

  /* ================= 7. text fits ================= */
  if (part('fit')) { const runs = [[360, 740, 1, 'light'], [390, 844, 1, 'dusk'], [768, 1024, 1, 'light'], [1280, 800, 0, 'dusk'], [360, 740, 1, 'light', 'large'], [390, 844, 1, 'dusk', 'large'], [360, 740, 1, 'light', '', 'easy'], [360, 640, 1, 'light', 'large', 'easy']].filter((r) => !process.env.AT || r.join(' ').includes(process.env.AT)), bad = []; let shots = 0;
    await Promise.all([0, 1].map(async (half) => { for (const [w, h, m, mode, size, font] of runs.filter((_, i) => i % 2 === half)) { const { ctx, pg } = await open([KID({ name: 'Maximiliana' })], { w, h, m }, { hash: '#/swipe', mode, size, font }); await deck(pg); const tag = `${w}×${h} ${mode}${size ? ' large' : ''}${font ? ' easy' : ''}`;
      const look = async (what) => { await pg.waitForTimeout(70); shots++; const f = await pg.evaluate(fitCheck), c = await pg.evaluate(() => { const b = document.querySelector('.sw-in-c'), t = document.querySelector('.sw-top').getBoundingClientRect(); return { cut: b.scrollHeight - b.clientHeight, wide: [...document.querySelectorAll('.sw-w,.sw-h,.sw-o span')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').length, out: t.bottom > innerHeight || t.right > innerWidth, least: Math.min(...[...document.querySelectorAll('.sw-top p,.sw-top span,.sw-top button')].filter((e) => e.innerText && e.getClientRects().length).map((e) => parseFloat(getComputedStyle(e).fontSize))) }; });
        if (f.bad.length || c.cut > 1 || c.wide || c.out || c.least < 13) bad.push(`${tag} · ${what}: ${f.bad.slice(0, 2).join('; ')} ${JSON.stringify(c)}`); };
      for (let r = 0; r < 2; r++) { for (let i = 0; i < 12; i++) { const s = await at(pg); await look(s.k + ' ' + i); if (s.o) { await pg.evaluate((i) => { const x = SB_SWIPE.card(); app.swPick(i % 3 ? x.ok : (x.ok + 1) % x.o.length); }, i); await look(s.k + ' ' + i + ' answered'); } await pg.evaluate(() => app.swNext()); await until(pg, (i) => active().swipe.at === i, i + 1, 4000); } await look('the end'); if (!r) { await pg.evaluate(() => app.swMore()); await until(pg, () => active().swipe.r === 2 && active().swipe.at === 0, null, 8000); } }
      await ctx.close(); } }));
    ok(!bad.length, `every card fits, asked and answered: ${shots} screens` + (bad.length ? '\n         ' + bad.slice(0, 6).join('\n         ') : '')); }

  /* ================= 8. every card there is ================= */
  /* A ROUND IS A DRAW: section 7 walks two of them, and a day's deal decided whether it met a card that did not fit (it passed for days, then the full run of
     23 Dec 2026 drew two: a four-answer question, 8px too tall at 360×640 with Large text and the easy font). So every feed card the deck could ever deal, asked,
     right and wrong, and a spread of the spelling cards, are drawn at the tightest screens and measured. */
  if (part('every')) for (const [w, h, size, font] of [[360, 640, 'large', 'easy'], [360, 640, 'normal', 'std'], [740, 360, 'normal', 'std']]) { const { ctx, pg } = await open([KID({ name: 'Maximiliana' })], { w, h, m: 1 }, { hash: '#/swipe', size, font }); await deck(pg);
    for (const f of require('fs').readdirSync(path.join(ROOT, 'feed')).filter((f) => /^f[bi]\d/.test(f))) await pg.addScriptTag({ url: srv.url + 'feed/' + f });
    await pg.evaluate(async () => { for (const g of ['words2', 'famous']) await new Promise((r) => SB_LAZY.need(g, r)); });
    const e = await pg.evaluate(async () => { const K = SB_FEED_META.keys, cards = [], S = active().swipe, bad = []; let faces = 0, low = 99, small = 99, spell = 0;
      for (const g in SB_FEED_IDX) for (const r of SB_FEED_IDX[g]) { const o = {}; K.forEach((k, i) => { if (r[i] != null) o[k] = r[i]; }); const it = Object.assign(o, SB_FEED_BODY[o.id] || {}); if (SW_ASK.includes(it.kind) ? swFitsQ(it) : SW_WORD.concat(SW_FUN, SW_GO).includes(it.kind) && swFitsR(it)) cards.push(swFeed(Object.assign(it, { art: SB_FEED.artFor(it) }))); }
      let lines = 0; for (const w of SB_FAM.words()) { const r = wordDB().get(w); if (r && r.d && String(r.d).length <= 110) { lines++; cards.push(swLineOf(w, lines % 2 ? 'A word you have spelled' : '')); } }   /* every famous line there is (26 Dec 2026) */
      const feed = cards.length, W = wordIndex(), ks = Object.keys(W).filter((k) => /^[a-z]{4,12}$/.test(k) && W[k].d && kidSafe(W[k], active()));
      for (let i = 0; i < ks.length && spell < 3000; i += 2) { const x = W[ks[i]], g = SB_WALK.gap(ks[i], ''); if (g && g.o.length > 1) cards.push(swSpell({ w: ks[i], d: x.d, h: x.h || '', p: x.p || '', g }, spell++, 'every')); }
      const draw = (x) => { S.cards = [x, x]; S.at = 0; const d = document.createElement('div'); d.innerHTML = viewSwipe(); const t = d.querySelector('.sw-top'); t.querySelector('.sw-art').removeAttribute('src'); document.querySelector('.sw-top').replaceWith(t); swFit(); faces++;
        const b = t.querySelector('.sw-in-c'), cut = b.scrollHeight - b.clientHeight, wide = [...t.querySelectorAll('.sw-w,.sw-h,.sw-q,.sw-o span')].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline');
        for (const e of t.querySelectorAll('button,.sw-open')) if (e.getClientRects().length) low = Math.min(low, e.getBoundingClientRect().height); for (const e of t.querySelectorAll('p,button,button span,.sw-open')) if (e.getClientRects().length) small = Math.min(small, parseFloat(getComputedStyle(e).fontSize));
        if (cut > 1 || wide) bad.push(`${x.k} "${String(x.q || x.w || x.t).slice(0, 40)}" ${wide ? 'wide' : cut + 'px'}`); };
      for (const x of cards) { draw(x); if (x.o) for (const a of [x.ok, (x.ok + 1) % x.o.length]) draw(Object.assign({}, x, { a, r: a === x.ok ? 1 : 0 })); if (faces % 600 < 3) await new Promise((r) => setTimeout(r, 0)); }
      return { feed, lines, spell, faces, low, small, lost: cards.filter((x) => x.q && /\bthis (chapter|stop|lesson|set|region|page)\b/i.test(x.q)).length, n: bad.length, bad: bad.slice(0, 5) }; });
    if (h === 640 && size === 'large') ok(!e.lost, `every question stands alone: none asks about a chapter or a stop the card does not show (${e.lost})`);
    ok(e.feed > 12000 && e.lines > 600 && e.spell > 2000 && !e.n && e.low >= 44 && e.small >= 13, `${w}×${h}${size === 'large' ? ' large' : ''}${font === 'easy' ? ' easy' : ''}: every card there is fits (${e.feed} of the feed's, ${e.lines} famous lines among them, ${e.spell} to spell, ${e.faces} faces; lowest control ${e.low.toFixed(1)}px, smallest text ${e.small.toFixed(1)}px)${e.n ? ': ' + e.n + ' do not · ' + e.bad.join(' · ') : ''}`); await ctx.close(); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close && srv.close();
  if (ONLY || process.env.AT) { console.log(`\nPARTIAL RUN (${ONLY || process.env.AT}): ${fails} failed`); process.exit(fails ? 1 : 2); }
  console.log(fails ? `\n${fails} FAILED` : '\nSwipe cards: twelve at a time, words to spell and words to enjoy, and then they end'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
