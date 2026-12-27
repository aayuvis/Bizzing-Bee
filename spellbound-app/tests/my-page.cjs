/* MY PAGE HOLDS THE BEE, THE LEVEL AND THE MEDALS; KUDOS ARE GONE (26 Dec 2026).   @browser

   Owner, 26 Dec, "Go ahead" to: remove the kudos card, and fold "My bee" into My page "so a child has one place to see
   their level, bee and medals". "Your level" was a third page about the same thing, reached only from My bee. Held here,
   on a phone with taps and on a desktop with the keyboard:
     §1 one door: Me has My page and Medals, and no My bee; #/evolution, #/level and #/beeband open My page;
     §2 the bee card says the ONE level (oneLevel) once, how many words made it and how many more to the next; the rail holds
        the ten forms with hers in view; "How your bee grows" opens by tap and by Enter, keeps the keyboard's place, and is
        still open after a background redraw;
     §3 the medal card shows the last three won and the next to win, says how many were won and never how many there are, and
        its button opens the medals;
     §4 kudos are nowhere: no card, no sender in the Parent Zone, no action; a child who was sent some before loses nothing
        else and sees no trace;
     §5 a child who has spelled nothing, and one at the top form, both read true;
     §6 it fits: no sideways scroll, no text under 13px in the new cards, every control 44px, at 390 and 1180, Large text too.
   Proved by breaking (one file in a scratch root, SB_ROOT): the openEvo button back on Me → §1; the level line taken from
   the stage → §2; evoLadderSync without the zoom → §6 ("YOU is out of view"); mpHow redrawing → §2 ("keeps the keyboard's place"); " of N" after the medal count → §3; a kudos card → §4.
   Run:  node tests/my-page.cjs                                                                                       */
