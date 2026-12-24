/* THE CELLS OF THE LEARN ROAD (app3-simple.js sbsHex, sbsGlyph, sbsMark, sbsLearn; 24 Dec 2026).

   Owner, with a phone picture of five identical grey slabs over the painting: "Make the hexagons smaller and more interesting". A stop is a
   small honeycomb cell now, and it shows what the stop is, locked or not. Driven for real, over http:
     SMALLER — on a 390 phone an ordinary cell is 54–62px on the glass (it was 87), the one the child stands on a little larger, and
       seven stops or more are whole in view (they were five); a row is still a finger's height;
     EACH OF THE 128 SAYS WHAT IT IS — every stop of the nine regions, whatever its tier: letters must stand in the stop's own title, or start,
       end or stand in two of its own chapter's words (as its hyphen says); a drawn mark or a symbol must stand for a word of the title
       (MEANS, held here with the mark, so one that slides to another stop fails); nothing blank, no fallback mark, no letters a child should
       not read, letters 13px or more and inside the cell in both fonts;
     THE STATE WITHOUT COLOUR — walked, open and locked each carry their own badge, the stop they stand on their avatar and its glyph in a tag; a locked
       cell shows glyph AND lock and says when it opens; a checkpoint is a round seal with a flag; letters read at 4.5 to 1 in both looks;
     NOTHING TOUCHES — every region, with the child standing on every one of its stops, at 360 with Large text (both fonts) and at 390: no cell, badge or
       name on another, no name off the road or cut inside a bracket, and the path runs through the middle of every cell;
     STILL — only the stop they stand on moves, and not under Reduce motion.
   Proved by breaking (a scratch root of symlinks, app3-simple.js replaced, SB_ROOT), each watched to fail its own check:
     size — the cell back at 84px wide · SBS_STEP and the row back at 124;
     marks — ə given to u9 and to u11 · u84's al- made el- · a mark misspelled ('*trophee') · SBS_G not read · letters set at 40px · the checkpoint a hexagon;
     states — no lock on a locked cell · the tick drawn as the lock · no glyph on a locked cell · its ink pale (#C9A45A);
     touch — the next stop's row 84px in the CSS alone (the path misses the cells) · SBS_NOW 100 (the card sits on the next name) · a name cut before its bracket is
       dropped · "Words About" and "Vocabulary" left in the names · names at 17px with Large text;
     motion — the hop left on under Reduce motion.
   Run: node tests/learn-road.cjs   (~20 s; ONLY=size|marks|states|touch|motion for a proof, and never exits 0)        */
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { until } = require('./lib/wait.cjs');
const { EASY } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..'), ONLY = process.env.ONLY;
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const L = (a, n) => (a.length ? ': ' + a.slice(0, n || 6).join(' · ') + (a.length > (n || 6) ? ` … ${a.length} in all` : '') : '');
/* what a mark that is not letters stands for: the mark ('*' one of the app's icons, 'M…' how its own path begins) and the word of the stop's title it draws */
const MEANS = [['abc', /alphabet/i], ['a-e', /magic e/i], ['ə', /schwa/i], ['?', /question/i], ['≠', /fool/i], ['é', /accent/i], ['why?', /philosoph/i], ['*trophy', /champion/i], ['*crown', /champion/i], ['*volume', /same sound/i], ['*user', /people's names|someone/i],
  ['*users', /twins/i], ['*music', /music/i], ['*eyeoff', /hides/i], ['*palette', /fine arts/i], ['*globe', /geography|languages/i], ['*bolt', /mythology/i], ['*timer', /time/i], ['*bulb', /knowledge/i], ['*steps', /movement/i], ['*quote', /literary/i],
  ['*sun', /light/i], ['*sprout', /flora/i], ['*heart', /generosity/i], ['M4 13v5M11', /stress/i], ['M3 12h18', /opposite/i], ['M3 12h7l5', /two-way/i], ['M2.5 12h4', /medical/i], ['M9 3h6', /science/i], ['M7 3v18', /culinary/i], ['M12 4v16', /law/i],
  ['M14 4h6', /size/i], ['M4 10v4M8', /sound/i], ['M3 9l9-6', /architecture/i], ['M3 12a9', /feelings/i], ['M3 6c6', /deception/i], ['M4 5h16', /talkers/i]];
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 40, lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [] };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (w, h, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(([k, o]) => { try { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.size || 'normal', af: o.font || 'std', activeIdx: 0, children: [k] })); localStorage.setItem('sb_simple', '1'); } catch (e) {} }, [KID, o]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(srv.url + 'index.html#/simple/learn'); await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs-row.sbs-now'), null, 25000);
    if (!o.move) await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (o.font === 'easy' ? EASY : '') });
    /* THE WHOLE ATLAS ON THE ROAD: every stop of a region whatever its tier, a checkpoint after every fourth, the child standing on stop `at` with `open` more stops open ahead */
    await pg.evaluate(() => { const was = sbsRoad; window.__road = (region, at, more) => { state.sRegion = region; state.sSpot = false; window.sbsRoad = (c) => { const R = was(c), H = SB_TRAIL_HOME.honey, ns = [];
      H.acts.forEach((a) => a.units.forEach((id, i) => { const t = H.units.find((u) => u.id === id).title, cut = t.indexOf(' — '); ns.push({ act: a.id, kind: 'unit', id, title: cut > 0 ? t.slice(0, cut) : t, sub: cut > 0 ? t.slice(cut + 3) : '' }); if (i % 4 === 3) ns.push({ act: a.id, kind: 'chk', id: 'c' + id, title: 'Checkpoint', sub: 'a mixed quiz' }); }));
      const f = ns.findIndex((n) => n.act === region) + at; ns.forEach((n, k) => Object.assign(n, { k, walked: k < f, open: k <= f + more, now: k === f })); return { acts: R.acts, nodes: ns, fr: f, rc: f + more }; }; render(); try { sbsFit(); } catch (e) {} return document.querySelectorAll('.sbs-row').length; }; });
    return { ctx, pg }; };
  const REG = ['meadow', 'library', 'forum', 'storm', 'roots', 'strait', 'junkyard', 'sprints', 'stage'], run = (k) => !ONLY || ONLY === k;

  if (run('size')) { const { ctx, pg } = await open(390, 844);
    const r = await pg.evaluate(() => { window.scrollTo(0, 0); const B = (e) => e.getBoundingClientRect(), top = B(document.querySelector('.sbs-hrow')).bottom, foot = B(document.querySelector('.sbs-bar')).top; const now = document.querySelector('.sbs-hex.now'), rest = [...document.querySelectorAll('.sbs-hex:not(.now)')].map((e) => B(e).width);
      window.scrollBy(0, B(document.querySelector('.sbs-row')).top - top); const inView = [...document.querySelectorAll('.sbs-hex')].filter((e) => B(e).top >= top - 1 && B(e).bottom <= foot).length;
      return { least: Math.min(...rest), most: Math.max(...rest), now: B(now).width, inView, row: Math.min(...[...document.querySelectorAll('.sbs-row')].map((e) => B(e).height)) }; });
    ok(r.least >= 54 && r.most <= 62, `a stop is ${Math.round(r.most)}px wide on a 390 phone (54–62)`);
    ok(r.now >= r.most + 10 && r.now <= 86, `the stop the child stands on is a little larger (${Math.round(r.now)}px)`);
    ok(r.inView >= 7 && r.row >= 44, `${r.inView} stops are whole in view (7 or more), each row ${Math.round(r.row)}px tall under a finger`); await ctx.close(); }

  if (run('marks')) { const w = {}; w.window = w; require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'trail-home-data.js'), 'utf8'), w); const units = w.SB_TRAIL_HOME.honey.units, KS = require('../tools/word-review/miss-screen.cjs').load(path.resolve(__dirname, '..'));
    for (const font of ['std', 'easy']) { const { ctx, pg } = await open(390, 844, { font }); const all = {};
      if (font === 'std') await pg.evaluate(() => new Promise((r) => SB_LAZY.need('atlas', r))), await until(pg, () => !!window.SB_TRAIL_WALK && !!(SB_TRAIL_WALK.stop('u84') || { words: [] }).words.length, null, 20000);
      for (const reg of REG) { await pg.evaluate(([r]) => __road(r, 1, 3), [reg]); await pg.waitForTimeout(40);
        Object.assign(all, await pg.evaluate(() => { const o = {}, z = parseFloat(getComputedStyle(document.getElementById('root')).zoom) || 1; sbsRoad(active()).nodes.forEach((n) => { const row = document.querySelector(`.sbs-row[data-k="${n.k}"]`); if (!row) return; const h = row.querySelector('.sbs-hex'), at = n.now ? h.querySelector('.sbs-bd') : h.querySelector('.sbs-hi'), t = at.querySelector('b'), s = at.querySelector('svg');
          const S = window.SB_TRAIL_WALK && n.kind === 'unit' ? SB_TRAIL_WALK.stop(n.id) : null, rg = t && (() => { const g = document.createRange(); g.selectNodeContents(t); return g.getBoundingClientRect(); })();
          o[n.id] = { chk: n.kind === 'chk', round: !!h.querySelector('svg circle.f'), t: t ? t.textContent : '', size: t ? parseFloat(getComputedStyle(t).fontSize) : 0, wide: rg ? rg.width / z : 0, room: n.now ? 99 : 50, svg: s ? s.innerHTML : '', words: S ? S.words.map((x) => x.w.toLowerCase()) : [] }; }); return o; })); }
      const st = units.map((u) => [u, all[u.id]]), lost = [], alien = [], big = [];
      const ICON = await pg.evaluate((M) => M.map((m) => m[0][0] === '*' ? iconSVG(m[0].slice(1)).replace(/^<svg[^>]*>|<\/svg>$/g, '') : ''), MEANS.map((m) => [m[0]])), norm = (x) => x.replace(/\/>|><\/\w+>/g, '>');
      const FALL = await pg.evaluate(() => [iconSVG('book'), iconSVG('grid')].map((s) => s.replace(/^<svg[^>]*>|<\/svg>$/g, '')));
      for (const [u, g] of st) { const id = u.id + ' ' + u.title; if (!g || (!g.t.trim() && !/<path[^>]* d="M[^"]{6,}"/.test(g.svg)) || FALL.map(norm).includes(norm(g.svg))) { lost.push(id); continue; }
        if (g.t && (g.size < 13 || g.wide > g.room)) big.push(`${u.id} ${g.t} ${g.size}px ${Math.round(g.wide)} wide`); if (font !== 'std') continue;
        const x = g.t.replace(/[-·]/g, ''), title = u.title.toLowerCase(), own = g.words.filter((w) => (g.t[0] === '-' && g.t.endsWith('-') ? w.includes(x) : g.t[0] === '-' ? w.endsWith(x) : g.t.endsWith('-') ? w.startsWith(x) : w.includes(x)));
        const drawn = MEANS.some(([m, re], i) => re.test(u.title) && (g.t ? g.t === m : m[0] === '*' ? norm(ICON[i]) === norm(g.svg) : g.svg.includes(`d="${m}`))), fine = drawn || (x && /^[a-z0-9]+$/.test(x) && (new RegExp('(^|[^a-z])' + x + (x.length > 2 ? '' : '(?![a-z])')).test(title) || own.length > 1));
        if (!fine) alien.push(`${id} shows ${g.t || 'a drawing'}`); if (x && KS.KS.why({ w: x, d: '' }, 99) && KS.KS.why({ w: x, d: '' }, 99) !== 'struck') alien.push(`${id}: ${x} is not for a child`); }
      ok(units.length === 128 && !lost.length, `${font === 'easy' ? 'the easy font: ' : ''}all ${units.length} stops carry a mark of their own, none blank and none the fallback` + L(lost));
      ok(!big.length, `${font === 'easy' ? 'the easy font: ' : ''}their letters are 13px or more and stay inside the cell` + L(big));
      if (font === 'std') { ok(!alien.length, 'every mark is from its stop\'s own subject: its title, its own words, or the thing its title names' + L(alien));
        const c = Object.values(all).filter((x) => x.chk), flag = await pg.evaluate(() => iconSVG('flag').match(/ d="[^"]+"/)[0]); ok(c.length === 28 && c.every((x) => x.round && x.svg.includes(flag)) && st.every(([, g]) => g && !g.round), `the ${c.length} checkpoints are round seals with a flag, and no other stop is`); }
      await ctx.close(); } }

  if (run('states')) for (const mode of ['light', 'dusk']) { const { ctx, pg } = await open(390, 844, { mode }); await pg.evaluate(() => __road('forum', 2, 2));
    const r = await pg.evaluate(() => { const hex = (s) => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = (s) => { const a = hex(s).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const o = {}; for (const k of ['walked', 'open', 'locked']) { const A = [...document.querySelectorAll('.sbs-hex.' + k)]; o[k] = { n: A.length, badge: [...new Set(A.map((e) => (e.querySelector('.sbs-bd') || {}).innerHTML || ''))], glyph: A.every((e) => { const g = e.querySelector('.sbs-hi').firstElementChild; return !!g && g.getBoundingClientRect().width > 4; }), read: Math.min(...A.map((e) => ratio(getComputedStyle(e.querySelector('.sbs-hi')).color, getComputedStyle(e.querySelector('.i')).fill))) }; }
      const N = document.querySelector('.sbs-now'), tag = N.querySelector('.sbs-bd'), lk = [...document.querySelectorAll('.sbs-row.locked')]; o.now = { me: !!N.querySelector('.sbs-hav svg,.sbs-hav img'), tag: tag.textContent.trim(), go: N.querySelectorAll('.sbs-go').length, read: ratio(getComputedStyle(tag).color, getComputedStyle(tag).backgroundColor) };
      o.lock = iconSVG('lock', 14, 3).match(/<rect[^>]+>/)[0]; o.said = lk.length === o.locked.n && lk.every((e) => e.getAttribute('aria-disabled') === 'true' && /opens when the stop before it is walked/.test(e.getAttribute('aria-label'))); return o; });
    const B = ['walked', 'open', 'locked'].map((k) => r[k].badge), one = B.every((x) => x.length === 1 && x[0]);
    ok(r.walked.n === 2 && r.open.n === 2 && r.locked.n > 5 && one && new Set(B.map((x) => x[0])).size === 3 && r.now.me && r.now.go === 1 && r.now.tag === 'dis-', `${mode}: walked, open and locked each wear their own badge, and the child's avatar stands on the next stop with its letters (${r.now.tag})`);
    const rect = (s) => (s.match(/x="[^"]+" y="[^"]+" width="[^"]+"/) || [''])[0]; ok(r.locked.glyph && rect(r.lock) && r.locked.badge.every((x) => x.includes(rect(r.lock))) && r.said, `${mode}: a locked cell shows its glyph and a lock, and says when it opens`);
    const least = Math.min(r.walked.read, r.open.read, r.locked.read, r.now.read); ok(least >= 4.5, `${mode}: every glyph reads on its cell (${least.toFixed(1)} to 1 at the least)`); await ctx.close(); }

  if (run('touch')) for (const [w, h, size, font, every] of [[360, 760, 'large', 'std', 1], [360, 760, 'large', 'easy', 1], [390, 844, 'large', 'std', 0], [390, 844, 'normal', 'std', 0], [1280, 800, 'normal', 'std', 0]]) { const { ctx, pg } = await open(w, h, { size, font }), bad = []; let n = 0;
    for (const reg of REG) { const len = await pg.evaluate((r) => __road(r, 0, 0), reg); for (let at = 0; at < len; at += every || 5) { n++;
      bad.push(...await pg.evaluate(([reg, at]) => { __road(reg, at, 0); const out = [], B = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, hit = (a, c, g) => a.l < c.r + g && c.l < a.r + g && a.t < c.b + g && c.t < a.b + g;
        const road = B(document.querySelector('.sbs-road')), P = B(document.querySelector('.sbs-path')), rows = [...document.querySelectorAll('.sbs-row')].map((e) => ({ e, c: B(e.querySelector('.sbs-hex')), d: B(e.querySelector('.sbs-bd')), n: B(e.querySelector('.sbs-name')), t: e.querySelector('.sbs-name b').textContent }));
        const ends = document.querySelector('.sbs-path .bed').getAttribute('d').match(/[MC][^MC]+/g).map((s) => s.trim().split(/[\sMC]+/).filter(Boolean).slice(-2).map(Number)), H = +document.querySelector('.sbs-path>svg').getAttribute('viewBox').split(' ')[3];
        rows.forEach((x, i) => { const id = reg + ' “' + x.t + '”'; if (hit(x.c, x.n, -1)) out.push(id + ' lies on its cell'); if (hit(x.d, x.n, -1)) out.push(id + ' lies on its badge'); if (x.n.l < road.l || x.n.r > road.r || x.d.l < road.l || x.d.r > road.r) out.push(id + ' leaves the road'); if (/[(]/.test(x.t)) out.push(id + ' is cut inside a bracket');
          const cx = (x.c.l + x.c.r) / 2, cy = (x.c.t + x.c.b) / 2, px = P.l + ends[i][0] / 100 * (P.r - P.l), py = P.t + ends[i][1] / H * (P.b - P.t); if (Math.abs(cx - px) > 5 || Math.abs(cy - py) > 5) out.push(`the path misses ${id} by ${Math.round(Math.hypot(cx - px, cy - py))}px`);
          for (const y of rows.slice(i + 1, i + 3)) for (const a of ['c', 'd', 'n']) for (const c of ['c', 'd', 'n']) if (hit(x[a], y[c], 1)) out.push(`${id} touches “${y.t}”`); }); return [...new Set(out)]; }, [reg, at])); } }
    ok(!bad.length, `${w}${size === 'large' ? ' Large text' : ''}${font === 'easy' ? ', easy font' : ''}: ${n} roads, no cell, badge or name on another, none off the road, and the path through every cell` + L([...new Set(bad)], 5)); await ctx.close(); }

  if (run('motion')) { const res = {}; for (const calm of [0, 1]) { const { ctx, pg } = await open(390, 844, { move: 1, calm }); const m = () => pg.evaluate(() => [...document.querySelectorAll('.sbs-road *')].filter((e) => getComputedStyle(e).animationName !== 'none').map((e) => e.className)); res[calm ? 'system' : 'on'] = await m(); if (!calm) { await pg.evaluate(() => document.documentElement.setAttribute('data-motion', 'off')); res.off = await m(); } await ctx.close(); }
    ok(res.on.length === 1 && /now/.test(res.on[0]) && !res.off.length && !res.system.length, `only the stop the child stands on moves, and nothing does with motion off (${JSON.stringify(res)})`); }

  ok(!errs.length, 'no page errors' + L([...new Set(errs)], 3)); await b.close(); srv.close && srv.close();
  if (ONLY) { console.log('\nONLY ' + ONLY + ': a proof, not a run'); process.exit(fails ? 1 : 2); }
  console.log(fails ? `\n${fails} FAILED` : '\nThe Learn road: small cells, each showing what its stop is'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
