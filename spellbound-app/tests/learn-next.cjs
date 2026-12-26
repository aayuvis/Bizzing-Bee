// Every deck of word cards keeps a REAL Next button that records nothing: a drill's own cards (See every card →
// Open) and a stop's "Meet the words". Complete / ⚑ mark the word; Next just moves on — browsing a deck must never
// require a verdict. Regression guard: the selfMark footer twice shipped with only "pick one to continue".
const { chromium } = require('playwright');
const SRC = process.env.SRC || __dirname + '/..';
let fails = 0;
const ok = (b, msg) => { console.log((b ? '  OK   ' : '  FAIL ') + msg); if (!b) fails++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const pg = await b.newPage({ viewport: { width: 1100, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message)));
  await pg.goto('file://' + SRC + '/index.html'); await pg.waitForTimeout(2600);
  const r = await pg.evaluate(async () => {
    const out = {}; const W = ms => new Promise(res => setTimeout(res, ms));
    state.children = [{ name: 'T', avatar: 'bee', coins: 0, pow: {}, age: 10, lists: { default: { xp: 10 } }, activeList: 'default',
      missed: [], unlockedThemes: ['spellbound'], unlockedConcepts: {}, unlockedLists: {}, questPath: 'journey',
      trail: { lap: 1, done: {}, chk: {}, seen: {}, elap: 1, edone: {}, echk: {} } }];
    state.activeIdx = 0; state.screen = 'app'; state.devUnlock = true;

    // ---- a drill's cards, opened from its deck: Next and Previous walk them and record nothing; ⚑ marks one ----
    await new Promise(res => SB_LAZY.need('scrGym', res)); await new Promise(res => SB_LAZY.need('words1', res));
    state.sessionWords = [{ w: 'necessary', d: 'needed' }, { w: 'rhythm', d: 'a beat' }, { w: 'separate', d: 'apart' }]; app.startTrain(); await W(600);
    app.deckOpen(); await W(200); app.deckTog('0'); await W(200); const open1 = document.querySelector('[data-act="deckGo"][data-arg="0"]'); out.deck = !!open1; if (open1) open1.click(); await W(300);
    const q = (a) => document.querySelector('.coach-card button[data-act="' + a + '"]');
    out.hasNext = !!q('cardNext'); out.hasBack = !!q('cardBack'); out.hasMarks = !!q('cardRevise');
    const mastered0 = JSON.stringify(state.luMastered), missed0 = (active().missed || []).length;
    if (q('cardNext')) q('cardNext').click(); await W(150); out.advances = (state.cardIdx || 0) === 1;
    out.noWrites = JSON.stringify(state.luMastered) === mastered0 && (active().missed || []).length === missed0;
    if (q('cardBack')) q('cardBack').click(); await W(150); out.backs = (state.cardIdx || 0) === 0;
    if (q('cardRevise')) q('cardRevise').click(); await W(150); out.marks = (active().missed || []).length === missed0 + 1 && state.cardIdx === 1;
    for (let k = 0; k < 2; k++) { if (q('cardNext')) q('cardNext').click(); await W(150); }
    const fin = document.querySelector('[data-act="cardToPractice"]'); out.lastFinish = !!fin; if (fin) fin.click(); await W(200);
    out.finishHandsOver = state.nav === 'train' && !state.coachCardView;

    // ---- the Atlas "Meet the words" screen: exactly ONE Back and ONE Next ----
    await new Promise(res => SB_LAZY.need('atlas', res)); await W(300);
    const R = Math.random; Math.random = () => 0.9;
    app.trailAct('honey|meadow'); await W(250);
    const firstUnit = (document.querySelector('[data-act="trailUnit"]') || {}).getAttribute
      ? document.querySelector('[data-act="trailUnit"]').getAttribute('data-arg') : null;
    if (firstUnit) { app.trailUnit(firstUnit); await W(250); app.trailWords(); await W(400); }
    out.atlasView = state.trailView === 'words';
    out.atlasNext = document.querySelectorAll('[data-act="trailWordNav"][data-arg="next"]').length === 1;
    out.atlasBack = document.querySelectorAll('[data-act="trailWordNav"][data-arg="prev"]').length === 1;
    const i0 = state.trailWordIdx || 0;
    const an = document.querySelector('[data-act="trailWordNav"][data-arg="next"]');
    if (an) an.click(); await W(150);
    out.atlasAdvances = (state.trailWordIdx || 0) === Math.min(i0 + 1, (state.trailWordsN || 1) - 1);
    Math.random = R;
    return out;
  });
  ok(r.deck, 'a drill\'s deck opens a card at its word');
  ok(r.hasNext && r.hasBack && r.hasMarks, 'the card has Next, Previous and ⚑');
  ok(r.advances, 'Next advances the card');
  ok(r.noWrites, 'and records NOTHING — no mastery, no revise entry');
  ok(r.backs, 'Previous returns to the card before');
  ok(r.marks, '⚑ puts that one word in Review and moves on');
  ok(r.lastFinish && r.finishHandsOver, 'after the last card, "Practice & test" hands back to the drill');
  ok(r.atlasView, 'the Atlas Meet-the-words screen opens');
  ok(r.atlasNext && r.atlasBack, 'it has exactly ONE Next and ONE Back (no doubled row)');
  ok(r.atlasAdvances, 'and its Next walks the deck');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  process.exit(fails ? 1 : 0);
})();
