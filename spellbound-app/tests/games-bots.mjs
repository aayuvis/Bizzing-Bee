/* THE BOT HARNESS — random, perfect and at-level players in every game (games spec §8) — T1, T2, T6

   One harness for every game and hub mode, so a game cannot pay a child for luck without a test
   saying so. Each game REGISTERS A DRIVER; the harness owns the bots and the checks:
     T1  the random bot earns 0 coins                                   (every driver)
     T1b the perfect bot earns some: a wallet that can pay nobody proves nothing (every driver)
     T2  the random bot scores under 25% of the perfect bot             (drivers that report a score)
     T2b THE SKILL GATE (road to 4.5, P1.20; rubric W2): the random bot's SCORE as a share of the perfect bot's —
         the game's own score, `right` — is printed for every game, and held to ≤ 15% for every typed game and
         every quiz CLOCK (Word Lore's, the Analogies'). A fixed round of four options declares
         `chance` and stays held to chance by T2 instead: 25% is what four options are, whatever the game does,
         and the summary says so beside its number.
     T6  the finish card's coins are the ledger's change (lib/coins.cjs) (drivers that name a card)
   Bots (seeded — the same run twice is the same run):
     random    types random letters (a word's length) or taps a random option
     perfect   answers with the driver's ORACLE — the target from the game's own state or the say()
               hook, never read off the screen (the screen must not show the answer)
     atLevel   perfect 70% of the time, random otherwise
   THE HOOK SHAPE. A game adds a file tests/bots/<key>.mjs (loaded automatically) whose default export is
     {
       key:    'gym/sprint',             // the SB_PLAY_CARDS key, or '<hub>/<mode>'
       chance: 0.25,                     // optional (choice drivers): the share a guess wins — T2 then holds
                                         //   the random bot to chance, not under a quarter of perfect
       kind:   'type' | 'choice',        // a typed word, or an index into options
       level:  'medium',                 // optional; set through SB_LEVEL before the round
       secs:   20,                       // optional; how long a bot plays if the round does not end itself
       clock:  true,                     // optional: a timed quiz — T2b holds it to 15% of perfect even with `chance`
       pace:   3,                        // optional (clocks): game seconds a bot spends on each question — the
                                         //   driver takes them off the game's own clock, so the round ends on
                                         //   ITS clock and a miss's cost (2 s, a question that comes back) counts
       pass: 6,                          // optional: the right answers from which the game's own rule pays a round
       randomRounds: 8,                  // optional: rounds the random bot plays, summed (a luckier sample is
                                         //   no sample: one 60 s round is a dozen guesses)
       async start(pg, {level}),         // open ONE round through the real opener; return when it is up
       async read(pg),                   // → {target?: string, options?: string[], answer?: number,
                                         //    done?: boolean} — target/answer are the oracle
       async answer(pg, value, read),    // type the string / tap the index (keyboard or touch, either)
       async result(pg),                 // → {right, asked, card?: '<selector of the finish card>'} or null
       async stop(pg)                    // optional: leave the round
     }
   The built-in drivers mount the three arcade cards (Grand Prix, Type Blaster, Honeycomb Run) through
   app.arcadePlay, and use the say() hook as the oracle — the engines speak each word they ask. Mock
   Bee, the hubs, Daily Bee and Word Forge register theirs as they land.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/games-bots.mjs [key…] [--bots random,perfect]
   (tests/lib/run.cjs discovers .mjs tests too.)                                                      */
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { booted, until } = require('./lib/wait.cjs');
const coins = require('./lib/coins.cjs');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.SB_ROOT || path.resolve(HERE, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; return b; };
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--'));
const BOTS = ((args.find(a => a.startsWith('--bots=')) || '--bots=random,perfect').split('=')[1]).split(',');

