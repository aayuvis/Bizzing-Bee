/* A WORLD IS ALIVE ON EVERY TAB, AND IT DOES SOMETHING   @check

   Owner, 29 Dec 2026: "the backgrounds were awesome earlier and now they dont do anything … no cars racing no dinosaurs … we need
   to update what the themes do", and "we had done beautiful art in the previous worlds … please use that". The new layout's page
   was opaque and stood over the moving backdrop. worlds-live.js gives a world its own open ground at the top of the five tabs. Held here, for all eight worlds, light and dusk, phone and desktop:
     1  the scene is SEEN and it MOVES (two pictures of the open ground, half a second apart, differ, and ten pieces or more have a
        movement of their own: with those off the cars still slid along on wheels that stood still, and it passed), on every tab;
     2  it is behind the page and ends above the first card: nothing of it is over a card or a control;
     3  the title and the greeting can be read on it, whatever is passing behind them (4.5:1 and 7:1: at the bare 3 and 4.5 the
        veil could be taken away unseen, 13:1 to 5.8:1);
     4  it is the earlier worlds' own art (SB_W4_ART): the cars, the dinosaurs, the starry night … and nothing runs backwards;
     5  it fills up as she spells: 10, 25, 50 right answers in a day each bring something new, named once;
     6  a tap, a finger and the Enter key set it off; a world put on shows what it does;
     7  reduced motion: the scene stands still, and is still a scene; scrolled away it is parked;
     8  it is on the five tabs only, the old backdrop does not run under the page, and it never calls Math.random.
   Proved by breaking: an opaque .sbs; no animation (`.wl *`, race and dino too); .wl above #root; no scrim (spellbound); a drawing gone from the drawer; a raptor turned
   round; steps 10→11; the rest() call out.
   Run: SB_CHROME=… NODE_PATH=… node tests/worlds-live.cjs   (WL_ONLY=race,dino walks those worlds alone: for proving a break, never
   for the record: it says so and ends red) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { linkedProfile } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT || process.env.SRC || path.resolve(__dirname, '..');
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const some = (a) => (a.length ? ' — ' + a.slice(0, 5).join(' · ') + (a.length > 5 ? ` … (${a.length})` : '') : '');
const WORLDS = ['spellbound', 'aurora', 'anime', 'science', 'avatar', 'godly', 'race', 'dino'], TABS = ['today', 'learn', 'review', 'explore', 'me'];
const ONLY = process.env.WL_ONLY && process.env.WL_ONLY.split(',');
const kid = (o) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'race', coins: 40, tier: 'regional', unlockedThemes: WORLDS.slice(1), lists: { journey: { xp: 130 } }, activeList: 'journey', trail: { lap: 1, done: {}, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [], mast: {} }, o || {});
const seedOf = (w, m, o, top) => JSON.stringify(Object.assign({ theme: w, mode: m, mp: m, tz: 'normal', af: 'std', pin: '1234', activeIdx: 0, children: [kid(Object.assign({ theme: w }, o))] }, top || {}));

ok(!/Math\.random\s*\(/.test(fs.readFileSync(path.join(ROOT, 'worlds-live.js'), 'utf8')), 'the scene never calls Math.random (the questions own it)');

/* what must be standing in each world, drawn from the earlier worlds' drawer */
const ART = { race: ['CAR#3', 'STAND', 'GANTRY', 'RFLAG#2'], dino: ['BRACHIO', 'RAPTOR', 'PTERO#2', 'FERN#2', 'TREE'], aurora: ['SWIRL', 'MOON', 'HILLS', 'CYPRESS', 'PLANET#2'], anime: ['FUJI', 'PAGODA', 'BOUGH', 'LANTERN#2', 'PETAL#5'], science: ['BEAKER#3', 'POUR', 'ATOM', 'STEAM#3'], avatar: ['MED#2', 'ISLE#2', 'TEMPLE', 'GUST#2', 'LEAF#3'], godly: ['COLUMN#2', 'CLOUD#3', 'LAUREL#4'], spellbound: ['BEEFLY#3'] };
(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const errs = [];
  const plant = (s) => { if (!localStorage.t) { localStorage.sb_saas_v2 = s; localStorage.t = 1; localStorage.sb_w4_music = '0'; } };
  const open = async (vp, seed, opt) => { const ctx = await b.newContext(Object.assign({ viewport: vp, hasTouch: vp.width < 900 }, opt || {}));
    await ctx.addInitScript(plant, seed);
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (c) => { if (/worlds-live/.test(c.text())) errs.push(c.text()); });
    await p.goto(srv.url + 'index.html'); await p.waitForFunction(() => window.SB_WLIVE && document.querySelector('.wl.in'), null, { timeout: 20000 }).catch(() => {}); return p; };
  /* pixels of a clip, as [r,g,b…] read back in the page */
  const px = async (p, clip) => { const d = (await p.screenshot({ clip })).toString('base64'); return p.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return [...x.getImageData(0, 0, c.width, c.height).data].filter((v, k) => k % 4 < 3); }, d); };
  const lum = (r, g, bl) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(bl); };
  const con = (a, c) => (Math.max(a, c) + .05) / (Math.min(a, c) + .05);

  const dead = [], flat = [], over = [], noKid = [], wrong = [], low = [], old = [], least = [99, ''];
  const walk = async (vp, looks, half) => { const p = await open(vp, seedOf('race', 'light')); let k = half * 3;
    for (const w of WORLDS.slice(half * 4, half * 4 + 4)) if (!ONLY || ONLY.includes(w)) for (const m of looks) { const tab = TABS[k++ % 5], tag = `${w} ${m} ${tab} ${vp.width}`;
      await p.evaluate(([w, m, tab]) => { state.theme = w; state.mode = m; active().theme = w; app.simpleTab(tab); }, [w, m, tab]);
      await p.waitForFunction((w) => { const s = document.querySelector('.wl.in'); return s && s.classList.contains('wl-' + w) && !s.classList.contains('go'); }, w, { timeout: 9000 }).catch(() => dead.push(tag + ': no scene'));
      const r = await p.evaluate((art) => { const q = (s) => document.querySelector(s), R = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height, b: r.bottom }; }, g = q('.wl-gap'), L = q('.wl'), root = q('#root');
        const next = [...document.querySelectorAll('.sbs-page > *')].find((e) => e.compareDocumentPosition(g) & 2 && e.getBoundingClientRect().height > 20);
        /* each drawing by its shape: the first path or polygon it is made of */
        const K = SB_W4_ART, sig = (h) => { const d = document.createElement('div'); d.innerHTML = h; const e = d.querySelector('path[d],polygon[points],rect[x]'); return e && (e.getAttribute('d') || e.getAttribute('points') || e.outerHTML); }, all = [...L.querySelectorAll('.wl-set svg')].map((e) => sig(e.outerHTML)), smp = { CAR: () => K.CAR('#000', 1), TREE: () => K.TREE(240), PLANET: () => K.PLANET('#7D8CF0', '#A9B4F7', '#A9B4F7', null), BEAKER: () => K.BEAKER('#3BC0AA', 34), MED: () => K.MED('#7FC4D0', K.AIR) };
        const count = (k) => { if (k === 'BEEFLY') return L.querySelectorAll('img[src*="hive-bee"]').length; if (k === 'PLANET') return [...L.querySelectorAll('.wl-set svg[viewBox="0 0 60 44"]')].length; if (k === 'MED') return L.querySelectorAll('.wl-set .med-ring').length; const s = sig(smp[k] ? smp[k]() : K[k]); return all.filter((x) => x === s).length; };
        const back = [...L.querySelectorAll('.m-x')].filter((e) => { const a = parseFloat(e.style.getPropertyValue('--a')), z = parseFloat(e.style.getPropertyValue('--z')), f = !!e.querySelector('.wl-flip'), bee = !!e.querySelector('img'); return !e.querySelector('.wl-line') && ((z < a) !== bee) !== f; }).length;
        const miss = art.filter((x) => { const [k, n] = x.split('#'); return count(k) < +(n || 1); }); if (/undefined|NaN/.test(L.innerHTML)) miss.push('undefined');
        return { gap: R(g), stage: R(L), next: next ? R(next) : null, z: +getComputedStyle(L).zIndex, rz: +getComputedStyle(root).zIndex, miss, back, h: R(q('.sbs-h')), tag: q('.sbs-page>.sbs-tag:first-child') ? R(q('.sbs-page>.sbs-tag:first-child')) : null, bg: !!q('.w4-bg,.w4-countdown'), run: L.getAnimations({ subtree: true }).filter((a) => a.animationName && a.playState === 'running').length }; }, ART[w]);
      const c = (x) => ({ x: Math.max(0, x.x), y: Math.max(0, x.y), width: Math.max(1, x.width), height: Math.max(1, x.height) });
      const a = await px(p, c(r.gap)); await p.waitForTimeout(450); const z = await px(p, c(r.gap)); let diff = 0; const seen = new Set(); for (let i = 0; i < a.length; i += 3) { if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 40) diff++; if (i % 30 === 0) seen.add((z[i] >> 3) + ',' + (z[i + 1] >> 3) + ',' + (z[i + 2] >> 3)); }
      if (r.run < 10) dead.push(`${tag}: ${r.run} pieces with a movement of their own`); if (diff / (a.length / 3) < .01) dead.push(`${tag} ${(300 * diff / a.length).toFixed(2)}%`); if (seen.size < 40) flat.push(`${tag} ${seen.size} colours`);
      if (!(r.z < r.rz) || (r.next && r.next.y < r.stage.b - 1)) over.push(`${tag} z ${r.z}/${r.rz}, card at ${r.next && Math.round(r.next.y)}, scene to ${Math.round(r.stage.b)}`);
      if (r.miss.length) noKid.push(`${tag} lacks ${r.miss}`); if (r.back) wrong.push(`${tag} ${r.back}`); if (r.bg) old.push(tag);
      /* the title's ground: the words taken off, whatever is passing left in, at two moments */
      r.ink = await p.evaluate(() => getComputedStyle(document.querySelector('.sbs-h')).color); const ink = lum(...r.ink.match(/\d+/g).slice(0, 3).map(Number));
      for (const x of [0, 1]) { if (x) await p.waitForTimeout(700); await p.evaluate(() => { const s = document.createElement('style'); s.id = 'tst'; s.textContent = '.sbs-h,.sbs-tag{visibility:hidden}'; document.head.appendChild(s); });
        const W0 = 200, top = r.tag ? r.tag.y : r.h.y, H0 = Math.ceil(r.h.b - top), X0 = Math.round(r.h.x), d = await px(p, { x: X0, y: Math.round(top), width: W0, height: H0 });   // one picture holds both lines
        for (const [box, min, nm, w0] of [[r.h, 4.5, 'title', Math.min(r.h.width, 190)], [r.tag, 7, 'greeting', 90]]) { if (!box) continue; const cs = [], y0 = Math.round(box.y - top), y1 = Math.min(H0, y0 + Math.floor(box.height)); for (let y = y0; y < y1; y++) for (let q = 0; q < w0; q++) { const i = 3 * (y * W0 + q); cs.push(con(ink, lum(d[i], d[i + 1], d[i + 2]))); }
          cs.sort((a, b) => a - b); const at = cs[Math.floor(cs.length * .04)]; if (at / min < least[0]) { least[0] = at / min; least[1] = `${tag} ${nm} ${at.toFixed(1)}:1`; } if (at < min) low.push(`${tag} ${nm} ${at.toFixed(1)}:1`); }
        await p.evaluate(() => document.getElementById('tst').remove()); } }
    await p.context().close(); };
  await Promise.all([0, 1].flatMap((h) => [walk({ width: 390, height: 844 }, ['light', 'dusk'], h), walk({ width: 1180, height: 820 }, ['dusk', 'light'], h)]));
  ok(!dead.length, 'the scene is on the page and it moves, in all eight worlds, light and dusk, phone and desktop, across the five tabs' + some(dead));
  ok(!flat.length, 'and it is a scene, not a plain ground' + some(flat));
  ok(!over.length, 'it is behind the page and ends above the first card' + some(over));
  ok(!low.length, 'the title and the greeting read on it, whatever is passing behind them (closest: ' + least[1] + ')' + some(low));
  ok(!noKid.length, 'it is the earlier worlds\' own art, every piece of it standing' + some(noKid)); ok(!wrong.length, 'and nothing runs, flies or drifts backwards' + some(wrong));
  ok(!old.length, 'the old backdrop does not run under the opaque page' + some(old));

  /* 5. it fills up */
  const act = (n) => ({ activity: n ? [{ kind: 'games', label: 'x', ts: Date.now(), done: n, right: n, coins: 0 }, { kind: 'games', label: 'old', ts: Date.now() - 3 * 864e5, done: 90, right: 90 }] : [] });
  /* each on disk, because each reloads and "not said again" is read back from storage (reload-profiles); two at a time */
  const day = async (n) => { const { ctx, pg: p } = await linkedProfile(chromium, ROOT, 'sb-wlive-profile-', { viewport: { width: 820, height: 1000 }, hasTouch: true }, async (ctx, pg) => {
      await ctx.addInitScript(plant, seedOf('dino', 'light', act(n))); pg.on('pageerror', (e) => errs.push(e.message)); }); await p.waitForFunction(() => window.SB_WLIVE && document.querySelector('.wl.in'), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1500); const r = await p.evaluate(() => ({ n: SB_WLIVE.cast.length, say: (document.querySelector('.wl-say') || {}).textContent || '' }));
    await p.reload(); await p.waitForFunction(() => window.SB_WLIVE && SB_WLIVE.stage); await p.waitForTimeout(1300); r.again = await p.evaluate(() => (document.querySelector('.wl-say') || {}).textContent || ''); await ctx.close(); return r; };
  const got = []; for (const two of [[0, 9], [10, 24], [25, 50], [400]]) got.push(...await Promise.all(two.map(day)));
  ok(got.map((x) => x.n).join() === '0,0,1,1,2,3,3', 'it fills up with what she spelled today: 0, 9, 10, 24, 25, 50, 400 right → ' + got.map((x) => x.n).join(', ') + ' newcomers (yesterday\'s answers do not count)');
  ok(!got[0].say && !got[1].say && /^A second raptor joined in\. 10 right today!$/.test(got[2].say) && /^A second brachiosaur .* 25 /.test(got[4].say) && /^A pterosaur flock .* 50 /.test(got[5].say) && got.every((x) => !x.again), 'the newcomer is named once, and not again on the next visit: ' + JSON.stringify(got.slice(2).map((x) => x.say)));

  /* 6. it does something */
  { const p = await open({ width: 390, height: 844 }, seedOf('race', 'light')); const goes = async () => { const y = await p.waitForFunction(() => document.querySelector('.wl.go'), null, { timeout: 4000 }).then(() => true, () => false); await p.waitForFunction(() => !document.querySelector('.wl.go') && !document.querySelector('.wl-fx').children.length, null, { timeout: 9000 }).catch(() => {}); return y; };
    const g = p.locator('.wl-gap'); await g.click(); const lamps = await p.waitForSelector('.wl-lamps', { timeout: 1000 }).then(() => 1, () => 0), a = await goes(); await g.tap(); const t = await goes(); await g.focus(); await p.keyboard.press('Enter'); const k = await goes();
    ok(a && t && k && lamps, `a click (${a}), a finger (${t}) and the Enter key (${k}) set Race Zone off, start lights first (${!!lamps})`);
    const nm = await g.getAttribute('aria-label'), sz = await g.boundingBox(); ok(!!nm && sz.height >= 44 && await p.evaluate(() => document.querySelector('.wl').getAttribute('aria-hidden') === 'true'), `the open ground is a named button (“${nm}”, ${Math.round(sz.height)} px tall); the picture itself is not read out`);
    await p.evaluate(() => app.simpleTab('me')); await p.waitForTimeout(300); await p.locator('[data-door="world-dino"]').scrollIntoViewIfNeeded(); const parked = await p.waitForFunction(() => scrollY > 200 && document.querySelector('.wl.rest'), null, { timeout: 4000 }).then(() => true, () => false);
    await p.locator('[data-door="world-dino"]').click(); const on = await p.waitForFunction(() => document.querySelector('.wl-dino.go') && scrollY < 40, null, { timeout: 6000 }).then(() => true, () => false);
    ok(on, 'a world put on (Me → My world) comes to the top of the page and shows what it does'); ok(parked, 'scrolled away, the scene is parked');
    const hid = []; for (const [n, f] of [['Today\'s ten', () => app.openToday()], ['Settings', () => app.openSettings()], ['the search', () => { app.simpleTab('today'); app.simpleFind(); }], ['the front page', () => { state.screen = 'landing'; render(); }]]) { await p.evaluate(f); await p.waitForTimeout(500); if (await p.evaluate(() => !!document.querySelector('.wl') && !document.querySelector('.wl-gap') || document.documentElement.classList.contains('wl-on') && !document.querySelector('.wl-gap'))) hid.push(n); await p.evaluate(() => { try { app.closeSettings(); } catch (e) {} }); }
    ok(!hid.length, 'and it is on the five tabs only' + some(hid)); await p.context().close(); }

  /* 7. reduced motion: the child's own switch, and the device's */
  for (const [n, top, opt] of [['the Reduce motion switch', { rm: true }, {}], ['the device\'s own setting', {}, { reducedMotion: 'reduce' }]]) { const p = await open({ width: 390, height: 844 }, seedOf('aurora', 'light', null, top), opt); if (top.rm) await p.evaluate(() => { if (!state.a11yMotion) app.toggleReduceMotion(); }); await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const s = document.querySelector('.wl'); return { on: !!s, run: s ? s.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length : -1, n: s ? s.querySelectorAll('.wl-i').length : 0 }; }); ok(r.on && !r.run && r.n >= 8, `${n}: the scene stands, nothing moves (${r.run} running, ${r.n} pieces in it)`); await p.context().close(); }
  ok(!errs.length, 'no page errors' + some(errs));
  if (ONLY) ok(false, 'only ' + ONLY + ' were walked: this is no record');
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nevery world is alive'); process.exit(fails ? 1 : 0);
})();
