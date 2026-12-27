/* FAMOUS LINES ON THE SCREEN (famous.js, 26 Dec 2026): on the card of its word, never where a word is asked.

   Owner: "use them in reference to the words. In select word cards like tryst - there can be a link to the poem … explore how famous
   people used this word." tests/famous-lines.cjs holds the lines; this drives the screens, over http, a phone's by touch:
     PLACES — a word's popup, the ready-made list's cards, a study card once it is turned, the Word Finder, the coach's flash card, the end of
       Today's ten and of ten words to revise: one panel, the word in bold inside its own line, who said it and when. A word with no line: nothing;
     NEVER WHILE A WORD IS ASKED — Today's ten, the drill, the words to revise, a study card not turned, a swipe card with letters missing, each
       with words that HAVE a line: no panel, and the line's text nowhere on the page. And the panel has eight doors in the code, all known here:
       a new one fails until somebody has asked whether a word is being asked on that screen;
     READ MORE — by touch: the page of Lines Worth Keeping that prints the line, and back to the very card, by the button and by Esc. A child
       whose plan has no books sees the line and no button, no lock, no price, and the action does nothing;
     THE SWIPE CARD — every other round holds one, no line twice in thirty rounds, near the child's own step, its word asked on no card of that round;
     IT FITS — 360 (Large text, the easy font) to 1280, light and dusk, the longest lines: inside the screen, 13px and up, 44px, 4.5 to 1.
   Proved by breaking (one replacement in a scratch root, SB_ROOT; each failed on the part it is named for): see the list at the end of this file.
   Run: node tests/famous-cards.cjs   (ONLY=places|asked|more|swipe|fit runs one part, for a proof; it never exits 0)                       */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { until } = require('./lib/wait.cjs'), { EASY } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), ONLY = process.env.ONLY || '';
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const part = (p) => !ONLY || ONLY === p, D = 864e5, NOW = Date.now();
const KID = (x) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, tier: 'regional', lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 }, u3: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [] }, x || {});
/* what stands on the page: the panels, and whether each is right for its word */
const PANELS = () => [...document.querySelectorAll('.fam')].map((e) => { const x = SB_FAM.of(e.dataset.fam), b = e.querySelector('.fam-q b'), n = (s) => String(s).replace(/\s+/g, ' ').trim();
  return { w: e.dataset.fam, bold: !!b && nkey(b.textContent) === nkey(x.form), line: n(e.querySelector('.fam-q').innerText) === n(x.line.replace(/ \/ /g, ' ')), who: e.querySelector('.fam-c').innerText.startsWith(x.who), year: !x.year || e.querySelector('.fam-c').innerText.includes(x.year),
    kind: e.querySelector('.fam-k').innerText.trim() === SB_FAM.KIND[x.kind], seen: e.getClientRects().length > 0 }; });
const good = (p, w) => p.length === 1 && (!w || p[0].w === w) && p[0].bold && p[0].line && p[0].who && p[0].year && p[0].kind && p[0].seen;
/* the line of any of these words, printed anywhere (a panel or not) */
const PRINTS = (ws) => { const flat = (s) => s.toLowerCase().replace(/[^a-z]/g, ''), t = flat(document.body.innerText); return ws.filter((w) => { const x = SB_FAM.of(w); return t.includes(flat(x.line).slice(0, 40)); }).concat(document.querySelector('.fam') ? ['a panel'] : []); };

