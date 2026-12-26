/* THE CARDS BEHIND THE SWIPE PILE, in Chromium, over http.                                    @check

   This was My Feed's screen test. The owner merged the page into the swipe cards (25 Dec 2026: "my feed and swipe must be
   merged"): the page, its tab, its keys and its styles are gone, and what the feed KNEW is held here, on the pile:
   doors      #/feed is the pile; there is no nav, tab, button or stylesheet of the old page
   level      the cards are the child's region: nothing above the next one, and a child further along the road is dealt
              different "now" cards
   counts     every region's place card says the number its own board prints ("Stop n of N") and the journey card quotes
              (SB_TRAIL_NEXT().stops) — lap 1, and lap 2 re-cut by SB_FEED.lapCut (the 4.5 brief, P0.14)
   due        a word whose mastery record slipped, its gap over, leads the hand, and says so
   kinds      every kind of card My Feed showed is dealt to the pile over a run of rounds, each under a label of its own
   open       a reading card carries the way to the thing itself; it opens it, and Back is the same card of the same round
   why        a card says why it is there when that says something, and an origin card names its dictionary
   groups     a round loads only the level indexes the child can be shown and the body chunks its hands live in
   routes     every card's route opens the real screen it names (all of them)
   demo       ?demo deals a sample round and leaves the real household's storage untouched
   Tests BEHAVIOUR through the app's globals (state, app, SB_FEED, BZ_FEED) — never source text, so it holds on the
   minified deploy tree. What the pile looks like, counts and pays: tests/swipe-cards.cjs. What the cards say: feed-content.
   Run: node tests/feed-cards.cjs        (FEED_ROUTES=n opens only the first n routes; FEED_DEBUG=1) */
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { serve } = require('./lib/serve.cjs');
const { booted, until, frames } = require('./lib/wait.cjs');
const SRC = process.env.SB_ROOT || process.env.SRC || path.resolve(__dirname, '..');
const PORT = +(process.env.SB_FEED_PORT || 0);
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };

const kidOf = (o) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 0, lists: { journey: { xp: 12 } }, activeList: 'journey',
  missed: [], unlockedThemes: ['spellbound'], trail: { lap: 1, done: { u1: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } }, o || {});
const seedOf = (mode, kid) => ({ theme: 'spellbound', mode: mode || 'light', pin: '2468', activeIdx: 0, children: [kid || kidOf()] });

