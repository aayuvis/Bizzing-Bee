/* THE WALK (app3-walk.js, 23 Dec 2026): one Atlas stop, walked in one go, in the simple layout.

   Owner: "ensure it's very intuitive for kids and easy to interact with and interesting and sticky … we are making learning
   fun for kids", then "Rewire not retire". The journey keeps its stops, words, locks and coins; this holds what a child
   meets, driven for real, over http:
     EVERY STOP — all 128 plan ten words of their own; each word is met (built, or its missing letters picked) before it is
       typed, never on the very next screen, and typed once; a missing-letters question holds the right letters and wrong
       ones that spell no word of ours; the right one sits in every place; the pieces make the word, five at most, never
       handed over in order, none a word a child should not meet; the same child, stop and set give the same plan with
       Math.random made to throw;
     THE BEATS — a list of words come apart where a child claps them (mis·take, never mi·sta·ke);
     BY TOUCH (390) — Start on the road is INSIDE the stop; every control is what the finger lands on; one honey button a
       screen; a wrong piece hops back and the second one makes the right piece glow; a missed pick and a missed word HOLD;
       a first right word pays one coin and writes its mastery, a miss pays nothing and joins the revisions; the missed word
       comes round at the end, unpaid and unscored, and can be left; the end opens the next stop, one tap away;
     NEVER A LEAK — while a word is asked for, it is nowhere on the page: no text, no attribute, no live prompt; and the words
       those screens print, offered to the draw first (BAIT), are never asked;
     BY KEYBOARD (1280) — a whole walk with no pointer at all; 1 is the voice while typing and never a letter;
     THE GATE — 6 of 10 does not open the next stop and 7 does, as on the Atlas; a second walk is the same ten words, the
       missed ones first, with no scenes; the stop's own coins are paid once;
     HALF WAY — the X keeps the place, Today says "Carry on", and the next visit opens at the same step with the same words;
       another speller sees nothing of it; a stop not reached opens nothing;
     THE LESSON AGAIN — a walked stop on the road says so, and one tap brings every scene of its lesson back with the next ten words, or
       "Skip to the words"; while a stop is walked, "Lesson" in the bar plays all the scenes and comes back to the very same screen, by touch
       and by keyboard, writing nothing; it is away while a word is typed, over a right answer that moves on, and for the word "lesson"; the
       end of the walk has it too; the X out of a lesson keeps the place;
     A CHECKPOINT is the Atlas's own quiz in the same clothes: one close button, back to the road; the full app's quiz keeps
       its own Quit;
     TEXT FITS (tests/lib/fit.cjs) — every kind of screen, the longest words of three stops, 360 · 390 · 768 · 1280, light and
       dusk, Large text, the easy font, and nothing under 13px.
   Proved by breaking (a scratch root of symlinks, ONE file replaced, SB_ROOT), each watched to fail its own check:
     plans — the hash not stirred · pieces of three letters · a word typed straight after it was met · rude look-alikes let
       through · real words let through as wrong choices · Math.random in the order · a stop not reached opened;
     touch — the word in the ear button's label · the typing screen's own words not kept out · a miss that pays · a miss that
       moves on · a second look that masters · two honey buttons after a second miss · no glow after two wrong pieces;
     keys — 1 typed into the box · a second walk planned like the first;   gate — one right word too many reported · the stop paid
       every time;   half — the unfinished walk forgotten;
     lesson — no scenes once a stop is read · the road silent about it · the bar's door over the typing screen · a replay that moves the walk on ·
       one that comes back to the first step · a right answer moving on under the lesson · the skip leaving the scenes in;   chk — the way out to the Atlas map · the quiz's own Quit left on;
     fit — the voice buttons' narrow rule out · the explainer's 13px floor out (app3.js).
   Run: node tests/simple-walk.cjs   (ONLY=plans|touch|keys|gate|half|lesson|chk|fit runs one part, for a proof; it never exits 0) */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const { EASY, fontCheck, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), ONLY = process.env.ONLY || '';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const DONE = (n) => { const d = {}; for (let i = 1; i <= n; i++) d['u' + i] = { 1: 90 }; return d; };
const KID = (n, extra) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey',
  trail: { lap: 1, done: DONE(n), chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [] }, extra || {});
const BEATS = 'mis·take re·mem·ber won·der·ful cham·pi·on um·brel·la bas·ket sum·mer hos·pi·tal kitch·en rain·bow is·land va·ca·tion de·li·cious per·for·mance con·cert com·plete ta·ble tur·tle na·tion ad·ven·ture pa·per peo·ple sci·ence kn·igh·t th·i·nk'.split(' ');

/* the page's own words while a word is asked for: every text and every attribute a child, a reader or a curious one could find */
const LEAK = (w) => { const hit = [], re = new RegExp('(^|[^a-zà-ÿ])' + w + '([^a-zà-ÿ]|$)', 'i'), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && re.test(n.nodeValue)) hit.push('text "' + n.nodeValue.trim().slice(0, 40) + '"'); continue; }
    if (/^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) continue; for (const a of n.attributes) if (!/^(style|src|class|d|points)$/.test(a.name) && re.test(a.value)) hit.push(a.name + '="' + a.value.slice(0, 40) + '"'); if (n.tagName === 'INPUT' && re.test(n.value)) hit.push('value'); }
  return hit; };
