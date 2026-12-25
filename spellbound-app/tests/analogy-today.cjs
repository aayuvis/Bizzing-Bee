/* analogy-today.cjs — Today's links, the twin pair and Your links, on the glass (browser, ~1.5 min; ONLY=<part>, which never exits 0)

   Owner, 24 Dec 2026: "We will look at the analogy engine next with new words and old too and make it 3x better". The rules of the
   round are analogy-more.cjs's (node); this is what a child sees and touches, in the five-tab layout:
     play   a phone, by touch: the card over the map → ten; a twin pair is four whole pairs, one right; a miss shows both links, holds, and
            "What the words mean" opens the meanings; it comes back; the end says so; the map says how today went; a tile starts its kind
     keys   a desktop, by keyboard alone: the address opens the ten, A–E picks, W opens the meanings, Enter goes on, to the end
     fit    four widths, day and dusk, the easy font and Large text on the phones: every text inside its box, controls 44px, one honey button
            on the map
   Proved by breaking (one file each in a scratch root, SB_ROOT): the list at the foot of this header.
     · the meanings' key taken out of onKey → keys · the comeback dropped from pick() → play · today's line not kept (rec().today) → play
     · `.anl-kinds` two fixed 240px columns → fit · the twin's lines kept in the two-column answers → fit                     */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const W = require('./lib/wait.cjs');