/* ---- the registry ---- */
const DRIVERS = [];
export function register(d) { if (d && d.key && !DRIVERS.some(x => x.key === d.key)) DRIVERS.push(d); }
/* the arcade cards: mount the engine, dismiss its how-to, read the word it SAYS */
function arcadeDriver(k) {
  return { key: k, kind: 'type', secs: 14, level: 'easy',
    async start(pg, { level }) {
      await pg.evaluate(([k, level]) => { window.__bot = { said: [] };
        if (!window.__botSay) { window.__botSay = window.say; window.say = function (w) { try { window.__bot.said.push(String(w)); } catch (e) {} return window.__botSay && window.__botSay.apply(this, arguments); }; }
        SB_LEVEL.set(k, level); app.arcadePlay(k, { opts: {}, fromMenu: true }); }, [k, level]);
      await until(pg, () => !!document.querySelector('.arc-play #arc-host'), null, 15000);
      await pg.evaluate(() => { const go = document.querySelector('.arc-play #sg-howgo'); if (go) go.click(); });
    },
    async read(pg) { return pg.evaluate(() => ({ target: (window.__bot.said.slice(-1)[0] || ''), done: !document.querySelector('.arc-play #arc-host') || !!document.querySelector('.arc-play .sgr, .arc-play .arc-res, .arc-result') })); },
    async answer(pg, text) {
      const typed = await pg.evaluate((t) => { const inp = [...document.querySelectorAll('.arc-play input')].find(i => i.offsetParent);
        if (inp) { inp.focus(); inp.value = t; inp.dispatchEvent(new Event('input', { bubbles: true })); return true; } return false; }, text);
      if (typed) await pg.keyboard.press('Enter');
      else for (const ch of text) await pg.keyboard.press(ch);
    },
    async result() { return null; },
    async stop(pg) { await pg.evaluate(() => { try { arcadeClose(); } catch (e) {} }); } };
}
['beeGrandPrix', 'typeBlaster', 'honeycombRun'].forEach(k => register(arcadeDriver(k)));
const botDir = path.join(HERE, 'bots');
/* a game's own driver (tests/bots/<key>.mjs) REPLACES the built-in one for its key — it knows the game */
if (fs.existsSync(botDir)) for (const f of fs.readdirSync(botDir).filter(f => /\.mjs$/.test(f)).sort()) { const d = (await import(pathToFileURL(path.join(botDir, f)).href)).default;
  const i = d ? DRIVERS.findIndex(x => x.key === d.key) : -1; if (i >= 0) DRIVERS.splice(i, 1); register(d); }

/* ---- the bots (seeded) ---- */
/* THE RANDOM BOT IS UNIFORM (15 Oct 2026). xorshift32 started straight from a small seed (13, 114, 215 …) gives a few
   tiny outputs first, so the "random" bot's FIRST pick was option 0 in every one of its rounds, and 64 of its first 192
   picks were 0 (33%, not 25%). A guesser that leans on a slot is not chance: it scores above a quarter wherever a game's
   answer leans the same way, which is noise T2 then judges. The seed is mixed first (murmur3's finaliser). */