const AT = () => { const W = active().walk, s = W && !W.done && W.steps[W.i]; return W ? { i: W.i, n: W.steps.length, k: s ? s[0] : 'fin', wi: s && s[0] !== 'sc' ? s[1] : -1, w: s && s[0] !== 'sc' ? W.ws[s[1]].w : '', ph: W.ph, put: W.put, err: W.err, res: W.res.length, done: !!W.done, coins: active().coins, typed: W.typed } : null; };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (kids, vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m });
    await ctx.addInitScript(([ks, o]) => { try { if (localStorage.getItem('t_seed')) return; if (o.kept) { for (const x in o.kept) localStorage.setItem(x, o.kept[x]); return; }
      localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.size || 'normal', af: o.font || 'std', activeIdx: 0, children: ks }));
      localStorage.setItem('sb_simple', o.full ? '0' : '1'); localStorage.setItem('t_seed', '1'); } catch (e) {} }, [kids, o]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL + (o.hash || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('#root > div'), null, 20000);
    if (!o.moving) await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (o.font === 'easy' ? EASY : '') });
    return { ctx, pg }; };
  const ask = async (pg, uid) => { await pg.evaluate((u) => { delete active().walk; state.wkAsk = u; set({ nav: 'walk', screen: 'app' }); }, uid); return until(pg, (u) => { const W = active().walk; return state.nav === 'walk' && !!W && W.uid === u && !!document.querySelector('.wk-card'); }, uid, 60000); };
  const at = (pg) => pg.evaluate(AT);
  const moved = (pg, s, ms) => until(pg, (s) => { const W = active().walk; return W.done || W.i !== s.i || W.ph !== s.ph; }, s, ms || 6000);
  /* a finger: the middle of the control, and the control is what it lands on */
  const missedTap = [];
  const tap = async (pg, sel) => { await pg.waitForSelector(sel, { timeout: 8000 });   /* in one breath: a lazy file landing redraws the page and an old handle is gone */
    const [x, y] = await pg.evaluate((s) => { const e = document.querySelector(s); let r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 4) { e.scrollIntoView({ block: 'center' }); r = e.getBoundingClientRect(); } return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
    const hit = await pg.evaluate(([s, x, y]) => { const e = document.elementFromPoint(x, y), t = document.querySelector(s); return !!e && !!t && (t === e || t.contains(e)); }, [sel, x, y]); if (!hit) missedTap.push(sel); await pg.touchscreen.tap(x, y); };
  /* a whole walk with no input of its own, for the parts that ask what the end does: `wrong` first tries miss */
  const rush = (pg, wrong) => pg.evaluate((wrong) => { let miss = wrong, guard = 0; const c = active();
    while (!c.walk.done && guard++ < 400) { const W = c.walk, s = W.steps[W.i], w = s[0] === 'sc' ? null : W.ws[s[1]];
      if (s[0] === 'sc' || W.ph === 'look' || W.ph === 'miss' || W.ph === 'got' || W.ph === 'right') { app.wkNext(); continue; }
      if (s[0] === 'bu') { const P = SB_WALK.pieces(w), used = [...document.querySelectorAll('.wk-tile')].map((e) => e.disabled); app.wkPut(P.t.findIndex((t, i) => t === P.p[W.put] && !used[i])); continue; }
      if (s[0] === 'ga') { app.wkPick(w.g.o.indexOf(w.g.g)); continue; } if (s[0] === 'he') { app.wkPick(s[2].indexOf(w.w)); continue; }
      const bad = s[0] === 'sp' && miss > 0; if (bad) miss--; app.wkType(bad ? 'qqq' : w.w); app.wkCheck(); }
    const W = c.walk; return { done: !!W.done, right: W.res.filter((r) => r.ok).length, n: W.res.length, out: W.out, coins: W.coins, got: W.got.length, ws: W.ws.map((w) => w.w), next: (SB_TRAIL_NEXT() || {}).arg }; }, wrong);
  const part = (p) => !ONLY || ONLY === p;
  let printed = [];   /* every word the typing screen printed, for the BAIT */

  /* ================= 1. every stop's plan ================= */
  if (part('plans')) { const { ctx, pg } = await open([KID(0)], { w: 1280, h: 800 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000);
    await pg.evaluate(() => { state.devUnlock = true; }); await ask(pg, 'u1'); await pg.evaluate(() => new Promise((r) => SB_LAZY.need('words2', r))); await pg.waitForTimeout(500);
    const R = await pg.evaluate(() => { const bad = { ten: [], order: [], gap: [], piece: [], same: [] }, place = [0, 0, 0]; let words = 0, gaps = 0, stops = 0; const c = active(), ids = Array.from({ length: 200 }, (_, i) => 'u' + (i + 1)).filter((u) => SB_TRAIL_WALK.stop(u));
      const real = Math.random; const make = (id) => { delete c.walk; state.wkAsk = id; Math.random = () => { throw new Error('Math.random in a plan'); }; try { viewWalk(); } catch (e) { bad.same.push(id + ' ' + e.message); } finally { Math.random = real; } return c.walk; };
      for (const id of ids) { const W = make(id); if (!W) { bad.ten.push(id + ' no walk'); continue; } stops++; const one = JSON.stringify([W.ws, W.steps]);
        if (W.ws.length !== 10 || new Set(W.ws.map((w) => w.w)).size !== 10 || W.ws.some((w) => !kidSafe(w, c))) bad.ten.push(id + ' ' + W.ws.length);
        W.ws.forEach((w, i) => { words++; const met = W.steps.findIndex((s) => (s[0] === 'bu' || s[0] === 'ga') && s[1] === i), sp = W.steps.map((s, k) => (s[0] === 'sp' && s[1] === i ? k : -1)).filter((k) => k >= 0);
          if (met < 0 || sp.length !== 1 || sp[0] - met < 2 || W.steps[sp[0] - 1][1] === i && W.steps[sp[0] - 1][0] !== 'sc') bad.order.push(`${id} ${w.w} met ${met} typed ${sp}`);
          if (w.g) { gaps++; const g = w.g, o = g.o; place[o.indexOf(g.g)]++; const wrong = o.filter((x) => x !== g.g).map((x) => w.w.slice(0, g.i) + x + w.w.slice(g.i + g.g.length));
            if (w.w.substr(g.i, g.g.length) !== g.g || !o.includes(g.g) || new Set(o).size !== o.length || o.length < 2 || o.length > 3 || wrong.some((x) => x === w.w || wordIndex()[x] || !kidSafeAll({ w: x, d: '' }))) bad.gap.push(`${id} ${w.w} ${o.join('/')}`); }
          const P = SB_WALK.pieces(w), left = P.t.slice(); P.p.forEach((x) => { const k = left.indexOf(x); if (k >= 0) left.splice(k, 1); else left.push('?', '?'); });
          const nasty = P.t.filter((x) => { const y = SB_KID_SAFE.why({ w: x, d: '' }, 99); return y && y !== 'struck'; });
          if (P.p.join('') !== w.w || P.p.length < 2 || P.p.length > 5 || left.length > 1 || P.t.join() === P.p.join() || nasty.length) bad.piece.push(`${id} ${w.w} ${P.p.join('·')} | ${P.t.join(' ')} ${nasty}`); });
        const V = make(id); if (!V || JSON.stringify([V.ws, V.steps]) !== one) bad.same.push(id + ' differs'); }
      return { bad, place, words, gaps, stops }; });
    const L = (a) => (a.length ? ': ' + a.length + ' — ' + a.slice(0, 4).join('; ') : '');
    ok(R.stops === 128 && !R.bad.ten.length, `every stop walks ten different words, kid-safe for this child (${R.stops} stops, ${R.words} words)` + L(R.bad.ten));
    ok(!R.bad.order.length, 'every word is met before it is typed, never on the screen just before, and typed once' + L(R.bad.order));
    ok(R.gaps > 1000 && !R.bad.gap.length, `${R.gaps} missing-letters questions: the right letters are there, and no wrong choice spells a word or a rude one` + L(R.bad.gap));
    ok(R.place.every((n) => n > R.gaps * .29), `the right letters sit in every place (${R.place.join(' · ')})`);
    ok(!R.bad.piece.length, 'the pieces make the word: two to five, one look-alike at most, never handed over in order, none a word a child should not meet' + L(R.bad.piece));
    ok(!R.bad.same.length, 'the same child, stop and set give the same walk, with Math.random made to throw' + L(R.bad.same));
    /* and every word a later set or a later tier can bring, screened as a recorded misspelling is (tools/word-review/miss-screen.cjs) */
    const all = await pg.evaluate(() => { const c = active(), was = c.trail.lap, seen = new Set(), out = [], none = [], ix = nwIndex(); for (const lap of [1, 2, 3]) { c.trail.lap = lap; for (let i = 1; i <= 128; i++) { const P = SB_TRAIL_WALK.stop('u' + i); if (!P) continue; const t = P.title + ' ' + P.sub;
        for (const k of P.all) { const r = ix[nkey(k)]; if (!r || !/^[a-zà-öø-ÿœ]{3,14}$/.test(r.w) || seen.has(r.w + t)) continue; seen.add(r.w + t); const g = SB_WALK.gap(r.w, t), p = SB_WALK.pieces({ w: r.w, p: r.p, g }); if (p.p.join('') !== r.w || p.p.length < 2 || p.p.length > 5) none.push(r.w + ' ' + p.p.join('·')); out.push([r.w, p.t, g ? g.o.filter((x) => x !== g.g).map((x) => r.w.slice(0, g.i) + x + r.w.slice(g.i + g.g.length)) : [], g ? g.o : []]); } } } c.trail.lap = was; return { out, none }; });
    const S = require('../tools/word-review/miss-screen.cjs').load(ROOT), rude = []; for (const [w, t, wr, o] of all.out) { for (const x of t) { const y = S.KS.why({ w: x, d: '' }, 99); if (y && y !== 'struck') rude.push(w + ' tile ' + x); } for (const x of wr) { const y = S.screen(w, x); if (y) rude.push(w + ' as ' + x + ': ' + y); } }
    ok(all.out.length > 8000 && !all.none.length && !rude.length, `${all.out.length} words the stops can bring on any set or tier: whole in two to five pieces, and no tile or wrong choice a child should not see` + L(all.none) + (rude.length ? ': ' + rude.length + ' — ' + rude.slice(0, 40).join('; ') : ''));
    const bt = await pg.evaluate((B) => B.map((x) => [x, SB_WALK.pieces({ w: x.replace(/·/g, ''), p: '' }).p.join('·')]).filter((x) => x[0] !== x[1] && x[0].replace(/·/g, '').length > 5), BEATS);
    ok(!bt.length, `${BEATS.length} words come apart where a child claps them` + (bt.length ? ': ' + bt.map((x) => x[0] + ' → ' + x[1]).join('; ') : ''));
    /* a stop not reached opens nothing */
    const lk = await pg.evaluate(() => { state.devUnlock = false; delete active().walk; state.wkAsk = 'u40'; set({ nav: 'walk' }); return { w: !!active().walk, t: document.querySelector('.wk-card').innerText }; });
    ok(!lk.w && /Pick a stop/.test(lk.t), `a stop this child has not reached opens nothing (${lk.t.replace(/\s+/g, ' ')})`);
    await ctx.close(); }

  /* ================= 2. a whole walk by touch, from the road ================= */
  if (part('touch')) { const { ctx, pg } = await open([KID(2)], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000);
    await pg.evaluate(() => app.simpleTab('learn')); await pg.waitForSelector('.sbs-now .sbs-go'); await tap(pg, '.sbs-now .sbs-go');
    const inn = await until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card .wk-next'), null, 60000);
    ok(inn && (await at(pg)).k === 'sc' && await pg.evaluate(() => location.hash) === '#/walk', 'one tap on Start is inside the stop: a scene of its own chapter, nothing to choose');
    const leaks = [], honey = [], notes = {}; let s, guard = 0; const kinds = new Set();
    while (!(s = await at(pg)).done && guard++ < 160) { kinds.add(s.k + '/' + s.ph);
      const go = await pg.evaluate(() => [...document.querySelectorAll('.sbs .sbs-go')].filter((e) => e.getClientRects().length).length); if (go > 1) honey.push(s.k + '/' + s.ph + ' ' + go);
      if (s.k === 'sc') { await tap(pg, '.wk-next'); await moved(pg, s); continue; }
      if (s.ph === 'look') { await tap(pg, '.wk-next'); await moved(pg, s); continue; }
      if (s.k === 'bu') { const P = await pg.evaluate(() => { const W = active().walk; return SB_WALK.pieces(W.ws[W.steps[W.i][1]]); });
        const free = () => pg.evaluate(() => [...document.querySelectorAll('.wk-tile:not([disabled])')].map((e) => +e.dataset.arg)); 
        if (!notes.wrong && P.p.length > 2) { const bad = (await free()).find((i) => P.t[i] !== P.p[0]); for (let k = 0; k < 2; k++) { await tap(pg, `.wk-tile[data-arg="${bad}"]`); await pg.waitForTimeout(120); }
          notes.wrong = await pg.evaluate((p0) => { const h = document.querySelector('.wk-tile.hint'); return { put: active().walk.put, hint: h ? h.textContent : '', want: p0 }; }, P.p[0]); }
        notes.build = (notes.build || []).concat(await pg.evaluate(LEAK, s.w));
        for (const x of P.p) { const i = (await free()).find((i) => P.t[i] === x); await tap(pg, `.wk-tile[data-arg="${i}"]`); await pg.waitForTimeout(30); } await moved(pg, { i: s.i, ph: 'right' }, 5000); continue; }
      if (s.k === 'ga' && s.ph === 'ask') { const g = await pg.evaluate(() => { const W = active().walk; return W.ws[W.steps[W.i][1]].g; }); leaks.push(...(await pg.evaluate(LEAK, s.w)).map((x) => 'missing letters ' + s.w + ': ' + x));
        const miss = !notes.gap, i = miss ? g.o.findIndex((x) => x !== g.g) : g.o.indexOf(g.g); await tap(pg, `.wk-opt[data-arg="${i}"]`); await moved(pg, s);
        if (miss) { await pg.waitForTimeout(1600); const m = await at(pg); notes.gap = { held: m.i === s.i && m.ph === 'miss', shows: await pg.evaluate(() => document.querySelector('.wk-opt.ok').textContent), want: g.g }; } const h = await at(pg); await tap(pg, '.wk-next'); await moved(pg, h); continue; }
      if (s.k === 'he') { const i = await pg.evaluate((w) => active().walk.steps[active().walk.i][2].indexOf(w), s.w); await tap(pg, `.wk-opt[data-arg="${i}"]`); await moved(pg, { i: s.i, ph: 'right' }, 5000); continue; }
      /* typing: the word is nowhere on the page */
      leaks.push(...(await pg.evaluate(LEAK, s.w)).map((x) => s.w + ': ' + x));
      if (s.k === 'sp' && !printed.length) { await pg.waitForTimeout(400); printed = await pg.evaluate(() => { const t = []; const tw = document.createTreeWalker(document.querySelector('.sbs'), NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) if (!n.parentElement.closest('.wk-mean,style')) t.push(n.nodeValue); document.querySelectorAll('.sbs [aria-label],.sbs [placeholder],[data-live-prompt]').forEach((e) => t.push(e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || '', e.getAttribute('data-live-prompt') || '')); return [...new Set(t.join(' ').toLowerCase().match(/[a-z]+/g) || [])]; }); notes.live = await pg.evaluate(() => (document.getElementById('sb-live') || {}).textContent || ''); }
      const first = s.k === 'sp', wrong = first ? s.res === 1 || s.res === 4 : (notes.re = (notes.re || 0) + 1) <= 2;
      await pg.fill('.wk-in', wrong ? 'zz' : s.w); await tap(pg, '.wk-foot .wk-next'); await moved(pg, s);
      const r = await pg.evaluate((w) => { const c = active(), m = c.mast && c.mast[nkey(w)], W = c.walk; return { ph: W.ph, coins: c.coins, ok: !!(m && m.ok), missed: (c.missed || []).some((x) => (x.w || x) === w) }; }, s.w);
      if (first && !wrong && !notes.right) notes.right = { paid: r.coins - s.coins, mast: r.ok };
      if (first && wrong) { await pg.waitForTimeout(1600); const m = await at(pg); (notes.miss = notes.miss || []).push(m.i === s.i && m.ph === 'miss' && r.coins === s.coins && !r.ok && r.missed); notes.coins = r.coins; }
      if (!first) { (notes.rePaid = notes.rePaid || []).push(r.coins - s.coins); if (r.ok) notes.reMast = s.w; if (wrong && notes.re === 2) { const go = await pg.evaluate(() => document.querySelectorAll('.sbs .sbs-go').length); if (go > 1) honey.push('second look ' + go); notes.later = await pg.evaluate(() => { const b = document.querySelector('[data-act="wkLater"]'); return !!b && b.getClientRects().length > 0; }); await tap(pg, '[data-act="wkLater"]'); await moved(pg, { i: s.i, ph: 'miss' }); continue; } }
      { const go = await pg.evaluate(() => [...document.querySelectorAll('.sbs .sbs-go')].filter((e) => e.getClientRects().length).length); if (go > 1) honey.push('after a miss ' + go); }
      if (wrong) { const h = await at(pg); await tap(pg, '.wk-foot .wk-next'); await moved(pg, h); } else await moved(pg, { i: s.i, ph: 'right' }, 5000); }
    ok(['sc/ask', 'bu/look', 'bu/do', 'ga/ask', 'he/ask', 'sp/ask', 're/look', 're/ask'].every((k) => kinds.has(k)), `the walk asks in every way it knows (${[...kinds].join(' ')})`);
    ok(!missedTap.length, 'every control is what the finger lands on ' + missedTap.join(', ')); ok(!honey.length, 'one next step a screen: never two honey buttons ' + honey.slice(0, 3).join(', '));
    ok(notes.wrong && notes.wrong.put === 0 && notes.wrong.hint === notes.wrong.want, `a wrong piece hops back; the second wrong one and the right piece glows (${notes.wrong && notes.wrong.hint})`);
    ok(!(notes.build || []).length, 'while a word is built it is not in print ' + (notes.build || []).slice(0, 2).join('; '));
    ok(notes.gap && notes.gap.held && notes.gap.shows === notes.gap.want, `a missed pick holds, with the right letters green (${notes.gap && notes.gap.shows})`);
    ok(!leaks.length, 'a word that is asked for is nowhere on the page' + (leaks.length ? ': ' + leaks.slice(0, 4).join('; ') : ''));
    ok(/Listen, then spell the word/.test(notes.live || ''), `a screen reader hears the task, never the word ("${notes.live}")`);
    ok(notes.right && notes.right.paid === 1 && notes.right.mast, 'a word right first time pays one coin and writes its mastery');
    ok(notes.miss && notes.miss.length === 2 && notes.miss.every(Boolean), 'a missed word holds until Next, pays nothing, is not mastered, and joins the revisions');
    ok(notes.rePaid && notes.rePaid.every((n) => n === 0) && !notes.reMast && notes.later, 'it comes round again at the end: unpaid, unscored, and after two tries it may be left for another day');
    const fin = await pg.evaluate(() => { const c = active(), W = c.walk, n = SB_TRAIL_NEXT(), r = c.trail.st['u3:1'] || {}; return { open: W.out.open, right: W.res.filter((r) => r.ok).length, p: r.p, coins: c.coins, next: n.arg, title: n.title, btn: document.querySelector('.wk-fin .wk-next').innerText, chips: document.querySelectorAll('.wk-fin .sbs-chip').length, full: document.querySelectorAll('.wk-combbig .wk-cell.full').length }; });
    ok(fin.open && fin.right === 8 && fin.p >= .7 && fin.coins === 40 + 8 + 5, `the end: eight right first time, the stop's record on the Atlas (${fin.p}), eight coins and the stop's five (40 → ${fin.coins})`);
    ok(fin.next !== 'u3' && fin.btn.includes(fin.title) && fin.chips === 10 && fin.full === 9, `the next stop is one tap away ("${fin.btn}"), the comb holds what was spelled, and every word can be heard again`);
    /* on: u3's next is a stop or a checkpoint; either way the road has moved */
    await tap(pg, '[data-act="wkRoad"]'); await until(pg, () => state.nav === 'simple' && !!document.querySelector('.sbs-now'), null, 8000); await pg.waitForTimeout(300);
    const rd = await pg.evaluate(() => { const r = document.querySelector('.sbs-now').getBoundingClientRect(); return { now: document.querySelector('.sbs-now .sbs-name b').textContent, walked: document.querySelectorAll('.sbs-hex.walked').length, seen: r.top >= 0 && r.bottom <= innerHeight }; });
    ok(rd.now === fin.title && rd.walked === 3 && rd.seen, `back on the road the child has moved one cell on (${rd.now})`);
    /* the BAIT: the words those screens print are offered to the draw before the stop's own */
    const bait = await pg.evaluate((words) => { const c = active(), T = SB_TRAIL_WALK, was = T.stop, ix = wordIndex(); const can = words.filter((w) => ix[w] && /^[a-z]{3,14}$/.test(w) && kidSafe(ix[w], c));
      T.stop = (u) => { const P = was(u); return P && Object.assign({}, P, { words: [], pool: can.concat(P.pool), all: can.concat(P.all) }); };
      try { delete c.walk; state.wkAsk = 'u2'; viewWalk(); return { can: can.length, ws: c.walk.ws.map((w) => w.w), hit: c.walk.ws.map((w) => w.w).filter((w) => words.includes(w)) }; } finally { T.stop = was; delete c.walk; } }, printed);
    ok(bait.can >= 8 && bait.ws.length === 10 && !bait.hit.length, `the BAIT: ${bait.can} words the typing screen prints, offered first, are never asked ${bait.hit.join(', ')}`);
    await ctx.close(); }

  /* ================= 3. a whole walk with no pointer, and a second walk ================= */
  if (part('keys')) { const { ctx, pg } = await open([KID(2)], { w: 1280, h: 800 }, { hash: '#/walk' }); await until(pg, () => !!document.querySelector('.wk-card .wk-next'), null, 60000);
    let s, guard = 0, ones = ''; const walk = async (wrong) => { while (!(s = await at(pg)).done && guard++ < 200) {
      if (s.k === 'sc' || s.ph === 'look' || s.ph === 'miss' || s.ph === 'got') { await pg.keyboard.press('Enter'); await moved(pg, s); continue; }
      if (s.ph === 'right') { await moved(pg, s); continue; }
      const q = await pg.evaluate(() => { const W = active().walk, s = W.steps[W.i], w = W.ws[s[1]], P = SB_WALK.pieces(w); return { P, g: w.g, o: s[2], put: W.put }; });
      if (s.k === 'bu') { if (q.P.p.length === s.w.length) { for (const l of s.w) { await pg.keyboard.press(l); await pg.waitForTimeout(20); } } else { for (let n = 0; n < q.P.p.length; n++) { const i = await pg.evaluate((x) => [...document.querySelectorAll('.wk-tile')].findIndex((e) => !e.disabled && e.textContent === x), q.P.p[n]); await pg.keyboard.press(String(i + 1)); await pg.waitForTimeout(20); } } await moved(pg, { i: s.i, ph: 'right' }, 5000); continue; }
      if (s.k === 'ga') { await pg.keyboard.press(String(q.g.o.indexOf(q.g.g) + 1)); await moved(pg, s); continue; }
      if (s.k === 'he') { await pg.keyboard.press(String(q.o.indexOf(s.w) + 1)); await moved(pg, { i: s.i, ph: 'right' }, 5000); continue; }
      await until(pg, () => document.activeElement && document.activeElement.matches('.wk-in'), null, 4000); await pg.keyboard.press('1'); ones += await pg.evaluate(() => document.querySelector('.wk-in').value);
      const bad = s.k === 'sp' && s.res < wrong; await pg.keyboard.type(bad ? 'zz' : s.w); await pg.keyboard.press('Enter'); await moved(pg, s); } };
    await walk(4); const a = await pg.evaluate(() => { const W = active().walk; return { done: !!W.done, open: !!(W.out && W.out.open), ws: W.ws.map((w) => w.w), slip: W.res.filter((r) => !r.ok).map((r) => r.w), btn: (document.querySelector('.wk-fin .wk-next') || {}).innerText || '', next: SB_TRAIL_NEXT().arg }; });
    ok(a.done && ones === '', 'a whole walk with the keyboard alone: Enter, letters, digits; 1 is the voice while typing, never a letter');
    ok(!a.open && a.next === 'u3' && /once more/i.test(a.btn), `six of ten does not open the next stop; the one button is "${a.btn}"`);
    await until(pg, () => document.activeElement === document.querySelector('.wk-fin .wk-next'), null, 3000); await pg.keyboard.press('Enter'); await until(pg, () => !active().walk.done, null, 8000);
    const b2 = await pg.evaluate(() => { const W = active().walk; return { ws: W.ws.map((w) => w.w), sc: W.steps.filter((s) => s[0] === 'sc').length, first: W.steps.slice(0, 1).map((s) => W.ws[s[1]].w)[0], built: W.steps.filter((s) => s[0] === 'bu').map((s) => W.ws[s[1]].w), typed: W.steps.filter((s) => s[0] === 'sp').length }; });
    ok(b2.ws.join() === a.ws.join() && !b2.sc && a.slip.includes(b2.first) && b2.built.sort().join() === a.slip.sort().join() && b2.typed === 10, `Enter walks it again: the same ten words, no scenes, the ${a.slip.length} that slipped built first, all ten typed`);
    guard = 0; await walk(0); const c2 = await pg.evaluate(() => ({ open: !!(active().walk.out && active().walk.out.open), next: SB_TRAIL_NEXT().arg }));
    ok(c2.open && c2.next !== 'u3', 'and ten of ten opens the next stop'); await ctx.close(); }

  /* ================= 4. the gate and the stop's coins ================= */
  if (part('gate')) { const seen = []; for (const wrong of [4, 3]) { const { ctx, pg } = await open([KID(2)], { w: 1280, h: 800 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000); await ask(pg, 'u3'); const r = await rush(pg, wrong); seen.push(r);
      if (wrong === 3) { const more = await pg.evaluate(() => active().coins); await ask(pg, 'u3'); const r2 = await rush(pg, 0), end = await pg.evaluate(() => active().coins); seen.push(r2, more, end); } await ctx.close(); }
    ok(seen[0].right === 6 && !seen[0].out.open && seen[0].next === 'u3' && !seen[0].out.coins, `6 of 10: the stop stays the next one, no stop coins (${JSON.stringify(seen[0].out)})`);
    ok(seen[1].right === 7 && seen[1].out.open && seen[1].next !== 'u3' && seen[1].out.coins === 5, `7 of 10: the next stop opens and the stop pays its five (${JSON.stringify(seen[1].out)})`);
    ok(seen[2].done && seen[2].out.open && !seen[2].out.coins && seen[4] - seen[3] === seen[2].right, `walked again it pays its words and never the stop (${seen[3]} → ${seen[4]} for ${seen[2].right} words)`);
    ok(seen[2].ws.join() !== seen[1].ws.join(), 'and brings the next words of the stop, not the same ten'); }

  /* ================= 5. half way ================= */
  if (part('half')) { const { ctx, pg } = await open([KID(2), KID(2, { name: 'Ravi' })], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000); await ask(pg, 'u3');
    await pg.evaluate(() => { for (let k = 0; k < 3; k++) { const W = active().walk, s = W.steps[W.i]; if (s[0] === 'sc' || W.ph === 'look') app.wkNext(); } const W = active().walk; while (W.steps[W.i][0] !== 'sp') { W.ph = 'got'; app.wkNext(); } });
    const s0 = await at(pg), ws = await pg.evaluate(() => active().walk.ws.map((w) => w.w).join()); await tap(pg, '.sbs-x'); await until(pg, () => state.nav === 'simple', null, 8000);
    await pg.evaluate(() => app.simpleTab('today')); await pg.waitForTimeout(300);
    const td = await pg.evaluate(() => document.querySelector('.sbs-page').innerText.replace(/\s+/g, ' ')); ok(/half way/i.test(td), 'the X keeps the place, and Today says the stop is half way');
    const other = await pg.evaluate(() => { state.activeIdx = 1; render(); const t = document.querySelector('.sbs-page').innerText; state.activeIdx = 0; render(); return t; }); ok(!/half way/i.test(other), 'another speller sees nothing of it');
    await pg.evaluate(() => save()); await pg.waitForTimeout(500); const kept = await pg.evaluate(() => Object.assign({}, localStorage)); await ctx.close();
    const n = await open([], { w: 390, h: 844, m: 1 }, { kept }); await until(n.pg, () => !!document.querySelector('.sbs-page'), null, 20000); await n.pg.evaluate(() => app.simpleTab('learn')); await n.pg.waitForSelector('.sbs-now .sbs-go');
    const lab = await n.pg.evaluate(() => document.querySelector('.sbs-now .sbs-go').innerText); await tap(n.pg, '.sbs-now .sbs-go'); await until(n.pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card'), null, 60000);
    const s1 = await at(n.pg), w1 = await n.pg.evaluate(() => active().walk.ws.map((w) => w.w).join()); ok(/Carry on/.test(lab) && s1.i === s0.i && s1.w === s0.w && w1 === ws, `the next visit carries on at the same step, with the same words ("${lab}", step ${s0.i} → ${s1.i})`); await n.ctx.close(); }

  /* ================= 6. the lesson again ================= */
  if (part('lesson')) { const { ctx, pg } = await open([KID(2)], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000);
    const see = () => pg.evaluate(() => { const c = active(), W = c.walk, b = document.querySelector('.sbs-fbar button.wk-les'), r = b && b.getBoundingClientRect(), k = document.querySelector('.wk'); return { kind: k && k.dataset.wk, i: W.i, ph: W.ph, put: W.put, les: W.les == null ? -1 : W.les, res: W.res.length, coins: c.coins, n: W.steps.length, sc: W.steps.filter((s) => s[0] === 'sc').length,
      cap: (document.querySelector('.wk-cap') || {}).textContent || '', btn: b ? b.innerText.trim() : '', size: r ? Math.min(r.width, r.height) : 0, go: (document.querySelector('.wk .wk-next') || {}).innerText || '', skip: !!document.querySelector('[data-act="wkSkip"]'), html: k ? k.querySelector('.wk-card').innerText : '' }; });
    const goTo = (kind, ph) => pg.evaluate(([kind, ph]) => { const W = active().walk; let g = 0; while (W.steps[W.i][0] !== kind && g++ < 60) { W.ph = 'got'; if (W.steps[W.i][0] === 'sc') app.wkNext(); else if (W.steps[W.i][0] === 'sp') { W.ph = 'ask'; W.typed = W.ws[W.steps[W.i][1]].w; app.wkCheck(); app.wkNext(); } else app.wkNext(); } if (ph) { W.ph = ph; render(); } }, [kind, ph]);
    await ask(pg, 'u2'); const first = await see(), all = await pg.evaluate(() => conceptAnim(SB_TRAIL_WALK.stop('u2').ch).scenes.map((s) => s.cap));
    ok(all.length === 5 && first.sc === 5 && first.kind === 'sc' && !first.skip && !first.btn, `the first visit: ${first.sc} scenes among the words, nothing to skip`);
    /* in the middle of a word, by touch: the lesson, all of it, and back to the same screen */
    await goTo('bu', 'look'); await tap(pg, '.wk-next'); await until(pg, () => active().walk.ph === 'do'); await pg.evaluate(() => { const W = active().walk, P = SB_WALK.pieces(W.ws[W.steps[W.i][1]]); app.wkPut(P.t.indexOf(P.p[0])); });
    const was = await see(); await tap(pg, '.sbs-fbar .wk-les'); const caps = []; let s = await see(), before = JSON.stringify(await pg.evaluate(() => active().walk.steps)), back = '', fit = [];
    for (let k = 0; k < 8 && s.les >= 0; k++) { caps.push(s.cap); back = s.go; const f = await pg.evaluate(fitCheck); if (f.bad.length) fit.push(...f.bad.slice(0, 2)); await tap(pg, '.wk-next'); await until(pg, (l) => (active().walk.les == null ? -1 : active().walk.les) !== l, s.les, 3000); s = await see(); }
    ok(was.btn === 'Lesson' && was.size >= 44 && was.put === 1 && caps.join('|') === all.join('|') && /back to my words/i.test(back) && !fit.length, `"${was.btn}" in the bar plays all ${caps.length} scenes of this stop's lesson, from the first (the last button: "${back}")` + (fit.length ? ': ' + fit.join('; ') : ''));
    ok(s.les === -1 && ['i', 'ph', 'put', 'res', 'coins', 'n', 'html'].every((k) => s[k] === was[k]) && before === JSON.stringify(await pg.evaluate(() => active().walk.steps)), `and comes back to the very same screen, one piece in, nothing written (step ${was.i} → ${s.i}, ${was.ph} → ${s.ph})`);
    await tap(pg, '.sbs-fbar .wk-les'); await until(pg, () => active().walk.les === 0); await tap(pg, '.wk-next'); await until(pg, () => active().walk.les === 1); const mid = await see(); await tap(pg, '.sbs-fbar .wk-les'); await until(pg, () => active().walk.les == null); const out = await see();
    ok(/my words/i.test(mid.btn) && out.html === was.html, `part of it is enough: "${mid.btn}" goes back at any scene`);
    /* a right answer that is about to move on */
    await pg.evaluate(() => { const W = active().walk, P = SB_WALK.pieces(W.ws[W.steps[W.i][1]]); let g = 0; while (W.ph === 'do' && g++ < 9) { const free = [...document.querySelectorAll('.wk-tile')]; app.wkPut(P.t.findIndex((t, i) => t === P.p[W.put] && !free[i].disabled)); } }); const right = await see(); await pg.evaluate(() => app.wkLes()); const no = await see();
    ok(right.ph === 'right' && !right.btn && no.les === -1, 'it is away while a right answer moves on'); await moved(pg, right, 5000);
    /* while a word is typed, and for the word the button itself says */
    await goTo('sp'); const ty = await see(); await pg.evaluate(() => app.wkLes()); const ty2 = await see(), bar = await pg.evaluate(() => document.querySelector('.sbs-fbar').innerText.trim());
    ok(ty.ph === 'ask' && !ty.btn && ty2.les === -1 && !bar, 'and while a word is typed: no button, no word of it on the page');
    const wd = await pg.evaluate(() => { const W = active().walk, i = W.steps.findIndex((s) => s[0] === 'ga'), k = W.steps[i][1], o = W.ws[k], at = W.i; W.i = i; W.ph = 'ask'; W.ws[k] = { w: 'lesson', d: 'a time when you are taught', s: '', p: '', h: '', g: SB_WALK.gap('lesson', '') }; render(); const t = document.querySelector('.sbs').innerText; W.ws[k] = o; W.i = at; render(); return /lesson/i.test(t); });
    ok(!wd, 'nor on the screen that asks for "lesson"');
    /* the X out of a lesson keeps the place */
    await goTo('bu', 'look'); const p0 = await see(); await tap(pg, '.sbs-fbar .wk-les'); await until(pg, () => active().walk.les === 0); await tap(pg, '.sbs-x'); await until(pg, () => state.nav === 'simple', null, 8000); await pg.evaluate(() => { state.wkAsk = 'u2'; set({ nav: 'walk' }); }); await until(pg, () => !!document.querySelector('.wk-card')); const p1 = await see();
    ok(p1.les === -1 && p1.i === p0.i && p1.kind === 'bu', 'the X out of a lesson keeps the place in the words');
    /* the end of the walk */
    await rush(pg, 0); const fin = await pg.evaluate(() => ({ t: document.querySelector('.wk-fin').innerText, b: (document.querySelector('.wk-fin [data-act="wkLes"]') || {}).innerText || '', c: active().coins })); await tap(pg, '.wk-fin [data-act="wkLes"]'); s = await see(); const f0 = s.cap; for (let k = 0; k < 8 && s.les >= 0; k++) { back = s.go; await tap(pg, '.wk-next'); await until(pg, (l) => (active().walk.les == null ? -1 : active().walk.les) !== l, s.les, 3000); s = await see(); }
    const fin2 = await pg.evaluate(() => ({ t: (document.querySelector('.wk-fin') || {}).innerText || '', c: active().coins })); ok(/the lesson again/i.test(fin.b) && f0 === all[0] && /^done$/i.test(back) && fin2.t === fin.t && fin2.c === fin.c, `the end of the walk has "${fin.b.trim()}" too, and "${back}" goes back to it`);
    /* back on the road: the stop says it, and one tap is the lesson with the next ten */
    const ten = await pg.evaluate(() => active().walk.ws.map((w) => w.w).join()); await pg.evaluate(() => app.simpleTab('learn')); await pg.waitForSelector('.sbs-row .walked');
    const road = await pg.evaluate(() => [...document.querySelectorAll('.sbs-row')].map((e) => ({ k: e.dataset.k, w: !!e.querySelector('.walked'), chk: !!e.querySelector('.chk'), t: e.innerText, a: e.getAttribute('aria-label') || '' }))), W0 = road.filter((x) => x.w && !x.chk);
    ok(W0.length === 2 && W0.every((x) => /Lesson again/.test(x.t) && /lesson again/i.test(x.a)) && !road.some((x) => !W0.includes(x) && /Lesson again/.test(x.t)), `on the road the ${W0.length} walked stops say "Lesson again", and no other does`);
    await tap(pg, `.sbs-row[data-k="${W0[1].k}"]`); await until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card'), null, 20000); const again = await see(), ten2 = await pg.evaluate(() => active().walk.ws.map((w) => w.w).join());
    ok(again.kind === 'sc' && again.cap === all[0] && again.sc === 5 && again.skip && ten2 !== ten, 'a tap there is its lesson again, all five scenes, with the next ten words');
    await tap(pg, '[data-act="wkSkip"]'); await until(pg, () => active().walk.i === 1); const sk = await see(); ok(sk.kind !== 'sc' && sk.sc === 1, `or "Skip to the words" (${sk.sc - 1} scenes left)`); await ctx.close();
    /* by keyboard */
    const K = await open([KID(2)], { w: 1280, h: 800 }); await until(K.pg, () => !!document.querySelector('.sbs-page'), null, 20000); await ask(K.pg, 'u2'); await K.pg.keyboard.press('Enter'); await until(K.pg, () => active().walk.i === 1); const k0 = await K.pg.evaluate(() => document.querySelector('.wk-card').innerText); await K.pg.focus('.sbs-fbar .wk-les'); await K.pg.keyboard.press('Enter'); const kin = await until(K.pg, () => active().walk.les === 0, null, 3000);
    for (let k = 0; k < 5; k++) { await K.pg.keyboard.press('Enter'); await K.pg.waitForTimeout(60); } const k1 = await K.pg.evaluate(() => [active().walk.les == null, active().walk.i, document.querySelector('.wk-card').innerText]); ok(kin && k1[0] && k1[1] === 1 && k1[2] === k0, 'by keyboard: Enter on Lesson, Enter through its five scenes, and the same word again'); await K.ctx.close();
    /* the bar on the smallest phone at Large text, and the road's names there */
    const N = await open([KID(2)], { w: 320, h: 640, m: 1 }, { size: 'large' }); await until(N.pg, () => !!document.querySelector('.sbs-page'), null, 20000); await ask(N.pg, 'u2'); await N.pg.evaluate(() => { app.wkNext(); }); await N.pg.waitForTimeout(100);
    const nb = await N.pg.evaluate(() => { const B = (s) => document.querySelector('.sbs-fbar ' + s).getBoundingClientRect(), x = B('.sbs-x'), c = B('.wk-comb'), l = B('.wk-les'); return { l: [l.width, l.height, l.right], c: c.width, apart: x.right <= c.left + 1 && c.right <= l.left + 1, vw: innerWidth }; }); ok(nb.l[0] >= 44 && nb.l[1] >= 44 && nb.l[2] <= nb.vw && nb.apart && nb.c > 80, `on a 320px phone at Large text the close button, the comb and the lesson stand side by side (${nb.l.map(Math.round).join(' ')}, comb ${Math.round(nb.c)}px)`);
    await N.ctx.close(); }

  /* ================= 7. a checkpoint ================= */
  if (part('chk')) { const { ctx, pg } = await open([KID(4)], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000); await pg.evaluate(() => app.simpleTab('learn')); await pg.waitForSelector('.sbs-now .sbs-go');
    const nm = await pg.evaluate(() => document.querySelector('.sbs-now b').textContent); await tap(pg, '.sbs-now .sbs-go'); await until(pg, () => !!document.querySelector('.tq .tq-card'), null, 60000);
    const fits = []; let leak = []; const q = () => pg.evaluate(() => { const q = state.tq, it = q.over ? null : q.items[q.i]; return { over: q.over, i: q.i, ty: it && it.ty, w: it && it.w, ans: it && it.ans, p: q.picked, x: document.querySelectorAll('.sbs-x').length, quit: [...document.querySelectorAll('.tq-quit')].filter((e) => e.getClientRects().length).length }; });
    const q0 = await q(); ok(/Checkpoint/.test(nm) && q0.x === 1 && !q0.quit, 'a checkpoint is the Atlas\'s own quiz in the same frame: one close button, no second Quit');
    let s, guard = 0, missed = 0; while (!(s = await q()).over && guard++ < 60) { const f = await pg.evaluate(fitCheck); if (f.bad.length) fits.push(`${s.ty} ${s.p}: ${f.bad.slice(0, 2).join('; ')}`);
      if (s.p != null) { await tap(pg, '[data-act="tqNext"]'); await pg.waitForTimeout(80); continue; }
      if (s.ty === 'spell') { leak.push(...await pg.evaluate(LEAK, s.w)); await pg.fill('.tq-in', missed ? s.w : 'zz'); missed = 1; await tap(pg, '[data-act="tqSpell"]'); } else await tap(pg, `.tq-opt[data-arg="${s.ans}"]`); await pg.waitForTimeout(120); }
    { const f = await pg.evaluate(fitCheck); if (f.bad.length) fits.push('over: ' + f.bad.slice(0, 2).join('; ')); }
    ok(!fits.length, 'its screens fit ' + fits.slice(0, 4).join(' | ')); ok(!leak.length, 'and leak nothing ' + leak.slice(0, 3).join('; '));
    await tap(pg, '.tq-go'); await until(pg, () => state.nav === 'simple', null, 8000); await pg.waitForTimeout(200); const aft = await pg.evaluate(() => [state.nav + '/' + state.sTab, (document.querySelector('.sbs-now b') || {}).textContent || '']); ok(aft[0] === 'simple/learn' && aft[1] && aft[1] !== nm, `passed, it goes back to the road, one cell on (${aft[1]})`); await ctx.close();
    const F = await open([KID(4)], { w: 1280, h: 800 }, { full: true }); await F.pg.evaluate(() => new Promise((r) => SB_LAZY.need('atlas', r))); await F.pg.evaluate(() => { const n = SB_TRAIL_NEXT(); app[n.go](n.arg); }); await until(F.pg, () => !!document.querySelector('.tq'), null, 30000);
    ok(await F.pg.evaluate(() => { const b = document.querySelector('.tq-quit'); return !document.querySelector('.sbs') && !!b && b.getClientRects().length > 0 && b.dataset.act === 'trailBack' && getComputedStyle(document.querySelector('.tq-keys')).display !== 'none'; }), 'the full app\'s own quiz keeps its Quit, its counter and its keys line'); await F.ctx.close(); }

  /* ================= 8. text fits ================= */
  if (part('fit')) { const bad = []; let n = 0; const P = { w: 360, h: 740, m: 1 }, Q = { w: 390, h: 844, m: 1 };
    for (const [vp, o] of [[P, {}], [P, { mode: 'dusk' }], [Q, {}], [Q, { mode: 'dusk' }], [{ w: 768, h: 1024, m: 1 }, {}], [{ w: 1280, h: 800 }, {}], [{ w: 1280, h: 800 }, { mode: 'dusk' }], [P, { size: 'large' }], [Q, { size: 'large', mode: 'dusk' }], [P, { font: 'easy' }], [P, { font: 'easy', size: 'large' }]]) {
      const tag = vp.w + (o.mode ? ' dusk' : '') + (o.size ? ' large' : '') + (o.font ? ' easy' : ''), { ctx, pg } = await open([KID(2, { name: 'Maximiliana' })], vp, o); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000); await pg.evaluate(() => { state.devUnlock = true; state.sound = false; });
      const look = async (what) => { await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const f = await pg.evaluate(fitCheck), t = await pg.evaluate(fontCheck); n++; if (f.bad.length) bad.push(`${tag} · ${what}: ${f.bad.slice(0, 3).join('; ')}`); const sm = t.small; if (sm.length) bad.push(`${tag} · ${what}: under 13px ${sm.slice(0, 3).join(', ')}`); };
      for (const u of ['u3', 'u39', 'u93']) { await ask(pg, u); await pg.addStyleTag({ content: '#sb-bug,.sb-bugtab,[data-act="bugOpen"]{display:none!important}' });
        /* the longest word of each kind of step, in each of its states; every scene */
        const L = await pg.evaluate(() => { const W = active().walk, by = {}; W.steps.forEach((s, i) => { if (s[0] === 'sc') { by['sc' + s[1]] = i; return; } const len = s[0] === 'he' ? s[2].join('').length : W.ws[s[1]].w.length; if (!by[s[0]] || len > by[s[0]][1]) by[s[0]] = [i, len]; }); return Object.entries(by).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]); });
        const PH = { bu: ['look', 'do', 'right'], ga: ['ask', 'got', 'miss'], he: ['ask', 'miss'], sp: ['ask', 'right', 'miss'] };
        for (const [k, i] of L) for (const ph of PH[k] || ['ask']) { await pg.evaluate(([i, ph]) => { const W = active().walk, s = W.steps[i], w = s[0] === 'sc' ? null : W.ws[s[1]]; W.i = i; W.ph = ph; W.err = 0; W.put = ph === 'right' && s[0] === 'bu' ? SB_WALK.pieces(w).p.length : ph === 'do' ? 1 : 0; W.typed = ph === 'ask' && s[0] === 'sp' ? w.w : ''; W.last = 'zz'; W.pick = ph === 'miss' ? (s[0] === 'ga' ? w.g.o.findIndex((x) => x !== w.g.g) : s[0] === 'he' ? s[2].findIndex((x) => x !== w.w) : 0) : null; render(); }, [i, ph]); await look(`${u} ${k}/${ph}`); }
        for (const wrong of [0, 9]) { await pg.evaluate((wrong) => { const W = active().walk; W.i = W.steps.length; W.done = 1; W.ph = 'done'; W.coins = 10; W.res = W.ws.map((w, i) => ({ w: w.w, ok: i < wrong ? 0 : 1 })); W.got = W.ws.map((w, i) => i); W.out = { p: 1, open: !wrong, first: true, coins: 5 }; render(); }, wrong); await look(`${u} the end, ${wrong} missed`); } }
      await ctx.close(); }
    ok(!bad.length, `text fits on ${n} screens of the walk (360 · 390 · 768 · 1280, light and dusk, Large text, the easy font)` + (bad.length ? '\n         ' + bad.slice(0, 14).join('\n         ') + (bad.length > 14 ? `\n         … ${bad.length - 14} more` : '') : '')); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  if (ONLY) { console.log(`\nPARTIAL RUN (${ONLY}): ${fails} failed`); process.exit(fails ? 1 : 2); }
  console.log(fails ? `\n${fails} FAILED` : '\nThe walk: in with one tap, one thing a screen, honest scoring, and the next stop one tap on'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
