/* TODAY'S TEN, FROM THE TODAY TAB AND BACK (road to 4.5, P1.16 · P1.17; on the five tabs since 25 Dec 2026) — @check

   The audit: "no fixed daily session that ends" (F1). Driven for real at 390×844 with touch AND a keyboard:
     TODAY, a returning child — Today's ten is one block with one 44px button, and says what is done of it;
     THE SESSION (today.js) — ten words, the DUE revisions first (Home's own homeDueWords: missed on an earlier day, or
       slipped and due), today's miss not among them; every word came through nextWords (the door, spied on); nothing
       on screen spells the word while it is asked; 1 says it; a miss HOLDS with the miss panel and its typed error
       (data-err) until Next; a right answer moves on; leave half way and Home says "Carry on" and #/today resumes at
       that word; it ENDS on a finish card listing the words right and the words to practise; the coins are exactly the
       right answers, all `answer`, and the card prints the ledger's change; misses are on the revision pile and rights
       on the mastery record; Today then says the day is done, and the day's session is not built twice;
     A NEW child — Today's ten waits for tomorrow, with no button: the first stop is day one's one way in.
   (Until 25 Dec 2026 this also measured the original Home's Today ribbon; that Home left with its layout.)
   Proved by breaking (10 Oct 2026, all four at once, each put back after): today.js building the level words before
   the due ones → the due-first check fails ("chief, think, swedish" first); a finish that pays a `stop` coin → the
   coins check and the card-equals-ledger check fail (13 against 8).
   §1b (29 Nov 2026): full run 6 drew "ten" while "Today's ten" headed the page, and the leak check failed — on that
   day's draw only. today.js now never draws a word its screen prints round the word (`shownWords`: its own strings,
   the tab labels, the brand, the child's name, the shell's text); §1b offers the draw every word the asking screen
   printed, first, and fails if one lands. Proved by breaking (a scratch root, ONE file — today.js — replaced): `fit` back
   to `plain` → fails (enter, home, today, ten, words…); the child's name left out of shownWords → fails (hope).
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/today-session.cjs                                              */
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { booted, until } = require('./lib/wait.cjs');
const coins = require('./lib/coins.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const URL = 'file://' + ROOT + '/index.html';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const D = 864e5, NOW = Date.now();
const KID = (extra) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey',
  daysPlayed: ['2026-09-30'], trail: { lap: 1, done: { u1: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} },
  /* due: two words missed on earlier days and one whose mastery slipped (filled in the page with today's day number);
     NOT due: a word missed a minute ago */
  missed: [{ w: 'island', ts: NOW - 3 * D, n: 1 }, { w: 'friend', ts: NOW - 2 * D, n: 1 }, { w: 'castle', ts: NOW - 60e3, n: 1 }] }, extra || {});
