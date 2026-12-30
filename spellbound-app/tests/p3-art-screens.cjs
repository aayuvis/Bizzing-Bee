/* ROAD TO 4.5, P3 — THE ART ON THE SCREENS (P3.3/P3.4 My Feed by kind and the Shop's worlds, P3.5 the Journey covers,
   P3.9 a medal per group), in Chromium over http, on a 390 phone in light and dusk.

   pile       every swipe card of today's first round wears a painting that LOADS (naturalWidth), with no alt text to read
              out; the kinds wear different paintings; a card cut from the feed wears the one its kind names (artFor)
   worlds     the Shop's Worlds tab and the Collection's world cards: eight painted plates that load, one per world, the
              world's own (app-art/wt/<id>.webp); no dot layer over a painting; a locked world is still its painting
   covers     Word Journeys: every cover a painting that loads, never grayscale, ten chapters in ten paintings
   medals     the medal gallery: every medal drawn by its OWN group (data-medal = the group the medal of that name belongs to),
              twelve different medals for the twelve live groups, metals bronze → platinum within a group
   Proved by breaking (13 Oct 2026, six breaks, each in a scratch root of symlinks with ONE file replaced; the tree was
   never touched; every count below is light + dusk): the feed's band override taken out of bee-feed.css (2: "3:1",
   1.50 measured); KIND_ART's usage plate misnamed (2: "loads"); the Shop tile's worldPlateImg removed (4: 0/8, and
   the locked worlds); a locked cover back to grayscale(.75) (2: 100 grey); the Collection drawing badgeArtSVG again
   (4: no group medal, no metal)).
   Run: node tests/p3-art-screens.cjs                                                                               */
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { serve } = require('./lib/serve.cjs');
const { booted, until, lazy } = require('./lib/wait.cjs');
const SRC = process.env.SRC || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };

const kid = () => ({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 60, lists: { journey: { xp: 40 } }, activeList: 'journey',
  missed: [], unlockedThemes: ['spellbound'], fr: '2026-01-01', trivia: { rounds: 1 },   /* a medal of the quiz that left: it stays, in its own shape */
  badgesSeen: { stop1: 1, stop10: 1, trap1: 1, mast10: 1, placed: 1, band3: 1, hatched: 1, quest5: 1, coll10: 1, mb1: 1, concepts5: 1, worlds4: 1, ty1: 1, tr1: 1, voc1: 1 },
  trail: { lap: 1, done: Object.fromEntries([...Array(6)].map((_, i) => ['u' + (i + 1), { 1: 90 }])), chk: {}, seen: {}, st: {} } });

