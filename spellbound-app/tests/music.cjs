/* MUSIC IN EVERY PART OF THE APP, COMPOSED IN CODE (FIX-BEE v2, FAMILY-STANDARD §11).   @check

   • ten loops — Home, the games, and one per world (8) — each 60–90 s, written out (a fixed score:
     the same bar plays the same notes every time, whatever Math.random says);
   • not in the first load: music.js arrives through boot-lazy after the first tap;
   • the right loop for the screen: Home → home, the Arcade → games, the Atlas → the world's own;
     the working screens (Practice and the Library) stay quiet, as Bee always has;
   • level = the ONE volume (SB_VOL, default 40%), its own Music switch, off in Calm mode,
     ducked under a word, stopped when the tab is hidden;
   • IT IS HEARD (owner, 29 Dec 2026: "music is not working too and switching music on and off button as well"): closing the
     app on the map never leaves it silent; the switch in Settings turns it off and on, and lifts a mute or an empty
     volume; what reaches the speaker is loud enough to notice and stays under a voice; one sound engine, opened in a tap;
   • music/CREDITS.md names the source and the licence of every loop.
   Proved by breaking: make the score random, drop the hidden-tab stop, or put music.js in
   index.html; save Focus again, quiet the bus to .3, or drop the switch's unmute — the matching check fails.                                                       */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SRC = process.env.SRC || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const seed = { theme: 'race', mode: 'light', premium: false, activeIdx: 0, pin: '2468',
  children: [{ name: 'Tune', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'race', coins: 0, xp: 10, unlockedThemes: ['race'],
    lists: { default: { xp: 10 } }, activeList: 'default', questPath: 'journey', missed: [], trail: { lap: 1, done: {}, chk: {}, seen: {}, elap: 1, edone: {}, echk: {} } }] };