/* Today's ten as the tab shows it: the block that holds its name, its one button, the honey buttons on the page */
function tenBlock() { const e = [...document.querySelectorAll('.sbs-block')].find((x) => /Today's ten/.test(x.textContent)); if (!e) return null; const b = e.querySelector('button');
  return { t: e.innerText.replace(/\s+/g, ' ').trim(), b: b && { act: b.dataset.act, t: b.innerText.trim(), h: Math.round(b.getBoundingClientRect().height), label: b.getAttribute('aria-label') || '' },
    honey: [...document.querySelectorAll('.sbs-page .sbs-go')].filter((x) => x.offsetWidth).map((x) => x.dataset.act), sw: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) }; }

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || (fs.existsSync('/opt/pw-browsers/chromium-1194/chrome-linux/chrome') ? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' : undefined) });
  const errs = [];
  const open = async (kid, vp) => {
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m, deviceScaleFactor: vp.m ? 2 : 1 });
    await ctx.addInitScript((k) => { try { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] })); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_seed', '1'); } } catch (e) {} }, kid);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto(URL); ok(await booted(pg), `${vp.n}: the app boots`);
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need('trail', r)));
    await pg.evaluate(() => { const c = active(), t = mastDay(); if (c.name === 'Ahana' && !c.fr) { c.mast = { castle: { b: 1, d: t, due: t + 1, ok: 1, n: 2, miss: 1 }, garden: { b: 0, d: t - 2, due: t - 2, ok: 1, n: 2, miss: 1 } }; save(); } state.screen = 'app'; app.openSimple('today'); });
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
    await until(pg, () => !!document.querySelector('.sbs-page'), null, 15000);
    return { ctx, pg }; };

  /* ================= 1. a returning child, on a phone: the ribbon, then the whole session ================= */
  { const { ctx, pg } = await open(KID(), { n: 'phone', w: 390, h: 844, m: 1 });
    { const T = await pg.evaluate(tenBlock);
      ok(!!T && !!T.b && T.b.act === 'openToday' && T.b.t === 'Start' && T.b.h >= 44 && /10 Today's ten words · about 5 min/.test(T.t) && T.sw <= 390, `phone: Today's ten is on Today with its one full-size button ("${T && T.t}")`);
      ok(!!T && T.honey.join() === 'openSwipe', `phone: and the page has one honey button (${T && T.honey.join(' | ')})`); }
    /* the door, spied on; and the voice */
    await pg.evaluate(() => { window.__nw = new Set(); window.__said = [];
      const f = window.nextWords; const g = function () { const out = f.apply(this, arguments); (out || []).forEach((w) => window.__nw.add(String(w.w).toLowerCase())); return out; }; g.pool = f.pool; window.nextWords = g;
      const s = window.say; window.say = function (w) { window.__said.push(String(w)); }; window.__realSay = s;
      window.__due = homeDueWords(active()); window.__m0 = null; });
    const m0 = await coins.mark(pg);
    await pg.tap('.sbs-block [data-act="openToday"]');
    ok(await until(pg, () => state.nav === 'today' && !!document.querySelector('.td-card .td-in'), null, 20000), 'a tap on Today\'s ten opens the session');
    const S = await pg.evaluate(() => ({ ws: active().today.ws.map((w) => w.w.toLowerCase()), due: window.__due.slice(), nw: [...window.__nw], hash: location.hash }));
    const nd = S.ws.filter((w) => S.due.includes(w)).length;
    ok(S.ws.length === 10 && new Set(S.ws).size === 10, `ten different words (${S.ws.join(' ')})`);
    ok(S.due.length >= 3 && nd === Math.min(10, S.due.length) && S.ws.slice(0, nd).every((w) => S.due.includes(w)) && !S.ws.slice(nd).some((w) => S.due.includes(w)) && !S.ws.slice(0, nd).includes('castle'),
      `the words due for revision come first — ${S.ws.slice(0, nd).join(', ')} — and today's miss (castle) is not one of them (due: ${S.due.join(', ')})`);
    ok(S.ws.every((w) => S.nw.includes(w)), 'every word came through nextWords, the one word door');
    ok(S.hash === '#/today', `the session has its own address (${S.hash})`);
    /* play: a miss by keyboard, a right by touch, and on */
    const leak = () => pg.evaluate(() => { const T = active().today, w = T.ws[T.i].w; return new RegExp('\\b' + w + '\\b', 'i').test(document.querySelector('#root').innerText); });
    const type = (t) => pg.evaluate((t) => { const i = document.querySelector('.td-in'); i.focus(); i.value = t; i.dispatchEvent(new Event('input', { bubbles: true })); }, t);
    const word = () => pg.evaluate(() => { const T = active().today; return { i: T.i, w: T.ws[T.i] && T.ws[T.i].w, st: T.st }; });
    const leaks = [];
    let W0 = await word(); if (await leak()) leaks.push(W0.w);
    /* every word the asking screen prints round the word (its masked meaning aside) — §1b offers them to the draw */
    const onScreen = await pg.evaluate(() => { const m = document.querySelector('.td-mean'); if (m) m.style.display = 'none';
      const t = document.querySelector('#root').innerText; if (m) m.style.display = ''; return [...new Set(t.toLowerCase().match(/[a-z]{3,}/g) || [])]; });
    await pg.keyboard.press('1'); const said = await pg.evaluate(() => window.__said.slice(-1)[0]);
    ok(said === W0.w, `the 1 key says the word (${said})`);
    await type(W0.w.slice(0, -1) + (W0.w.endsWith('e') ? 'a' : 'e')); await pg.keyboard.press('Enter');
    await until(pg, () => !!document.querySelector('.td-card .sb-miss'), null, 5000);
    await pg.waitForTimeout(2500);   // longer than any old auto-advance: a miss must still be up
    const held = await pg.evaluate(() => { const m = document.querySelector('.td-card .sb-miss'); const T = active().today; return { i: T.i, st: T.st, err: m && m.dataset.err, why: m && m.dataset.why, next: !!document.querySelector('.td-next') }; });
    ok(held.i === 0 && held.st === 'miss' && !!held.err && held.next, `a miss HOLDS with the letters and a tip matched to the mistake (data-err "${held.err}", family ${held.why}) until Next`);
    await pg.tap('.td-next'); await until(pg, () => active().today.i === 1 && active().today.st === 'ask', null, 5000);
    const plan = { 1: 'tap', 2: 'key', 3: 'tap', 4: 'miss', 5: 'key', 6: 'tap', 7: 'key', 8: 'tap', 9: 'key' };
    for (let i = 1; i < 10; i++) {
      if (i === 5) {   /* leave half way: Today says so, and the address resumes at this word */
        await pg.tap('.sbs-x'); await until(pg, () => state.nav === 'simple' && !!document.querySelector('.sbs-block'), null, 8000);
        const mid = await pg.evaluate(tenBlock);
        ok(/^5 Today's ten words done/.test(mid.t) && mid.b.t === 'Carry on', `left half way, Today says so: "${mid.t}"`);
        await pg.evaluate(() => { location.hash = '#/today'; });
        ok(await until(pg, () => state.nav === 'today' && active().today.i === 5 && !!document.querySelector('.td-in'), null, 10000), '#/today resumes at the sixth word');
      }
      const Wd = await word(); if (i < 4 && await leak()) leaks.push(Wd.w);
      const how = plan[i];
      await type(how === 'miss' ? Wd.w + 'q' : Wd.w);
      if (how === 'tap') await pg.tap('.td-check'); else await pg.keyboard.press('Enter');
      if (how === 'miss') { await until(pg, () => !!document.querySelector('.td-next'), null, 5000); await pg.keyboard.press('Enter'); }
      await until(pg, (i) => { const T = active().today; return T.done === 1 || (T.i === i + 1 && T.st === 'ask'); }, i, 8000);
    }
    ok(!leaks.length, 'while a word is asked, nothing on screen spells it' + (leaks.length ? ' — ' + leaks.join(', ') : ''));
    ok(await until(pg, () => active().today.done === 1 && !!document.querySelector('.td-fin'), null, 8000), 'after the tenth word the session ENDS on a finish card');
    const F = await pg.evaluate(() => { const T = active().today, fin = document.querySelector('.td-fin');
      const lists = [...fin.querySelectorAll('.td-chips')].map((d) => [...d.querySelectorAll('.td-chip')].map((x) => x.textContent.trim()));
      return { right: T.res.filter((x) => x.ok).map((x) => x.w), wrong: T.res.filter((x) => !x.ok).map((x) => x.w), lists, missed: (active().missed || []).map((x) => x.w), mast: Object.keys(active().mast || {}) }; });
    ok(F.right.length === 8 && F.wrong.length === 2 && JSON.stringify(F.lists[0]) === JSON.stringify(F.right) && JSON.stringify(F.lists[1]) === JSON.stringify(F.wrong),
      `the finish card lists the ${F.right.length} words spelled right and the ${F.wrong.length} to practise (${F.wrong.join(', ')})`);
    ok(F.wrong.every((w) => F.missed.includes(w)) && F.right.every((w) => F.mast.includes(w.toLowerCase())), 'the misses are on the revision pile and every right word is on the mastery record');
    const r = await coins.since(pg, m0); const shown = await coins.cardCoins(pg, '.td-fin');
    ok(r.earned === 8 && r.events.every((e) => e === 'answer'), `the coins are the right answers and nothing else — ${r.earned} (${[...new Set(r.events)].join(', ')})`);
    coins.check(ok, "Today's ten", shown, r);
    await pg.tap('.sbs-x'); await until(pg, () => state.nav === 'simple' && !!document.querySelector('.sbs-block'), null, 8000);
    const fin = await pg.evaluate(tenBlock);
    ok(/^8 Today's ten spelled right today/.test(fin.t) && fin.b.t === 'See it', `back on Today it says the day's ten are done: "${fin.t}"`);
    const again = await pg.evaluate(async () => { const ws = active().today.ws.map((w) => w.w).join(); app.openToday(); await new Promise((r) => setTimeout(r, 300)); return { same: active().today.ws.map((w) => w.w).join() === ws, fin: !!document.querySelector('.td-fin') }; });
    ok(again.same && again.fin, 'opened again the same day, it is the same ten and the finish card — the day\'s session is built once');
    /* 1b. the draw never takes a word the screen prints round it. "ten" under "Today's ten" was 28 Nov 2026's draw, and
       the leak check above saw it only because that day drew it. So the door is made to offer EVERY word that screen
       printed first — honouring the caller's filter, as the real door does — to a child named Hope with "enter" due */
    const bait = onScreen.concat('hope');
    const drawn = await pg.evaluate((bait) => { const c = JSON.parse(JSON.stringify(active())); c.name = 'Hope'; delete c.today; c.mast = {};
      c.missed = [{ w: 'enter', ts: Date.now() - 3 * 864e5, n: 1 }];
      const f = window.nextWords; window.nextWords = function (ch, n, o) { const real = f.apply(this, arguments) || [];
        const fake = bait.map((w) => ({ w, d: 'a thing to know', s: '', p: '', y: 3 })).filter((w) => !(o && typeof o.filter === 'function') || o.filter(w));
        return fake.concat(real.filter((w) => !bait.includes(String(w.w).toLowerCase()))).slice(0, n); };
      try { return SB_TODAY.build(c).ws.map((w) => w.w.toLowerCase()); } finally { window.nextWords = f; } }, bait);
    ok(drawn.length === 10 && !drawn.some((w) => bait.includes(w)), `the draw never takes a word the screen prints round it (${bait.length} offered first: ${bait.slice(0, 8).join(', ')}…, the name, a due "enter") — ${drawn.filter((w) => bait.includes(w)).join(', ') || drawn.join(' ')}`);
    await ctx.close(); }

  /* ================= 2. a NEW child: the ten waits for tomorrow, and the first stop leads ================= */
  { const d = new Date(), ymd = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    for (const vp of [{ n: 'phone', w: 390, h: 844, m: 1 }, { n: 'desktop', w: 1280, h: 860 }]) {
      const { ctx, pg } = await open(KID({ name: 'Mira', fr: ymd, daysPlayed: [], missed: [], trail: { lap: 1, done: {}, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } }), vp);
      await until(pg, () => !!document.querySelector('.sbs-page [data-act="simpleGo"]'), null, 10000); const T = await pg.evaluate(tenBlock);
      ok(!!T && !T.b && /Starts tomorrow/.test(T.t) && T.honey.join() === 'simpleGo' && T.sw <= vp.w, `new child, ${vp.n}: Today's ten starts tomorrow, with no button; the first stop is the one honey button ("${T && T.t}"; ${T && T.honey.join(' | ')})`);
      await pg.locator('.sbs-page [data-act="simpleGo"]').first()[vp.m ? 'tap' : 'click'](); await until(pg, () => !!active().walk, null, 15000);
      const via = await pg.evaluate(() => ({ h: location.hash, uid: (active().walk || {}).uid, want: SB_NEXT_STEP().arg }));
      ok(!!via.uid && via.uid === via.want, `new child, ${vp.n}: and it opens the first stop (${via.h}, ${via.uid})`);
      await ctx.close(); } }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
