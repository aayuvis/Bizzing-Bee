/* REVIEW IN BEE SIMPLE, AND THE SEARCH (app3-simple.js sbsReview, sbsFind; app3-simcoach.js; the `~due`, `~check` and `~trap-` lists of
   app3-walk.js; 23 Dec 2026).

   Owner: "search … an advanced coach but that is a separate pill in revise". Driven for real, over http:
     REVISE — one tap is inside the words (no list of words to open first): exactly the words Home says are due, ten at most; a
       word right leaves the pile, a miss HOLDS and stays in it for tomorrow; left half way it says Carry on and opens where
       it stood; the X and the end both come back to Review; a child's own lists and the stop's walk are untouched;
     QUICK CHECK — only words spelled right before whose gap is over, never one that is due; typed, with nothing shown first;
       a right answer opens the word's next gap;
     COACH — its own pill: the pattern that catches this child most, first; their own miss beside the right spelling; the
       trick; the other patterns a tap away; "Beat it" is a walk of words with that pattern and the way back is the
       Coach; the lesson that teaches it opens; the tip turns; a child who has missed nothing gets a kind word and
       no empty boxes; the pill, like every control, is 44px;
     NEVER A LEAK — in a revision and in a check the word asked is nowhere on the page, in no text and no attribute;
     SEARCH — on all five tabs; two letters bring words, games, stops and lessons; a word, a place and "every match" open by
       a tap; ↓ and Enter do it by keyboard; the X goes back to the tab; it draws while the words are still arriving, and
       it draws ONCE (it redrew itself for ever when it was first written);
     TEXT FITS — both pills, the Coach's empty state, the search: 360 · 390 · 1280, light and dusk, Large text, the easy font.
   Proved by breaking (each one line in a scratch root, SB_ROOT; every one failed): revise — three words only, the old list of words
     opened first; check — the words shown first, the due ones counted too; coach — not the top pattern, "Beat it" from trapWords (rev, art,
     cap), the tip stuck, the way back to the wrong pill; search — the bare lazyNeed (it redrew for ever), the places never asked for;
     fit — the Coach's block free to wrap, its words left out of SBS_FIT.
   Run: node tests/simple-review.cjs   (ONLY=revise|check|coach|search|fit runs one part, for a proof; it never exits 0) */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const { EASY, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), ONLY = process.env.ONLY || '';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const D = 864e5, NOW = Date.now();
const MISS = [['rhythm', 'rythm'], ['separate', 'seperate'], ['necessary', 'neccessary'], ['island', 'iland'], ['friend', 'freind'], ['beautiful', 'beutiful'], ['photograph', 'fotograph']];
const KID = (extra) => Object.assign({ name: 'Ahana', age: 10, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: MISS.map(([w, m], i) => ({ w, m, ts: NOW - (2 + i) * D, n: i < 2 ? 3 : 1 })) }, extra || {});
const LEAK = (w) => { const hit = [], re = new RegExp("(^|[^a-z'])" + w + "([^a-z']|$)", 'i'), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && re.test(n.nodeValue)) hit.push('text "' + n.nodeValue.trim().slice(0, 40) + '"'); continue; }
    if (/^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) continue; for (const a of n.attributes) if (!/^(style|class|d|points|type|role|loading|viewbox|fill|stroke.*)$/i.test(a.name) && re.test(a.value)) hit.push(a.name + '="' + a.value.slice(0, 40) + '"'); }
  return hit; };
