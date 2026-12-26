// The in-app book reader: a spine opens living cards instead of shipping the child
// off to the books site. Word taps open the full word card with audio, Try-it pops a
// meaning quiz, notes persist per chapter, nothing opens a printed volume,
// and advanced volumes honour the Advanced Pack gate.
const { chromium } = require('playwright');
const SRC = process.env.SRC || __dirname + '/..';
const fs = require('fs');
let fails = 0;
const ok = (b, msg) => { console.log((b ? '  OK   ' : '  FAIL ') + msg); if (!b) fails++; };
(async () => {
  // the books' OWN art leads the pages: chapter opener plates, per-poem plates,
  // the volume divider — with the world banner as the never-a-hole fallback
  const rsrc = fs.readFileSync(SRC + '/reader.js', 'utf8');
  ok(/-ch' \+ pad2\(i \+ 1\) \+ '-opener\.webp'/.test(rsrc), 'chapter spreads ask for their own painted opener plate');
  ok(/'pp-' \+ String/.test(rsrc), 'poem pages ask for their own bespoke plate (pp-<slug>)');
  ok(/-divider\.webp'/.test(rsrc), 'the notes page wears the volume divider');
  ok(/this\.dataset\.f=1;this\.src=/.test(rsrc), 'a missing plate falls back to the world banner, never a hole');
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const pg = await b.newPage({ viewport: { width: 1100, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message)));
  await pg.goto('file://' + SRC + '/index.html'); await pg.waitForTimeout(2600);
  const r = await pg.evaluate(async () => {
    const out = {}; const W = ms => new Promise(res => setTimeout(res, ms));
    state.children = [{ name: 'R', avatar: 'bee', coins: 0, pow: {}, age: 11, lists: { default: { xp: 10 } }, activeList: 'default',
      missed: [], unlockedThemes: ['spellbound'], unlockedConcepts: {}, unlockedLists: {}, questPath: 'journey',
      trail: { lap: 1, done: {}, chk: {}, seen: {}, elap: 1, edone: {}, echk: {} } }];
    state.activeIdx = 0; state.screen = 'app'; state.devUnlock = true;
    const c = state.children[0];

    // ---- nothing leaves the app ----
    out.opened = 0; window.open = () => { out.opened++; return null; };
    // ---- a spine opens IN the app ----
    app.openBook('book-01');
    await new Promise(res => { const t0 = Date.now();
      (function w2() { if ((state.nav === 'reader' && window.SB_READER) || Date.now() - t0 > 20000) res(); else setTimeout(w2, 250); })(); });
    await W(400);
    out.inApp = state.nav === 'reader' && state.readerBook === 'book-01';
    out.home = /Lift-Off!/.test(document.body.textContent) && document.querySelectorAll('[data-act="readerCh"]').length > 3;
    out.noPrint = !document.querySelector('[data-act="readerPrint"]') && !/print edition|buy the book/i.test(document.body.textContent) && !app.readerPrint;
    out.cover = !!document.querySelector('img[src*="b01-cover"]');

    // ---- a chapter is PAGED spreads: one at a time, art-led, never a wall ----
    app.readerCh(0); await W(300);
    out.spread = /Chapter 1 of/.test(document.body.textContent) && /page 1 of \d+/.test(document.body.textContent);
    out.banner = !!document.querySelector('img[src*="-opener"], img[src*="app-art/w-"]');
    out.chrome = !!document.querySelector('.coach-card .coach-glimmer') && document.querySelectorAll('.coach-card [data-act="readerPg"]').length >= 2;
    out.walker = !document.querySelector('.rd-walk');   // the walking mascot was cut: too distracting
    out.paced = !document.querySelector('[data-act="readerWord"]');   // words wait on their own page
    const pg0 = state.readerPg || 0;
    app.readerPg('next'); await W(200);
    out.turns = (state.readerPg || 0) === pg0 + 1;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); await W(150);
    out.keysTurn = (state.readerPg || 0) === pg0;
    let guard = 0;
    while (!document.querySelector('[data-act="readerWord"]') && guard++ < 14) { app.readerPg('next'); await W(120); }
    const chips = document.querySelectorAll('[data-act="readerWord"]');
    out.chips = chips.length >= 4 && chips.length <= 10;   // capped per page
    app.readerWord(chips[0].getAttribute('data-arg')); await W(250);
    out.wordCard = !!state.wordCard && !!document.querySelector('[data-act="wordCardClose"]');
    app.wordCardClose ? app.wordCardClose() : (state.wordCard = null, render()); await W(150);

    // ---- Try it: four meaning questions from THIS chapter, a coin per correct ----
    app.readerTry(); await W(200);
    out.tryUp = !!state.readerQuiz && document.querySelectorAll('[data-act="readerAns"]').length === 4;
    const coins0 = c.coins; const mastered0 = JSON.stringify(state.luMastered);
    for (let g = 0; g < 4 && state.readerQuiz && !state.readerQuiz.over; g++) {
      const z = state.readerQuiz; const q = z.qs[z.i];
      app.readerAns(String(q.opts.indexOf(q.ok))); await W(1100);
    }
    out.tryPays = c.coins === coins0 + 4 && state.readerQuiz && state.readerQuiz.over;
    out.noSpellWrites = JSON.stringify(state.luMastered) === mastered0;
    app.readerTryClose(); await W(120);

    // ---- notes persist, and surface on the TOC ----
    app.readerNote('remember: say, spell, say'); await W(120);
    out.noteSaved = (c.readerNotes || {})['book-01:0'] === 'remember: say, spell, say';
    app.readerDone(); await W(250);
    out.advanced2 = state.readerCh === 1 && (c.readerRead['book-01'] || {})[0] === 1;
    app.readerCh(''); await W(250);
    out.tocNote = document.body.innerHTML.indexOf('📝') >= 0 && /✓/.test(document.body.textContent);

    // ---- the poems companion: one whole piece per page, with its hard words ----
    app.openBook('book-lines'); await W(600);
    app.readerCh(0); await W(300);
    app.readerPg('next'); await W(250);
    out.poems = /Shakespeare|Wordsworth|Dickinson|Frost|Henley|Kipling/i.test(document.body.textContent) && !!document.querySelector('[data-act="readerSayHard"]');
    // ---- Say It Like a Champion (26 Dec 2026): a hundred sourced lines, two to a page, each with who, where, the year and its word ----
    app.openBook('book-champion'); await W(500); const CH = window.SB_CHAMPION || [], flat = (s) => String(s).replace(/ \/ |\s+/g, ' ').trim(), miss = []; let lines = 0, words = 0, pages = 0;
    for (let i = 0; i < CH.length; i++) { app.readerCh(i); await W(30); for (let g = 0; g < 12; g++) { const card = document.querySelector('.coach-card'), t = flat(card ? card.textContent : ''); pages++; if (/\[object|undefined|NaN/.test(t)) miss.push('chapter ' + (i + 1) + ' prints a bug');
        for (const q of CH[i].quotes) if (!q._ && t.includes(flat(q.q))) { q._ = 1; lines++; if (![q.a, q.at, String(q.y), q.m].every((x) => t.includes(flat(x)))) miss.push(q.w + ' without its credit'); const b = [...card.querySelectorAll('[data-act="readerWord"]')].find((x) => flat(x.textContent).toLowerCase().includes(q.w.toLowerCase())); if (b) { words++; if (b.getBoundingClientRect().height < 43.5) miss.push(q.w + ' chip ' + b.getBoundingClientRect().height); } else miss.push(q.w + ' has no chip'); }
        const at = state.readerPg || 0, end = +((/page \d+ of (\d+)/.exec(document.body.textContent) || [])[1] || 1); if (at + 1 >= end) break; app.readerPg('next'); await W(20); } }
    out.champ = { ch: CH.length, lines, words, pages, miss }; const last = CH.length - 1; app.readerCh(last); await W(60); let gd = 0; while (!document.querySelector('.coach-card [data-act="readerWord"]') && gd++ < 6) { app.readerPg('next'); await W(60); }
    { const b = document.querySelector('.coach-card [data-act="readerWord"]'); if (b) b.click(); await W(250); out.champCard = !!b && !!state.wordCard && CH[last].quotes.some((q) => q.w === state.wordCard.w) && !!state.wordCard.d; if (state.wordCard) app.wordCardClose(); await W(100); }
    // ---- the quiz companion says honestly: paper book, print it / play the word questions ----
    app.openBook('book-quiz'); await W(300);
    /* its other door was the games page's trivia; Bizzing Trivia left on 25 Dec 2026, so the door is Word Lore: named, and it opens */
    const qd = document.querySelector('[data-act="openLore"]');
    out.quizBook = /paper/.test(document.body.textContent) && /play Word Lore/.test(document.body.textContent) && !/Bee Trivia|Bizzillionaire|Arcade/.test(document.body.textContent) && !!qd;
    if (qd) qd.click(); await W(400);
    out.quizDoor = state.nav === 'lore';

    // ---- an advanced volume honours the pack gate ----
    state.devUnlock = false;
    app.openBook('book-12'); await W(300);
    /* locked = the reader's own lock card, or (since Oct 2026) the grown-up PIN standing in front of
       the plan sheet — a child never meets the price, only "ask a grown-up" */
    out.advLocked = (/Advanced Pack/.test(document.body.textContent) || (!!state.pinDlg && !state.showTiers && /grown-up/.test(state.pinDlg.label)))
      && document.querySelectorAll('[data-act="readerCh"]:not([disabled])').length === 0;
    state.devUnlock = true;
    app.openBook('book-12'); await W(300);
    app.readerCh(0); await W(250);
    out.advOpens = /Chapter 1 of/.test(document.body.textContent);

    // ---- back walks reader -> volume -> Library ----
    app.readerBack(); await W(150); out.backVol = state.readerCh == null && state.nav === 'reader';
    app.readerBack(); await W(150); out.backLib = state.nav === 'simple' && state.sTab === 'explore';
    // ---- the whole shelf, in the app ----
    app.openBooks(); await W(500);
    const bk = [...document.querySelectorAll('.rd-book')]; out.shelfN = bk.length + ' books, nav ' + state.nav;
    out.shelf = state.nav === 'reader' && bk.length === SB_SHELF.length - 1 && !bk.some(x => x.dataset.arg === 'book-quiz') && bk.every(x => x.querySelector('.rd-bt').textContent.trim());
    // a cover whose picture does not come still says its title: it is under the picture, on the board
    const lw = document.querySelector('.rd-book[data-arg="book-lines"]'), ct = lw && lw.querySelector('.rd-ct'), im = lw && lw.querySelector('img');
    if (im) im.style.display = 'none';
    if (ct) { lw.scrollIntoView({ block: 'center', behavior: 'instant' }); await W(300); const c = ct.getBoundingClientRect(), v = lw.querySelector('.rd-cv').getBoundingClientRect(), e = document.elementsFromPoint((c.left + c.right) / 2, (c.top + c.bottom) / 2).find(x => x.closest('.rd-book'));
      out.plain = ct.textContent.trim() === 'Lines Worth Keeping' && c.height > 60 && c.left >= v.left && c.right <= v.right && c.bottom <= v.bottom && ct.scrollWidth <= ct.clientWidth + 1 && !!e && e.closest('.rd-ct') === ct; }
    if (bk[0]) bk[0].click(); await W(250); const picked = state.readerBook;
    app.readerBack(); await W(150); const shelfAgain = state.nav === 'reader' && !state.readerBook && !!document.querySelector('.rd-book');
    app.readerBack(); await W(150);
    out.shelfBack = picked === 'book-01' && shelfAgain && state.nav === 'simple' && state.sTab === 'explore';
    return out;
  });
  ok(r.inApp, 'a spine opens the reader IN the app');
  ok(r.home, 'the volume home shows the title and a real table of chapters');
  ok(r.noPrint, 'no button or line sends anyone to a printed volume');
  ok(r.shelf, 'the shelf opens IN the app: every volume that reads on a screen, each a button with its title, and the paper quiz is not one' + (r.shelf ? '' : ' — ' + r.shelfN));
  ok(r.plain, 'a book with no cover picture shows its title on the cover, whole and inside it');
  ok(r.shelfBack, 'a book picked off the shelf goes back to the shelf, and the shelf back to the Library');
  ok(r.opened === 0, 'and no tap opened a window outside the app');
  ok(r.cover, 'the cover art comes from the painted covers');
  ok(r.spread, 'a chapter opens on its first SPREAD with a page count');
  ok(r.banner, 'every spread leads with painted art');
  ok(r.chrome, 'the spread wears the practice deck\'s coach-card chrome with edge rails');
  ok(r.walker, 'NO mascot walks the page (play-tested as too distracting)');
  ok(r.paced, 'the opener is paced — the words wait on their own page');
  ok(r.turns && r.keysTurn, 'Next and the arrow keys turn the pages');
  ok(r.chips, 'the words page holds 4-10 tappable word tiles, never a wall');
  ok(r.wordCard, 'tapping a word opens the full word card (with audio)');
  ok(r.tryUp, 'Try it pops four meaning questions from this chapter');
  ok(r.tryPays, 'right answers pay a coin each and the round completes');
  ok(r.noSpellWrites, 'reading and trying writes NO spelling progress');
  ok(r.noteSaved, 'notes save per child, per chapter');
  ok(r.advanced2, 'Done marks the chapter read and moves to the next');
  ok(r.tocNote, 'the TOC shows the note and the read tick');
  ok(r.poems, 'Lines Worth Keeping renders whole pieces with hard-word chips');
  ok(r.champ.ch === 10 && r.champ.lines === 100 && r.champ.words === 100 && !r.champ.miss.length, `Say It Like a Champion: all hundred lines, each with who, where, its year, what it means and its word (${r.champ.lines} lines, ${r.champ.words} words, ${r.champ.pages} pages)` + (r.champ.miss.length ? ' — ' + r.champ.miss.slice(0, 5).join(' | ') : ''));
  ok(r.champCard, 'and a tap on the word opens its card, with its meaning');
  ok(r.quizBook, 'The Long Quiz is honest: it is a paper book, and it names Word Lore for a quiz on the screen');
  ok(r.quizDoor, 'its door opens Word Lore');
  ok(r.advLocked, 'an advanced volume is locked without the pack');
  ok(r.advOpens, 'and opens with it');
  ok(r.backVol && r.backLib, 'back retraces chapter → volume → Library');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  process.exit(fails ? 1 : 0);
})();