(async () => {
  const srv = await serve(SRC, { port: PORT });
  const BASE = `${srv.url}index.html`;
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p)) });
  const errs = [];
  async function open(o) {
    o = o || {};
    const opts = { viewport: o.phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: !!o.phone, hasTouch: !!(o.phone || o.touch),
      deviceScaleFactor: 1, colorScheme: o.dark ? 'dark' : 'light', serviceWorkers: 'block' };
    /* o.persist: a PERSISTENT profile (13 Oct 2026) for a block that reloads, or leaves and comes back, then reads storage. An off-the-record
       context can start that new page on EMPTY storage under load (pin-mandatory measured it: off-the-record 3 of 48 reloads empty, on-disk 0 of 72) */
    const dir = o.persist ? fs.mkdtempSync(path.join(require('os').tmpdir(), 'sb-feed-profile-')) : null;
    const ctx = dir ? await chromium.launchPersistentContext(dir, Object.assign({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p)) }, opts))
      : await b.newContext(opts);
    await ctx.addInitScript(([s, t]) => { try { if (/storage-probe\.html$/.test(location.pathname)) return; /* wait.cjs reloadSettled's probe tab has no sessionStorage */ if (!sessionStorage.getItem('t_seed')) { localStorage.clear(); localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_splash', '0'); if (t) localStorage.setItem('sb_tester', '1'); sessionStorage.setItem('t_seed', '1'); } } catch (e) {} }, [o.seed || seedOf(), !!o.tester]);
    /* count every sound: a clip, a speech utterance, or WebAudio starting */
    await ctx.addInitScript(() => { window.__snd = 0; const A = window.Audio; window.Audio = function () { window.__snd++; return new A(...arguments); };
      try { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__snd++; return sp(u); }; } catch (e) {} });
    const pg = ctx.pages()[0] || await ctx.newPage();
    pg.on('pageerror', e => errs.push(e.message.slice(0, 200)));
    await pg.goto(BASE + (o.q || '')); await ready(pg);
    return { ctx, pg, dir };
  }
  /* booted, and the Atlas frontier in hand (the road, trail-home.js — a boot script since P1.13 step 3; it was
     trail-data.js, boot-lazy's FIRST file): the
     feed's level IS the child's Atlas region, so a feed drawn before it lands is drawn for
     nobody in particular — the old 2.6s pause stood for exactly this */
  const ready = async pg => { await booted(pg); await until(pg, () => { try { return SB_SHELL.nextStep().ready; } catch (e) { return false; } }, null, 30000); };
  /* the pile is open when a round is dealt and its card is drawn */
  const openPile = async pg => { await pg.evaluate(() => app.openSwipe());
    await until(pg, () => state.nav === 'swipe' && !!document.querySelector('.sw-top') && !!active().swipe.cards.length, null, 40000); await frames(pg, 2); };
  /* a hand of every reading and asking kind, waited for (its files arrive on the first call) */
  const hand = async (pg, o) => { await until(pg, o => { const h = SB_FEED.hand(o); if (h) window.__h = h; return !!h; }, o, 40000); return pg.evaluate(() => window.__h.map(x => ({ id: x.id, kind: x.kind, why: x.why, route: x.route || '' }))); };

  /* ---- doors ---- */
  {
    const { ctx, pg } = await open({ q: '#/feed' });
    const at = await until(pg, () => state.nav === 'swipe' && !!document.querySelector('.sw-top'), null, 40000);
    const r = await pg.evaluate(() => { app.setSimpleTab ? 0 : 0; const css = [...document.querySelectorAll('link')].filter(l => /feed\.css/.test(l.href)).length; return { css, old: !!document.querySelector('.sb-feedpage,.bzf-card'), hash: location.hash }; });
    ok(at && !r.old && !r.css && r.hash === '#/swipe', `#/feed, the old address, is the pile (${r.hash})`);
    const g = await pg.evaluate(() => { const asked = Object.keys(SB_LAZY.reg).filter(n => /^feed[IB]\d/.test(n)), idx = asked.filter(n => /^feedI/.test(n)).map(n => n.slice(5)), M = SB_FEED_META;
      const nx = SB_SHELL.nextStep(), want = SB_FEED.groupsFor(SB_FEED.levelOf(nx)).map(String); return { idx, want, bod: asked.filter(n => /^feedB/.test(n)).length, all: Object.keys(M.body).length }; });
    ok(g.idx.length && g.idx.every(n => g.want.includes(n)) && g.bod > 0 && g.bod < g.all, `a round loads only what it can deal: indexes ${g.idx.join(' ')} of ${g.want.join(' ')}, ${g.bod} of ${g.all} body files`);
    await ctx.close();
  }

  /* ---- level: the child's region, and a different hand further along ---- */
  {
    const done = {}; for (let i = 1; i <= 24; i++) done['u' + i] = { 1: 90 };
    const chk = {}; for (let n = 1; n <= 12; n++) { chk['1:meadow:' + n] = 90; chk['1:library:' + n] = 90; }
    const far = kidOf({ trail: { lap: 1, done, chk, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } });
    const runs = [];
    for (const seed of [seedOf(), seedOf('light', far)]) {
      const { ctx, pg } = await open({ seed });
      await openPile(pg);
      const ids = (await hand(pg, { kinds: ['word', 'spotlight', 'hook', 'origin', 'usage', 'lesson', 'quiz', 'play'], n: 20, each: 4 })).map(x => x.id);
      runs.push(await pg.evaluate(ids => { const nx = SB_SHELL.nextStep(), L = SB_FEED.levelOf(nx), by = {}; Object.values(SB_FEED_IDX).flat().forEach(r => { by[r[0]] = r[2]; });
        return { L, name: SB_FEED.levelName(L), now: ids.filter(id => by[id] === L), above: ids.filter(id => by[id] > L + 1).length }; }, ids));
      await ctx.close();
    }
    ok(runs[0].L === 1 && runs[1].L > 1, `the level is the child's Word Atlas region: ${runs[0].name} (${runs[0].L}) → ${runs[1].name} (${runs[1].L})`);
    ok(runs.every(x => x.above === 0), 'nothing above the next region is dealt');
    ok(runs[0].now.length && runs[1].now.length && !runs[0].now.some(id => runs[1].now.includes(id)), `moving up the road changes the "now" cards (${runs[0].now.length} → ${runs[1].now.length}, none shared)`);
  }

  /* ---- counts: a place card says what its region's BOARD says (the 4.5 brief, P0.14/P0.15) ----
     For each of the nine regions a child is put at its first stop — on lap 1, and on lap 2 where the region
     has lap-2 stops (the Meadow and the Library do not) — and the board
     is opened: the "Stop n of N" its own stop card prints, SB_TRAIL_NEXT().stops (Home's "Stop n of N")
     and the place card's number must all be one number. The lap-1 card is the one the build cut (read from
     feed/ here, in node); a lap-2 child sees the card re-cut for their lap by SB_FEED.lapCut. Proved by
     breaking: build-feed's place card back on units.length → the check fails with all nine regions off on lap 1 (Meadow 13 on the board, 11 on the card; the Big Stage 2 and 15). */
  {
    const FD = path.join(SRC, 'feed'), body = {};
    fs.readdirSync(FD).filter(f => /^fb\d/.test(f)).forEach(f => { const t = fs.readFileSync(path.join(FD, f), 'utf8');
      const m = t.match(/"pl-[a-z]+":\{[^}]*\}/g) || []; m.forEach(x => { const o = JSON.parse('{' + x + '}'); Object.assign(body, o); }); });
    const { ctx, pg } = await open();
    const got = await pg.evaluate(async (cards) => {
      await new Promise(r => SB_LAZY.need(['atlas', 'feed'], r));
      const out = [];
      for (const lap of [1, 2]) for (const act of SB_TRAIL.honey.acts) {
        if (!SB_TRAIL_ROAD.count(SB_TRAIL, act.id, lap)) continue;   // the Meadow and the Library have no lap-2 stops: no board to open
        const c = active(); c.trail = { lap, done: {}, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {}, ambV: {} };
        for (const n of SB_TRAIL_ROAD.nodes(SB_TRAIL, 'honey', lap)) { if (n.act === act.id) break;
          if (n.kind === 'unit') c.trail.done[n.u.id] = { [lap]: 90 }; else c.trail.chk[lap + ':' + n.id] = 90; }
        state.trailCourse = 'honey'; state.villain = null;
        const nx = SB_TRAIL_NEXT();
        app.trailAct('honey|' + act.id); render();
        const pop = (document.querySelector('.atlas-pop') || {}).textContent || '';
        const m = pop.match(/Stop \d+ of (\d+)/);
        const card = cards['pl-' + act.id];
        const shown = card && (lap === 1 ? card : SB_FEED.lapCut(Object.assign({ kind: 'place' }, card)));
        const n = shown && +(String(shown.body).match(/^(\d+) stops on this road/) || [])[1];
        out.push({ act: act.id, lap, board: m ? +m[1] : null, here: nx && nx.actId === act.id ? nx.stops : null, card: n || null });
      }
      return out;
    }, body);
    const off = got.filter(x => !(x.board && x.board === x.here && x.here === x.card));
    ok(got.filter(x => x.lap === 1).length === 9 && got.length >= 15 && !off.length, `every region's place card counts its road as the board does, lap 1 and the ${got.length - 9} regions with a lap 2 (board · Home · card): ` +
      got.filter(x => x.lap === 1).map(x => x.act + ' ' + x.board + '·' + x.here + '·' + x.card).join(' ') + (off.length ? ' — OFF: ' + JSON.stringify(off.slice(0, 4)) : ''));
    await ctx.close();
  }

  /* ---- due: a slipped word leads the hand ---- */
  {
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    const ts = Date.now() - 3 * 864e5;
    const kid = kidOf({ mast: { circus: { b: 1, due: today - 1, d: today - 3, ok: 2, n: 3, miss: 1, lp: 1, sl: ts, at: ts } } });
    const { ctx, pg } = await open({ seed: seedOf('light', kid) });
    await openPile(pg);
    const h = await hand(pg, { kinds: ['hook', 'origin', 'word', 'spotlight', 'usage', 'saying'], n: 12, each: 5 });
    ok(/circus/.test(h[0].id) && /slipped on \w+day — its gap is over/.test(h[0].why || ''), `a word that slipped leads the hand: ${h[0].id} — "${h[0].why}"`);
    const y = await pg.evaluate(() => { const x = window.__h[0], S = active().swipe; S.cards.unshift(Object.assign({ k: x.kind, id: x.id, art: x.art, t: 'circus', b: x.body || 'x', w: 'circus' }, { y: swWhy(x.why) })); S.at = 0; render(); return (document.querySelector('.sw-top .sw-y') || {}).textContent || ''; });
    ok(/A word that slipped on \w+day/.test(y), `and its card says why (“${y}”)`);
    await ctx.close();
  }

  /* ---- kinds: everything My Feed showed is dealt, under its own label; and what each card can do ---- */
  {
    const { ctx, pg } = await open();
    await openPile(pg);
    /* pinned to the day's first instant of a round: thirty rounds over thirty days for one child */
    const seen = await pg.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), kinds = {}, noTag = [], noGo = [], c = active(); const real = Date.now, t0 = real();
      for (let d = 0; d < 30; d++) { Date.now = () => t0 + d * 864e5 + 1; c.name = 'Kid' + d; c.feed = { seen: (c.feed || {}).seen || {}, paid: {} }; c.swipe = { d: todayKey(), r: 1, at: 0, n: 0, cards: [], seen: {}, miss: {} };
        let D = 'wait'; for (let i = 0; i < 400 && D === 'wait'; i++) { D = swDeal(c); if (D === 'wait') await W(25); }
        for (const x of (c.swipe.cards || [])) { kinds[x.k] = (kinds[x.k] || 0) + 1; if (!SW_KIND[x.k]) noTag.push(x.k); if (!x.o && !x.g && x.k !== 'woh' && !x.go) noGo.push(x.id); } }
      Date.now = real; return { kinds, noTag, noGo, ask: SW_ASK, all: SW_WORD.concat(SW_FUN, SW_GO) }; });
    const want = ['usage', 'saying', 'lesson', 'word', 'hook', 'origin', 'spotlight', 'fun', 'sounds', 'quiz', 'play'];
    ok(want.every(k => seen.kinds[k]) && !seen.noTag.length, `thirty rounds deal ${Object.keys(seen.kinds).length} kinds of card, each with a label (${Object.entries(seen.kinds).map(([k, v]) => k + ' ' + v).join(' · ')})` + (want.filter(k => !seen.kinds[k]).length ? ' — MISSING ' + want.filter(k => !seen.kinds[k]).join(' ') : ''));
    const cut = await pg.evaluate(() => { const K = SB_FEED_META.keys.indexOf('kind'); return [...new Set(Object.values(SB_FEED_IDX).flat().map(r => r[K]))]; });
    ok(cut.every(k => seen.ask.includes(k) || seen.all.includes(k)), `every kind the build cuts has a place in a round (${cut.join(' ')})`);
    ok(!seen.noGo.length, 'every reading card knows the way to the thing itself' + (seen.noGo.length ? ' — not: ' + seen.noGo.slice(0, 5).join(' ') : ''));
    /* one lesson card: Open goes to its stop, and Back is the same card */
    await pg.evaluate(() => { const c = active(), S = c.swipe; S.d = todayKey(); S.r = 1; S.at = 1; S.cards = [{ k: 'word', id: 'a', t: 'one', b: 'two', art: 'app-art/feed/word.webp' }, { k: 'lesson', id: 'lc-u1-2', t: 'Spell it steady', b: 'A steady beat.', go: '#/stop/u1', art: 'app-art/feed/lesson.webp' }, { k: 'word', id: 'c', t: 'three', b: 'four', art: 'app-art/feed/word.webp' }]; app.openSwipe(); });
    await until(pg, () => !!document.querySelector('.sw-open'), null, 8000);
    const btn = await pg.evaluate(() => { const a = document.querySelector('.sw-open'), r = a.getBoundingClientRect(); return { h: Math.round(r.height), t: a.textContent, l: a.getAttribute('aria-label') }; });
    await pg.click('.sw-open'); const there = await until(pg, () => state.nav === 'trail' && state.trailUnit === 'u1', null, 20000);
    await pg.goBack(); const back = await until(pg, () => state.nav === 'swipe' && /Spell it steady/.test((document.querySelector('.sw-top') || {}).textContent || ''), null, 20000);
    ok(btn.h >= 44 && btn.t === 'Open' && /Spell it steady/.test(btn.l) && there && back, `a card's Open (${btn.h}px, "${btn.l}") goes to its stop, and Back is the same card`);
    const src = await pg.evaluate(async () => { await new Promise(r => SB_LAZY.need('etymSrc', r)); const w = Object.keys(SB_ETYM_SRC.w)[0]; const S = active().swipe; S.cards[1] = { k: 'origin', id: 'o', w, t: w, b: 'x', art: 'app-art/feed/origin.webp' }; render(); return { w, t: (document.querySelector('.sw-top .sb-etym-src') || {}).textContent || '', name: SB_ETYM_SRC.name }; });
    ok(src.t.includes(src.name), `an origin card names its dictionary ("${src.t.slice(0, 60)}")`);
    await ctx.close();
  }

  /* ---- routes: every card's route opens the screen it names ---- */
  {
    const { ctx, pg } = await open();
    await openPile(pg);
    await pg.evaluate(() => new Promise(r => { const M = SB_FEED_META, names = [];
      for (const g in M.index) { SB_LAZY.reg['feedI' + g] = 'feed/' + M.index[g]; names.push('feedI' + g); }
      for (const g in M.body) { SB_LAZY.reg['feedB' + g] = 'feed/' + M.body[g]; names.push('feedB' + g); }
      SB_LAZY.need(names, r); }));
    const routes = await pg.evaluate(() => { state.devUnlock = true; return [...new Set(Object.values(SB_FEED_IDX).flat().map(r => r[0]).map(id => (SB_FEED_BODY[id] || {}).route).filter(Boolean))]; });
    const bad = [];
    const t0 = Date.now();
    /* every screen route is OPENED; of the word routes (thousands), every one must find its word in the
       library the word card is drawn from, and a spread of them — every 25th — is opened as well */
    const words = routes.filter(r => /^#\/word\//.test(r));
    await pg.evaluate(() => new Promise(r => SB_LAZY.need('words', r)));
    const lost = await pg.evaluate(ws => ws.filter(r => { const w = r.slice(7), db = wordDB(); return !(db.get && db.get(nkey(w))); }), words);
    ok(!lost.length, `all ${words.length} word routes name a word the library holds` + (lost.length ? ' — ' + lost.slice(0, 5).join(' ') : ''));
    const todo = routes.filter((r, i) => !/^#\/word\//.test(r) || words.indexOf(r) % 25 === 0).slice(0, +(process.env.FEED_ROUTES || 1e9));
    for (const r of todo) {
      const res = await pg.evaluate(async r => {
        const W = ms => new Promise(ok => setTimeout(ok, ms));
        /* polled until the screen is up, for as long as a loaded machine needs (was a 3s cap) */
        location.hash = r; await W(40);
        for (const t0 = Date.now(); Date.now() - t0 < 20000;) {
          const S = state, p = r.slice(2).split('/');
          const good = p[0] === 'word' ? S.nav === 'finder' && S.finderSel && S.finderSel.w === p[1]
            : p[0] === 'stop' ? S.nav === 'trail' && S.trailUnit === p[1]
            : p[0] === 'atlas' ? S.nav === 'trail' && S.trailAct === p[2]
            : p[0] === 'play' ? S.nav === 'games' || (S.nav === 'simple' && S.sTab === 'explore') : p[0] === 'trivia' ? S.nav === 'lore' /* 4 Oct 2026: Bee Trivia split; its word stories are Word Lore's Roots (games spec §4.3) */ : p[0] === 'figurative' ? S.nav === 'figurative'
            : p[0] === 'hive' ? S.nav === 'collection' : p[0] === 'analogies' ? S.nav === 'analogy' : false;
          if (good && (document.querySelector('.sbs-mainf,.sbs-page,.sbs,.sb-stage') || {}).innerText) return true;
          await W(50);
        }
        return false;
      }, r);
      if (!res) { bad.push(r); if (process.env.FEED_DEBUG) console.log('    route failed: ' + r); }
    }
    ok(!bad.length, `all ${todo.length} of ${routes.length} routes open the screen they name (${Math.round((Date.now() - t0) / 1000)}s)` + (bad.length ? ` — ${bad.length} do not: ${bad.slice(0, 5).join(' ')}` : ''));
    await ctx.close();
  }

  /* ---- demo: a sample round that writes nothing ---- */
  {
    const { ctx, pg, dir } = await open({ touch: true, persist: true });
    /* the browser's REAL storage (the demo sandbox wraps localStorage inside the page, so the page cannot be asked) */
    const dump = async () => { const st = await ctx.storageState(); const o = {}; st.origins.forEach(x => x.localStorage.forEach(kv => { o[x.origin + ' ' + kv.name] = kv.value; })); return o; };
    await pg.goto('about:blank');
    const before = await dump();
    await pg.goto(BASE + '?demo'); await ready(pg); await openPile(pg);
    const n = await pg.evaluate(() => active().swipe.cards.length);
    for (let i = 0; i < 4; i++) await pg.evaluate(() => { const x = SB_SWIPE.card(); if (x && x.o && x.a == null) app.swPick(x.ok); app.swNext(); });
    await frames(pg, 3);
    const after = await dump();
    const changed = Object.keys(Object.assign({}, before, after)).filter(k => before[k] !== after[k]);
    ok(n >= 12, `?demo deals a sample round (${n} cards)`);
    ok(!changed.length, '?demo, questions answered in it included, leaves the household untouched' + (changed.length ? ': ' + changed.join(', ') : ''));
    await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
  }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