const mix32 = (h) => { h = h >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
function rng(seed) { let s = mix32(seed) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const LET = 'abcdefghijklmnopqrstuvwxyz';
/* A FIXED ROUND IS GUESSED EVERY WAY, SO T2 HAS NO LUCK IN IT (26 Dec 2026). One random pick a question is right a quarter of the
   time WHATEVER the game does, so "no higher than chance + 2 standard errors" failed on luck alone (about one draw in thirty a
   mode; 16/36 cost a release a two-hour run) and let a game that marks a third of the wrong answers right through at 38%. A round is
   the same round every time now (play, below), so the guesser plays each deal once for every place an answer can stand:
   `shift` 0, 1, 2, 3 on top of a pick fixed by the question itself. In an honest game that is right EXACTLY once in four. */
const fnv = (t) => { let h = 2166136261; for (const ch of String(t)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
function bot(name, seed, shift) { const r = rng(seed);
  const rand = (rd, kind) => kind === 'choice' && shift != null ? (mix32(fnv(seed + '|' + (rd.options || []).join('|'))) + shift) % Math.max(1, (rd.options || []).length) : kind === 'choice' ? Math.floor(r() * Math.max(1, (rd.options || []).length)) : Array.from({ length: Math.max(3, (rd.target || 'xxxxx').length) }, () => LET[Math.floor(r() * 26)]).join('');
  const perf = (rd, kind) => kind === 'choice' ? rd.answer : rd.target;
  return { name, seed, pick(rd, kind) { if (name === 'random') return rand(rd, kind); if (name === 'perfect') return perf(rd, kind); return r() < 0.7 ? perf(rd, kind) : rand(rd, kind); } }; }
/* THE PAGE IS RESEEDED FOR EVERY ROUND (15 Oct 2026, full run 17). Seeding the page once, at load, made the FIRST round
   reproducible and none after it: whatever the app drew between two rounds (a confetti burst, a lazy file landing, a
   stage's motes) moved the generator by an amount that depends on the machine's pace, so a round's questions — Word
   Lore's clock draws its forty-eight with the page's Math.random — were a different sample every run. The same build
   gave lore/clock 39/112 in a full run and 19/94 alone, a minute later; the 39 failed T2's two-standard-error ceiling
   (a 1.3% tail of a sample that should not have moved). Probed: every one of 576 clock questions had four options and
   the answer's slot was spread 133/140/147/156, so it was the sample, not a leak. Each round now starts the page's
   generator from (the driver's key, the bot's seed), so a round is the same round whatever ran before it. */
const keySeed = fnv;
/* The app draws the decoration of a frame (motes, confetti, a stage's dust) with the same Math.random, a frame at a time,
   so reseeding when a round STARTS is not enough on a busy machine: how many frames pass before the questions are drawn
   depends on its pace. `window.__botReseed()` restarts the round's generator, and a driver calls it in the SAME
   synchronous step as the call that draws its questions (the hub drivers: the opener and Start), with the files that
   call needs already in, so no frame can come between. */
const reseed = (pg, seed) => pg.evaluate((s0) => { window.__botReseed = () => { let s = s0 | 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }; window.__botReseed(); }, seed);

/* EVERY ROUND IS PLAYED BY THE SAME CHILD ON THE SAME MORNING (26 Dec 2026, a release's second full run). One child used to play
   all the games in turn, and two things were handed on. (1) THE WALLET: it pays 100 coins a day, the first dozen games spent that, and
   from Word Lore's clock on "the random bot earns 0 coins" and the finish cards were read against a wallet that could pay nobody:
   eight games' money checks could not fail (every perfect bot there "earned 0 coins" too). (2) THE HISTORY: a board leaves out the
   questions and words a child has just had, how many the timed games ask depends on the machine's pace, so the seeded page still
   dealt different boards: lore/squares gave 9/36 alone, passed in one full run and failed the next at 16/36, on the same build. The
   boards were right: 16,200 of its questions, four options each, held the answer in each place a quarter of the time. A round now
   starts from the child as the page booted and an empty wallet, and T1b holds the first fault: a perfect bot that earns nothing
   says the money checks are blind.
   Proved by breaking (26 Dec 2026; lore.js in a scratch root, SB_ROOT, except the last): a round pays from one right answer → T1 lore/idioms
   and lore/meanings fail (after the clock the old order could not see it) · a round pays one coin too many → T1b fails · one wrong answer of one question marked right → T2 21/80 fails (the
   old ceiling passed 31) · three options for an idiom → T1 and T2 fail · a deal that reads the clock → "THE DEAL CHANGED" · a wallet already
   at its day's hundred (this file) → T1b and the start check fail. */
const born = (pg) => pg.evaluate(() => { window.__botBorn = JSON.stringify(active()); });
const fresh = (pg) => pg.evaluate(() => { state.children[state.activeIdx] = JSON.parse(window.__botBorn); SB_STORE.setKey('bizzing.wallet', ''); save();
  return BZ_WALLET.ledger(active().name).length === 0 && !(active().qzSeen || []).length && !(active().gameLog || []).length; });

/* ---- one round ---- */
async function play(pg, d, b) {
  if (!await fresh(pg)) ok(false, `${d.key} (${b.name}): the round starts with a new child and an empty wallet`);
  const m = await coins.mark(pg); const t0 = Date.now(); let steps = 0, last = ''; const met = [];
  await reseed(pg, (keySeed(d.key) ^ Math.imul(b.seed, 2654435761)) >>> 0);
  await d.start(pg, { level: d.level || 'medium' });
  while (Date.now() - t0 < (d.secs || 20) * 1000 && steps < (d.maxSteps || 80)) {
    const rd = await d.read(pg); if (rd.done) break;
    const has = d.kind === 'choice' ? Array.isArray(rd.options) && rd.options.length : !!rd.target;
    if (has && (d.kind === 'choice' || rd.target !== last || b.name !== 'perfect')) { if (d.kind === 'choice') met.push(rd.options.join('|')); await d.answer(pg, b.pick(rd, d.kind), rd); steps++; last = rd.target; }
    await pg.waitForTimeout(350);   // a player's pace, not a wait for state: the bot is the one acting
  }
  const res = d.result ? await d.result(pg) : null; const r = await coins.since(pg, m);
  if (res && res.card) r.card = await coins.cardCoins(pg, res.card);
  if (d.stop) await d.stop(pg);
  return { res, r, steps, met: met.join('\n') };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || (fs.existsSync('/opt/pw-browsers/chromium-1194/chrome-linux/chrome') ? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' : undefined) });
  const SEED = { theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [{ name: 'Botty', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 0, band: 4, lists: { journey: { xp: 12 } }, activeList: 'journey' }] };
  /* EVERY GAME HAS A PAGE OF ITS OWN (26 Dec 2026): with a new child in the old page the Ladder still dealt other questions after
     sixteen games than alone (6 rungs guessed, 1 alone): the files, the word lists and the question bank keep the order they
     arrived in. A game alone and a game in the full run are the same game now, and the "questions dealt" line says so. */
  const errs = [];
  const open = async () => {
  const ctx = await b.newContext({ viewport: { width: 1180, height: 860 } });
  /* THE PAGE IS SEEDED TOO (road to 4.5, P1.20). The bots were seeded but the boards were not: a Squares board, a round's
     questions and their option order are drawn with the page's Math.random (presentation only — no reward reads it), so the
     same build gave a different sample every run, and a nine-cell board made T2's two-standard-error ceiling a coin toss
     about one run in twenty (5 of 9 at chance happens 4.9% of the time). With the page's draws seeded, the same build is the
     same run; the samples are made big enough to mean something by `randomRounds`, never by moving the ceiling. */
  await ctx.addInitScript(() => { let s = 0x2b1f0a; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  /* THE CALENDAR IS PINNED TOO (15 Oct 2026). Seeding Math.random was not enough: the Analogies' clock draws its questions
     from the DATE (analogy.js day()), so anl/clock's T2 moved every midnight — 21/56 against a 37% ceiling one day, under it
     the day before, on the same build (run 11; the reasoning batch saw it on the build before its change). The page's
     calendar now reads a fixed day chosen before measuring, 5 Jan 2026, while the clock keeps running at real speed (every
     game times seconds): Date and Date.now are the real clock shifted by a whole number of days. Never pick the day by
     trying days until a gate passes; if a gate fails on this day, grow its sample (randomRounds) and say why. */
  await ctx.addInitScript((pin) => { try { const R = Date, now0 = R.now(), d0 = new R(now0);
    const off = new R(pin[0], pin[1], pin[2]).getTime() - new R(d0.getFullYear(), d0.getMonth(), d0.getDate()).getTime();
    function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
    D.prototype = R.prototype; D.now = () => R.now() + off; D.UTC = R.UTC; D.parse = R.parse; window.Date = D; } catch (e) {} }, [2026, 0, 5]);
  await ctx.addInitScript(s => { try { if (!localStorage.getItem('t_bots')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_splash', '0'); localStorage.setItem('t_bots', '1'); } } catch (e) {} }, SEED);
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + ROOT + '/index.html'); if (!await booted(pg)) ok(false, 'the app booted');
  await pg.evaluate(() => new Promise(r => SB_LAZY.need('words2', r))); await born(pg);
  return { pg, close: () => ctx.close() }; };
  const drivers = DRIVERS.filter(d => !only.length || only.some(q => d.key.includes(q)));
  ok(drivers.length > 0, `${drivers.length} drivers registered: ${drivers.map(d => d.key).join(', ')}`);
  const GATE = [];   // T2b, per game: the random bot's score as a share of the perfect bot's
  for (const d of drivers) {
    const { pg, close } = await open(); const out = {};
    for (const name of BOTS) {
      /* the random bot may play several rounds (randomRounds), each its own seed, summed — rights, asks and coins */
      const reps = name === 'random' ? (d.randomRounds || 1) : 1; let acc = null;
      const ways = name === 'random' && d.chance && !d.clock ? Math.round(1 / d.chance) : 0; let deal = '', same = true; const deals = [];   // every deal, every way
      for (let k = 0; k < reps; k++) { const o = await play(pg, d, bot(name, 7 + name.length + 101 * (ways ? Math.floor(k / ways) : k), ways ? k % ways : null));
        if (ways) { if (k % ways === 0) deal = o.met; else if (o.met !== deal) same = false; }
        /* what the game's own rule owes this round: nothing, unless the driver names a pass mark and the guesser reached it (6 of 10 comes
           up about once in fifty rounds, and is a pass for a child too). So T1 is the rule, to the coin, and never a matter of luck */
        if (name === 'random' && d.kind === 'choice') deals.push(fnv(o.met.split('\n').slice(0, 5).join('\n')).toString(16));
        o.owed = d.pass && o.res && o.res.right >= d.pass ? o.res.right : 0; o.wrong = o.r.earned !== o.owed || o.r.balance !== o.owed ? 1 : 0;
        if (!acc) { acc = o; continue; }
        acc.owed += o.owed; acc.wrong += o.wrong;
        if (acc.res && o.res) { acc.res.right += o.res.right; acc.res.asked += o.res.asked; }
        acc.r.earned += o.r.earned; acc.r.balance += o.r.balance; acc.r.page += o.r.page; acc.r.events = acc.r.events.concat(o.r.events); acc.steps += o.steps; acc.r.card = null; }
      if (deals.length) console.log(`       ${d.key} · the questions dealt: ${[...new Set(deals)].join(' ')}`);   // the same build prints the same line, in any order and on any machine
      acc.ways = ways; acc.same = same; out[name] = acc; }
    const R = out.random, P = out.perfect;
    if (R) ok(R.r.earned === R.owed && R.r.balance === R.owed && !R.wrong, `T1 ${d.key}: the random bot earns ${R.owed ? 'only a pass\'s own ' + R.owed + ' coins, nothing under ' + d.pass + ' right' : '0 coins'} (${R.r.earned}${R.r.events.length ? ': ' + R.r.events.join(', ') : ''}; ${R.steps} answers)`);
    if (P) ok(P.r.earned > 0 && (!d.pass || (P.res && P.r.earned === P.res.right)), `T1b ${d.key}: the perfect bot is paid (${P.r.earned}${d.pass && P.res ? ' for ' + P.res.right + ' right' : ''}), so a random bot's 0 says something`);
    /* 4 Oct 2026 (g-lore): a four-option quiz's random bot scores 25% BY CONSTRUCTION — chance — so on ten
       answers "under 25%" is a coin toss (3 of 10 happens 47% of the time). A driver that declares
       `chance` (the share a guess wins) is held to it: the random bot no higher than chance plus two
       standard errors of its own sample, and the perfect bot at 100%. Typed drivers keep the rule above.
       26 Dec 2026: only the CLOCKS are judged on a sample now (how many questions fit in a minute depends on the misses);
       a fixed round is guessed every way and the answer is exact. */
    if (R && P && R.res && P.res && P.res.asked && R.ways) ok(R.same && R.res.asked > 0 && R.res.right === R.res.asked * d.chance && P.res.right === P.res.asked,
      `T2 ${d.key}: a guesser who tries every place is right exactly 1 time in ${R.ways} — ${R.res.right}/${R.res.asked}${R.same ? '' : ' (THE DEAL CHANGED BETWEEN TWO PLAYS OF ONE ROUND: the questions are not the seed\'s alone)'} vs perfect ${P.res.right}/${P.res.asked}`);
    else if (R && P && R.res && P.res && P.res.asked && d.chance) { const n = Math.max(1, R.res.asked), acc = R.res.right / n, cap = d.chance + 2 * Math.sqrt(d.chance * (1 - d.chance) / n);
      ok(acc <= cap && P.res.right === P.res.asked, `T2 ${d.key}: the random bot is at chance and no higher — ${R.res.right}/${R.res.asked} (${Math.round(acc * 100)}%, chance ${Math.round(d.chance * 100)}%, ceiling ${Math.round(cap * 100)}% at this sample) vs perfect ${P.res.right}/${P.res.asked}`); }
    else if (R && P && R.res && P.res && P.res.asked) ok((R.res.right / Math.max(1, R.res.asked)) < 0.25 * (P.res.right / P.res.asked), `T2 ${d.key}: the random bot scores under 25% of the perfect bot (${R.res.right}/${R.res.asked} vs ${P.res.right}/${P.res.asked})`);
    /* T2b — the skill gate: the random bot's score per round as a share of the perfect bot's, on the game's own score */
    if (R && P && R.res && P.res && P.res.right > 0) {
      const reps = d.randomRounds || 1, share = (R.res.right / reps) / P.res.right, held = !d.chance || d.clock;
      GATE.push({ key: d.key, share, r: R.res.right / reps, p: P.res.right, held, chance: d.chance });
      if (held) ok(share <= 0.15, `T2b ${d.key}: the random bot scores ${(share * 100).toFixed(1)}% of the perfect bot (${(R.res.right / reps).toFixed(2)} vs ${P.res.right} a round${reps > 1 ? ', ' + reps + ' random rounds' : ''}) — at most 15%`); }
    for (const name of Object.keys(out)) { const o = out[name]; if (o.r.card != null) coins.check(ok, `T6 ${d.key} (${name})`, o.r.card, o.r);
      if (name !== 'random') console.log(`       ${d.key} · ${name}: ${o.steps} answers, ${o.r.earned} coins (${o.r.events.join(', ') || 'none'})`); }
    await close();
  }
  if (GATE.length) { console.log('\n  THE SKILL GATE — the random bot\'s score as a share of the perfect bot\'s, per game (T2b):');
    GATE.forEach((g) => console.log('    ' + g.key.padEnd(18) + (g.share * 100).toFixed(1).padStart(6) + '%   ' + g.r.toFixed(2).padStart(6) + ' vs ' + String(g.p).padEnd(4)
      + (g.held ? '  held to 15%' : '  a fixed round of four options — held to exactly ' + Math.round(g.chance * 100) + '% by T2'))); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
