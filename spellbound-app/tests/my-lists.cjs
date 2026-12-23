/* MY LISTS (app3-lists.js, app3-shared.js ownRead / ownSave, the list walk in app3-walk.js, 23 Dec 2026).

   Owner: "If I want to go on my own journey to create and practice a word list where do I do that?", then "Add the my list
   button on learn tab". A child's own list is made, KEPT, and practised; before this a pasted list was gone the next day.
   Driven for real, over http:
     THE DOOR — My lists stands beside "Learn", in sight as the tab opens and still there when the road is scrolled, 44px, one
       tap to the form (no list yet) or the shelf; Learn keeps its one honey button;
     READING A PASTE — a line each, commas, numbers, bullets, "word - meaning", a spreadsheet's columns, headings, capitals,
       phrases, curly quotes: 26 pastes, each to its exact words; a word a child here may not be asked is left out and NAMED;
       a name, a day and "come" stay; 200 words at most, and the form says so;
     THE SPELLING CHECK — a known slip offers the word one tap away; "their", "because", "didn't" and a name are never
       called a slip; the child's own word is kept either way;
     KEPT — saved by name, newest first, there on the next visit, renamed when a name is taken, changed without losing what was
       practised, removed only after a second tap, and nothing of it seen by another speller or put in the cloud's record;
     PRACTISED BY TOUCH — a whole walk of the list: new words first, each met before it is typed, a miss HOLDS and comes round
       again; a word Bee knows is scored as Today's ten scores one; a word Bee does not know leaves NO mark on the child's
       word record and pays once; the end offers the rest of the list, and the X goes back to My lists;
     NEVER A LEAK — while a word is asked for it is nowhere on the page, and a list made of the very words the screen prints
       (BAIT: check, spell, slowly, hear …) is walked with no leak: the labels step aside;
     BY KEYBOARD — made, saved and walked with no pointer;
     HALF WAY — a list walk and a stop's walk are two places kept apart; each is carried on where it stood;
     THE OTHER DOORS — the Word Gym's paste box keeps its list by name; "your own list" opens that box; the List Builder made
       from here comes back here, and prints no icon's name as text;
     TEXT FITS (tests/lib/fit.cjs) — the button, the form, its notes, the shelf, the open card, the question, the walk of a long
       word and of a phrase, the end; 360 · 390 · 768 · 1280, light and dusk, Large text, the easy font; one honey button.
   Proved by breaking (a scratch root of symlinks, ONE file replaced, SB_ROOT), each watched to fail its own check:
     door — the head not sticky · the button gone;   read — nothing left out · the rude list out · the names list out · headings
       kept as words · the everyday words out;   keep — a taken name used twice · removed on the first tap · the lists put in the
       cloud's record · the old unsaved list still the child's;   touch — an unknown word scored as Bee's · paid every time · the
       list walked in its own order · the asked word named as its own twin · a phrase cut into pieces;   bait — the labels never
       step aside · the last word's message left up;   keys — the box loses its place on a redraw;   half — one record for both
       walks · twins offered together · the half-way list not known;   doors — the icon's name as text · an unknown word with no
       fields · the Builder's X to the tab · the paste box's name dropped;   fit — a name broken across lines · a 60-letter word
       printed whole · the button at its full padding on the narrowest screen.
   Run: node tests/my-lists.cjs   (ONLY=door|read|keep|touch|bait|keys|half|doors|fit runs one part, for a proof; it never exits 0) */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const { EASY, fontCheck, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), ONLY = process.env.ONLY || '';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const KID = (extra) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey',
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 90 }, u3: { 1: 90 }, u4: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [] }, extra || {});
const LIST = (label, ws, extra) => Object.assign({ label, ws, own: 1, at: 1e12 }, extra || {});

/* every text and attribute that carries the asked word */
const LEAK = (w) => { const hit = [], re = new RegExp("(^|[^a-zà-ÿ'])" + w.replace(/[^a-zà-ÿ' -]/gi, '') + "([^a-zà-ÿ']|$)", 'i'), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (n.nodeType === 3) { if (!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && re.test(n.nodeValue)) hit.push('text "' + n.nodeValue.trim().slice(0, 40) + '"'); continue; }
    if (/^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) continue; for (const a of n.attributes) if (!/^(style|src|class|d|points|type|role|href|enterkeyhint|spellcheck|loading|decoding|viewbox|fill|stroke.*|id)$/i.test(a.name) && !/^(on|off|none|true|false)$/.test(a.value) && !(a.name.startsWith('data-') && !/^data-(arg|live-prompt)$/.test(a.name)) && re.test(a.value)) hit.push(a.name + '="' + a.value.slice(0, 40) + '"');
    if (n.tagName === 'INPUT' && re.test(n.value)) hit.push('value'); }
  return hit; };
