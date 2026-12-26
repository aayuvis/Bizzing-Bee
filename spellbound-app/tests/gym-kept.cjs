/* WHAT THE OLD WORD GYM PAGE HELD HAS A PLACE (25 Dec 2026) — @check

   Owner: "ensure all content from the old word gym page is captured". The page is gone; most of what it did has its own test
   (spelling-gym: Warm-up, Sprint, Dictation · mockbee-sim: the oral round · my-lists: tests of ten and fifty, ready-made lists,
   printing · simple-review: traps, revisions, the coach · list-builder: the 128,000-word library). Held here is the rest:
     TALES   a tale of Word Journeys opens with every 25 words mastered, and says so once; words that slip close none
     STAGE   the journey's next stage starts by itself when a stage is mastered (it was a button on that page)
     DECK    the avatar on Me opens the child's own cards, and one can be worn from there
     BEE DAY the day of the next bee is set in the Parent Zone, counts down there, and is on no page of the child's
     THEME   a theme's page practises its words as one of her lists ("and", never a cut "&") and opens their meanings
     WEEK    the Busy Bee Week medal counts the words of the last seven days (its old chart never had real numbers)
   Proved by breaking (one file each in a scratch root, SB_ROOT): taleOpen never called → TALES · listMasteryPay without the
   stage step → STAGE · Me's picture without its door → DECK · "Bee day" out of the Parent Zone → BEE DAY · ownSave keeping "&"
   → THEME · weekWords counting today alone → WEEK.
   Run: node tests/gym-kept.cjs   (~20 s)                                                                                   */
