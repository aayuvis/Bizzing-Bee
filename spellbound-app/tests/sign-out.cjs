/* "Sign out" — one action, in Settings → Grown-ups (behind the PIN since FIX-BEE v2: signing a
   family out is a grown-up's act, and the ☰ menu now follows the family order exactly, ending on
   "Back to the Hive" — family standard §3).
   There used to be two controls and neither was right. app.signOut only returned to the
   landing screen, so a button labelled "Sign out" was a lie; the REAL one (SB_AUTH.signOut)
   was a chip inside the account card, invisible unless a parent happened to be signed in —
   so a family playing offline had no sign-out at all. Renaming the first to "Exit to the
   start screen" described the mechanism honestly and answered a question nobody asks.
   Proved by breaking (SB_ROOT, one file in a scratch root): the line that closes the sheet off the app gone; the line that ends the pass gone → each fails by name.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/sign-out.cjs */
const { chromium } = require('playwright');
const root = process.env.SB_ROOT || require('path').resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const errs = [];
  const pg = await b.newPage({ viewport: { width: 1180, height: 1400 } });
  pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await pg.goto('file://' + root + '/index.html');
  await pg.waitForTimeout(3000);
  await pg.evaluate(() => { state.children=[{name:'T',avatar:'bee',coins:900,pow:{},age:9,
    lists:{default:{xp:30}},activeList:'default',missed:[],unlockedThemes:['spellbound'],
    unlockedConcepts:{},unlockedLists:{},questPath:'journey'}];
    state.parentPin=state.parentPin||'2468'; state.activeIdx=0; state.screen='app'; app.setNav('settings'); app.setGrownOpen(); for (const k of state.parentPin) app.pinKey(k); });
  await pg.waitForTimeout(700);

  const r = await pg.evaluate(() => {
    const outs = [...document.querySelectorAll('[data-act="signOut"],[data-act="doSignOut"]')];
    return { n: outs.length, labels: outs.map(e => e.textContent.trim()),
      txt: document.body.innerText,
      ow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 };
  });
  // exactly one, and it says Sign out
  if (r.n !== 1) errs.push(r.n + ' sign-out controls in Settings (want exactly 1): ' + JSON.stringify(r.labels));
  if (!r.labels.some(l => /^Sign out$/i.test(l))) errs.push('the control reads ' + JSON.stringify(r.labels) + ', not "Sign out"');
  if (/Exit to the start screen/i.test(r.txt)) errs.push('"Exit to the start screen" survived');
  if (r.ow) errs.push('H-OVERFLOW on Settings');

  // signed OUT: it still exists, and it returns to the welcome screen
  await pg.evaluate(() => { document.querySelector('[data-act="signOut"]').click(); });
  await pg.waitForTimeout(600);
  if (await pg.evaluate(() => state.screen) !== 'landing') errs.push('Sign out did not return to the welcome screen');

  // signed IN: the same one button also signs the account out
  const signedIn = await pg.evaluate(async () => {
    if (!window.SB_AUTH || !SB_AUTH.signUp) return 'no auth scaffold';
    try { SB_AUTH.signUp('parent@example.com', 'pw123456', 'Parent'); } catch (e) {}
    if (!SB_AUTH.current()) { try { SB_AUTH.signIn('parent@example.com','pw123456'); } catch(e){} }
    if (!SB_AUTH.current()) return 'could not sign in';
    state.screen='app'; app.setNav('settings'); app.setGrownOpen(); for (const k of state.parentPin) app.pinKey(k);
    await new Promise(r => setTimeout(r, 400));
    const n = document.querySelectorAll('[data-act="signOut"],[data-act="doSignOut"]').length;
    document.querySelector('[data-act="signOut"]').click();
    await new Promise(r => setTimeout(r, 400));
    return { n, stillIn: !!SB_AUTH.current(), screen: state.screen };
  });
  if (typeof signedIn === 'string') errs.push('signed-in check skipped: ' + signedIn);
  else {
    if (signedIn.n !== 1) errs.push('signed in, Settings shows ' + signedIn.n + ' sign-out controls (want 1)');
    if (signedIn.stillIn) errs.push('Sign out left the parent account signed in');
    if (signedIn.screen !== 'landing') errs.push('signed-in Sign out landed on screen=' + signedIn.screen);
  }
  // and it is not on Me either: Me ends on the way back to the Hive
  const drawer = await pg.evaluate(async () => {
    state.screen='app'; state.children=[{name:'T',avatar:'bee',coins:9,pow:{},age:9,
      lists:{default:{xp:1}},activeList:'default',missed:[],unlockedThemes:['spellbound'],
      unlockedConcepts:{},unlockedLists:{},questPath:'journey'}];
    state.activeIdx=0; app.openSimple('me'); await new Promise(r => setTimeout(r, 600));
    const rows=[...document.querySelectorAll('.sbs-main .sbs-list button, .sbs-main .sbs-list a')], end=rows[rows.length-1];
    const me={ out: !!document.querySelector('.sbs [data-act="signOut"]'), hive: !!end && /Hive/.test(end.textContent), n: rows.length };   // the five-tab layout: the way back to the Hive is Me's last row
    return { me };
  });
  if (typeof drawer === 'string') errs.push('drawer: ' + drawer);
  else {
    if (drawer.me.out) errs.push('Sign out is on Me — it belongs behind the PIN');
    if (!drawer.me.hive) errs.push("Me does not end on the Hive (" + drawer.me.n + ' rows)');
  }
  /* THE PIN PASS ENDS WITH THE SHEET (29 Dec 2026). Found by the line above once Settings wore the tabs' frame: signing out left the sheet open and unlocked, and
     a way out other than its X kept the pass for the next person. Every way out, then Settings opened again: the Grown-ups part must be shut. */
  const pass = await pg.evaluate(async () => { const W = (n) => new Promise((r) => setTimeout(r, n || 250)), open = () => !!document.querySelector('.bz-settings'), un = () => !!document.querySelector('[data-act="signOut"]'), out = [];
    const ways = { 'signing out': () => document.querySelector('[data-act="signOut"]').click(), 'another screen': () => app.setNav('progress'), 'an address': () => { location.hash = '#/simple/learn'; }, 'adding a child': () => app.addChild(), 'its X': () => document.querySelector('[data-act="closeSettings"]').click() };
    for (const k in ways) { state.screen = 'app'; app.openSimple('me'); await W(); app.openSettings(); await W(); app.setGrownOpen(); for (const d of state.parentPin) app.pinKey(d); await W();
      if (!un()) { out.push(k + ': the PIN did not open the Grown-ups part'); continue; }
      ways[k](); await W(400); if (open()) out.push(k + ': the sheet stayed open');
      state.screen = 'app'; app.openSimple('me'); await W(); if (open()) out.push(k + ': the sheet came back by itself');
      app.openSettings(); await W(); if (!open()) out.push(k + ': Settings did not open again'); if (un()) out.push(k + ': the Grown-ups part opened with no PIN'); app.closeSettings(); await W(); }
    return out; });
  pass.forEach((x) => errs.push('after ' + x));
  await b.close();
  console.log(errs.length ? 'FAIL\n' + errs.join('\n') : 'PASS — one "Sign out", behind the PIN in Settings → Grown-ups, and it really signs out; the PIN pass ends with the sheet, by all five ways out; Me ends on the way back to the Hive');
  process.exit(errs.length ? 1 : 0);
})();
