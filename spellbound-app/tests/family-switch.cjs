/* SWITCHING SPELLERS, AND NOTHING MIXED (FIX-BEE B7 + O4; the five tabs since 25 Dec 2026).

   Me lists the other children of the household; one tap switches, no PIN, and the switch NEVER MIXES DATA — coins, word
   lists, the learning road, the avatar, the world and the mastered-word book stay with their own child, across switches and
   a reload. (The mastered-word map used to be household-wide, so a second child inherited the first one's mastery.)
     · a phone by touch, a desktop by the mouse and the keyboard;
     · a household from before the split keeps the shared book once for each child, and the two copies never touch;
     · the grown-ups' door on Me asks for the PIN; adding a child is behind it.
   This was tests/family-topbar.cjs, which also measured the original layout's own top bar; that bar left with the layout.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/family-switch.cjs                                              */
'use strict';
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const { booted, until, frames, reloadSettled, storageLinked } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const URL = 'file://' + ROOT + '/index.html';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const TR = (done) => ({ lap: 1, done, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} });
/* mastery is per child on its evidence record (c.mast, FIX-BEE D5): box 2+ = mastered */
const DAY = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const M2 = (ws) => Object.fromEntries(ws.map(w => [w, { b: 2, due: DAY + 30, d: DAY - 3, ok: 2, n: 2 }]));
const SEED = { theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [
  { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 120, lists: { journey: { xp: 30, stage: 2 } }, activeList: 'journey', trail: TR({ u1: { 1: 90 }, u2: { 1: 85 } }), mast: M2(['cat', 'dog', 'ship']) },
  { name: 'Ravi', age: 12, ageBand: '11-13', avatar: 'froggy', theme: 'aurora', coins: 7, lists: { journey: { xp: 2 } }, activeList: 'journey', trail: TR({}), mast: M2(['sun']) } ] };