const AT = () => { const W = active().lwalk, s = W && !W.done && W.steps[W.i]; return W ? { i: W.i, k: s ? s[0] : 'fin', wi: s ? s[1] : -1, w: s ? W.ws[s[1]].w : '', ph: W.ph, res: W.res.length, done: !!W.done, coins: active().coins } : null; };
const HONEY = () => [...document.querySelectorAll('.sbs .sbs-go')].filter((e) => e.getClientRects().length).length;

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (kids, vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m });
    await ctx.addInitScript(([ks, o]) => { try { if (localStorage.getItem('t_seed')) return; if (o.kept) { for (const x in o.kept) localStorage.setItem(x, o.kept[x]); return; }
      localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.size || 'normal', af: o.font || 'std', activeIdx: 0, children: ks }));
      if (!o.full) localStorage.setItem('sb_simple', '1'); localStorage.setItem('t_seed', '1'); } catch (e) {} }, [kids, o]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL + (o.hash || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('#root > div'), null, 20000);
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (o.font === 'easy' ? EASY : '') });
    return { ctx, pg }; };
  const lists = (pg, what) => until(pg, (w) => state.nav === 'mylists' && !!document.querySelector('[data-ml="' + w + '"]'), what || 'shelf', 20000);
  const words2 = (pg) => pg.evaluate(() => new Promise((r) => SB_LAZY.need('words2', r)));
  const at = (pg) => pg.evaluate(AT);
  const moved = (pg, s, ms) => until(pg, (s) => { const W = active().lwalk; return W.done || W.i !== s.i || W.ph !== s.ph; }, s, ms || 6000);
  const card = (pg) => until(pg, () => state.nav === 'walk' && !!document.querySelector('.wk-card'), null, 30000);
  /* a finger: the middle of the control, and the control is what it lands on */
  const missedTap = [];
  const tap = async (pg, sel) => { await pg.waitForSelector(sel, { timeout: 8000 });
    const [x, y] = await pg.evaluate((s) => { const e = document.querySelector(s); let r = e.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 90) { e.scrollIntoView({ block: 'center' }); r = e.getBoundingClientRect(); } return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
    const hit = await pg.evaluate(([s, x, y]) => { const e = document.elementFromPoint(x, y), t = document.querySelector(s); return !!e && !!t && (t === e || t.contains(e)); }, [sel, x, y]); if (!hit) missedTap.push(sel); await pg.touchscreen.tap(x, y); };
  /* one step of the list walk answered through the app's own actions; `bad(word)` says which first tries miss */
  const step = (pg, bad) => pg.evaluate((bad) => { const c = active(), W = c.lwalk, s = W.steps[W.i], w = W.ws[s[1]];
    if (['look', 'miss', 'got', 'right'].includes(W.ph)) { app.wkNext(); return; }
    if (s[0] === 'bu') { const P = SB_WALK.pieces(w), used = [...document.querySelectorAll('.wk-tile')].map((e) => e.disabled); app.wkPut(P.t.findIndex((t, i) => t === P.p[W.put] && !used[i])); return; }
    if (s[0] === 'ga') { app.wkPick(w.g.o.indexOf(w.g.g)); return; } if (s[0] === 'he') { app.wkPick(s[2].indexOf(w.w)); return; }
    app.wkType(s[0] === 'sp' && bad.includes(w.w) ? 'qqq' : w.w); app.wkCheck(); }, bad || []);
  const rush = async (pg, bad, each) => { let s, n = 0; while (!(s = await at(pg)).done && n++ < 300) { if (each) await each(s); await step(pg, bad); } return at(pg); };
  const part = (p) => !ONLY || ONLY === p;

  /* ================= 1. the button on Learn ================= */
  if (part('door')) for (const vp of [{ w: 390, h: 844, m: 1 }, { w: 1280, h: 800 }]) { const { ctx, pg } = await open([KID()], vp); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000);
    await pg.evaluate(() => app.simpleTab('learn')); await until(pg, () => !!document.querySelector('.sbs-now .sbs-go'), null, 20000); await pg.waitForTimeout(250);
    const see = () => pg.evaluate(() => { const e = [...document.querySelectorAll('.sbs-page button')].find((x) => x.textContent.trim() === 'My lists'); if (!e) return null; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2), n = document.querySelector('.sbs-now .sbs-go').getBoundingClientRect();
      return { in: r.top >= 0 && r.bottom < innerHeight && r.right <= innerWidth, w: Math.round(r.width), h: Math.round(r.height), hit: e === t || e.contains(t), now: n.top > 60 && n.bottom < innerHeight, y: Math.round(scrollY) }; });
    const a = await see(); await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(100); const z = await see(); await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(100); const t = await see();
    ok(a && a.in && a.hit && a.h >= 44 && a.now, `${vp.w}: "My lists" is in sight as Learn opens, ${a && a.w}×${a && a.h}, with the next stop in sight too`);
    ok(z && t && z.in && z.hit && t.in && t.hit && z.y !== t.y, `${vp.w}: and it stays while the road scrolls (${t && t.y} → ${z && z.y})`);
    ok(await pg.evaluate(HONEY) === 1, `${vp.w}: Learn still has one honey button`);
    if (vp.m) await tap(pg, '.sbs-hrow .sbs-btn'); else await pg.click('.sbs-hrow .sbs-btn'); await lists(pg, 'form');
    const f = await pg.evaluate(() => ({ h: document.querySelector('.ml h1').textContent, hash: location.hash, x: document.querySelectorAll('.sbs-x').length, go: document.querySelector('.ml .sbs-go').textContent, tabs: document.querySelectorAll('.sbs-tab').length }));
    ok(f.h === 'Make a list' && /mylists/.test(f.hash) && f.x === 1 && !f.tabs, `${vp.w}: one tap opens the form for a child with no list yet ("${f.h}", ${f.hash}, one X)`);
    await pg.click('.sbs-x'); await until(pg, () => state.nav === 'simple', null, 8000); ok(await pg.evaluate(() => state.sTab) === 'learn', `${vp.w}: the X goes back to Learn`); await ctx.close(); }

  /* ================= 2. what a paste becomes ================= */
  if (part('read')) { const { ctx, pg } = await open([KID()], { w: 390, h: 844, m: 1 }, { hash: '#/mylists' }); await lists(pg, 'form'); await words2(pg);
    const T = [['silhouette\nbouquet\nrhythm', 'silhouette|bouquet|rhythm'], ['cat, dog,, hen;rat', 'cat|dog|hen|rat'], ['cat dog hen', 'cat|dog|hen'], ['1. Cat\n2) dog\n(3) hen\n- cow\n• pig', 'cat|dog|hen|cow|pig'], ['1. cat 2. dog 3. hen', 'cat|dog|hen'], ['1) through 2) though 3) thought', 'through|though|thought'], ['a. cat\nb. dog\nc. hen', 'cat|dog|hen'],
      ['silhouette - an outline, dark\nbouquet: a bunch of flowers\nrhythm = beat', 'silhouette|bouquet|rhythm'], ['Week 3: cat, dog, hen', 'cat|dog|hen'], ['Week 1\ncat\ndog', 'cat|dog'], ['Spelling Words\ncat\ndog', 'cat|dog'], ['cat - dog - hen', 'cat|dog|hen'],
      ['1\tsilhouette\tan outline of a person seen dark\n2\tbouquet\ta bunch of flowers held', 'silhouette|bouquet'], ['cat\tdog\then\nrat\tbat\tmat', 'cat|dog|hen|rat|bat|mat'], ['CAT\nDOG\nICE CREAM', 'cat|dog|ice cream'], ['ice cream\nmother-in-law\ndon’t\ncafé', "ice cream|mother-in-law|don't|café"],
      ['The quick brown fox jumped', 'the|quick|brown|fox|jumped'], ['Paris\nLondon\nWednesday', 'Paris|London|Wednesday'], ['cat\ncat\nCat', 'cat'], ['word (n.)\n"quoted"\n*star*\n10 apples\n3rd', 'word|quoted|star|apples'], ['necessary/separate', 'necessary|separate'], ['<b>cat</b>', 'cat'], ['', ''], ['12 34', ''], ['colour \u200Bfavour', 'colour|favour'], ['cat.\ndog!', 'cat|dog']];
    const R = await pg.evaluate((T) => T.map(([t]) => { const r = ownRead(t, active()); return r.ws.join('|') + (r.no.length ? ' !' + r.no.join('|') : ''); }), T), bad = T.map(([t, w], i) => (R[i] === w ? '' : JSON.stringify(t) + ' → ' + R[i])).filter(Boolean);
    ok(!bad.length, `${T.length} ways to paste a list, each read to its exact words ${bad.slice(0, 3).join(' ; ')}`);
    const N = await pg.evaluate(() => { const c = active(), r = ownRead('cat, stupid, fuck, shit, sexy, wetback, retard, vodka, bitch, crap, gun fight, murder', c), k = ownRead('come, Anthony, Tracy, Thomas, abc, won, assassin, cocktail, peacock, scrap, Essex, Pakistan, class, homeless, matricide', c), age = c.age, ab = c.ageBand; return { ws: r.ws.join('|'), no: r.no, keep: k.ws.length, lost: k.no, age, ab }; });
    ok(!/stupid|fuck|shit|sexy|wetback|retard|vodka|bitch|crap|murder/.test(N.ws) && N.no.length === 10, `a word Bee would not ask a child is left out (${N.no.length} of 10) — kept: ${N.ws}`);
    ok(N.lost.length <= 2 && !N.lost.some((w) => /come|Anthony|Tracy|Thomas|abc|won|peacock|scrap|Essex|Pakistan|class/.test(w)), `and an ordinary word, a name or a place is not (${N.keep} kept; out: ${N.lost.join(', ') || 'none'})`);
    const big = await pg.evaluate(() => { const ks = Object.keys(wordIndex()).filter((w) => /^[a-z]{4,9}$/.test(w)).slice(0, 260), r = ownRead(ks.join('\n'), active()); return { n: r.ws.length, cut: r.cut, txt: ks.join('\n') }; });
    const type = async (t) => { await pg.evaluate((t) => { const e = document.querySelector('.ml-ta'); e.focus(); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, t); await until(pg, () => state.ml && state.ml.calm === 1, null, 6000); await pg.waitForTimeout(60); };
    await type(big.txt); ok(big.n === 200 && big.cut && await pg.evaluate(() => /holds 200 words/.test((document.querySelector('[data-ml-note="cut"]') || {}).textContent || '')), 'a list holds 200 words, and the form says so');
    /* the spelling check, on the page */
    await type('recieve, their, because, didn’t, mum’s, Rohan, seperate, zzorp, silhouette, Theres'); await until(pg, () => !!document.querySelector('[data-ml-note="spell"]'), null, 15000); await until(pg, () => /zzorp/.test(document.querySelector('[data-ml-note="spell"]').textContent), null, 15000);
    const sp = await pg.evaluate(() => document.querySelector('[data-ml-note="spell"]').innerText.replace(/\s+/g, ' '));
    ok(/recieve → receive/.test(sp) && /seperate → separate/.test(sp) && /Theres → there's/.test(sp) && /zzorp/.test(sp), `a slip offers its word (${sp})`);
    ok(!/their|because|didn|mum|Rohan|silhouette/.test(sp), 'and "their", "because", "didn\'t", "mum\'s", a name and a real word are never called one');
    await pg.evaluate(() => document.querySelector('[data-act="mlFix"]').scrollIntoView({ block: 'center' })); await tap(pg, '[data-act="mlFix"]'); await pg.waitForTimeout(150);
    const fx = await pg.evaluate(() => ({ v: document.querySelector('.ml-ta').value, sp: document.querySelector('[data-ml-note="spell"]').innerText })); ok(/^receive, their/.test(fx.v) && !/recieve/.test(fx.sp), 'one tap puts it right in the box, and nothing else moves');
    await type('stupid\nsilhouette'); ok(await pg.evaluate(() => /“stupid”/.test(document.querySelector('[data-ml-note="out"]').textContent)), 'the form names the word it leaves out');
    await type('stupid'); await tap(pg, '[data-act="mlSave"]'); await pg.waitForTimeout(150); ok(await pg.evaluate(() => state.nav === 'mylists' && !!state.ml && !Object.keys(active().builtLists || {}).length), 'nothing to practise saves nothing, and the words typed are still there');
    ok(!missedTap.length, 'every control is what the finger lands on ' + missedTap.join(', ')); await ctx.close(); }

  /* ================= 3. kept ================= */
  if (part('keep')) { missedTap.length = 0; const { ctx, pg } = await open([KID(), KID({ name: 'Ravi' })], { w: 390, h: 844, m: 1 }, { hash: '#/mylists' }); await lists(pg, 'form');
    const make = async (name, words) => { await pg.fill('.ml-in', name); await pg.fill('.ml-ta', words); await tap(pg, '[data-act="mlSave"]'); await lists(pg); };
    await make('Week 1', 'silhouette\nbouquet\nrhythm'); const one = await pg.evaluate(() => ({ n: document.querySelectorAll('.ml-card').length, t: document.querySelector('.ml-card').innerText.replace(/\s+/g, ' '), toast: document.body.innerText.includes('“Week 1” is saved') }));
    ok(one.n === 1 && /Week 1 3 words/.test(one.t) && one.toast, `saved by its name (${one.t.slice(0, 40)}…)`);
    await tap(pg, '[data-act="mlNew"]'); await lists(pg, 'form'); await make('Week 1', 'lizard\npenguin'); await tap(pg, '[data-act="mlNew"]'); await lists(pg, 'form'); await make('', 'ladder'); await tap(pg, '[data-act="mlNew"]'); await lists(pg, 'form'); await make('fuck <b>', 'garden');
    const four = await pg.evaluate(() => [...document.querySelectorAll('.ml-card .sbs-bt b')].map((e) => e.textContent)); ok(four.join('|') === 'My list 2|My list|Week 1 2|Week 1', `newest first, a taken name gets a number, no name (or a rude one) is "My list" (${four.join(' · ')})`);
    ok(await pg.evaluate(HONEY) === 1 && await pg.evaluate(() => /Practise/.test(document.querySelector('.ml .sbs-go').textContent)), 'the shelf has one honey button: Practise, on the newest');
    /* change it: what was practised stays with the words still in it */
    const key = await pg.evaluate(() => { const B = active().builtLists, k = Object.keys(B).find((k) => B[k].label === 'Week 1'); B[k].t = { silhouette: [2, 1, 20000], bouquet: [0, 0, 20000] }; save(); return k; });
    await pg.evaluate((k) => app.mlSee(k), key); await tap(pg, `[data-act="mlEdit"][data-arg="${key}"]`); await lists(pg, 'form'); const pre = await pg.evaluate(() => [document.querySelector('.ml h1').textContent, document.querySelector('.ml-in').value, document.querySelector('.ml-ta').value]);
    await pg.fill('.ml-in', 'Week one'); await pg.fill('.ml-ta', 'silhouette\nrhythm\nchampion'); await tap(pg, '[data-act="mlSave"]'); await lists(pg);
    const ed = await pg.evaluate((k) => { const L = active().builtLists[k]; return { l: L.label, ws: L.ws.join('|'), t: JSON.stringify(L.t), n: Object.keys(active().builtLists).length }; }, key);
    ok(pre.join('/') === 'Change it/Week 1/silhouette\nbouquet\nrhythm' && ed.l === 'Week one' && ed.ws === 'silhouette|rhythm|champion' && ed.t === '{"silhouette":[2,1,20000]}' && ed.n === 4, `changing a list keeps the same list and its practice (${ed.l}: ${ed.ws} ${ed.t})`);
    /* remove: asked, then gone */
    const k2 = await pg.evaluate(() => { const B = active().builtLists; return Object.keys(B).find((k) => B[k].label === 'Week 1 2'); }); await pg.evaluate((k) => { app.mlDrop(k); app.mlSee(k); }, k2); await tap(pg, `[data-act="mlAsk"][data-arg="${k2}"]`); await pg.waitForTimeout(100);
    const askd = await pg.evaluate((k) => ({ there: !!active().builtLists[k], q: (document.querySelector('.ml-ask') || {}).textContent }), k2); await tap(pg, '[data-act="mlKeep"]'); await pg.waitForTimeout(80); const kept1 = await pg.evaluate((k) => !!active().builtLists[k], k2);
    await tap(pg, `[data-act="mlAsk"][data-arg="${k2}"]`); await tap(pg, '[data-act="mlDrop"]'); await until(pg, (k) => !active().builtLists[k], k2, 4000); ok(askd.there && /Remove “Week 1 2”/.test(askd.q) && kept1 && await pg.evaluate(() => document.querySelectorAll('.ml-card').length) === 3, `removing asks first ("${askd.q}"), keeping keeps it, a second tap removes it`);
    /* the other speller, the cloud, and the next visit */
    const two = await pg.evaluate(() => { state.activeIdx = 1; state.ml = null; render(); const r = { what: document.querySelector('[data-ml]').dataset.ml, txt: document.querySelector('.ml').innerText }; state.activeIdx = 0; state.ml = null; render(); return r; }); ok(two.what === 'form' && !/Week one|My list/.test(two.txt), 'another speller sees none of it');
    ok(await pg.evaluate(async () => { const t = await (await fetch('supabase-sync.js')).text(), m = /PROGRESS_KEYS\s*=\s*\[([\s\S]*?)\]/.exec(t); return !!m && !/builtLists|lwalk/.test(m[1]); }), 'the words a child typed are not in the record the cloud would carry');
    await pg.evaluate(() => save()); await pg.waitForTimeout(500); const kept = await pg.evaluate(() => Object.assign({}, localStorage)); await ctx.close();
    const n = await open([], { w: 390, h: 844, m: 1 }, { kept }); await until(n.pg, () => !!document.querySelector('.sbs-page'), null, 20000); await n.pg.evaluate(() => app.simpleTab('learn')); await tap(n.pg, '.sbs-hrow .sbs-btn'); await lists(n.pg);
    const back = await n.pg.evaluate(() => [...document.querySelectorAll('.ml-card .sbs-bt b')].map((e) => e.textContent).join('|')); ok(/Week one/.test(back) && back.split('|').length === 3, `on the next visit every list is still there (${back})`);
    /* a child whose record still names the old memory-only list opens on a real one */
    ok(!missedTap.length, 'every control is what the finger lands on ' + missedTap.join(', ')); await n.ctx.close();
    const o = await open([KID({ activeList: 'custom' })], { w: 390, h: 844, m: 1 }); await until(o.pg, () => !!document.querySelector('.sbs-page'), null, 20000); await o.pg.evaluate(() => new Promise((r) => SB_LAZY.need('words1', r))); const oc = await o.pg.evaluate(async () => { try { await new Promise((r) => SB_LAZY.need('scrGym', r)); ensureLists(active()); set({ nav: 'coach', screen: 'app' }); await new Promise((r) => setTimeout(r, 300)); const k = activeListKey(), n = listWords(k).length; return [n > 10, k, listLabel(k), document.querySelector('.sbs').innerText.length > 200].join(' '); } catch (e) { return String(e); } }); ok(/^true journey .+ true$/.test(oc), `a child whose record names the old unsaved list is back on the journey (${oc})`); await o.ctx.close(); }

  /* ================= 4. a whole walk by touch ================= */
  let printed = [];
  const WS = ['silhouette', 'bouquet', 'ice cream', 'rhythm', 'Wednesday', 'their', 'there', 'Sprocketeer', 'because', 'friend', 'receive', 'penguin'];
  if (part('touch') || part('bait')) { missedTap.length = 0; const { ctx, pg } = await open([KID({ builtLists: { o1: LIST('Rhythm and friend', WS) } })], { w: 390, h: 844, m: 1 }, { hash: '#/mylists' }); await lists(pg); await words2(pg);
    await tap(pg, '.ml .sbs-go'); await card(pg); const W = await pg.evaluate(() => { const W = active().lwalk; return { ws: W.ws.map((w) => w.w), n: W.ws.filter((w) => w.n).map((w) => w.w), st: W.steps.map((s) => [s[0], s[1]]), hash: location.hash, bar: document.querySelectorAll('.sbs-x').length }; });
    ok(W.ws.join('|') === WS.slice(0, 10).join('|') && /walk\/mine/.test(W.hash), `Practise walks the first ten of twelve (${W.hash})`);
    ok(W.ws.every((w, i) => { const met = W.st.findIndex((s) => s[1] === i && s[0] !== 'sp' && s[0] !== 'he'), sp = W.st.map((s, k) => (s[0] === 'sp' && s[1] === i ? k : -1)).filter((k) => k >= 0); return met >= 0 && sp.length === 1 && sp[0] - met >= 2; }), 'each word is met before it is typed, never on the screen just before, and typed once');
    ok(W.n.sort().join('|') === 'Sprocketeer|because|ice cream|their', `the words Bee has no card for are marked as the child's own (${W.n.join(', ')})`);
    let s, guard = 0; const leaks = [], honey = [], N = {}, first = {};
    while (!(s = await at(pg)).done && guard++ < 260) { const h = await pg.evaluate(HONEY); if (h > 1) honey.push(s.k + '/' + s.ph + ' ' + h);
      if (s.ph === 'look' || s.ph === 'got') { if (s.k === 'lo') N.lo = (N.lo || 0) + 1; await tap(pg, '.wk-foot .sbs-go'); await moved(pg, s); continue; }
      if (s.ph === 'miss') { await tap(pg, '.wk-foot .sbs-go'); await moved(pg, s); continue; } if (s.ph === 'right') { await moved(pg, s, 5000); continue; }
      if (s.k === 'bu') { const i = await pg.evaluate(() => { const W = active().lwalk, w = W.ws[W.steps[W.i][1]], P = SB_WALK.pieces(w), used = [...document.querySelectorAll('.wk-tile')].map((e) => e.disabled); return P.t.findIndex((t, i) => t === P.p[W.put] && !used[i]); }); await tap(pg, `.wk-tile[data-arg="${i}"]`); await pg.waitForTimeout(40); continue; }
      if (s.k === 'ga') { const i = await pg.evaluate(() => { const W = active().lwalk, w = W.ws[W.steps[W.i][1]]; return w.g.o.indexOf(w.g.g); }); await tap(pg, `.wk-opt[data-arg="${i}"]`); await moved(pg, s, 5000); continue; }
      if (s.k === 'he') { const i = await pg.evaluate((w) => active().lwalk.steps[active().lwalk.i][2].indexOf(w), s.w); await tap(pg, `.wk-opt[data-arg="${i}"]`); await moved(pg, s, 5000); continue; }
      leaks.push(...(await pg.evaluate(LEAK, s.w)).map((x) => s.w + ': ' + x));
      if (s.w === 'their' && s.k === 'sp') N.twin = await pg.evaluate(() => (document.querySelector('.wk-mean') || {}).textContent);
      printed.push(...await pg.evaluate(() => { const t = []; document.querySelectorAll('.sbs *').forEach((e) => { for (const n of e.childNodes) if (n.nodeType === 3) t.push(n.nodeValue); for (const a of ['aria-label', 'placeholder', 'data-live-prompt', 'title']) if (e.getAttribute(a)) t.push(e.getAttribute(a)); }); document.querySelectorAll('.wk-mean').forEach((e) => t.push('')); return t.join(' ').toLowerCase().match(/[a-z]{3,}/g) || []; }));
      const bad = s.k === 'sp' && /^(their|bouquet)$/.test(s.w); const c0 = s.coins; await pg.fill('.wk-in', bad ? 'zz' : s.w.toLowerCase()); await tap(pg, '.wk-foot .sbs-go'); await moved(pg, s);
      const r = await pg.evaluate((w) => { const c = active(), k = nkey(w); return { ph: c.lwalk.ph, coins: c.coins, mast: !!(c.mast && c.mast[k] && c.mast[k].ok), any: !!(c.mast && c.mast[k]), missed: (c.missed || []).some((x) => (x.w || x) === w) }; }, s.w);
      if (s.k === 'sp') { first[s.w] = Object.assign({ paid: r.coins - c0 }, r); if (bad) { await pg.waitForTimeout(1500); const m = await at(pg); N.held = (N.held || 0) + (m.i === s.i && m.ph === 'miss' ? 1 : 0); } } else N.re = (N.re || 0) + (r.coins - c0 === 0 && !(s.w === 'bouquet' && r.mast) ? 1 : 100); }
    ok(!leaks.length, 'a word that is asked for is nowhere on the page, in a list named after two of them ' + leaks.slice(0, 3).join('; ')); ok(!honey.length, 'one honey button a screen ' + honey.slice(0, 3).join(', '));
    ok(N.lo === 3, `a phrase and a capitalised word are looked at, not cut into pieces (${N.lo})`);
    ok(/Sounds like there/.test(N.twin || '') && !/their/i.test(N.twin || ''), `"their", with no card, is told from its twin by sound ("${N.twin}")`);
    const known = ['silhouette', 'rhythm', 'Wednesday', 'there', 'friend'], own = ['ice cream', 'Sprocketeer', 'because'];
    ok(known.every((w) => first[w] && first[w].mast && first[w].paid === 1), 'a word Bee knows, right first time, is mastered and pays one coin');
    ok(own.every((w) => first[w] && !first[w].any && first[w].paid === 1) && !first.their.any && !first.their.missed && first.their.paid === 0, 'a word Bee does not know pays its coin and leaves no mark on the child\'s word record, right or missed');
    ok(first.bouquet.missed && !first.bouquet.mast && first.bouquet.paid === 0 && N.held === 2, 'a missed word holds until Next, pays nothing, and joins the revisions'); ok(N.re === 2, `and comes round again at the end, unpaid and unscored (${N.re})`);
    const fin = await pg.evaluate(() => { const L = active().builtLists.o1; return { go: document.querySelector('.wk-fin .sbs-go').textContent, t: Object.keys(L.t).length, miss: L.t.bouquet, hit: L.t.silhouette, name: [...document.querySelectorAll('.wk-fin .sbs-chip')].some((e) => e.innerText.trim() === 'Sprocketeer') }; });
    ok(fin.go === 'More of this list' && fin.t === 10 && fin.miss[1] === 0 && fin.hit[0] === 1 && fin.name, `the end offers the rest ("${fin.go}"); the list remembers all ten`);
    await tap(pg, '.wk-fin .sbs-go'); await until(pg, () => active().lwalk && !active().lwalk.done, null, 8000); const nx = await pg.evaluate(() => active().lwalk.ws.map((w) => w.w)); ok(nx.length === 10 && ['receive', 'penguin', 'bouquet', 'their'].every((w) => nx.includes(w)), `More: the two never spelled and the two that slipped are in it (${nx.join(', ')})`);
    /* a word of the child's own pays once */
    const c1 = await pg.evaluate(() => active().coins); await rush(pg, []); const pay = await pg.evaluate((c1) => ({ got: active().coins - c1, known: active().lwalk.ws.filter((w) => !w.n).length, their: active().lwalk.ws.some((w) => w.w === 'their') }), c1);
    ok(pay.got === pay.known + (pay.their ? 1 : 0), `a word Bee does not know has paid once and never pays again (+${pay.got} for ${pay.known} Bee knows and "their")`);
    const ed = await pg.evaluate(() => document.querySelector('.wk-fin').innerText); await tap(pg, '.sbs-x'); await lists(pg); ok(/Once more|Back to my lists/.test(ed), 'when all of it is spelled, the end says so'); ok(!missedTap.length, 'every control is what the finger lands on, and the X goes back to My lists ' + missedTap.join(', '));

    /* the BAIT: a list of the very words those screens print */
    if (part('bait')) { const sent = await pg.evaluate((p) => { const c = active(), W = new Set(p.concat('check done slowly hear play spell try again turn your sentence peek look answer progress type here tortoise speed use now more later'.split(' '))); const r = ownRead([...W].join('\n'), c); c.builtLists = { bait: { label: 'Check and spell', ws: r.ws, own: 1, at: 1 } }; delete c.lwalk; save(); return r.ws; }, printed);
      const lk = [], hb = []; let asked = 0; const T0 = Date.now(); await pg.evaluate(() => app.mlPractise('bait')); await card(pg);
      for (let k = 0; k * 10 < sent.length && Date.now() - T0 < 150000; k++) { await rush(pg, [], async (s) => { if ((s.k === 'sp' || s.k === 're') && s.ph === 'ask') { asked++; await pg.evaluate(() => { if (state.celebrate) app.celebrateClose(); });   /* a badge's card covers the whole screen: a child closes it before there is a question to read */
        lk.push(...(await pg.evaluate(LEAK, s.w)).map((x) => s.w + ': ' + x)); if (await pg.evaluate(() => { const g = document.querySelector('.wk-foot .sbs-go'), d = document.querySelector('.wk-do'); return !g.textContent.trim() || !d.textContent.trim(); })) hb.push(s.w); } }); await pg.evaluate(() => { app.celebrateClose(); app.wkAgain(); }); await until(pg, () => !active().lwalk.done, null, 8000); }
      ok(sent.length >= 40 && asked >= sent.length && !lk.length, `the BAIT: a list of the ${sent.length} words these screens print, ${asked} asked, none in print ${lk.slice(0, 4).join('; ')}`); ok(!hb.length, 'and no button or heading is ever left blank ' + hb.slice(0, 4).join(', ')); }
    /* a toast still up from the last word: gone before its own word is asked, on a list and on a stop */
    const ts = await pg.evaluate(async () => { const c = active(), out = []; for (const own of [1, 0]) { delete c.walk; delete c.lwalk; if (own) c.builtLists.tst = { label: 'T', ws: ['journey', 'garden', 'lantern'], own: 1, at: 3 }; state.wkAsk = own ? 'list:tst' : 'u3'; set({ nav: 'walk', screen: 'app' }); for (let i = 0; i < 100 && !(own ? c.lwalk : c.walk); i++) await new Promise((r) => setTimeout(r, 100)); const W = own ? c.lwalk : c.walk, at = W.steps.findIndex((s) => s[0] === 'sp'), w = W.ws[W.steps[at][1]].w; W.i = at; W.ph = 'ask'; state.toast = 'Stage up in your ' + w; render(); out.push(w + ':' + (document.body.innerText.includes('Stage up in your') ? 'SHOWN' : 'gone')); state.toast = 'Something else'; render(); out.push(document.body.innerText.includes('Something else') ? 'kept' : 'LOST'); state.toast = ''; } return out; });
    ok(ts.length === 4 && ts[0].endsWith('gone') && ts[2].endsWith('gone') && ts[1] === 'kept' && ts[3] === 'kept', `a message still up from the word before goes when it holds the word asked now (${ts.join(' ')})`);
    await ctx.close(); }

  /* ================= 5. no pointer at all ================= */
  if (part('keys')) { const { ctx, pg } = await open([KID()], { w: 1280, h: 800 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000); await pg.evaluate(() => app.simpleTab('learn')); await until(pg, () => !!document.querySelector('.sbs-hrow .sbs-btn'), null, 20000);
    const to = async (f, n) => { for (let i = 0; i < (n || 60); i++) { if (await pg.evaluate(f)) return true; await pg.keyboard.press('Tab'); } return false; };
    const a = await to(() => { const e = document.activeElement; return !!e && e.dataset && e.dataset.act === 'openMyLists'; }); await pg.keyboard.press('Enter'); await lists(pg, 'form');
    const n = await to(() => document.activeElement && document.activeElement.dataset.fkey === 'mlName'); await pg.keyboard.type('Keys'); await pg.keyboard.press('Tab'); await pg.keyboard.type('cat'); await pg.keyboard.press('Enter'); await pg.keyboard.type('lantern, garden, their'); const same = await pg.evaluate(() => document.querySelector('.ml-ta').value === 'cat\nlantern, garden, their' && document.querySelector('.ml-in').value === 'Keys');
    const sv = await to(() => document.activeElement && document.activeElement.dataset.act === 'mlSave'); await pg.keyboard.press('Enter'); await lists(pg); const p = await to(() => document.activeElement && document.activeElement.dataset.act === 'mlPractise'); await pg.keyboard.press('Enter'); await card(pg);
    ok(a && n && same && sv && p, 'made, saved and opened with Tab, Enter and the letters: nothing typed is lost as the form redraws');
    let s, g = 0; while (!(s = await at(pg)).done && g++ < 120) { if (s.ph === 'look' || s.ph === 'miss' || s.ph === 'got') { await pg.keyboard.press('Enter'); await moved(pg, s); continue; } if (s.ph === 'right') { await moved(pg, s); continue; }
      const q = await pg.evaluate(() => { const W = active().lwalk, s = W.steps[W.i], w = W.ws[s[1]]; return { P: SB_WALK.pieces(w), g: w.g, o: s[2] }; });
      if (s.k === 'bu') { if (q.P.p.length === s.w.length) for (const l of s.w) { await pg.keyboard.press(l); await pg.waitForTimeout(20); } else for (let k = 0; k < q.P.p.length; k++) { const i = await pg.evaluate((x) => [...document.querySelectorAll('.wk-tile')].findIndex((e) => !e.disabled && e.textContent.trim() === x), q.P.p[k]); await pg.keyboard.press(String(i + 1)); await pg.waitForTimeout(40); } await moved(pg, s); continue; }
      if (s.k === 'ga') { await pg.keyboard.press(String(q.g.o.indexOf(q.g.g) + 1)); await moved(pg, s); continue; } if (s.k === 'he') { await pg.keyboard.press(String(q.o.indexOf(s.w) + 1)); await moved(pg, s, 5000); continue; }
      await until(pg, () => document.activeElement && document.activeElement.matches('.wk-in'), null, 4000); await pg.keyboard.type(s.w); await pg.keyboard.press('Enter'); await moved(pg, s); }
    const e = await pg.evaluate(() => ({ r: active().lwalk.res.filter((r) => r.ok).length, n: active().lwalk.ws.length, b: [...document.querySelectorAll('.wk-fin .wk-foot button')].map((x) => x.textContent.trim()).join('|') })); ok(e.r === 4 && e.n === 4 && e.b === 'Back to my lists|Once more', `a list of four walked with the keyboard alone; all right, it goes back to the lists (${e.b})`);
    await until(pg, () => document.activeElement === document.querySelector('.wk-fin .wk-next'), null, 3000); await pg.keyboard.press('Enter'); await lists(pg); ok(true, 'and Enter does'); await ctx.close(); }

  /* ================= 6. two walks, two places ================= */
  if (part('half')) { const { ctx, pg } = await open([KID({ trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, builtLists: { o1: LIST('Week 1', WS.slice(0, 6)), o2: LIST('Week 2', ['garden', 'ladder'], { at: 2e12 }) } })], { w: 390, h: 844, m: 1 }); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000); await words2(pg);
    await pg.evaluate(() => { state.wkAsk = 'u3'; set({ nav: 'walk', screen: 'app' }); }); await until(pg, () => active().walk && !!document.querySelector('.wk-card'), null, 60000); await pg.evaluate(() => { app.wkNext(); app.wkNext(); }); const st = await pg.evaluate(() => JSON.stringify([active().walk.uid, active().walk.i, active().walk.ws.map((w) => w.w)]));
    await pg.evaluate(() => app.openMyLists()); await lists(pg); await pg.evaluate(() => app.mlPractise('o1')); await card(pg); for (let k = 0; k < 5; k++) await step(pg); const l0 = await at(pg); await tap(pg, '.sbs-x'); await lists(pg);
    const sh = await pg.evaluate(() => [...document.querySelectorAll('.ml-card')].map((e) => e.querySelector('.sbs-bt b').textContent + ':' + e.querySelector('[data-act="mlPractise"]').textContent.trim()).join('|')); ok(l0.i > 0 && sh === 'Week 1:Carry on|Week 2:Practise', `the list left half way comes first and says so (${sh})`);
    ok(await pg.evaluate(() => JSON.stringify([active().walk.uid, active().walk.i, active().walk.ws.map((w) => w.w)])) === st, 'the stop left half way is untouched');
    await pg.evaluate(() => save()); await pg.waitForTimeout(500); const kept = await pg.evaluate(() => Object.assign({}, localStorage)); await ctx.close();
    const n = await open([], { w: 390, h: 844, m: 1 }, { kept, hash: '#/mylists' }); await lists(n.pg); await tap(n.pg, '.ml .sbs-go'); await card(n.pg); const l1 = await at(n.pg); ok(l1.i === l0.i && l1.w === l0.w, `the next visit carries the list on at the same step (${l1.i}, ${l1.k})`);
    await n.pg.evaluate(() => app.simpleBack()); await lists(n.pg); await n.pg.evaluate(() => { app.simpleTab('learn'); }); await n.pg.waitForSelector('.sbs-now .sbs-go'); await tap(n.pg, '.sbs-now .sbs-go'); await card(n.pg); ok(await n.pg.evaluate(() => !state.wkOwn && !!SB_WALK.rec() && SB_WALK.rec().uid === 'u3') , 'and Learn\'s own button carries the stop on, not the list');
    /* the word being walked leaves the list: the half-way walk goes with it */
    await n.pg.evaluate(() => { app.openMyLists('shelf'); app.mlEdit('o1'); app.mlText('penguin'); app.mlSave(); }); ok(await n.pg.evaluate(() => !active().lwalk || active().lwalk.list !== 'o1' || !!active().lwalk.done), 'a half-way walk of words no longer in the list is let go');
    /* every "tap the word you hear" of lists full of words that sound the same */
    const trio = []; for (const ws of [['their', 'there', "they're", 'your', "you're", 'two', 'too', 'hour', 'our', 'its'], ['there', 'garden', 'their', 'to', 'their', 'two', 'buy', 'by', 'who\'s', 'whose', 'too'], ['whose', 'where', 'wear', 'hear', 'here', 'lizard', "who's", 'our', 'hour', 'ladder']]) {
      await n.pg.evaluate((ws) => { active().builtLists.tw = { label: 'Twins', ws: [...new Set(ws)], own: 1, at: 1 }; delete active().lwalk; app.mlPractise('tw'); }, ws); await until(n.pg, () => active().lwalk && active().lwalk.list === 'tw', null, 20000); trio.push(...await n.pg.evaluate(() => active().lwalk.steps.filter((s) => s[0] === 'he').map((s) => s[2].join('/')))); }
    const TW = [['their', 'there', "they're"], ['your', "you're"], ['two', 'too', 'to'], ['hour', 'our'], ['buy', 'by'], ["who's", 'whose'], ['where', 'wear'], ['hear', 'here']];
    ok(trio.length >= 2 && trio.every((t) => { const x = t.split('/'); return !TW.some((g) => x.filter((w) => g.includes(w)).length > 1); }), `"tap the word you hear" never offers two that sound the same (${trio.join(' · ')})`); await n.ctx.close(); }

  /* ================= 7. the other two doors ================= */
  if (part('doors')) { const { ctx, pg } = await open([KID()], { w: 1280, h: 800 }, { full: true }); await until(pg, () => !!document.querySelector('.sb-content,#root main,#root > div'), null, 20000); await pg.evaluate(() => new Promise((r) => SB_LAZY.need('scrGym', r)));
    await pg.evaluate(() => app.questPick('own')); await until(pg, () => !!document.querySelector('#sb-own textarea'), null, 20000); await pg.waitForTimeout(300); ok(await pg.evaluate(() => { const r = document.querySelector('#sb-own').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight - 120; }), '"your own list" in the Word Gym opens the paste box, in sight');
    await pg.fill('#sb-own input', 'Class test'); await pg.fill('#sb-own textarea', 'silhouette, bouquet\nstupid, Rohan'); await pg.click('[data-act="enrichCustom"]'); await until(pg, () => Object.keys(active().builtLists || {}).length === 1, null, 8000); await pg.waitForTimeout(200);
    const g = await pg.evaluate(() => { const c = active(), k = Object.keys(c.builtLists)[0]; return { l: c.builtLists[k].label, ws: c.builtLists[k].ws.join('|'), on: c.activeList === k || state.sessionListKey === k }; }); ok(g.l === 'Class test' && g.ws === 'silhouette|bouquet|Rohan' && g.on, `the Word Gym keeps a pasted list by its name and trains it (${g.l}: ${g.ws})`);
    /* a word Bee has no card for, drilled in the Word Gym: no hole where its meaning would be */
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need('words1', r))); const dr = await pg.evaluate(async () => { const k = Object.keys(active().builtLists)[0], out = []; app.startCoach ? app.startCoach() : 0; const ws = builtWords(k); for (const w of ws) { try { state.sessionWords = [w]; state.sessionListKey = k; state.gi = 0; state.reviseIdx = 0; set({ nav: 'train', screen: 'app' }); } catch (e) { out.push(w.w + ' ' + e.message); } await new Promise((r) => setTimeout(r, 250)); const t = document.querySelector('#root').innerText; if (/undefined|\bnull\b|NaN/.test(t)) out.push(w.w + ': ' + /.{0,20}(undefined|null|NaN).{0,20}/.exec(t)[0]); if (new RegExp('\\b' + w.w + '\\b', 'i').test(t) && state.nav === 'train' && document.querySelector('.sb-content input')) out.push(w.w + ' in print'); } return { out, n: ws.length, own: ws.find((w) => w.w === 'Rohan') }; });
    ok(dr.n === 3 && !dr.out.length && dr.own && dr.own.d === '', `and drills all three, the one with no card too ${dr.out.join('; ')}`);
    /* the List Builder, from My lists and back */
    await pg.evaluate(() => { location.hash = '#/mylists'; }); await lists(pg); ok(await pg.evaluate(() => /Class test/.test(document.querySelector('.ml').innerText)), 'and My lists shows the same list'); await pg.evaluate(() => app.mlNew()); await lists(pg, 'form'); await pg.click('[data-act="mlPick"]'); await until(pg, () => state.nav === 'builder' && !!document.querySelector('.sbs-focus h1,.sbs h1'), null, 20000); await pg.waitForTimeout(400);
    const t = await pg.evaluate(() => ({ s: /\bsliders\b/i.test(document.querySelector('.sbs').innerText), x: document.querySelector('.sbs-x').getAttribute('aria-label') })); ok(!t.s && /My lists/.test(t.x), `the List Builder prints no icon's name, and its X says where it goes ("${t.x}")`);
    await pg.click('.sbs-x'); await until(pg, () => state.nav === 'mylists', null, 8000); await pg.evaluate(() => app.mlPick()); await until(pg, () => state.nav === 'builder' && !!document.querySelector('[data-act="bldNameOpen"]'), null, 20000); await pg.evaluate(() => new Promise((r) => SB_LAZY.need('words2', r))); await pg.waitForTimeout(300);
    await pg.evaluate(() => { app.bldNameOpen(); app.bldName('Built'); app.bldCreate(); }); await lists(pg); ok(await pg.evaluate(() => document.querySelector('.ml-card .sbs-bt b').textContent) === 'Built', 'and a list built there lands on My lists, on top');
    const d = await pg.evaluate(() => { app.simpleTab('explore'); app.openBuilder(); render(); return document.querySelector('.sbs-x').getAttribute('aria-label'); }); ok(/Explore/.test(d), `opened from Explore, its X still goes to Explore ("${d}")`); await ctx.close(); }

  /* ================= 8. text fits ================= */
  if (part('fit')) { const bad = []; let n = 0; const P = { w: 360, h: 740, m: 1 }, Q = { w: 390, h: 844, m: 1 }, D = { w: 1280, h: 800 };
    const V = [[P, {}], [P, { mode: 'dusk' }], [Q, {}], [{ w: 768, h: 1024, m: 1 }, {}], [D, {}], [D, { mode: 'dusk' }], [P, { size: 'large' }], [Q, { size: 'large', font: 'easy', mode: 'dusk' }], [P, { font: 'easy' }], [P, { size: 'large', font: 'easy' }]];
    const LONG = ['ice cream sundae', 'pneumonia', 'mother-in-law', 'extraordinary', 'Wednesday', 'their', 'silhouette', 'Christopher', 'rhythm', 'photosynthesis'], NAME = 'Mrs Featherstonehaugh’s Wednesday words';
    const run = async ([vp, o]) => { const tag = vp.w + (o.mode ? ' dusk' : '') + (o.size ? ' large' : '') + (o.font ? ' easy' : ''), { ctx, pg } = await open([KID({ name: 'Maximiliana' })], vp, o); await until(pg, () => !!document.querySelector('.sbs-page'), null, 20000);
      const look = async (what, any) => { await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const f = await pg.evaluate(fitCheck), t = await pg.evaluate(fontCheck), h = await pg.evaluate(HONEY); n++; if (f.bad.length) bad.push(`${tag} ${what}: ${f.bad.slice(0, 2).join('; ')}`); if (t.small.length) bad.push(`${tag} ${what} small: ${t.small.slice(0, 2).join('; ')}`); if (h !== 1 && !any) bad.push(`${tag} ${what}: ${h} honey buttons`); };
      await pg.evaluate(() => app.simpleTab('learn')); await until(pg, () => !!document.querySelector('.sbs-now .sbs-go'), null, 20000);
      { const r = await pg.evaluate(() => { const h = document.querySelector('.sbs-hrow'), a = h.querySelector('h1').getBoundingClientRect(), b = h.querySelector('button').getBoundingClientRect(), z = h.getBoundingClientRect(); return b.left >= a.left && b.right <= z.right + 1 && b.height >= 44 && (b.left >= a.right - 1 || b.top >= a.bottom - 1); }); n++; if (!r) bad.push(tag + ' the button and the title'); await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const f = await pg.evaluate(fitCheck); if (f.bad.length) bad.push(`${tag} Learn: ${f.bad.slice(0, 2).join('; ')}`); }
      await pg.evaluate(() => app.openMyLists()); await lists(pg, 'form'); await look('empty form'); await words2(pg);
      await pg.fill('.ml-in', NAME); await pg.fill('.ml-ta', LONG.concat('recieve', 'pnumoniaultramicro', 'stupid', 'x'.repeat(60)).join('\n')); await until(pg, () => !!document.querySelector('[data-ml-note="spell"]') && !!document.querySelector('[data-ml-note="out"]'), null, 20000); await pg.evaluate(() => document.activeElement.blur()); await look('form with notes');
      await pg.fill('.ml-ta', LONG.join('\n')); await pg.evaluate(() => { document.activeElement.blur(); app.mlSave(); }); await lists(pg); await look('shelf'); const k = await pg.evaluate(() => Object.keys(active().builtLists)[0]); await pg.evaluate((k) => app.mlSee(k), k); await look('open card'); await pg.evaluate((k) => app.mlAsk(k), k); await look('remove?'); await pg.evaluate(() => app.mlKeep());
      await pg.evaluate((k) => app.mlPractise(k), k); await card(pg); const seen = {}; await rush(pg, ['silhouette', 'ice cream sundae'], async (s) => { const q = s.k + s.ph + (/sundae|photo|extra|mother/.test(s.w) ? s.w : ''); if (!seen[q]) { seen[q] = 1; await look(`${s.k}/${s.ph} ${s.w}`, s.k === 'bu' || s.k === 'ga' || s.k === 'he' || s.ph === 'right'); } }); await look('the end'); await ctx.close(); };
    for (let i = 0; i < V.length; i += 3) await Promise.all(V.slice(i, i + 3).map(run));
    ok(n > 150 && !bad.length, `text fits on ${n} screens: the button, the form, the shelf and the walk of long words, with one honey button ${bad.slice(0, 6).join(' | ')}`); }

  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); await b.close(); if (srv.close) srv.close();
  if (ONLY) { console.log(`\nONE PART (${ONLY}) — ${fails} failed; a part is never a pass`); process.exit(fails ? 1 : 3); }
  console.log(fails ? `\n${fails} FAILED\n` : '\nall good\n'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e && e.stack || e)); process.exit(1); });
