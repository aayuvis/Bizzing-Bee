/* A LOOK A CHILD BUYS SHOWS WHERE IT APPLIES (road to 4.5, P3.17–P3.20).

   The Shop's Extras tab sells frames, name plates and backgrounds, its Grand Prix tab kart paint and trails — rows of the
   one price table (app3.js SHOP_ITEMS; prices, the wallet and "only looks" are held by tests/shop-economy.cjs). This
   holds the screens, on a phone with taps and on a desktop with the keyboard:
     · a week-one child sees at least five looks priced 20–60 coins across the two tabs, every price printed on its
       button, and "Your card" at the top of Extras previewing what they wear;
     · buying a name plate and a background (one tap, the confirm, the wallet) puts them on at once — the plate behind
       the child's name and the background behind their avatar on Me's card and on My page's —
       and "Wearing — take off" takes each off everywhere;
     · nothing a child does not own is ever shown on them, and no price appears on Me or My page (T3: a
       price lives in the Shop only);
     · TEXT FITS on every tab of the Shop (tests/lib/fit.cjs): no word broken, nothing out of its card, every control 44px, at
       360 and 390, light and dusk, with Large text and the easy font (25 Dec 2026: "Legenda-ry", "Superno-va" at 390).
   Proved by breaking: plated() ignoring what is worn → "Me's card shows them" fails; cardBg() drawing a background the
   child does not own → "nothing not owned" fails; the avatar cards four across on a phone again → "every tab fits" fails.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/shop-looks.cjs                                           */