async function open(b, vp, errs, o) {
  /* o.persist: a PERSISTENT profile (13 Oct 2026) for the walk that reloads and reads each child's book back. An off-the-record
     context can start a reloaded page on EMPTY storage under load (pin-mandatory measured it: off-the-record 3 of 48 reloads empty, on-disk 0 of 72).
     NOT a cure here yet: this walk's own reload, beside six busy loops at 4x, came back empty 2 of 30 on disk and 0 of 20 off the record. */
  /* AND ITS STORAGE LINK IS CHECKED FIRST (25 Dec 2026: a full run lost Ravi's zebra at the reload, "a broken storage link"): about one boot in
     eight of a fresh profile never passes the page's writes to the browser (CLAUDE.md, 13 Oct; the same guard as hive-minutes). Such a profile is
     thrown away before anything is judged; three attempts at most, and the checks always judge the one that runs. */
  for (let attempt = 1; ; attempt++) {
  const dir = o && o.persist ? fs.mkdtempSync(path.join(os.tmpdir(), 'sb-switch-profile-')) : null;
  const ctx = dir ? await chromium.launchPersistentContext(dir, { viewport: vp, hasTouch: vp.width < 640, executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' })
    : await b.newContext({ viewport: vp, hasTouch: vp.width < 640 });
  await ctx.addInitScript(s => { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_seed', '1'); } }, SEED);
  const pg = ctx.pages()[0] || await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL); await booted(pg);
  if (dir && !(await storageLinked(pg))) {
    if (attempt < 3) { console.log(`  note attempt ${attempt}: the storage link broke at boot — a fresh profile`); errs.length = 0; await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); continue; }
    console.log('  note the storage link broke at boot in three fresh profiles — judging this one anyway');
  }
  await pg.evaluate(() => new Promise(r => SB_LAZY.need('atlas', r)));   // the Atlas curriculum is lazy
  await frames(pg, 2);
  return { ctx, pg, dir };
  }
}
const mine = (pg, i) => pg.evaluate((i) => { const c = state.children[i]; return { coins: c.coins, lists: JSON.stringify(c.lists), trail: JSON.stringify(c.trail), avatar: c.avatar }; }, i);
const now = (pg) => pg.evaluate(() => { const c = active(); return { name: c.name, pin: !!state.pinDlg, tab: state.nav + '/' + state.sTab, theme: state.theme, coins: c.coins, lists: JSON.stringify(c.lists), trail: JSON.stringify(c.trail),
  avatar: c.avatar, lu: Object.keys(state.luMastered).sort().join(','), page: document.querySelector('.sbs-page').innerText }; });
const same = (a, b) => ['coins', 'lists', 'trail', 'avatar'].every((k) => a[k] === b[k]);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const errs = [];
  for (const vp of [{ width: 1180, height: 900 }, { width: 390, height: 844 }]) {
    const desk = vp.width === 1180, n = vp.width + 'px';
    const { ctx, pg, dir } = await open(b, vp, errs, { persist: desk });   // only the desktop walk reloads
    const press = async (s, key) => { const e = pg.locator(s + ':visible').first(); if (!desk) await e.tap(); else if (key) await e.press('Enter'); else await e.click(); };   // each scrolls to it, and finds it again when a file lands and redraws the page
    const me = async () => { await press('.sbs-tab[data-arg="me"]'); await until(pg, () => state.sTab === 'me' && !!document.querySelector('.sbs-me'), null, 8000); };
    const before = { a: await mine(pg, 0), r: await mine(pg, 1), lu: await pg.evaluate(() => Object.keys(state.luMastered).sort().join(',')) };
    await me();
    const row = await pg.evaluate(() => [...document.querySelectorAll('.sbs [data-act="famSwitch"]')].map((e) => ({ t: e.textContent.trim(), h: Math.round(e.getBoundingClientRect().height) })));
    ok(row.length === 1 && row[0].t === 'Ravi' && row[0].h >= 44, `${n}: Me offers every other child of the household, a full-size button each (${row.map((r) => r.t + ' ' + r.h + 'px').join(', ')})`);
    await press('.sbs [data-act="famSwitch"][data-arg="1"]', true); await until(pg, () => active().name === 'Ravi' && state.nav === 'simple', null, 10000);
    const R = await now(pg);
    ok(R.name === 'Ravi' && !R.pin && /^simple\//.test(R.tab) && /Ravi/.test(R.page) && !/Ahana/.test(R.page.replace(/\nAhana\n/g, '\n')), `${n}: one ${desk ? 'press of Enter' : 'tap'} switches to Ravi — no PIN, on a tab that says his name (${R.tab})`);
    ok(same(R, before.r) && R.avatar === 'froggy' && R.theme === 'aurora', `${n}: Ravi has Ravi's coins, word lists, road, avatar and world — not Ahana's`);
    ok(R.lu === 'sun', `${n}: and his own mastered words (${before.lu} → "${R.lu}")`);
    /* Ravi earns something; Ahana must not get it */
    await pg.evaluate(() => { const M = mastRec(active()); M.zebra = { b: 2, due: mastDay() + 30, d: mastDay() - 3, ok: 2, n: 2 }; mastSync(true); addCoins('stop'); active().lists.journey.xp += 9; save(); });   // coins arrive by a standard event (c.coins mirrors the wallet)
    await me(); await press('.sbs [data-act="famSwitch"][data-arg="0"]'); await until(pg, () => active().name === 'Ahana' && state.nav === 'simple', null, 10000);
    const A = await now(pg);
    ok(same(A, before.a) && A.lu === before.lu, `${n}: back on Ahana, her coins, lists, road and mastered words are exactly as she left them — Ravi's zebra is not among them`);
    if (desk) {
      await reloadSettled(pg); await booted(pg);
      const L = await pg.evaluate(() => { const r = state.children[1]; return { a: active().name, alu: Object.keys(state.luMastered).sort().join(','), rlu: Object.keys(r.mast || {}).filter((k) => r.mast[k].b >= 2).sort().join(','), rc: r.coins }; });
      ok(L.a === 'Ahana' && L.alu === before.lu && L.rlu === 'sun,zebra' && L.rc === before.r.coins + 5, `after a reload each child still has their own book (${L.alu} | ${L.rlu})`);
      await me(); await press('.sbs [data-act="setNav"][data-arg="parent"]'); await until(pg, () => !!state.pinDlg, null, 5000);
      ok(await pg.evaluate(() => !!state.pinDlg && !document.querySelector('.sbs [data-act="addChild"]')), 'the grown-ups\' door on Me asks for the PIN, and a child\'s screen has no way to add a child');
    }
    await ctx.close(); if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
  /* ---- a household from before the split: the shared book is COPIED to each child once, so
     nothing anyone earned is lost — and from then on the two copies never touch ---- */
  {
    /* the household format before per-child mastery: one shared `lu` map, no evidence record on any child */
    const legacy = JSON.parse(JSON.stringify(SEED)); legacy.lu = { cat: true, dog: true, ship: true }; legacy.children.forEach(k => { delete k.mast; });
    const ctx = await b.newContext({ viewport: { width: 1000, height: 800 } });
    await ctx.addInitScript(s2 => { if (!localStorage.getItem('t_seed')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s2)); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_seed', '1'); } }, legacy);
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(URL); await booted(pg);
    const r = await pg.evaluate(async () => { app.famSwitch(1); const ravi = Object.keys(state.luMastered).sort().join(',');
      markMastered('zebra'); app.famSwitch(0); const ahana = Object.keys(state.luMastered).sort().join(',');
      return { ravi, ahana }; });
    ok(r.ravi === 'cat,dog,ship' && r.ahana === 'cat,dog,ship', `legacy household: the shared book is kept by both children once (${r.ravi} | ${r.ahana}), and Ravi's new zebra stays his`);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