const idx = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
ok(!/src="music\.js/.test(idx), 'music.js is not in index.html — it is never part of the first load');
const credits = path.join(SRC, 'music', 'CREDITS.md');
ok(fs.existsSync(credits) && /composed in code for Bizzing/i.test(fs.readFileSync(credits, 'utf8')), 'music/CREDITS.md names the source: composed in code for Bizzing');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p)),
    args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1100, height: 850 } });
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('sb_t_seeded')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_t_seeded', '1'); localStorage.setItem('sb_splash', '0'); } } catch (e) {} }, seed);
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + SRC + '/index.html'); await pg.waitForTimeout(2600);
  await pg.evaluate(() => { state.screen = 'app'; state.nav = 'home'; render(); });
  ok(!(await pg.evaluate(() => !!window.SB_MUSIC)), 'before any tap, the music file has not been fetched');
  /* the first tap is on the title: a blind point on the page was the Swipe cards' button once the banner had gone, and they opened over Home's tune */
  await pg.click('.sbs-page .sbs-h'); await pg.waitForFunction(() => !!window.SB_MUSIC, null, { timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(300);
  const W = ms => pg.waitForTimeout(ms);
  ok(await pg.evaluate(() => !!window.SB_MUSIC), 'after the first tap it arrives through boot-lazy');

  const sc = await pg.evaluate(() => { const S = SB_MUSIC.SCORE; const ids = Object.keys(S);
    const lens = ids.map(k => SB_MUSIC.loopSecs(k));
    const real = Math.random; Math.random = () => 0.001; const a = SB_MUSIC._bar('race', 5); Math.random = () => 0.999; const z = SB_MUSIC._bar('race', 5); Math.random = real;
    return { ids, lens, same: JSON.stringify(a) === JSON.stringify(z) && a.length > 4, distinct: new Set(ids.map(k => JSON.stringify(SB_MUSIC._bar(k, 2)))).size }; });
  ok(sc.ids.length === 10 && ['home', 'games', 'spellbound', 'aurora', 'anime', 'science', 'avatar', 'godly', 'race', 'dino'].every(k => sc.ids.includes(k)), 'ten loops: Home, the games and all eight worlds');
  ok(sc.lens.every(s => s >= 60 && s <= 90), 'every loop is 60–90 s: ' + sc.lens.map(s => s.toFixed(0)).join(' · '));
  ok(sc.same, 'the score is written, not rolled: bar 5 of Race Zone is the same notes whatever Math.random returns');
  ok(sc.distinct === 10, 'and the ten loops are ten different pieces of music');

  /* a screen's file may still be landing: wait for the tune that is due (8 s at most), then it has to hold. A fixed 0.9 s read the screen before (30 Dec 2026, three tests at once) */
  const where = async (fn, due) => { await pg.evaluate(fn); await pg.waitForFunction((d) => SB_MUSIC.playing() === d, due, { timeout: 8000 }).catch(() => {}); await W(900); return pg.evaluate(() => SB_MUSIC.playing()); };
  ok(await where(() => app.setNav('home'), 'home') === 'home', 'Home plays the Home loop');
  ok(await where(() => app.openTrail && app.openTrail(), 'race') === 'race', 'the Atlas plays the world\'s own loop (Race Zone)');
  ok(await where(() => app.openGames(), 'games') === 'games', 'the Arcade plays the games loop');
  ok(await where(() => app.openToday(), null) === null, 'Today\'s ten stays quiet — the working screens are still');
  ok(await where(() => app.setNav('homework'), null) === null, 'and so does My homework');
  /* the five tabs: Explore holds the games, Learn is the road, Review is a working screen, Today and Me are Home */
  const tabs = {}; for (const t of ['explore', 'learn', 'review', 'me', 'today']) { await pg.evaluate(t => app.simpleTab(t), t); await W(900); tabs[t] = await pg.evaluate(() => SB_MUSIC.want()); }
  ok(tabs.explore === 'games' && tabs.learn === 'race' && tabs.review === null && tabs.me === 'home' && tabs.today === 'home', 'each tab has its own: ' + Object.entries(tabs).map(x => x.join(' ')).join(' · '));
  await W(700);

  const lv = await pg.evaluate(() => ({ pct: SB_VOL.pct(), on: SB_VOL.musicOn() }));
  ok(lv.pct === 40 && lv.on, 'music is on at the default 40% volume');
  ok(await where(() => { state.calmMode = true; render(); }, null) === null, 'Calm mode turns the music off');
  await pg.evaluate(() => { state.calmMode = false; render(); }); await W(800);
  ok(await where(() => { SB_VOL.setMusic(false); }, null) === null, 'the Music switch turns it off');
  await pg.evaluate(() => SB_VOL.setMusic(true)); await W(800);
  ok(await where(() => { SB_VOL.setMuted(true); }, null) === null, 'Mute (one tap in ☰) silences it');
  await pg.evaluate(() => SB_VOL.setMuted(false)); await W(800);
  ok(await pg.evaluate(() => SB_MUSIC.playing()) === 'home', 'and it comes back');

  const duck = await pg.evaluate(async () => { const S = window.SB_VOL; S.duck(700); await new Promise(r => setTimeout(r, 120)); const a = S.ducked(); await new Promise(r => setTimeout(r, 800)); return { during: a, after: S.ducked() }; });
  ok(duck.during && !duck.after, 'it ducks under a word or an effect and comes back up');
  const hid = await pg.evaluate(async () => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange'));
    await new Promise(r => setTimeout(r, 300)); const p = SB_MUSIC.playing(); const st = SB_MUSIC.ctx() && SB_MUSIC.ctx().state;
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 500));
    return { p, st, back: SB_MUSIC.playing() }; });
  ok(hid.p === null && hid.st !== 'running', 'a hidden tab stops it (context ' + hid.st + ')');
  ok(hid.back === 'home', 'and showing the tab again brings it back');

  /* the owner's own steps, on a device that still carries the old saved Focus */
  const open2 = async (x) => { const p = await x.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + SRC + '/index.html'); await p.waitForFunction(() => document.querySelector('.sbs')); await p.waitForTimeout(900); await p.mouse.click(600, 30); await p.waitForFunction(() => window.SB_MUSIC && SB_MUSIC.playing(), null, { timeout: 9000 }).catch(() => {}); return p; };
  const x2 = await b.newContext({ viewport: { width: 1100, height: 850 } });
  await x2.addInitScript(s => { try { if (!localStorage.getItem('sb_t_seeded')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_t_seeded', '1'); localStorage.setItem('sb_splash', '0'); localStorage.setItem('sb_w4_focus', '1'); } } catch (e) {}
    /* everything on its way to the speaker is also measured */
    const c0 = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d) { if (d instanceof AudioDestinationNode) { const A = this.context; if (!A._an) { A._an = A.createAnalyser(); A._an.fftSize = 2048; } c0.call(this, A._an); } return c0.apply(this, arguments); }; }, seed);
  let p2 = await open2(x2); const on2 = () => p2.evaluate(() => window.SB_MUSIC ? SB_MUSIC.playing() : 'not loaded');
  const heard = async () => p2.evaluate(async () => { const an = SB_MUSIC.ctx()._an, d = new Float32Array(2048); let s = 0, n = 0; const t = performance.now(); while (performance.now() - t < 5000) { an.getFloatTimeDomainData(d); for (const v of d) { s += v * v; n++; } await new Promise(r => setTimeout(r, 45)); } return Math.round(100 * Math.log10(s / n)) / 10; });
  ok(await on2() === 'home', 'a device left in the old saved Focus plays (' + await on2() + ')');
  const one = await p2.evaluate(() => SB_MUSIC.ctx() === audioCtx() && audioCtx().state); ok(one === 'running', 'it plays through the app\'s one sound engine, and that is running (' + one + ')');
  await p2.waitForTimeout(1500); const dB = [await heard()]; await p2.evaluate(() => app.simpleTab('learn')); await p2.waitForTimeout(2200); const onMap = await on2(); dB.push(await heard());
  ok(onMap === 'race' && dB.every(v => v > -37 && v < -22), 'at the default 40% it can be heard, and stays under a voice: Home ' + dB[0] + ' dB, Race Zone ' + dB[1] + ' dB');
  await p2.evaluate(() => app.openTrail()); await p2.waitForTimeout(900); await p2.close(); p2 = await open2(x2);
  ok(['home', 'race'].includes(await on2()), 'closed on the map and opened again, it still plays (' + await on2() + ')');
  await p2.evaluate(() => app.openSettings()); await p2.waitForTimeout(900); const sw = () => p2.locator('[data-act="toggleMusic"]').first(); await sw().scrollIntoViewIfNeeded(); const want = () => p2.evaluate(() => ({ on: SB_VOL.musicOn(), m: SB_VOL.muted ? SB_VOL.muted() : null, lvl: SB_VOL.level() }));
  const a0 = await want(); await sw().click(); await p2.waitForTimeout(600); const a1 = await want(), off = await on2(); await sw().click(); await p2.waitForTimeout(600); const a2 = await want();
  ok(a0.on && !a1.on && off === null && a2.on, `the switch in Settings turns it off (${off}) and on again`);
  for (const [n, f] of [['muted', () => { SB_VOL.setMusic(false); SB_VOL.setMuted(true); render(); }], ['at volume nought', () => { SB_VOL.setMusic(false); SB_VOL.set(0); render(); }]]) { await p2.evaluate(f); await p2.waitForTimeout(300); await sw().click(); await p2.waitForTimeout(500); await p2.evaluate(() => app.simpleTab('today')); await p2.waitForTimeout(900); const w = await want(), pl = await on2();
    ok(w.on && w.lvl > 0 && pl === 'home', `switched on while ${n}, it is heard (${pl}, level ${w.lvl})`); await p2.evaluate(() => { SB_VOL.setMuted(false); app.openSettings(); }); await p2.waitForTimeout(700); }
  await x2.close();

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good');
  process.exit(fails ? 1 : 0);
})();