const AT = () => { const W = active().dwalk, s = W && !W.done && W.steps[W.i]; return W ? { i: W.i, k: s ? s[0] : 'fin', w: s ? W.ws[s[1]].w : '', ph: W.ph, res: W.res.length, done: !!W.done, list: W.list } : null; };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (kids, vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m });
    await ctx.addInitScript(([ks, o]) => { try { if (localStorage.getItem('t_seed')) return;
      localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.size || 'normal', af: o.font || 'std', activeIdx: 0, children: ks }));
      localStorage.setItem('sb_simple', '1'); localStorage.setItem('t_seed', '1'); } catch (e) {} }, [kids, o]);
    if (o.hold) await ctx.route(/words-data\.js/, () => {});
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL + (o.hash || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs-page'), null, 25000);
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (o.font === 'easy' ? EASY : '') });
    return { ctx, pg }; };
  const PH = { w: 390, h: 844, m: 1 }, DK = { w: 1280, h: 800 }, part = (p) => !ONLY || ONLY === p, at = (pg) => pg.evaluate(AT);
  /* a file landing redraws the page, and the button found is then not the button there: look again */
  const press = async (pg, sel) => { let r = null, touch = false; for (let n = 0; n < 20 && !r; n++) { await pg.waitForSelector(sel, { timeout: 8000 }); touch = await pg.evaluate((s) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center' }); return navigator.maxTouchPoints > 0; }, sel); r = await pg.locator(sel).first().boundingBox({ timeout: 2000 }).catch(() => null); if (!r) await pg.waitForTimeout(100); }
    if (!r) throw new Error('nothing to press: ' + sel); const x = r.x + r.width / 2, y = r.y + r.height / 2; if (touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); };
  const inWalk = (pg) => until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card') && !!active().dwalk, null, 30000);
  const review = async (pg) => { await pg.evaluate(() => app.simpleTab('review')); await until(pg, () => !!document.querySelector('.sbs-pills'), null, 8000); };
  /* one step answered through the app's own actions; `bad(word)` misses its first try */
  const step = (pg, bad) => pg.evaluate((bad) => { const W = active().dwalk, s = W.steps[W.i], w = W.ws[s[1]]; if (['look', 'miss', 'got', 'right'].includes(W.ph)) { app.wkNext(); return; }
    if (s[0] === 'bu') { const P = SB_WALK.pieces(w), used = [...document.querySelectorAll('.wk-tile')].map((e) => e.disabled); app.wkPut(P.t.findIndex((t, i) => t === P.p[W.put] && !used[i])); return; }
    if (s[0] === 'ga') { app.wkPick(w.g.o.indexOf(w.g.g)); return; } if (s[0] === 'he') { app.wkPick(s[2].indexOf(w.w)); return; }
    app.wkType(s[0] === 'sp' && bad.includes(w.w) ? 'qqq' : w.w); app.wkCheck(); }, bad || []);
  const rush = async (pg, bad, leaks) => { let s, n = 0; while (!(s = await at(pg)).done && n++ < 260) { if (leaks && (s.k === 'sp' || s.k === 'ga') && !['look', 'miss', 'got', 'right'].includes(s.ph)) { const h = await pg.evaluate(LEAK, s.w); if (h.length) leaks.push(`${s.w} (${s.k}): ${h[0]}`); } await step(pg, bad); } return at(pg); };

  /* ================= 1. Revise ================= */
  if (part('revise')) for (const vp of [PH, DK]) { const tag = vp.m ? 'phone' : 'desk', { ctx, pg } = await open([KID()], vp); await review(pg);
    const R = await pg.evaluate(() => ({ p: [...document.querySelectorAll('.sbs-pill')].map((e) => e.innerText.trim() + ':' + e.getAttribute('aria-pressed')).join(' '), h: Math.min(...[...document.querySelectorAll('.sbs-pill,.sbs-seek')].map((e) => e.getBoundingClientRect().height)), go: [...document.querySelectorAll('.sbs-page .sbs-go')].map((e) => e.innerText.trim()).join(), due: homeDueWords(active()).length }));
    ok(R.p === 'Revise:true Coach:false' && R.h >= 44 && R.go === 'Revise' && R.due === 7, `${tag}: two pills, one honey button, ${R.due} due (${R.p})`);
    await press(pg, '.sbs-page .sbs-go'); await inWalk(pg); const s = await pg.evaluate(() => { const W = active().dwalk; return { ws: W.ws.map((w) => nkey(w.w)).sort().join(), due: homeDueWords(active()).slice().sort().join(), list: W.list, tabs: document.querySelectorAll('.sbs-tab').length, own: !!active().lwalk, stop: !!active().walk }; });
    ok(s.ws === s.due && s.list === '~due' && !s.tabs && !s.own && !s.stop, `${tag}: one tap is inside the walk of exactly those words; no other walk is touched`);
    const leaks = []; for (let i = 0; i < 9; i++) await step(pg); const half = await at(pg); await pg.click('.sbs-x'); await until(pg, () => state.nav === 'simple', null, 6000);
    ok(await pg.evaluate(() => state.sTab === 'review' && /Carry on/.test(document.querySelector('.sbs-page .sbs-go').innerText)), `${tag}: the X comes back to Review, which offers to carry on`); await press(pg, '.sbs-page .sbs-go'); await inWalk(pg); ok((await at(pg)).i === half.i, `${tag}: where it stood (step ${half.i + 1})`);
    const e = await rush(pg, ['island'], leaks); const F = await pg.evaluate(() => ({ due: homeDueWords(active()), missed: active().missed.map((m) => m.w), txt: document.querySelector('.wk-fin').innerText.replace(/\s+/g, ' '), list: Object.keys(active().lists || {}).join() }));
    ok(e.done && !F.due.length && F.missed.includes('island') && F.missed.length === 1 && /Back tomorrow/.test(F.txt) && F.list === 'journey', `${tag}: the words spelled right leave the pile; the one missed (${F.missed}) is back tomorrow, and the end says so`);
    ok(!leaks.length, `${tag}: the word asked is nowhere on the page` + (leaks.length ? ': ' + leaks.slice(0, 3).join(' | ') : ''));
    await press(pg, '.wk-fin .wk-next'); await until(pg, () => state.nav === 'simple', null, 6000); ok(await pg.evaluate(() => state.sTab === 'review' && document.querySelector('.sbs-num').textContent === '0' && !document.querySelector('.sbs-page .sbs-go')), `${tag}: back on Review, nothing left to do today`); await ctx.close(); }

  /* ================= 2. the quick check ================= */
  if (part('check')) { const { ctx, pg } = await open([KID()], PH);
    /* the record's own shape is the app's: written by its own function with the day turned back */
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need('words1', r)));
    const real = await pg.evaluate(() => { const c = active(), was = Date.now; c.mast = {}; const spell = (w, ago) => { Date.now = () => was() - ago * 864e5; try { markMastered(w); } finally { Date.now = was; } }; for (const w of ['garden', 'window', 'silver', 'island']) spell(w, 9); spell('planet', 0); const d = mastDay(); app.simpleTab('review');
      return { due: Object.keys(c.mast).filter((k) => mastIsDue(c.mast[k], d)).sort().join(), n: (document.querySelector('[data-act="simpleCheck"]') || document.body).closest('.sbs-block,body').querySelector('.sbs-num').textContent, rec: JSON.stringify(c.mast.garden) }; });
    ok(real.due === 'garden,island,silver,window' && real.n === '3', `ready for a check: spelled right nine days ago (${real.due}), today's not, and island is due to revise so it is not counted twice (${real.n})`);
    await press(pg, '[data-act="simpleCheck"]'); await inWalk(pg); const W = await pg.evaluate(() => { const W = active().dwalk; return { ws: W.ws.map((w) => w.w).sort().join(), k: W.steps.map((s) => s[0]).join('') }; }); ok(W.ws === 'garden,silver,window' && W.k === 'spspsp', `the check asks those words, typed, nothing shown first (${W.ws})`);
    const leaks = [], e = await rush(pg, ['silver'], leaks); const A = await pg.evaluate(() => { const c = active(), d = mastDay(); return { due: Object.keys(c.mast).filter((k) => mastIsDue(c.mast[k], d)).sort().join(), missed: c.missed.map((m) => m.w).includes('silver') }; });
    ok(e.done && !leaks.length && !/garden|window/.test(A.due) && A.missed, `a right answer opens the word's next gap, a miss goes to Revise, and nothing leaked (still ready: ${A.due || 'none'}) ${leaks.slice(0, 2).join(' | ')}`); await ctx.close(); }

  /* ================= 3. the Coach ================= */
  if (part('coach')) { for (const vp of [PH, DK]) { const tag = vp.m ? 'phone' : 'desk', { ctx, pg } = await open([KID()], vp); await review(pg); await press(pg, '.sbs-pill[data-arg="coach"]'); await until(pg, () => !!document.querySelector('.sc-top .sbs-go'), null, 20000); await until(pg, () => !!document.querySelector('[data-act="openConcept"]'), null, 15000);
    const C = await pg.evaluate(() => { const T = missTraps(), top = T[0], eg = SB_COACH_KIT.example(top.k); return { name: document.querySelector('.sc-name').textContent, want: SB_COACH_RULES[top.k].label, ok: (document.querySelector('.sc-word.ok span') || {}).textContent, no: (document.querySelector('.sc-word.no span') || {}).textContent, eg: eg && [eg.w, eg.m], pats: document.querySelectorAll('.sc-pat').length, all: T.filter((t) => SB_COACH_RULES[t.k]).length, go: [...document.querySelectorAll('.sbs-page .sbs-go')].map((e) => e.innerText).join(), trick: document.querySelector('.sc-trick').innerText.includes(SB_COACH_RULES[top.k].rule.slice(0, 30)), small: [...document.querySelectorAll('.sbs-page button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44; }).length }; });
    ok(C.name === C.want && C.trick && C.go === 'Beat it' && C.pats === C.all && !C.small, `${tag}: the Coach opens on the pattern that catches this child most (${C.name}), the trick, one honey button, ${C.pats} patterns`);
    ok(C.eg && (C.ok || '').replace(/\u00a0/g, '') === C.eg[0].toLowerCase() && (C.no || '').replace(/\u00a0/g, '') === C.eg[1].toLowerCase(), `${tag}: with their own miss beside it: ${C.ok} and ${C.no}`);
    await press(pg, '.sc-pat[aria-pressed="false"]'); const P = await pg.evaluate(() => ({ on: document.querySelector('.sc-pat.on').dataset.arg, name: document.querySelector('.sc-name').textContent, want: SB_COACH_RULES[state.scTrap].label })); ok(P.name === P.want && P.name !== C.name, `${tag}: another pattern by a tap (${P.name})`);
    const tip = () => pg.evaluate(() => document.querySelector('.sc-tip b').textContent), t0 = await tip(); await press(pg, '[data-act="scTip"]'); ok(await tip() !== t0, `${tag}: the tip turns`);
    await press(pg, '.sc-top .sbs-go'); await inWalk(pg); const W = await pg.evaluate(() => ({ list: active().dwalk.list, ws: active().dwalk.ws.map((w) => nkey(w.w)), of: active().dwalk.ws.filter((w) => trapHit(state.scTrap)(wordIndex()[nkey(w.w)] || w)).map((w) => nkey(w.w)), easy: active().dwalk.ws.filter((w) => w.w.length < 5 && !active().missed.some((m) => m.w === w.w)).map((w) => w.w), t: active().dwalk.title })); ok(W.list === '~trap-' + P.on && W.ws.length === 10 && W.ws.every((w) => W.of.includes(w)) && !W.easy.length && W.t === P.want, `${tag}: "Beat it" walks ${W.ws.length} words with it (${W.ws.slice(0, 4).join(', ')} …)`);
    await pg.click('.sbs-x'); ok(await until(pg, () => state.nav === 'simple' && !!document.querySelector('.sc-top'), null, 6000), `${tag}: and the way back is the Coach`);
    await press(pg, '[data-act="openConcept"]'); await until(pg, () => state.nav !== 'simple', null, 8000); ok(await pg.evaluate(() => !!document.querySelector('.sbs-focus .sbs-x')), `${tag}: the lesson opens in the same frame`); await ctx.close(); }
    const { ctx, pg } = await open([KID({ missed: [] })], PH); await review(pg); await pg.evaluate(() => app.simpleRev('coach')); await until(pg, () => !!document.querySelector('.sc-bee'), null, 20000); const E = await pg.evaluate(() => ({ t: document.querySelector('.sbs-page').innerText, top: !!document.querySelector('.sc-top,.sc-pats,.sc-words') })); ok(/Nothing keeps catching you/.test(E.t) && !E.top && !/undefined|NaN|null/.test(E.t), 'nothing missed: a kind word and no empty boxes'); await ctx.close(); }

  /* ================= 4. the search ================= */
  if (part('search')) { const { ctx, pg } = await open([KID()], PH); const n = []; for (const t of ['today', 'learn', 'review', 'explore', 'me']) n.push(await pg.evaluate((t) => { app.simpleTab(t); const e = [...document.querySelectorAll('[data-act="simpleFind"]')].filter((e) => e.getClientRects().length); const r = e[0] && e[0].getBoundingClientRect(); return e.length === 1 && r.width >= 44 && r.height >= 44 && r.top < 200; }, t)); ok(n.every(Boolean), 'the search stands at the top of all five tabs');
    await pg.evaluate(() => app.simpleTab('explore')); await press(pg, '[data-act="simpleFind"]'); await until(pg, () => document.activeElement && document.activeElement.matches('.sbs-fbox input'), null, 6000);
    const draws = await pg.evaluate(async () => { await new Promise((r) => SB_LAZY.need('words1', r)); await new Promise((r) => setTimeout(r, 400)); const el = document.querySelector('.sbs-page'); el.dataset.mark = '1'; let n = 0; const o = new MutationObserver((m) => { n += m.length; }); o.observe(document.getElementById('root'), { childList: true, subtree: true }); await new Promise((r) => setTimeout(r, 700)); o.disconnect(); return n; }); ok(draws < 3, `it draws once and rests (${draws} changes in 0.7 s)`);
    await pg.keyboard.type('mead', { delay: 40 }); await until(pg, () => document.querySelectorAll('.sbs-hit').length > 2 && !!document.querySelector('.sbs-hit[data-act="hqPlace"]'), null, 8000); const H = await pg.evaluate(() => ({ rows: [...document.querySelectorAll('.sbs-hit')].map((e) => e.innerText.split('\n')[0]), act: [...new Set([...document.querySelectorAll('.sbs-hit')].map((e) => e.dataset.act))].sort().join(), val: document.querySelector('.sbs-fbox input').value, foc: document.activeElement.matches('.sbs-fbox input') }));
    ok(H.val === 'mead' && H.foc && H.act === 'hqPick,hqPlace' && H.rows.some((r) => /^meadow$/i.test(r)), `typing keeps its place and brings words and places (${H.rows.join(' · ')})`);
    await press(pg, '.sbs-hit[data-act="hqPick"][data-arg="meadow"]'); await until(pg, () => state.nav !== 'simple', null, 8000); await pg.waitForTimeout(300); ok(await pg.evaluate(() => /meadow/i.test(document.querySelector('.sbs-focus').innerText)), 'a word opens its page'); await pg.click('.sbs-x'); await until(pg, () => state.nav === 'simple', null, 6000); ok(await pg.evaluate(() => !document.querySelector('.sbs-fbox')), 'and its X leaves the search behind');
    await pg.evaluate(() => { app.simpleTab('me'); app.simpleFind(); app.hqType('honeycomb'); }); await press(pg, '.sbs-hit[data-act="hqPlace"]'); const g = await until(pg, () => [...document.querySelectorAll('.arcm-card')].some((e) => /Honeycomb/i.test(e.innerText) && e.getClientRects().length), null, 12000); if (g) await press(pg, '.arcm-x'); ok(g && await until(pg, () => !document.querySelector('.arcm-card'), null, 5000), 'a game opens from the search, and its own X closes it'); await pg.evaluate(() => { app.simpleBack(); app.simpleTab('me'); app.simpleFind(); app.hqType('medi'); });
    await press(pg, '[data-act="simpleAll"]'); await until(pg, () => state.nav !== 'simple', null, 8000); await pg.waitForTimeout(500); ok(await pg.evaluate(() => /medi/i.test(document.querySelector('.sbs-focus').innerText + [...document.querySelectorAll('.sbs-focus input')].map((e) => e.value).join())), '"See every match" keeps what was typed'); await pg.evaluate(() => { app.simpleBack(); app.simpleTab('learn'); app.simpleFind(); });
    await press(pg, '[data-act="simpleFind"][data-arg="close"]'); ok(await pg.evaluate(() => state.sTab === 'learn' && !document.querySelector('.sbs-fbox') && !!document.querySelector('.sbs-road,.sbs-row')), 'its X goes back to the tab it was opened from'); await ctx.close();
    const k = await open([KID()], DK); await k.pg.evaluate(() => app.simpleFind()); await until(k.pg, () => document.activeElement && document.activeElement.matches('.sbs-fbox input'), null, 6000); await k.pg.evaluate(() => new Promise((r) => SB_LAZY.need('words1', r))); await k.pg.keyboard.type('garde', { delay: 40 }); await until(k.pg, () => document.querySelectorAll('.sbs-hit').length > 0, null, 6000); await k.pg.keyboard.press('ArrowDown'); const one = await k.pg.evaluate(() => (document.querySelector('.sbs-hit.on b') || {}).textContent); await k.pg.keyboard.press('Enter'); await until(k.pg, () => state.nav !== 'simple', null, 8000);
    ok(one && await k.pg.evaluate(() => state.nav !== 'simple'), `by keyboard: ↓ marks "${one}", Enter opens it`); await k.ctx.close();
    /* nobody has touched this page, so no background loading has begun: the search itself must ask for the places */
    const f = await open([KID()], PH); await f.pg.evaluate(() => { app.simpleFind(); app.hqType('mead'); }); ok(await until(f.pg, () => [...document.querySelectorAll('.sbs-hit[data-act="hqPlace"] b')].some((e) => /Meadow/.test(e.textContent)), null, 20000), 'the first thing a child does can be to search for a place'); await f.ctx.close();
    const h = await open([KID()], PH, { hold: true }); await h.pg.evaluate(() => { app.simpleFind(); app.hqType('me'); }); await h.pg.waitForTimeout(500); ok(await h.pg.evaluate(() => !!document.querySelector('.sbs-fbox input') && state.sFind === true), 'it draws while the words are still on their way'); await h.ctx.close(); }

  /* ================= 5. text fits ================= */
  if (part('fit')) { const bad = []; let shots = 0; await Promise.all([[[360, 740, 1, 'light', 'large', 'easy'], [390, 844, 1, 'dusk']], [[360, 740, 1, 'dusk', 'large'], [1280, 800, 0, 'light'], [360, 740, 1, 'light']]].map(async (set) => { for (const [w, h, m, mode, size, font] of set) { const { ctx, pg } = await open([KID({ name: 'Maximiliana', missed: KID().missed.concat([{ w: 'incomprehensibilities', m: 'incomprehensabilities', ts: NOW - 4 * D, n: 5 }]) }), KID({ name: 'Zed', missed: [] })], { w, h, m }, { mode, size, font });
      const look = async (what) => { await pg.waitForTimeout(90); const f = await pg.evaluate(fitCheck); shots++; if (f.bad.length) bad.push(`${w} ${mode} ${size || ''} ${font || ''} · ${what}: ${f.bad.slice(0, 2).join('; ')}`); };
      await review(pg); await look('revise'); await pg.evaluate(() => app.simpleRev('coach')); await until(pg, () => !!document.querySelector('[data-act="openConcept"]'), null, 25000); for (const k of await pg.evaluate(() => [...document.querySelectorAll('.sc-pat')].map((e) => e.dataset.arg))) { await pg.evaluate((k) => app.scTrap(k), k); await look('coach ' + k); }
      for (let i = 0; i < 4; i++) { await pg.evaluate(() => app.scTip()); await look('tip ' + i); } await pg.evaluate(() => { const m = active().missed; active().missed = []; render(); active().missed = m; }); await look('coach empty'); await pg.evaluate(() => { app.simpleFind(); app.hqType('comprehen'); }); await look('search'); await ctx.close(); } }));
    ok(!bad.length, `text fits: ${shots} screens` + (bad.length ? '\n         ' + bad.slice(0, 6).join('\n         ') : '')); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close && srv.close();
  if (ONLY) { console.log(`\nPARTIAL RUN (${ONLY}): ${fails} failed`); process.exit(fails ? 1 : 2); }
  console.log(fails ? `\n${fails} FAILED` : '\nReview: straight into the words that slipped, a coach beside them, and a search that finds the rest'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
