/* THE WORLDS IN BEE SIMPLE (app3-simple.js sbsPalette, sbsWorld, the picker on Me; 23 Dec 2026).

   Owner: "swipe cards are needed as so are themes". The simple layout was one honey look whatever world a child had chosen or
   paid for; now the world colours it, worked out from the world's own two colours (THEMES), so a world added there is
   covered here without a line. Measured on the live page:
     EVERY COLOUR READS — for each world in both looks, as the page resolves it: text on every surface it sits on (ink 7 to 1,
       the muted grey 4.5), the label on the button 4.5, icons and highlights 3 or more on each surface, the button against
       its card and the page 3; the letters a deck or a walk colours in 4.5;
     AND IT IS THE WORLD — no two worlds share a button colour, each keeps the hue of its own, and the bee's own world keeps
       the honey look with no colour set on it;
     THE PICKER — Me shows every world the Shop has; an open one recolours the page at the tap, on every tab, in the walk's and
       the deck's frame, and at the next visit; a closed one opens the Shop's page and spends nothing; it is the full
       app's world too; bought frame, name plate and card background are on the child's card;
     TEXT FITS the picker and Today: 360 · 390 · 1280, light and dusk, Large text, the easy font.
   Proved by breaking (each one line in a scratch root, SB_ROOT; every one failed): the old green, 4.38 to 1; a button colour light
     enough to lose its label; a closed world worn for nothing; the world left off the deck and the walk; the name plate not drawn.
   Run: node tests/simple-worlds.cjs */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const { EASY, fitCheck } = require('./lib/fit.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const KID = (extra) => Object.assign({ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 900, lists: { journey: { xp: 30 } }, activeList: 'journey', daysPlayed: ['2026-09-30'],
  trail: { lap: 1, done: { u1: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [], unlockedThemes: ['science', 'race'] }, extra || {});

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), URL = srv.url + 'index.html';
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), errs = [];
  const open = async (kids, vp, o) => { o = o || {};
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.m, hasTouch: !!vp.m });
    await ctx.addInitScript(([ks, o]) => { try { if (localStorage.getItem('t_seed')) return; if (o.kept) { for (const x in o.kept) localStorage.setItem(x, o.kept[x]); return; }
      localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: o.theme || 'spellbound', mode: o.mode || 'light', pin: '1234', tz: o.size || 'normal', af: o.font || 'std', activeIdx: 0, children: ks }));
      localStorage.setItem('t_seed', '1'); } catch (e) {} }, [kids, o]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(URL + (o.hash || ''));
    await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs-page'), null, 25000);
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (o.font === 'easy' ? EASY : '') });
    return { ctx, pg }; };

  /* ================= 1. every colour reads ================= */
  { const { ctx, pg } = await open([KID()], { w: 1280, h: 800 });
    const R = await pg.evaluate(() => { const bad = [], acc = {}, rows = []; const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); return m; }, lum = (a) => { const L = a.map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * L[0] + .7152 * L[1] + .0722 * L[2]; };
      const ratio = (x, y) => { const a = lum(x), b = lum(y); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }, hue = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m || 1; return ((M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      for (const mode of ['light', 'dusk']) for (const t of THEMES) { state.mode = mode; state.theme = t.id; state.nav = 'simple'; state.sTab = 'today'; render(); const S = document.querySelector('.sbs'), id = t.id + ' ' + mode, C = {};
        const p = document.createElement('i'); S.appendChild(p); for (const k of ['bg', 'rail', 'surf', 'surf2', 'tint', 'ink', 'muted', 'acc', 'acc-ink', 'accd', 'hi', 'good']) { p.style.color = 'rgb(1,2,3)'; p.style.color = `var(--s-${k})`; C[k] = rgb(getComputedStyle(p).color); } p.remove();
        if (S.dataset.sbsLook !== mode) bad.push(id + ' look ' + S.dataset.sbsLook); const need = (a, b, n) => { const r = ratio(C[a], C[b]); if (r < n) bad.push(`${id}: ${a} on ${b} ${r.toFixed(2)} < ${n}`); return r; }; let least = 99;
        for (const s of ['bg', 'rail', 'surf', 'surf2', 'tint']) { need('ink', s, 7); least = Math.min(least, need('muted', s, 4.5)); } need('acc-ink', 'acc', 4.5); need('hi', 'surf', 4.5); need('hi', 'surf2', 3); need('accd', 'surf', 3); need('accd', 'rail', 3); need('good', 'surf', 4.5);
        if (t.id !== 'spellbound') { need('acc', 'surf', 3); need('acc', 'bg', 3); need('acc', 'tint', 3); const d = Math.abs(hue(C.acc) - hue(hex(t.c1))), off = Math.min(d, 360 - d); if (off > 12) bad.push(`${id}: hue off by ${off.toFixed(0)}`); }
        else if (S.dataset.world || S.getAttribute('style')) bad.push(id + ': colours set on the honey look');
        acc[mode + C.acc.join()] = (acc[mode + C.acc.join()] || []).concat(t.id); rows.push(least); }
      return { bad, n: THEMES.length, dup: Object.values(acc).filter((a) => a.length > 1), least: Math.min(...rows) }; });
    ok(R.n >= 8 && !R.bad.length, `${R.n} worlds in two looks: every colour reads on everything it sits on (the faintest text ${R.least.toFixed(1)} to 1)` + (R.bad.length ? ': ' + R.bad.slice(0, 6).join(' · ') : ''));
    ok(!R.dup.length, 'no two worlds share a button colour' + (R.dup.length ? ': ' + JSON.stringify(R.dup) : ''));
    await ctx.close(); }

  /* ================= 2. the picker ================= */
  for (const vp of [{ w: 390, h: 844, m: 1 }, { w: 1280, h: 800 }]) { const tag = vp.m ? 'phone' : 'desk'; const { ctx, pg } = await open([KID()], vp); await pg.evaluate(() => app.simpleTab('me'));
    const tiles = await pg.evaluate(() => ({ ids: [...document.querySelectorAll('.sbs-world')].map((e) => e.dataset.arg).sort().join(), all: THEMES.map((t) => t.id).sort().join(), on: [...document.querySelectorAll('.sbs-world[aria-pressed="true"]')].map((e) => e.dataset.arg).join(), shop: [...document.querySelectorAll('.sbs-world.locked')].map((e) => e.innerText.replace(/\s+/g, ' ')), money: /\d+\s*(coins?|\$)|\$/.test((document.querySelector('[data-shelf="worlds"]') || {}).innerText || '') }));
    ok(tiles.ids === tiles.all && tiles.on === 'spellbound' && tiles.shop.length > 0 && tiles.shop.every((t) => /In the Shop/.test(t)) && !tiles.money, `${tag}: Me shows every world, the one worn marked, ${tiles.shop.length} in the Shop, and no price`);
    const press = async (sel) => { await pg.waitForSelector(sel); if (vp.m) { await pg.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); const r = await pg.locator(sel).boundingBox(); await pg.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); } else await pg.locator(sel).press('Enter'); };
    /* the page's colour as it is painted: under a moving world (29 Dec 2026) a tab is clear at its top and fades into the colour, so it is the last one of its background there */
    const bg = () => pg.evaluate(() => { const s = getComputedStyle(document.querySelector('.sbs')), clear = /^rgba\(0, 0, 0, 0\)$|^transparent$/, last = (s.backgroundImage.match(/rgba?\([^)]*\)/g) || []).pop(); return clear.test(s.backgroundColor) ? (last && !clear.test(last) ? last : 'no colour') : s.backgroundColor; }), was = await bg(); await press('.sbs-world[data-arg="science"]'); await until(pg, () => state.theme === 'science', null, 5000); const now = await bg();
    ok(now !== was && !/no colour/.test(was + now) && await pg.evaluate(() => document.querySelector('.sbs').dataset.world === 'science' && document.querySelector('.sbs-world.on').dataset.arg === 'science'), `${tag}: an open world recolours the page at the ${vp.m ? 'tap' : 'key'} (${was} → ${now})`);
    const all = []; for (const t of ['today', 'learn', 'review', 'explore']) { await pg.evaluate((t) => app.simpleTab(t), t); all.push(await bg()); } await pg.evaluate(() => app.simpleTab('today')); const top = await pg.evaluate(() => { const e = document.querySelector('.sbs-page').firstElementChild; return { t: e.innerText.trim(), img: e.tagName === 'IMG' || !!e.querySelector('img') }; });
    await pg.evaluate(() => app.openSwipe()); await until(pg, () => !!document.querySelector('.sw-top'), null, 20000); all.push(await bg()); await pg.evaluate(() => { app.simpleBack(); app.simpleGo(); }); await until(pg, () => !!document.querySelector('.wk-card'), null, 30000); all.push(await bg()); await pg.evaluate(() => app.simpleBack());
    ok(all.every((x) => x === now) && /^Hi, /.test(top.t) && !top.img, `${tag}: every tab, the deck and a walk wear it, and Today still opens on the greeting, no picture over it ("${top.t}")`);
    await pg.evaluate(() => app.simpleTab('me')); const lock = await pg.evaluate(() => document.querySelector('.sbs-world.locked').dataset.arg), coins = await pg.evaluate(() => active().coins); await press(`.sbs-world[data-arg="${lock}"]`); await until(pg, () => state.nav !== 'simple', null, 8000); await pg.waitForTimeout(500);
    const shop = await pg.evaluate(() => ({ nav: state.nav, theme: state.theme, coins: active().coins, hash: location.hash })); ok(/shop/.test(shop.nav + shop.hash) && shop.theme === 'science' && shop.coins === coins, `${tag}: a closed world opens the Shop and spends nothing (${shop.hash}, ${shop.coins} coins)`);
    await pg.evaluate(() => app.simpleBack()); const kept = await pg.evaluate(() => Object.assign({}, localStorage)); await ctx.close();
    const n = await open([], vp, { kept }); ok(await n.pg.evaluate(() => state.theme === 'science' && document.querySelector('.sbs').dataset.world === 'science'), `${tag}: and it is there at the next visit`);
    await n.pg.evaluate(() => app.openLore()); await until(n.pg, () => !!document.querySelector('.sg-hub-tile'), null, 20000); ok(await n.pg.evaluate(() => state.theme === 'science'), `${tag}: a game's own screen is in the same world`); await n.ctx.close(); }

  /* what was bought is worn on the child's card here too: the card's own drawing, read from the app's own rows */
  { const { ctx, pg } = await open([KID()], { w: 390, h: 844, m: 1 }); await pg.evaluate(() => app.simpleTab('me')); await pg.waitForTimeout(400);
    const worn = await pg.evaluate(() => { const c = active(), out = []; for (const k of ['frame', 'plate', 'bg']) { const it = SB_SHOP.items.find((x) => x.k === k && x.price > 0), cls = `.sbs-me .bz-${k}-${it.id}`; const before = !!document.querySelector(cls); shopBuy(c, k + ':' + it.id, () => true); render(); const e = document.querySelector(cls), r = e && e.getBoundingClientRect(); out.push([k, it.id, before, !!e && r.width > 0]); } return out; });
    ok(worn.every((x) => !x[2] && x[3]), `a frame, a name plate and a background from the Shop are on the child's card on Me (${worn.map((x) => x[0] + ' ' + x[1]).join(', ')})`);
    { const f = await pg.evaluate(fitCheck); ok(!f.bad.length, 'and the card still fits with all three on ' + f.bad.slice(0, 3).join('; ')); }
    await ctx.close(); }

  /* ================= 3. text fits ================= */
  { const bad = []; let shots = 0; await Promise.all([[[360, 740, 1, 'light', 'large', 'easy'], [390, 844, 1, 'dusk']], [[360, 740, 1, 'dusk', 'large'], [1280, 800, 0, 'light'], [768, 1024, 1, 'light']]].map(async (set) => { for (const [w, h, m, mode, size, font] of set) { const { ctx, pg } = await open([KID({ name: 'Maximiliana' })], { w, h, m }, { mode, size, font });
      for (const th of ['race', 'godly', 'avatar']) for (const t of ['today', 'me']) { await pg.evaluate(([th, t]) => { state.theme = th; app.simpleTab(t); }, [th, t]); await pg.waitForTimeout(80); const f = await pg.evaluate(fitCheck); shots++; if (f.bad.length) bad.push(`${w} ${mode} ${size || ''} ${font || ''} ${th} ${t}: ${f.bad.slice(0, 2).join('; ')}`); } await ctx.close(); } }));
    ok(!bad.length, `text fits with a world on: ${shots} screens` + (bad.length ? '\n         ' + bad.slice(0, 5).join('\n         ') : '')); }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close && srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nThe worlds: a child\'s own world colours the simple layout, and every word on it reads'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