const { EASY, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), URL = 'file://' + ROOT + '/index.html', ONLY = process.env.ONLY || '';
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 0, lists: { journey: { xp: 30 } }, activeList: 'journey' };
async function open(b, o) { const vp = o.vp || { width: 390, height: 844 }, phone = vp.width < 500;
  const ctx = await b.newContext({ viewport: vp, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  await ctx.addInitScript(([k, o]) => { if (localStorage.getItem('t_seed')) return;
    localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.big ? 'large' : 'normal', af: o.big ? 'easy' : 'std', activeIdx: 0, children: [k] }));
    localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_seed', '1'); }, [Object.assign({}, KID, o.kid || {}), o]);
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(URL + (o.hash || '#/analogies')); await W.booted(pg); if (o.big) await pg.addStyleTag({ content: EASY }); return { ctx, pg, errs }; }
const G = (pg) => pg.evaluate(() => { const g = state.anl && state.anl.run; return g && { kind: g.kind, i: g.i, n: g.n, phase: g.phase, picked: g.picked, right: g.right, asked: g.asked, ans: g.q && g.q.ans, id: g.q && g.q.id, again: g.q && g.q.again | 0, twin: g.q && !!g.q.twin, opts: g.q && g.q.opts, bans: g.bq && g.bq.ans, d: g.q && g.q.d, lesson: g.q && g.q.lesson }; });
const at = (pg, f, a) => W.until(pg, f, a, 8000);
const go = async (pg, sel, touch) => (touch ? pg.tap(sel) : pg.click(sel));

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    if (!ONLY || ONLY === 'play') { console.log('play');
      const { ctx, pg, errs } = await open(b, {}); ok(await at(pg, () => !!document.querySelector('.anl-today button')), 'the map opens with Today\'s links over it');
      ok(await pg.evaluate(() => { const t = document.querySelector('.anl-today').getBoundingClientRect(), m = document.querySelector('.anl-board').getBoundingClientRect(); return t.bottom <= m.top && t.bottom <= innerHeight; }), 'above the board, whole on the first screen');
      const st0 = await pg.evaluate(() => [...document.querySelectorAll('.anl-kind .anl-kst')].map((x) => x.textContent.trim())); ok(st0.length >= 8 && st0.every((x) => x === 'Not tried yet'), 'before a first round every kind is not tried yet');
      await pg.tap('.anl-today button'); await at(pg, () => !!(state.anl.run && state.anl.run.q)); let g = await G(pg); ok(g.kind === 'today' && g.n === 10, `one tap starts ten (${g.n})`);
      const kinds = new Set(); let slipT = null, slipA = null, backs = 0, twins = 0, bad = [], guard = 0;
      while ((g = await G(pg)) && g.phase !== 'done' && guard++ < 30) {
        if (g.phase === 'bridge') { await pg.tap(`[data-arg="bridge:${g.bans}"]`); await at(pg, () => state.anl.run.phase === 'pick'); continue; }
        if (g.again) backs++; kinds.add(await pg.evaluate((id) => SB_ANALOGY.items[id][0], g.id));
        const o = await pg.evaluate(() => ({ n: document.querySelectorAll('.anl-opt').length, h: Math.min(...[...document.querySelectorAll('.anl-opt')].map((x) => x.getBoundingClientRect().height)), t: document.querySelector('.anl-run').innerText }));
        if (o.h < 44) bad.push('an answer is ' + o.h + 'px');
        if (g.twin) { twins++; if (o.n < 3 || !g.opts.every((x) => / is to /.test(x))) bad.push('a twin without its pairs'); if (!/linked the same way/.test(o.t)) bad.push('a twin does not ask for one'); }
        const miss = !g.again && ((g.twin && !slipT) || (!g.twin && !slipA)); const i = miss ? (g.ans + 1) % g.opts.length : g.ans; if (miss) { if (g.twin) slipT = g; else slipA = g; }
        const at0 = g.i; await pg.tap(`.anl-opt[data-arg="pick:${i}"]`);
        if (miss) { await at(pg, () => !!document.querySelector('.anl-miss')); await pg.waitForTimeout(1800); const h = await pg.evaluate(() => ({ i: state.anl.run.i, t: document.querySelector('.anl-miss').innerText, m: !!document.querySelector('.anl-mean') }));
          if (h.i !== at0) bad.push('a miss did not hold'); if (g.twin && !(/The link:/.test(h.t) && /Its twin:/.test(h.t) && /Yours is/.test(h.t))) bad.push('a twin miss does not show both links: ' + h.t.slice(0, 80)); if (!g.twin && !/say it in the sentence|in the sentence/i.test(h.t) && !/different|family|opposite/i.test(h.t)) bad.push('a miss does not say why: ' + h.t.slice(0, 90));
          if (!h.m) bad.push('no way to the meanings'); else { await pg.tap('.anl-mean'); await at(pg, () => !!document.querySelector('.anl-means')); const m = await pg.evaluate(() => [...document.querySelectorAll('.anl-means div')].map((x) => [x.querySelector('dt').textContent, x.querySelector('dd').textContent, SB_ANALOGY.gloss[x.querySelector('dt').textContent]])); if (!m.length || m.some((x) => x[1] !== x[2])) bad.push('meanings are not the cards\''); }
          await pg.tap('.anl-miss [data-arg="cont"]'); }
        await at(pg, (n) => state.anl.run.i !== n || state.anl.run.phase === 'done', at0); }
      ok(!bad.length, 'every question by touch, a miss held with its links and its meanings' + (bad.length ? ' — ' + bad.slice(0, 3).join(' | ') : '')); ok(twins >= 2, `${twins} asked for a twin pair`); ok(backs === 2, `both missed ones came back in the round (${backs})`);
      g = await G(pg); ok(g.phase === 'done' && g.asked === 10 && g.right === 8, `ten asked, eight right (${g.right} of ${g.asked})`); ok(/come back tomorrow/.test(await pg.evaluate(() => document.querySelector('.anl-run').innerText)), 'the end says the missed ones come back tomorrow');
      await pg.evaluate(() => app.anl('map')); await at(pg, () => !!document.querySelector('.anl-today.done')); ok(/8 of 10 right today/.test(await pg.evaluate(() => document.querySelector('.anl-today').innerText)), 'and the map says how today went');
      const sh = await pg.evaluate(() => [...document.querySelectorAll('.anl-kind')].map((x) => [x.getAttribute('data-arg'), x.querySelector('.anl-kst').textContent.trim(), x.innerText])); ok(sh.length >= 8 && sh.every((x) => x[1]) && !sh.some((x) => /\d/.test(x[2])), `Your links: ${sh.length} kinds, each in words, no numbers`); ok(sh.some((x) => x[1] === 'Just started') && [...kinds].every((k) => { const x = sh.find((y) => y[0] === 'kind:' + k); return !x || x[1] !== 'Not tried yet'; }), `each kind asked says it is started (${kinds.size} asked)`);
      const kind = await pg.evaluate(() => { const x = document.querySelector('.anl-kind'); x.scrollIntoView({ block: 'center' }); return x.getAttribute('data-arg').slice(5); }); await pg.tap('.anl-kind'); await at(pg, () => state.anl.run && state.anl.run.kind === 'kind'); g = await G(pg); ok(g.lesson === kind && g.n === 8, `a tile starts eight of its own kind (${kind})`);
      ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : '')); await ctx.close(); }

    if (!ONLY || ONLY === 'keys') { console.log('keys');
      const { ctx, pg, errs } = await open(b, { vp: { width: 1280, height: 800 }, hash: '#/analogies/today' }); await at(pg, () => !!(state.anl && state.anl.run && state.anl.run.q)); let g = await G(pg); ok(g && g.kind === 'today', '#/analogies/today opens the ten');
      let guard = 0, meant = false, missed = 0; while ((g = await G(pg)) && g.phase !== 'done' && guard++ < 30) { if (g.phase === 'bridge') { await pg.keyboard.press(String(g.bans + 1)); await at(pg, () => state.anl.run.phase === 'pick'); continue; }
        const miss = !missed && !g.again; if (miss) missed++; await pg.keyboard.press('ABCDE'[miss ? (g.ans + 1) % g.opts.length : g.ans]); if (miss) { await at(pg, () => !!document.querySelector('.anl-miss')); await pg.keyboard.press('w'); meant = await at(pg, () => !!document.querySelector('.anl-means')); }
        await pg.keyboard.press('Enter'); await at(pg, (n) => state.anl.run.i !== n || state.anl.run.phase === 'done', g.i); }
      ok(g && g.phase === 'done' && g.right === 9, 'ten by the keyboard alone, to the end'); ok(meant, 'W opens the meanings on a miss'); ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : '')); await ctx.close(); }

    if (!ONLY || ONLY === 'fit') { console.log('fit'); let n = 0; const bad = [];
      const one = async (o) => { const { ctx, pg, errs } = await open(b, o), tag = `${o.vp.width} ${o.mode}${o.big ? ' large+easy' : ''}`; await at(pg, () => !!document.querySelector('.anl-today button'));
        const look = async (what) => { await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const f = await pg.evaluate(fitCheck); n++; f.bad = f.bad.filter((x) => !/^img "" sticks out of \.anl-stop/.test(x)); /* the child's own badge sits on the stop's corner by design */ if (f.bad.length) bad.push(`${tag} ${what}: ${f.bad.slice(0, 3).join('; ')}`); };
        await look('map'); const hon = await pg.evaluate(() => { const c = getComputedStyle(document.querySelector('.anl-tdb')).backgroundColor; return [...document.querySelectorAll('.anl-page button')].filter((x) => x.getClientRects().length && getComputedStyle(x).backgroundColor === c).length; }); if (hon !== 1) bad.push(`${tag} map: ${hon} honey buttons`);
        /* the longest twin pairs and the longest misses the data can bring, not the day's draw */
        const pick = await pg.evaluate(() => { const D = SB_ANALOGY, ids = Object.keys(D.items), T = [], M = []; ids.forEach((id) => { const q = SB_ANL._twin(id, 4, 'fit'); if (q) T.push([Math.max(...q.opts.map((x) => x.length)) + q.a.length + q.b.length, id]); const it = D.items[id]; M.push([it.slice(2).join('').length + (D.gloss[it[2]] || '').length + (D.gloss[it[3]] || '').length, id]); });
          const top = (L) => L.sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]); return { T: top(T), M: top(M) }; });
        await pg.evaluate(() => app.anl('today')); await at(pg, () => !!(state.anl.run && state.anl.run.q));
        for (const id of pick.T) { await pg.evaluate((id) => { const g = state.anl.run; g.q = SB_ANL._twin(id, 4, 'fit'); g.phase = 'pick'; g.picked = null; g.mean = 0; render(); }, id); await look('twin ' + id); await pg.evaluate(() => { const g = state.anl.run; g.picked = (g.q.ans + 1) % g.q.opts.length; g.mean = 1; render(); }); await look('twin missed ' + id); }
        for (const id of pick.M) { await pg.evaluate((id) => { const g = state.anl.run; g.q = SB_ANL._question(id, 4, 'fit'); g.phase = 'pick'; g.picked = null; g.mean = 0; render(); }, id); await look('asked ' + id); await pg.evaluate(() => { const g = state.anl.run; g.picked = (g.q.ans + 1) % g.q.opts.length; g.mean = 1; render(); }); await look('missed ' + id); }
        if (errs.length) bad.push(tag + ' page error ' + errs[0]); await ctx.close(); };
      const V = [[360, 740], [390, 844], [768, 1024], [1280, 800]].flatMap(([width, height]) => ['light', 'dusk'].map((mode) => ({ vp: { width, height }, mode }))).concat([{ vp: { width: 360, height: 740 }, mode: 'light', big: 1 }, { vp: { width: 390, height: 844 }, mode: 'dusk', big: 1 }]);
      const Q = V.slice(); await Promise.all([0, 1, 2].map(async () => { while (Q.length) await one(Q.shift()); }));
      ok(!bad.length, `${n} screens: every text inside its box, controls 44px, one honey button on the map` + (bad.length ? ` — ${bad.length}:\n         ` + bad.slice(0, 14).join('\n         ') : '')); }
  } catch (e) { ok(false, 'threw: ' + (e && e.stack || e)); }
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : ONLY ? '\nonly ' + ONLY : '\nall good'); process.exit(fails ? 1 : ONLY ? 2 : 0);
})();