'use strict';
const { chromium } = require('playwright');
const { EASY, fitCheck } = require('./lib/fit.cjs');
const fs = require('fs'), path = require('path');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Wren', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'spellbound', coins: 0, fr: '2026-10-01', lists: { default: { xp: 30 } }, activeList: 'default',
  missed: [], unlockedThemes: ['spellbound'], unlockedConcepts: {}, unlockedLists: {}, questPath: 'journey', trail: { lap: 1, done: {}, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p)) });
  const errs = [];
  for (const vp of [{ n: 'phone', width: 390, height: 844, touch: true }, { n: 'desktop', width: 1180, height: 900 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, isMobile: !!vp.touch });
    await ctx.addInitScript((k) => { try { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] }));
      localStorage.setItem('bizzing.wallet', JSON.stringify({ v: 1, kids: { wren: { coins: 75, ledger: [{ a: 'bee', t: Date.now() - 864e5, n: 75, why: 'migrated' }] } } }));
      localStorage.setItem('t_seed', '1'); localStorage.setItem('sb_splash', '0'); } } catch (e) {} }, KID);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(vp.n + ': ' + e.message));
    await pg.goto('file://' + ROOT + '/index.html');
    await pg.waitForFunction(() => typeof state !== 'undefined' && typeof app !== 'undefined' && state.screen, null, { timeout: 30000 });
    await pg.evaluate(() => { state.screen = 'app'; window.confirm = () => true; render(); });
    await pg.evaluate(() => new Promise((r) => SB_LAZY.need(['words1', 'scrMe', 'scrGrown'], r)));
    const press = async (sel) => { if (vp.touch) await pg.tap(sel); else { await pg.focus(sel); await pg.keyboard.press('Enter'); } await pg.waitForTimeout(300); };
    /* the looks are worn on Me's card */
    const me = () => pg.evaluate(async () => { app.openSimple('me'); await new Promise((r) => setTimeout(r, 400)); const q = (s) => document.querySelector(s);
      const o = { plate: (q('.sbs-main .bz-plate') || {}).className || '', bg: ((q('.sbs-main .sbs-av') || {}).className || '').match(/bz-bg-(\w+)/), price: [...document.querySelectorAll('.sbs-main .sbs-page > *:not(.sbs-stats)')].some((e) => /\d+\s*coins\b/i.test(e.innerText)) };   /* the stats row holds the child's own coins */
      return o; });

    /* the Shop: five looks a week-one child can save for, priced on their buttons */
    await pg.evaluate(() => app.openShop('extras')); await pg.waitForFunction(() => !!document.querySelector('.bz-mecard'), null, { timeout: 20000 });
    const ex = await pg.evaluate(() => [...document.querySelectorAll('[data-act="buyItem"],[data-act="buyFrame"]')].map((e) => +((e.textContent.match(/(\d+)\s*coins/) || [])[1])));
    await pg.evaluate(() => app.openShop('race')); await pg.waitForTimeout(400);
    const rc = await pg.evaluate(() => [...document.querySelectorAll('[data-act="buyItem"]')].map((e) => +((e.textContent.match(/(\d+)\s*coins/) || [])[1])));
    const all = ex.concat(rc), week = all.filter((p) => p >= 20 && p <= 60);
    ok(all.every((p) => p > 0) && week.length >= 5, `${vp.n}: every look's price is printed on its button, and ${week.length} cost 20–60 coins (${week.join(', ')})`);

    /* before: nothing bought, nothing worn */
    await pg.evaluate(() => app.setNav('home')); await pg.waitForTimeout(300);
    const M0 = await me(); ok(!M0.plate && !M0.bg && !M0.price, `${vp.n}: before buying, Me's card wears no plate and no background, and prints no price`);

    /* buy a plate and a background in Extras */
    await pg.evaluate(() => app.openShop('extras')); await pg.waitForFunction(() => !!document.querySelector('[data-arg="plate:ribbon"]'), null, { timeout: 20000 });
    await press('[data-act="buyItem"][data-arg="plate:ribbon"]');
    await press('[data-act="buyItem"][data-arg="bg:meadow"]');
    const bought = await pg.evaluate(() => { const c = active(); return { cos: JSON.stringify(c.cos || {}), bal: BZ_WALLET.balance('Wren'),
      card: { plate: !!document.querySelector('.bz-mecard .bz-plate-ribbon'), bg: !!document.querySelector('.bz-mecard .bz-bg-meadow') } }; });
    ok(bought.bal === 75 - 30 - 25 && bought.card.plate && bought.card.bg, `${vp.n}: a ${vp.touch ? 'tap' : 'keypress'} buys the Purple ribbon plate (30) and the Meadow background (25) — wallet 75 → ${bought.bal} — and "Your card" wears them (${bought.cos})`);

    /* where they apply: Me's card and My page's */
    await pg.evaluate(() => app.setNav('home')); await pg.waitForTimeout(300);
    const M1 = await me(); ok(/bz-plate-ribbon/.test(M1.plate) && M1.bg && M1.bg[1] === 'meadow' && !M1.price, `${vp.n}: Me's card shows them — the plate behind the name, the background behind the avatar — and no price`);
    await pg.evaluate(() => { state.progTab = 'me'; app.setNav('progress'); });
    await pg.waitForFunction(() => !!document.querySelector('.sb-content .bz-mecard'), null, { timeout: 20000 });
    const mp = await pg.evaluate(() => ({ plate: !!document.querySelector('.sb-content .bz-mecard .bz-plate-ribbon'), bg: !!document.querySelector('.sb-content .bz-mecard .bz-bg-meadow'),
      price: /\d+\s*coins\b/i.test(document.querySelector('.sb-content').innerText) }));
    ok(mp.plate && mp.bg && !mp.price, `${vp.n}: My page's card wears them too (${mp.plate}/${mp.bg}) and prints no price`);

    /* take them off */
    await pg.evaluate(() => app.openShop('extras')); await pg.waitForFunction(() => !!document.querySelector('[data-act="wearItem"][data-arg="plate:"]'), null, { timeout: 20000 });
    await press('[data-act="wearItem"][data-arg="plate:"]'); await press('[data-act="wearItem"][data-arg="bg:"]');
    await pg.evaluate(() => app.setNav('home')); await pg.waitForTimeout(300);
    const M2 = await me(); ok(!M2.plate && !M2.bg, `${vp.n}: and Me's card once they are taken off`);

    /* nothing not owned is ever worn: a worn id with no purchase draws nothing */
    const forged = await pg.evaluate(() => { const c = active(); c.cos = { on: { plate: 'gilt', bg: 'aurora' } }; c.frame = 'rainbow'; app.openSimple('me');
      const five = !!document.querySelector('.sbs-main .bz-plate-gilt, .sbs-main .bz-bg-aurora, .bz-frame-rainbow'); state.progTab = 'me'; app.setNav('progress');
      return { any: five || !!document.querySelector('.sb-content .bz-plate-gilt, .sb-content .bz-bg-aurora, .bz-frame-rainbow') }; });
    ok(!forged.any, `${vp.n}: a look the child does not own is never drawn on them, even when the record names it`);
    await ctx.close();
  }
  /* ---- text fits, on every tab ---- */
  const bad = [], big = new Set(); let shots = 0;
  await Promise.all([[360, 'light'], [390, 'dusk'], [390, 'light', 'large'], [360, 'dusk', '', 'easy'], [360, 'light', 'large', 'easy']].map(async ([w, mode, size, font]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(([k, mode, size, font]) => { try { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode, tz: size || 'normal', af: font || 'std', pin: '1234', activeIdx: 0, children: [Object.assign({}, k, { coins: 130 })] }));
      localStorage.setItem('sb_splash', '0'); } catch (e) {} }, [KID, mode, size, font]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(w + ': ' + e.message)); await pg.goto('file://' + ROOT + '/index.html');
    await pg.waitForFunction(() => typeof state !== 'undefined' && typeof app !== 'undefined' && state.screen === 'app', null, { timeout: 30000 });
    await pg.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (font === 'easy' ? EASY : '') });
    for (const t of ['avatars', 'worlds', 'extras', 'race']) { await pg.evaluate((t) => app.openShop(t), t); await pg.waitForFunction((t) => state.shopTab === t && !!document.querySelector('.bz-av,.bz-wcard,.bz-fcard'), t, { timeout: 20000 }); await pg.waitForTimeout(250);
      const f = await pg.evaluate(fitCheck); shots++; if (size) big.add(await pg.evaluate(() => +getComputedStyle(document.querySelector('#root')).zoom > 1.2)); if (f.bad.length || f.n < 10) bad.push(`${w} ${mode} ${size || ''} ${font || ''} ${t}: ${f.bad.length} (${f.bad.slice(0, 4).join('; ')})`); }
    await ctx.close(); }));
  ok(!bad.length && shots === 20 && [...big].join() === 'true', `every tab of the Shop fits: no word broken, nothing out of its card, every control 44px (${shots} screens)` + bad.map((x) => '\n         ' + x).join(''));
  await b.close();
  ok(!errs.length, 'no page errors' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED\n` : '\nall good\n');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