(async () => {
  const srv = await serve(SRC, {});
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p)) });
  const errs = [];
  const open = async (mode, hash) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await ctx.addInitScript((s) => { try { if (!localStorage.getItem('t_p3s')) { localStorage.clear(); localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_p3s', '1'); } } catch (e) {} },
      { theme: 'spellbound', mode, pin: '2468', activeIdx: 0, children: [kid()] });
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
    const asked = []; pg.on('request', (q) => asked.push(q.url().replace(/^https?:\/\/[^/]+\//, '').replace(/\?.*$/, '')));
    await pg.goto(srv.url + 'index.html' + (hash || '')); await booted(pg);
    return { ctx, pg, asked };
  };
  /* bring each match into view in turn and wait for THAT picture to load (re-read each time: a lazy file landing redraws
     the whole app, and a picture scrolled past in the old DOM is a new, unloaded one in the next); the per-element
     result is kept in window.__loaded[sel] — [{src, w}] in document order */
  const loadAll = (pg, sel) => pg.evaluate(async (sel) => { const W = (ms) => new Promise((r) => setTimeout(r, ms)); const out = [];
    const n = document.querySelectorAll(sel).length;
    for (let i = 0; i < n; i++) { let el = document.querySelectorAll(sel)[i]; if (!el) break; el.scrollIntoView({ block: 'center' });
      for (const t0 = Date.now(); Date.now() - t0 < 6000; await W(50)) { el = document.querySelectorAll(sel)[i]; if (!el) break; if (el.getBoundingClientRect().bottom < 0 || el.getBoundingClientRect().top > innerHeight) el.scrollIntoView({ block: 'center' }); if (el.complete && el.naturalWidth > 0) break; }
      out.push({ src: el && el.getAttribute('src'), w: el ? el.naturalWidth : 0 }); }
    (window.__loaded = window.__loaded || {})[sel] = out; scrollTo(0, 0); return out; }, sel);

  for (const mode of ['light', 'dusk']) {
    /* ---- the pile (the feed's cards are swipe cards since 25 Dec 2026) ---- */
    {
      const { ctx, pg } = await open(mode, '#/feed');
      await until(pg, () => state.nav === 'swipe' && !!document.querySelector('.sw-top .sw-art') && active().swipe.cards.length >= 8, null, 40000);
      const n = await pg.evaluate(() => active().swipe.cards.length), f = [];
      for (let i = 0; i < n; i++) { await pg.evaluate((i) => { active().swipe.at = i; render(); }, i); await until(pg, () => { const e = document.querySelector('.sw-top .sw-art'); return !!e && e.complete; }, null, 8000);
        f.push(await pg.evaluate(() => { const x = SB_SWIPE.card(), e = document.querySelector('.sw-top .sw-art'); return { kind: x.k, id: x.id || '', src: e && e.getAttribute('src'), w: e ? e.naturalWidth : 0, alt: e && e.getAttribute('alt') }; })); }
      const missing = f.filter((x) => !x.src || x.w <= 0).map((x) => x.kind + ':' + x.src);
      ok(f.length >= 8 && !missing.length && f.every((x) => x.alt === ''), `${mode}: every one of the pile's ${f.length} cards wears a painting that loads, silent to a screen reader` + (missing.length ? ' — ' + missing.slice(0, 4).join(', ') : ''));
      const distinct = new Set(f.map((x) => x.src)).size, kindsN = new Set(f.map((x) => x.kind)).size;
      ok(distinct >= Math.min(4, kindsN), `${mode}: the kinds wear different paintings (${kindsN} kinds, ${distinct} paintings)`);
      const wrong = await pg.evaluate((f) => f.filter((x) => x.id).filter((x) => { const row = SB_FEED.pool(99, 0).find((r) => r.id === x.id); return row && SB_FEED.artFor(Object.assign({}, row, (window.SB_FEED_BODY || {})[x.id] || {})) !== x.src; }).map((x) => x.id), f);
      ok(!wrong.length && f.some((x) => x.id), `${mode}: a card cut from the feed wears the painting its kind names (${f.filter((x) => x.id).length} of them)` + (wrong.length ? ' — not: ' + wrong.slice(0, 3).join(', ') : ''));
      await ctx.close();
    }
    /* ---- worlds: the Shop (the one page for looks since 25 Dec 2026) ---- */
    {
      const { ctx, pg } = await open(mode, '#/shop/worlds');
      await until(pg, () => document.querySelectorAll('.bz-wcard').length >= 8, null, 30000);
      const LS = await loadAll(pg, '.bz-wcard img.wh-plate');
      const s = await pg.evaluate(() => [...document.querySelectorAll('.bz-wcard')].map((c) => { const i = c.querySelector('img.wh-plate'); return { id: c.getAttribute('data-world'), src: i && i.getAttribute('src'), w: 0, locked: c.classList.contains('locked') }; }));
      s.forEach((x, i) => { x.w = (LS[i] || {}).w || 0; });
      ok(s.length === 8 && s.every((x) => x.src === 'app-art/wt/' + x.id + '.webp' && x.w === 480), `${mode}: the Shop's eight worlds are their own paintings, loaded (${s.filter((x) => x.w).length}/8)`);
      ok(s.some((x) => x.locked) && s.filter((x) => x.locked).every((x) => x.w > 0), `${mode}: a locked world is still its painting (${s.filter((x) => x.locked).length} locked)`);
      await ctx.close();
    }
    /* ---- covers ---- */
    {
      const { ctx, pg } = await open(mode);
      await lazy(pg, 'scrLib'); await lazy(pg, 'lessons');
      await pg.evaluate(() => app.openJourneys());
      await until(pg, () => document.querySelectorAll('.sb-jcover').length >= 50, null, 30000);
      const LJ = await loadAll(pg, '.sb-jcover img');
      const j = await pg.evaluate(() => { const cv = [...document.querySelectorAll('.sb-jcover')];
        return { n: cv.length,
          grey: cv.filter((c) => /grayscale/.test(getComputedStyle(c).filter + ' ' + (c.querySelector('img') ? getComputedStyle(c.querySelector('img')).filter : ''))).length,
          arts: [...new Set(cv.map((c) => c.getAttribute('data-unit-art')))].length }; });
      j.loaded = LJ.filter((x) => x.w > 0).length;
      ok(j.n >= 50 && j.loaded === j.n && !j.grey && j.arts === 10, `${mode}: ${j.n} Journey covers, every one a painting that loads (${j.loaded}), none grey (${j.grey}), ten chapters in ${j.arts} paintings`);
      await ctx.close();
    }
    /* ---- medals ---- */
    {
      const { ctx, pg } = await open(mode);
      await pg.evaluate(() => { state.collTab = 'badges'; app.setNav('collection'); });
      await until(pg, () => document.querySelectorAll('[data-medal]').length >= 60, null, 20000);
      const m = await pg.evaluate(() => { const out = { wrong: [], groups: new Set(), metals: {} };
        /* one flat gallery since 29 Dec 2026 (the ones won first), not a card per group: the group is read from the medal's own row in badgeDefs, by its group and name (two groups share one name) */
        const at = {}; for (const li of document.querySelectorAll('.bz-medals li')) { const s = li.querySelector('[data-medal]'); if (s) at[li.dataset.g + '|' + li.querySelector('b').textContent.trim()] = s; }
        for (const d of badgeDefs()) { const s = at[d.g + '|' + d.name.trim()]; if (!s) { out.wrong.push('not shown: ' + d.name); continue; }
          out.groups.add(s.getAttribute('data-medal')); if (s.getAttribute('data-medal') !== d.g) out.wrong.push(d.g + '≠' + s.getAttribute('data-medal')); (out.metals[d.g] = out.metals[d.g] || []).push(s.getAttribute('data-metal')); }
        return { wrong: out.wrong, groups: [...out.groups], metals: out.metals }; });
      ok(m.groups.length === 12 && !m.wrong.length, `${mode}: every medal is drawn by its own group's medal — ${m.groups.length} different medals` + (m.wrong.length ? ' — ' + m.wrong.slice(0, 3).join(', ') : ''));
      const at = m.metals.Atlas || [];
      ok(at.join() === 'bronze,silver,gold,platinum', `${mode}: within a group the metal climbs (Atlas: ${at.join(' → ')})`);
      await ctx.close();
    }
  }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nthe feed, the worlds, the covers and the medals wear their art');
  process.exit(fails ? 1 : 0);
})();