'use strict';
const path = require('path'), { chromium } = require('playwright');
const { until, booted, quietRender } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..');
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
const KID = (n, x) => Object.assign({ name: n, age: 9, ageBand: '8-10', avatar: 'fox', theme: 'spellbound', coins: 40, fr: '2026-10-01', lists: { journey: { xp: 130 } }, activeList: 'journey', missed: [{ w: 'rhythm', n: 2, ts: 1 }],
  unlockedThemes: ['spellbound'], questPath: 'journey', trail: { lap: 1, done: { u1: { 1: 90 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } }, x || {});

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT), errs = [];
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  for (const vp of [{ n: 'phone', width: 390, height: 844, touch: true }, { n: 'desktop', width: 1180, height: 860 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, isMobile: !!vp.touch });
    /* Ahana was sent kudos before they left; Ravi is new; Mei is at the top */
    await ctx.addInitScript((k) => { try { if (localStorage.getItem('t_seed')) return; localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: k })); localStorage.setItem('t_seed', '1'); } catch (e) {} },
      [KID('Ahana', { kudos: [{ f: 'Ravi', m: 2, t: Date.now() }] }), KID('Ravi', { lists: { journey: { xp: 0 } }, missed: [], trail: { lap: 1, done: {}, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } }), KID('Mei', { lists: { journey: { xp: 50000 } } })]);
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(vp.n + ': ' + e.message));
    await pg.goto(srv.url + 'index.html'); await booted(pg); await until(pg, () => !!document.querySelector('.sbs-tab'), null, 20000);
    const press = async (sel) => { const l = pg.locator(sel + ':visible').first(); if (vp.touch) return l.tap(); await l.focus(); await pg.keyboard.press('Enter'); };
    const page = () => until(pg, () => state.nav === 'progress' && state.progTab === 'me' && !!document.querySelector('.sb-content [data-bee]'), null, 25000);

    /* §1 */
    await pg.evaluate(() => app.simpleTab('me')); await until(pg, () => !!document.querySelector('.sbs-main [data-act="setNav"][data-arg="progress"]'), null, 15000); await quietRender(pg, 300);
    const me = await pg.evaluate(() => { const s = document.querySelector('.sbs-main'); return { bee: /my bee/i.test(s.innerText) || !!s.querySelector('[data-act="openEvo"]'), medals: !!s.querySelector('[data-act="openMedals"]') }; });
    ok(!me.bee && me.medals, `${vp.n}: Me has My page and Medals, and no My bee`);
    await press('.sbs-main [data-act="setNav"][data-arg="progress"]'); ok(await page(), `${vp.n}: Me's My page opens on the bee`);
    const went = []; for (const h of ['evolution', 'level', 'beeband']) { await pg.evaluate(() => app.simpleTab('today')); await pg.evaluate((x) => { location.hash = '#/' + x; }, h); went.push(await page()); }
    ok(went.every(Boolean), `${vp.n}: #/evolution, #/level and #/beeband open My page (${went.join(', ')})`);

    /* §2 */
    await quietRender(pg, 400);
    const bee = await pg.evaluate(() => { const c = document.querySelector('[data-bee]'), L = oneLevel(), r = document.querySelector('.mp-rail'), y = c.querySelector('[data-evocur]'), a = r.getBoundingClientRect(), q = y && y.getBoundingClientRect();
      const lv = [...document.querySelector('.sb-content').innerText.replace(document.querySelector('[data-medals]').innerText, '').matchAll(/\bLevel (\d+)\b/g)].map((m) => +m[1]);
      return { t: c.querySelector('.mp-top').innerText.replace(/\s+/g, ' '), lv, L, forms: c.querySelector('#sb-evorail').children.length, cur: y ? y.innerText.replace(/\s+/g, ' ') : '', name: rankName(L.form), seen: !!q && q.left >= a.left - 1 && q.right <= a.right + 1 }; });
    ok(bee.lv.length === 2 && bee.lv[0] === bee.L.level && bee.lv[1] === bee.L.level + 1, `${vp.n}: the page says the one level once, and the next one (${bee.lv.join(', ')}; oneLevel says ${bee.L.level})`);
    ok(bee.t.includes(bee.L.label) && bee.t.includes('130 words spelled right') && bee.t.includes(bee.L.toNext + ' more word'), `${vp.n}: how many words made it, and how many more ("${bee.t}")`);
    ok(bee.forms === 10 && bee.cur.includes('YOU') && bee.cur.includes(bee.name) && bee.seen, `${vp.n}: ten forms, hers marked and in view (${bee.forms}, "${bee.cur}", in view ${bee.seen})`);
    await press('.mp-how summary'); await until(pg, () => document.querySelector('.mp-how').open, null, 5000);
    const how = await pg.evaluate(() => ({ open: document.querySelector('.mp-how').open, kept: document.activeElement === document.querySelector('.mp-how summary'), t: document.querySelector('.mp-how').innerText }));
    ok(how.open && /never goes down/i.test(how.t) && /Coins never|coins never/i.test(how.t) && /Queen/.test(how.t), `${vp.n}: How your bee grows opens by ${vp.touch ? 'a tap' : 'Enter'}, and says what moves it and what never does`);
    if (!vp.touch) ok(how.kept, `${vp.n}: opening it keeps the keyboard's place`);
    const still = await pg.evaluate(() => { active().coins = 41; window.SB_RENDER_SOFT = 1; try { render(); } finally { window.SB_RENDER_SOFT = 0; } return document.querySelector('.mp-how').open; });
    ok(still, `${vp.n}: and it is still open after a background redraw`);

    /* §3 */
    const med = await pg.evaluate(() => { const c = document.querySelector('[data-medals]'), B = badgeDefs(), won = B.filter((x) => x.done); const n = [...c.querySelectorAll('.mp-medal')].map((e) => e.querySelector('b').textContent);
      return { t: c.innerText, n, won: won.length, all: B.length, last: won.filter((x) => !x.retired).slice(-3).map((x) => x.name), next: 'Next: ' + B.find((x) => !x.done && !x.retired).name }; });
    ok(med.won > 0 && med.t.includes(med.won + ' won') && !new RegExp('\\b' + med.all + '\\b').test(med.t), `${vp.n}: the medal card says ${med.won} won and never how many there are`);
    ok(med.n.join('|') === med.last.concat(med.next).join('|'), `${vp.n}: the last won and the next to win (${med.n.join(', ')})`);

    /* §4 */
    const none = await pg.evaluate(() => ({ t: /kudos|kind word|proud of you/i.test(document.querySelector('.sb-content').innerText), el: !!document.querySelector('[data-kudos]'), act: Object.keys(app).filter((k) => /kudos/i.test(k)), kept: active().coins }));
    ok(!none.t && !none.el && !none.act.length && none.kept === 41, `${vp.n}: no kudos on My page, and no action for them (${none.act.join(', ') || 'none'})`);

    /* §6, on this child's page, at each text size; half way up the ladder, where a ladder that does not scroll true shows it */
    await pg.evaluate(() => { active().lists.journey.xp = 640; });
    for (const tz of ['normal', 'large']) {
      await pg.evaluate((z) => { state.textSize = z; try { applyTheme(); } catch (e) {} render(); }, tz); await quietRender(pg, 300);
      const fit = await pg.evaluate(() => { const cards = [...document.querySelectorAll('.mp-bee,.mp-words,.mp-medals')], small = [], low = [], over = [];
        for (const c of cards) { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const e = n.parentElement; if (!/\S/.test(n.nodeValue) || !e.getClientRects().length) continue; const s = parseFloat(getComputedStyle(e).fontSize); if (s < 13) small.push(n.nodeValue.trim().slice(0, 20) + ' ' + s); }
          for (const e of c.querySelectorAll('button,summary')) if (e.getBoundingClientRect().height < 43.5) low.push(e.textContent.trim().slice(0, 20));
          const cr = c.getBoundingClientRect(); for (const e of c.querySelectorAll('*')) { if (e.closest('.mp-rail') || !e.getClientRects().length) continue; const r = e.getBoundingClientRect(); if (r.right > cr.right + 1 || r.left < cr.left - 1) over.push(e.className || e.tagName); } }
        const y = document.querySelector('[data-evocur]').getBoundingClientRect(), v = document.querySelector('.mp-rail').getBoundingClientRect(); if (y.left < v.left - 1 || y.right > v.right + 1) over.push('YOU is out of view');
        return { cards: cards.length, small, low, over, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      ok(fit.cards === 3 && !fit.small.length && !fit.low.length && !fit.over.length && fit.wide <= 1, `${vp.n}, ${tz} text: three cards, nothing under 13px, out of its card or under 44px, no sideways scroll (${[...fit.small, ...fit.low, ...fit.over].slice(0, 4).join('; ') || 'none'}; ${fit.wide})`); }
    await pg.evaluate(() => { state.textSize = 'normal'; try { applyTheme(); } catch (e) {} render(); });
    await quietRender(pg, 200); await press('[data-medals] [data-act="openMedals"]');
    ok(await until(pg, () => state.nav === 'collection' && !!document.querySelector('.sb-content'), null, 15000), `${vp.n}: See all the medals opens the medals`);

    /* §5 */
    for (const [i, who, want, not] of [[1, 'a child who has spelled nothing', /Level 1 .*0 words spelled right.*more words? to Level 2/, /NaN|undefined|-\d/], [2, 'a child at the top', /Queen Bee.*50,000 words spelled right.*more words? to Level/, /NaN|undefined|until it is|turns into/]]) {
      await pg.evaluate((x) => { state.activeIdx = x; state.progTab = 'me'; app.setNav('progress'); }, i); await page(); await quietRender(pg, 200);
      const t = await pg.evaluate(() => [...document.querySelectorAll('.mp-top,.mp-words,.mp-medals')].map((e) => e.innerText).join(' ').replace(/\s+/g, ' '));
      ok(want.test(t) && !not.test(t), `${vp.n}: ${who} reads true ("${t.slice(0, 130)}")`); }

    /* §4, behind the PIN */
    await pg.evaluate(() => { state.activeIdx = 0; app.setNav('parent'); }); await until(pg, () => !!state.pinDlg, null, 8000);
    await pg.keyboard.type('1234', { delay: 40 }); await until(pg, () => state.progTab === 'parent' && !state.pinDlg && !document.querySelector('#root .sb-hive'), null, 15000); await quietRender(pg, 300);
    const par = await pg.evaluate(() => ({ tab: state.progTab, t: document.querySelector('.sb-content').innerText }));
    ok(par.tab === 'parent' && par.t.length > 400 && !/kudos|kind word/i.test(par.t), `${vp.n}: the Parent Zone opens, with nothing to send`);
    await ctx.close();
  }
  await b.close(); srv.close();
  ok(!errs.length, 'no page errors' + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(bad ? `\n${bad} FAILED\n` : '\nall good\n'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
