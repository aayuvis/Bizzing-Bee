/* A COLD PHONE'S FIRST TAPS, in Chromium, over http.                                    @check
   A tap that needs a word waits for the word file behind the loader (app3 tapAct); the shell's own controls read no word and answer
   at once (WORDLESS). Settings' switches, Me's worlds, Review's pills and the whole Shop were not on that list, so a child who tapped
   "Calm mode" on a phone that had just opened got a full-screen loader until 2 MB of words had landed (settings-tiles caught it, one
   run in three, 25 Dec 2026). Here words-data.js is held back for good and EVERY control of those pages is tapped, by its own name:
   a control added to one of them is tapped too.
     settings   every control of Me · Sound & music · Look · Comfort, and what each switch and choice changed
     me         every world and thing on Me, Review's two pills
     shop       all four tabs, a frame bought with coins and worn
     avatar     the card behind her own avatar, tapped before its file has come
   Proved by breaking (each one file in a scratch root): avCards never asked for (no card at all), a card a tap (two); toggleCalm, shopTab, simpleWorld off WORDLESS → each fails by name; WORDLESS
   letting everything through is caught by the last line (Spelling Gym, which reads words, must wait).
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/cold-shell.cjs */
const { chromium } = require('playwright'), path = require('path'), { until } = require('./lib/wait.cjs'), { serve } = require('./lib/serve.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 900, pow: {}, lists: { default: { xp: 30 } }, activeList: 'default', missed: [],
  unlockedThemes: ['spellbound'], unlockedConcepts: {}, unlockedLists: {}, questPath: 'journey', owned: ['panda', 'bizzy'], onb: 1 };
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined }), errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });   // the offline worker would fetch the words round the route below
  await ctx.addInitScript((k) => { try { if (localStorage.getItem('t_seed')) return; localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k, Object.assign({}, k, { name: 'Dev' })] })); localStorage.setItem('t_seed', '1'); } catch (e) {} }, KID);
  await ctx.route(/words-data\.js/, () => {});   /* the word file never arrives */
  const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); pg.on('dialog', (d) => d.accept()); await pg.goto(srv.url + 'index.html');
  await until(pg, () => typeof app === 'object' && !!document.querySelector('.sbs-page'), null, 25000);
  /* tap every control inside `sel` once, each found again by name (a tap redraws the page); a tap that waits is named */
  const tapAll = async (sel, skip, back) => { const list = await pg.evaluate(([sel, skip]) => { const s = new Set(), el = document.querySelector(sel); if (!el) return null;
      el.querySelectorAll('[data-act]').forEach((e) => { const k = e.dataset.act + '|' + (e.dataset.arg || ''); if (!new RegExp('^(' + skip + ')\\b').test(k) && !e.disabled) s.add(k); }); return [...s]; }, [sel, skip]);
    if (!list) return { n: 0, bad: ['no ' + sel] }; const bad = [];
    for (const k of list) { const r = await pg.evaluate(async ([sel, k, back]) => { const [a, g] = k.split('|'), find = () => [...document.querySelectorAll(sel + ' [data-act="' + a + '"]')].find((e) => (e.dataset.arg || '') === g);
        const e = find(); if (!e) return ''; e.click(); await new Promise((r) => setTimeout(r, 30)); const held = !!state.wordsWait; new Function(back)(); await new Promise((r) => setTimeout(r, 20)); return held ? 'waited' : ''; }, [sel, k, back]);
      if (r) { bad.push(k); break; } }
    return { n: list.length, bad }; };
  ok(await pg.evaluate(() => !wordsIn()), 'the word file is not in');

  /* ---- the avatar on Me: what its card says left the first load on 29 Dec 2026, so the first tap brings it ---- */
  await pg.evaluate(() => app.simpleTab('me')); await until(pg, () => !!document.querySelector('.sbs-av[data-act="openAvDeck"]'), null, 15000);
  const early = await pg.evaluate(() => { const r = SB_LAZY.ready('avCards'), e = () => document.querySelector('.sbs-av[data-act="openAvDeck"]'); e().click(); if (e()) e().click(); return r; });
  await until(pg, () => !!document.querySelector('.avc-ov .avc-name'), null, 12000); await pg.waitForTimeout(150);
  const deck = await pg.evaluate(() => { const r = { n: document.querySelectorAll('.avc-ov').length, name: (document.querySelector('.avc-ov .avc-name') || {}).textContent || '' }; document.querySelectorAll('.avc-ov').forEach((e) => e.remove()); return r; });
  ok(!early && deck.n === 1 && /Panda/.test(deck.name), `her own avatar opens its card at the first tap, before its file is here (in already: ${early}), and one card for two taps (${deck.n}, ${deck.name})`);

  /* ---- settings ---- */
  await pg.evaluate(() => app.openSettings()); await until(pg, () => document.querySelectorAll('.bz-set-sec').length === 5, null, 15000);
  const was = await pg.evaluate(() => ({ calm: !!state.calmMode, con: !!state.a11yContrast, sound: !!state.sound, size: state.textSize || 'normal' }));
  const one = await pg.evaluate(async () => { const W = () => new Promise((r) => setTimeout(r, 40)), tap = async (s) => { document.querySelector(s).click(); await W(); };
    await tap('[data-act="toggleCalm"]'); await tap('[data-act="toggleContrast"]'); await tap('[data-act="toggleSound"]'); await tap('[data-act="setTextSize"][data-arg="large"]');
    const now = { calm: !!state.calmMode, con: !!state.a11yContrast, sound: !!state.sound, size: state.textSize };
    await tap('[data-act="toggleCalm"]'); await tap('[data-act="toggleContrast"]'); await tap('[data-act="toggleSound"]'); await tap('[data-act="setTextSize"][data-arg="normal"]'); return now; });
  ok(one.calm !== was.calm && one.con !== was.con && one.sound !== was.sound && one.size === 'large', `Calm mode, High contrast, Sound effects and Text size change at the tap (${JSON.stringify(one)})`);
  const S = await tapAll('.bz-settings', 'closeSettings|setGrownOpen|devTap', 'if(!document.querySelector(".bz-settings")){state.walletOpen=false;app.setNav("simple");app.openSettings();}');
  ok(S.n >= 28 && !S.bad.length, `every control of Settings answers without the words (${S.n} tapped${S.bad.length ? '; waited: ' + S.bad.join(' ') : ''})`);
  await pg.evaluate(() => { app.closeSettings(); app.setNav('simple'); app.simpleTab('me'); });

  /* ---- me, and Review's pills ---- */
  await until(pg, () => !!document.querySelector('[data-shelf="worlds"]'), null, 15000);
  const M = await tapAll('.sbs-page', 'setNav|famSwitch', 'if(state.nav!=="simple"||state.settingsOpen||state.pinDlg){state.pinDlg=null;app.closeSettings();app.setNav("simple");}app.simpleTab("me");');
  ok(M.n >= 12 && !M.bad.length, `every world and thing on Me answers without the words (${M.n} tapped${M.bad.length ? '; waited: ' + M.bad.join(' ') : ''})`);
  const R = await pg.evaluate(async () => { app.simpleTab('review'); const W = () => new Promise((r) => setTimeout(r, 60)); await W(); const out = []; for (const k of ['coach', 'revise']) { const e = document.querySelector('[data-act="simpleRev"][data-arg="' + k + '"]'); if (!e) { out.push('no ' + k); continue; } e.click(); await W(); out.push(state.wordsWait ? 'waited' : state.sRev); } return out.join(); });
  ok(R === 'coach,revise', `Review's two pills turn at the tap (${R})`);

  /* ---- shop ---- */
  await pg.evaluate(() => app.openShop('avatars')); await until(pg, () => !!document.querySelector('[data-act="shopTab"]'), null, 20000); let n = 0; const bad = [];
  for (const t of ['avatars', 'worlds', 'extras', 'race']) { await pg.evaluate((t) => { const e = document.querySelector('[data-act="shopTab"][data-arg="' + t + '"]'); if (e) e.click(); }, t); await pg.waitForTimeout(80);
    if (await pg.evaluate((t) => state.wordsWait || state.shopTab !== t, t)) { bad.push('shopTab|' + t); break; }
    const r = await tapAll('.sbs-mainf', 'shopTab|setNav|openGames|playCard|printAvCards', 'if(state.nav!=="shop"){app.openShop("' + t + '");}state.walletOpen=false;state.shopTab="' + t + '";try{app.closeAvCard&&app.closeAvCard();}catch(e){}render();'); n += r.n; bad.push(...r.bad); if (bad.length) break; }
  ok(n >= 40 && !bad.length, `every control of the Shop's four tabs answers without the words (${n} tapped${bad.length ? '; waited: ' + bad.join(' ') : ''})`);
  const spent = await pg.evaluate(() => active().coins); ok(spent < 900, `and coins were really spent there (900 → ${spent})`);

  /* ---- and a screen that does read words still waits ---- */
  const g = await pg.evaluate(async () => { app.setNav('simple'); app.simpleTab('review'); await new Promise((r) => setTimeout(r, 80)); document.querySelector('[data-act="openGym"]').click(); await new Promise((r) => setTimeout(r, 60)); return !!state.wordsWait; });
  ok(g && await pg.evaluate(() => !wordsIn()), 'the Spelling Gym, which reads words, still waits for them (they never came in)');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''));
  await b.close(); srv.close(); console.log(fails ? `\n${fails} FAILED` : '\nthe shell answers a cold phone\'s first taps'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