'use strict';
const path = require('path'); const { chromium } = require('playwright'); const { booted, until, lazy } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..');
let bad = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) bad++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 50, lists: { journey: { xp: 60 } }, activeList: 'journey',
  trail: { lap: 1, done: {}, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} } };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.addInitScript((k) => { try { localStorage.setItem('sb_splash', '0'); localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] })); } catch (e) {} }, KID);
  await pg.goto('file://' + ROOT + '/index.html'); await booted(pg); await lazy(pg, ['words1', 'themes', 'lists', 'scrMe', 'scrLib', 'scrLists', 'scrGrown']);
  const day = (n) => pg.evaluate((n) => { const M = mastRec(active()), t = mastDay(); state._ws = [...new Set(wordDB().keys())].filter((w) => /^[a-z]{5,7}$/.test(w)).slice(0, 40); for (const w of state._ws.slice(0, n)) M[w] = { b: 2, due: t + 3, d: t, ok: 2, n: 2 }; for (const w of state._ws.slice(n)) M[w] = { b: 1, due: t, d: t - 1, ok: 1, n: 1 }; mastSync(true); }, n);

  /* ---- TALES ---- */
  await day(24);
  const t = await pg.evaluate(() => { state.toast = ''; const o = { was: loreCount(), shut: !journeyOpen(1) }; markMastered(state._ws[24]); o.now = loreCount(); o.toast = state.toast || ''; o.open = journeyOpen(1) && !journeyOpen(2);
    state.toast = ''; markMastered(state._ws[25]); o.quiet = !state.toast; for (const w of state._ws.slice(0, 5)) mastEvidence(w, false); o.fell = Object.keys(state.luMastered).length; o.kept = journeyOpen(1); return o; });
  ok(t.was === 0 && t.shut && t.now === 1 && t.open && /new word story/.test(t.toast) && t.quiet, `TALES: the 25th word mastered opens the first tale and says so once ("${t.toast}")`);
  ok(t.fell < 25 && t.kept, `TALES: words that slip close none (${t.fell} mastered now, the tale still open)`);
  await pg.evaluate(() => { state.toast = ''; app.openJourneys(); }); await until(pg, () => /Every 25 words you master/.test(document.querySelector('#root').innerText));
  ok(await pg.evaluate(() => /Every 25 words you master open the next tale — 1 open so far/.test(document.querySelector('#root').innerText)), 'TALES: Word Journeys says the rule and how many are open');

  /* ---- STAGE ---- */
  const s = await pg.evaluate(() => { const c = active(), k = activeListKey(), M = mastRec(c), t = mastDay(), ws = curStage(c, k).words.map((w) => nkey(w.w)), o = { list: k, n: ws.length, was: listStageIdx(c, k) };
    for (const w of ws.slice(1)) M[w] = { b: 2, due: t + 3, d: t, ok: 2, n: 2 }; M[ws[0]] = { b: 1, due: t, d: t - 1, ok: 1, n: 1 }; mastSync(true); o.still = listStageIdx(c, k); markMastered(ws[0]); o.now = listStageIdx(c, k); o.toast = state.toast || ''; return o; });
  ok(s.n > 5 && s.still === s.was && s.now === s.was + 1 && /whole stage/.test(s.toast), `STAGE: the last word of a stage starts the next one by itself (${s.list}: ${s.n} words, stage ${s.was + 1} → ${s.now + 1})`);

  /* ---- DECK ---- */
  await pg.evaluate(() => { state.toast = ''; app.simpleTab('me'); }); await until(pg, () => !!document.querySelector('.sbs-av[data-act="openAvDeck"]'), null, 4000);
  if (await pg.$('.sbs-av[data-act="openAvDeck"]')) await pg.tap('.sbs-av[data-act="openAvDeck"]'); await until(pg, () => !!document.querySelector('.avdeck-ov .avd-next'), null, 8000);
  const d = await pg.evaluate(async () => { const q = (x) => document.querySelector('.avdeck-ov ' + x); if (!q('.avd-next')) return {}; const o = { mine: /owned/.test(q('.avd-count').textContent) }; q('.avd-next').click(); await new Promise((r) => setTimeout(r, 200)); const u = q('[data-avd="wear"]'); if (u) u.click(); await new Promise((r) => setTimeout(r, 200)); o.av = active().avatar; return o; });
  ok(d.mine && d.av && d.av !== 'panda', `DECK: the avatar on Me opens her cards, and the next one is worn from there (${d.av || 'nothing opened'})`);
  await pg.evaluate(() => document.querySelectorAll('.avdeck-ov').forEach((e) => e.remove()));

  /* ---- BEE DAY ---- */
  await pg.evaluate(() => app.setNav('parent')); await until(pg, () => !!document.querySelector('[data-pin-dlg]')); for (const n of '1234') await pg.evaluate((n) => app.pinKey(n), n);
  const there = await until(pg, () => !!document.querySelector('[data-chg="profMsDate"]'), null, 15000), when = new Date(Date.now() + 9 * 864e5), iso = `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}-${String(when.getDate()).padStart(2, '0')}`;
  if (there) { await pg.fill('[data-inp="profMsLabel"]', 'the Oakwood bee'); await pg.fill('[data-chg="profMsDate"]', iso); await pg.dispatchEvent('[data-chg="profMsDate"]', 'change'); await pg.waitForTimeout(400); }
  const z = await pg.evaluate(() => ({ ms: active().milestone || {}, says: /9 days to the Oakwood bee/.test(document.querySelector('#root').innerText) }));
  const kid = []; for (const t of ['today', 'learn', 'review', 'explore', 'me']) { await pg.evaluate((t) => app.simpleTab(t), t); await pg.waitForTimeout(250); if (await pg.evaluate(() => /Oakwood|days to/i.test(document.querySelector('#root').innerText))) kid.push(t); }
  ok(there && z.ms.date === iso && z.ms.label === 'the Oakwood bee' && z.says && !kid.length, `BEE DAY: set in the Parent Zone, it counts down there and on no page of hers${kid.length ? ' — on ' + kid.join(', ') : ''}`);

  /* ---- THEME ---- */
  const th = await pg.evaluate(() => themeDefs().find((x) => / & /.test(x.label) && themeWords(x.id).length >= 50)); await pg.evaluate((id) => { SB_ENT.setTier(active(), 'regional'); app.openTheme(id); }, th.id);
  const two = await until(pg, () => ['addTheme', 'themeMean'].every((a) => document.querySelector(`[data-act="${a}"]`)), null, 10000);
  if (two) { await pg.evaluate(() => document.querySelector('[data-act="addTheme"]').click()); await until(pg, () => state.nav === 'mylists', null, 15000); }
  const l = await pg.evaluate(() => Object.values(active().builtLists || {}).map((x) => ({ n: x.label, k: x.ws.length }))[0] || { n: '', k: 0 });
  await pg.evaluate((id) => app.openTheme(id), th.id); await until(pg, () => !!document.querySelector('[data-act="themeMean"]'), null, 8000); await pg.evaluate(() => { const e = document.querySelector('[data-act="themeMean"]'); if (e) e.click(); });
  const mean = await until(pg, () => state.nav === 'vocab' && !!state.vocDeck, null, 10000);
  ok(two && l.k === 50 && l.n && !/&/.test(l.n) && th.label.replace(/\s*&\s*/g, ' and ').indexOf(l.n) === 0, `THEME: "${th.label}" becomes her list "${l.n}", ${l.k} words`);
  ok(mean, 'THEME: and "Learn what they mean" opens its Study Cards');

  /* ---- WEEK ---- */
  const w = await pg.evaluate(() => { const c = active(), key = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; const won = () => badgeDefs().find((x) => x.id === 'busyweek').done;
    c.bestWeek = 0; c.dayLog = {}; c.dayLog[key(7)] = { words: 90 }; c.dayLog[key(6)] = { words: 40 }; c.dayLog[key(2)] = { words: 59 }; const o = { a: weekWords(c), no: won() }; c.dayLog[key(0)] = { words: 1 }; o.b = weekWords(c); o.yes = won(); return o; });
  ok(w.a === 99 && !w.no && w.b === 100 && w.yes, `WEEK: the last seven days count and the eighth does not (${w.a}, then ${w.b}); the medal is won at 100`);

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(bad ? `\n${bad} FAILED` : '\nit all has a place'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e.stack || e)); process.exit(1); });