(async () => {
  /* the doors, in the code */
  if (part('asked')) { const DOORS = { 'app3.js': 1, 'app3-gym.js': 1, 'app3-library.js': 3, 'app3-walk.js': 2, 'today.js': 1 }, found = {};
    for (const f of fs.readdirSync(ROOT).filter((f) => /\.js$/.test(f) && f !== 'famous.js')) { const n = (fs.readFileSync(path.join(ROOT, f), 'utf8').match(/\$\{[^{}]*\bfam(HTML|One)\(/g) || []).length; if (n) found[f] = n; }
    ok(JSON.stringify(found) === JSON.stringify(Object.fromEntries(Object.entries(DOORS).sort())) || Object.keys(DOORS).length === Object.keys(found).length && Object.keys(DOORS).every((f) => DOORS[f] === found[f]), 'the panel is drawn from the eight places this test knows, and no other — ' + JSON.stringify(found)); }

  const srv = await require('./lib/serve.cjs').serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (kid, o) => { o = Object.assign({ w: 390, h: 844, m: 1 }, o); const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, isMobile: !!o.m, hasTouch: !!o.m });
    await ctx.addInitScript(([k, o]) => { try { if (localStorage.getItem('t_seed')) return; localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', tz: o.size || 'normal', af: o.font || 'std', pin: '1234', activeIdx: 0, children: [k] })); localStorage.setItem('t_seed', '1'); } catch (e) {} }, [kid, o]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(srv.url + 'index.html');
    if (!await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs'), null, 25000)) throw new Error('the app did not open');
    if (o.font === 'easy') await pg.addStyleTag({ content: EASY });
    await pg.evaluate(async (gs) => { for (const g of gs) await new Promise((r) => SB_LAZY.need(g, r)); }, ['words', 'card', 'famous', 'scrLib', 'scrGym', 'today', 'scrWalk', 'scrSwipe', 'feed']);
    if (!await until(pg, () => !!window.SB_FAM && wordDB().size > 40000, null, 30000)) throw new Error('the lines or the words did not land'); return pg; };
  const quiet = (pg) => pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const put = async (pg, fn, arg) => { await pg.evaluate(fn, arg); await quiet(pg); };
  const ten = ['mercy', 'gorgeous', 'tryst', 'satchel', 'luminous'];

  /* ================= 1. the places ================= */
  if (part('places')) { const pg = await open(KID()); const P = () => pg.evaluate(PANELS);
    await put(pg, () => set({ wordCard: wordDB().get('tryst') })); let p = await P(); ok(good(p, 'tryst'), 'a word\'s popup: "tryst" stands in Nehru\'s line, in bold, with who and when ' + JSON.stringify(p));
    await put(pg, () => { const w = [...wordDB().values()].find((r) => r.d && !SB_FAM.of(r.w)); set({ wordCard: w }); }); ok(!(await P()).length && await pg.evaluate(() => !!state.wordCard), 'a word with no line: its card shows nothing extra');
    await put(pg, (ws) => set({ wordCard: null, nav: 'simple', sessionWords: ws.map((w) => wordDB().get(w)), deckOpen: true, deckCards: { 1: 1 } }), ten); p = await P(); ok(good(p, ten[1]), 'the list\'s cards: the open card has its line ' + JSON.stringify(p.map((x) => x.w)));
    await put(pg, (ws) => set({ deckOpen: false, nav: 'vocab', screen: 'app', vocDeck: 'mix', vocWords: ws.map((w) => wordDB().get(w)), vocIdx: 0, vocFlip: false }), ten); const before = await P(); await put(pg, () => app.vocFlip()); p = await P(); ok(!before.length && good(p, ten[0]), 'a study card: nothing until it is turned, then its line');
    await put(pg, () => set({ nav: 'finder', screen: 'app', finderSel: wordDB().get('mercy'), finderQ: 'mercy' })); p = await P(); ok(good(p, 'mercy'), 'the Word Finder\'s card');
    await put(pg, (ws) => set({ nav: 'train', screen: 'app', sessionWords: ws.map((w) => wordDB().get(w)), cardIdx: 0, coachCardView: true, sessionOver: false, cardDone: false }), ten); p = await P(); ok(good(p), 'the coach\'s flash card ' + JSON.stringify(p.map((x) => x.w)));
    /* the end of Today's ten: a word she spelled right comes before one she missed, and tomorrow brings another */
    const end = await pg.evaluate(async (ws) => { app.openToday(); const T = active().today; T.res = ws.map((w, i) => ({ w, ok: i > 1 ? 1 : 0 })); T.done = 1; T.st = 'done'; const seen = [], now = Date.now, day = Math.floor(now() / 864e5);
      for (let d = 0; d < 6; d++) { Date.now = () => (day + d) * 864e5 + 6e7; seen.push((/data-fam="(\w+)"/.exec(famOne(T.res)) || [])[1]); } Date.now = now; render(); await new Promise((r) => requestAnimationFrame(r)); return { seen, only: (/data-fam="(\w+)"/.exec(famOne([{ w: ws[0], ok: 0 }])) || [])[1], none: famOne([{ w: 'zzz', ok: 1 }]) }; }, ten);
    p = await P(); ok(good(p) && ten.indexOf(p[0].w) > 1, 'the end of Today\'s ten: one line, for a word spelled right ' + JSON.stringify(p.map((x) => x.w)));
    ok(new Set(end.seen).size === 3 && end.seen.every((w) => ten.indexOf(w) > 1) && end.only === ten[0] && end.none === '', 'another of them each day; a missed word\'s when none was right; nothing when no word has one ' + end.seen.join(' '));
    /* ten words to revise, walked to the comb */
    await put(pg, (ws) => { active().missed = ws.map((w) => ({ w, ts: Date.now() - 3 * 864e5, n: 1 })); active().today = null; app.simpleRevise(); }, ten);
    ok(await until(pg, () => state.nav === 'walk' && !!(active().dwalk && document.querySelector('[data-wk]')), null, 20000), 'words to revise open');
    await put(pg, (ws) => { const W = active().dwalk; W.res = ws.map((w) => ({ w, ok: 1 })); W.done = 1; W.ph = 'done'; render(); }, ten);
    const fin = await pg.evaluate(() => !!document.querySelector('.wk-fin')); p = await P(); ok(fin && good(p), 'and their end has one line ' + JSON.stringify(p.map((x) => x.w))); await pg.context().close(); }

  /* ================= 2. never while a word is asked ================= */
  if (part('asked')) { const pg = await open(KID({ missed: ten.map((w) => ({ w, ts: NOW - 3 * D, n: 1 })) })), bad = []; let n = 0;
    const look = async (where, ws) => { n++; const h = await pg.evaluate(PRINTS, ws || ten); if (h.length) bad.push(where + ': ' + h.join(', ')); };
    await put(pg, () => app.openToday()); if (!await until(pg, () => !!document.querySelector('.td-in'), null, 15000)) bad.push('Today\'s ten did not ask');
    for (let i = 0; i < ten.length; i++) { await put(pg, ([w, i]) => { const T = active().today, r = wordDB().get(w); T.ws[i] = { w: r.w, d: r.d, s: r.s, p: r.p }; T.i = i; T.st = 'ask'; T.done = 0; render(); }, [ten[i], i]); await look('Today\'s ten, "' + ten[i] + '"'); }
    await put(pg, () => { app.simpleBack(); app.simpleRevise(); }); if (!await until(pg, () => state.nav === 'walk' && !!(active().dwalk && document.querySelector('[data-wk]')), null, 20000)) bad.push('the words to revise did not ask');
    let typed = 0; for (let i = 0, m = await pg.evaluate(() => active().dwalk.steps.length); i < m; i++) { await put(pg, (i) => { const W = active().dwalk; W.i = i; W.ph = ''; W.typed = ''; render(); }, i); if (await pg.evaluate(() => !!document.querySelector('.wk-in'))) typed++; await look('words to revise, step ' + (i + 1)); }
    if (typed < 5) bad.push('only ' + typed + ' of the words to revise were typed');
    for (const w of ten) { await put(pg, (w) => { set({ nav: 'train', screen: 'app', sessionWords: [wordDB().get(w)], cardIdx: 0, idx: 0, coachCardView: false, sessionOver: false, cardDone: false, status: 'idle', typed: '' }); }, w); await look('the drill, "' + w + '"');
      await put(pg, (w) => set({ nav: 'vocab', screen: 'app', vocDeck: 'mix', vocWords: [wordDB().get(w)], vocIdx: 0, vocFlip: false }), w); await look('a study card not turned, "' + w + '"'); }
    await put(pg, () => { app.openSwipe(); }); if (!await until(pg, () => state.nav === 'swipe' && !!document.querySelector('.sw-top'), null, 25000)) bad.push('the swipe cards did not open');
    const gaps = await pg.evaluate(() => SB_FAM.words().filter((w) => (SB_WALK.gap(w, '') || {}).o).slice(0, 8)); if (gaps.length < 8) bad.push('no words with a gap');
    for (const w of gaps) { await put(pg, (w) => { const S = active().swipe, r = wordDB().get(w), g = SB_WALK.gap(w, ''); S.cards = [swSpell({ w, d: r.d, h: r.h || '', p: r.p || '', g }, 0, 't'), { k: 'word', w: 'x', t: 'x', b: 'y' }]; S.at = 0; render(); }, w); await look('a swipe card with letters missing, "' + w + '"', [w]); }
    ok(n >= 28 && !bad.length, `while a word is asked its line is nowhere on the page (${n} screens)` + (bad.length ? ' — ' + bad.slice(0, 5).join(' | ') : '')); await pg.context().close(); }

  /* ================= 3. read more ================= */
  if (part('more')) { let pg = await open(KID());
    for (const back of ['button', 'Esc']) { await put(pg, () => set({ nav: 'simple', wordCard: wordDB().get('tryst') })); const at = await pg.evaluate(() => state.sTab || 'today'); await pg.tap('.fam-more');
      const got = await until(pg, () => state.nav === 'reader' && !!document.querySelector('[data-act="readerReturn"]') && /tryst with destiny/i.test(document.body.innerText), null, 20000); await quiet(pg);
      const v = await pg.evaluate(() => { const r = document.querySelector('[data-act="readerReturn"]').getBoundingClientRect(), t = document.body.innerText; return { h: Math.round(r.height), says: /Back to “tryst”/.test(t), poet: /Nehru/.test(t), card: !!state.wordCard, y: Math.round(scrollY) }; });
      ok(got && v.says && v.poet && !v.card && v.h >= 44 && v.y === 0, `"Read more" opens the page that prints the line, at its top (${JSON.stringify(v)})`);
      if (back === 'button') await pg.tap('[data-act="readerReturn"]'); else await pg.keyboard.press('Escape'); await quiet(pg);
      ok(await pg.evaluate((at) => state.nav === 'simple' && (state.sTab || 'today') === at && !!state.wordCard && state.wordCard.w === 'tryst' && !!document.querySelector('.fam'), at), `and ${back === 'button' ? 'its button' : 'Esc'} goes back to the card of "tryst"`); }
    /* every piece a word names opens on its own page */
    const all = await pg.evaluate(async () => { const bad = []; let n = 0; const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), done = new Set(); for (const w of SB_FAM.words()) { const x = SB_FAM.of(w); if (!x.piece || done.has(x.i)) continue; done.add(x.i); const [c, i] = x.piece.split('.'); SB_READER.at('book-lines', c, +i, w); n++; const t = flat(document.getElementById('root').innerText || document.body.innerText);
      if (!x.line.split('…').map(flat).filter(Boolean).every((s) => t.includes(s))) bad.push(w); if (n % 20 === 0) await new Promise((r) => setTimeout(r, 0)); } return { n, bad }; });
    ok(all.n > 90 && !all.bad.length, `every such page prints its line (${all.n})` + (all.bad.length ? ' — ' + all.bad.slice(0, 5).join(', ') : '')); await pg.context().close();
    pg = await open(KID({ tier: undefined })); await put(pg, () => set({ wordCard: wordDB().get('tryst') })); const free = await pg.evaluate(() => { const e = document.querySelector('.fam'); return { plan: SB_ENT.has('books'), panel: !!e, more: !!document.querySelector('.fam-more'), sells: /plan|unlock|premium|\$|₹|upgrade|grown-up/i.test(e ? e.innerText : ''), t: e && e.innerText.slice(0, 60) }; });
    await put(pg, () => app.famMore('tryst')); const stay = await pg.evaluate(() => state.nav);
    ok(!free.plan && free.panel && !free.more && !free.sells && stay !== 'reader', `without the plan's books: the line, and no button, lock or price (${JSON.stringify(free)})`); await pg.context().close(); }

  /* ================= 4. the swipe card ================= */
  if (part('swipe')) for (const [age, band] of [[8, '8-10'], [12, '11-13'], [15, '14-18']]) { const pg = await open(KID({ age, ageBand: band })); await put(pg, () => app.openSwipe()); await until(pg, () => !!document.querySelector('.sw-top'), null, 25000);
    const r = await pg.evaluate(async () => { const c = active(), RD = Date, t0 = Date.now(); let at = t0; window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(at); } static now() { return at; } };   /* the day moves for every clock the deck reads */
      const seen = [], dup = [], far = [], asked = [], pics = new Set(); let rounds = 0, two = 0, none = 0; const lvl = wohBandNow() || 2;
      for (let d = 0; d < 30; d++) { at = t0 + d * 864e5; for (let k = 0; k < 2; k++) { swRec(c); c.swipe.r = k; c.swipe.cards = []; c.swipe.at = 0; let deal = swDeal(c); for (let i = 0; deal === 'wait' && i < 200; i++) { await new Promise((r) => setTimeout(r, 20)); deal = swDeal(c); } const R = Array.isArray(deal) ? deal : (deal && deal.cards) || c.swipe.cards || []; rounds++;
          const L = R.filter((x) => x && x.k === 'line'); if (L.length > 1) two++; if (!L.length) { none++; continue; } const x = L[0], f = SB_FAM.of(x.w); if (seen.includes(f.i)) dup.push(x.w); seen.push(f.i); if (SB_BAND.of(wordDB().get(x.w)) > lvl + 1) far.push(x.w); pics.add(x.art);
          for (const y of R) if (y !== x && (y.g ? y.w === x.w : false)) asked.push(x.w); if (!x.b || !x.t || SB_FAM.says(f) !== x.t) far.push('text of ' + x.w); } } window.Date = RD; return { rounds, two, none, n: seen.length, dup, far, asked, pics: pics.size }; });
    ok(r.rounds === 60 && r.n >= 25 && r.n <= 35 && !r.two && !r.dup.length && !r.far.length && !r.asked.length && r.pics > 3, `age ${age}: a famous line in every other round, never the same one, near their own step (${JSON.stringify(r)})`); await pg.context().close(); }

  if (part('swipe')) { const pg = await open(KID()); await put(pg, () => app.openSwipe()); await until(pg, () => !!document.querySelector('.sw-top'), null, 25000);
    await put(pg, () => { const S = active().swipe; S.cards = [swLineOf('tryst', ''), swLineOf('mercy', '')]; S.at = 0; render(); }); const face = await pg.evaluate(() => { const t = document.querySelector('.sw-top'), b = t.querySelector('.sw-l b'); return { bold: b && b.textContent, who: /Nehru/.test(t.innerText), tag: t.querySelector('.sw-tag') && t.querySelector('.sw-tag').innerText }; });
    await pg.waitForTimeout(500); await pg.tap('.sw-open'); const got = await until(pg, () => state.nav === 'finder' && !!document.querySelector('.fam[data-fam="tryst"] .fam-more'), null, 20000);
    let read = false, home = false; if (got) { await quiet(pg); await pg.tap('.fam-more'); read = await until(pg, () => state.nav === 'reader' && /tryst with destiny/i.test(document.body.innerText) && !!document.querySelector('[data-act="readerReturn"]'), null, 20000); await pg.tap('[data-act="readerReturn"]'); home = await until(pg, () => state.nav === 'finder' && !!document.querySelector('.fam[data-fam="tryst"]'), null, 8000); }
    ok(face.bold === 'tryst' && face.who && /famous speech/i.test(face.tag) && got && read && home, `a swipe card's Open is the word's page, with the line; "Read more" there opens the speech, and comes back to it (${JSON.stringify({ face, got, read, home })})`); await pg.context().close(); }

  /* ================= 5. it fits ================= */
  if (part('fit')) for (const [w, h, size, font, mode] of [[360, 640, 'large', 'easy', 'light'], [390, 844, 'normal', 'std', 'dusk'], [768, 1024, 'large', 'std', 'dusk'], [1280, 800, 'normal', 'std', 'light']]) { const pg = await open(KID(), { w, h, m: w < 1000, size, font, mode });
    const r = await pg.evaluate(async () => { const xs = SB_FAM.words().map((w) => SB_FAM.of(w)), by = (f) => xs.slice().sort((a, b) => f(b) - f(a)).slice(0, 14), pick = [...new Set([...by((x) => x.line.length), ...by((x) => x.note.length), ...by((x) => (x.who + x.work).length), ...by((x) => Math.max(...x.line.split(/\s/).map((t) => t.length)))].map((x) => x.w))];
      const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((n) => { n /= 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, cr = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
      const bad = []; let small = 99, low = 99, con = 99, n = 0; for (const w of pick) { set({ wordCard: wordDB().get(w) }); await new Promise((r) => requestAnimationFrame(r)); const e = document.querySelector('.fam'); if (!e) { bad.push(w + ' no panel'); continue; } n++; const R = e.getBoundingClientRect(), vw = document.documentElement.clientWidth; if (R.left < 0 || R.right > vw + .5) bad.push(w + ' off the screen');
        const stops = getComputedStyle(e).backgroundImage.match(/rgb\([^)]+\)/g) || []; if (stops.length < 2) bad.push(w + ' no paper'); for (const t of e.querySelectorAll('p,blockquote,b,i,button span')) { const cs = getComputedStyle(t); if (!t.innerText.trim()) continue; small = Math.min(small, parseFloat(cs.fontSize)); if (t.scrollWidth > t.clientWidth + 1 && cs.display !== 'inline') bad.push(w + ' wide ' + t.className); for (const s of stops) con = Math.min(con, cr(cs.color, s)); const q = t.getBoundingClientRect(); if (q.right > R.right + .5 || q.left < R.left - .5) bad.push(w + ' runs out ' + (t.className || t.tagName)); }
        for (const t of e.querySelectorAll('button')) low = Math.min(low, t.getBoundingClientRect().height); const sc = document.scrollingElement; if (sc.scrollWidth > vw + 1) bad.push(w + ' page wide'); } return { n, bad: bad.slice(0, 6), m: bad.length, small, low: Math.round(low), con: +con.toFixed(2) }; });
    ok(r.n > 35 && !r.m && r.small >= 13 && r.low >= 44 && r.con >= 4.5, `${w}×${h}${size === 'large' ? ' large' : ''}${font === 'easy' ? ' easy' : ''} ${mode}: the longest of them fit (${r.n} cards, smallest text ${r.small}px, button ${r.low}px, contrast ${r.con})` + (r.m ? ' — ' + r.bad.join(' | ') : '')); await pg.context().close(); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : '')); await b.close(); srv.close && srv.close();
  if (ONLY) { console.log(`\nPARTIAL RUN (${ONLY}): ${fails} failed`); process.exit(fails ? 1 : 2); }
  console.log(fails ? `\n${fails} FAILED` : '\nfamous lines stand on their words\' cards, and nowhere a word is asked'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

/* THE BREAKS (26 Dec 2026), each one replacement in a scratch root, and the part that failed:
     places — the end of a round picking a missed word first; a study card showing its line before it is turned; the bold one letter short
     asked  — the same study card; a panel under the word being typed in the words to revise (the count of doors fails as well)
     more   — the button drawn for every plan; the way back forgetting the card; Esc not heard
     swipe  — a line shown before dealt again; words of any step; a line in every round
     fit    — a 30px button; an 11px label; a pale credit (2.2 to 1)
   The first version of `swipe` moved only Date.now: the deck reads the day through new Date() too, so sixty rounds were one day over and over. */
