/* analogy-champ.cjs — the Mock Analogy Bee at Champ is a championship (analogy.js CHAMP / champP / rivalP / byShape /
   champPick, 28 Nov 2026).

   Why: the owner — "the champ analogy bee is too easy". Measured before (60 bees a level, a 9-year-old): the field was the
   SAME at every level (each rival 72–94% on round one, 3.5 points less a round), so Champ only changed the analogy's
   level. A child who never missed was champion by round 9 (6 at the least); one right 9 times in 10 won about half of
   Champ bees, 19 in 20 about two in three; and 28% of the level 6–8 analogies gave the answer away by its shape
   (bookcase → bookshelf: the one option that starts like the first word). When the top levels ran out, the bee fell back
   to the whole pool — a level-1 analogy late in a Champ bee.

   At 1280 (tester mode, the date pinned: a bee's seed is the day's), seeded bots answering through the bee's own actions:
     1. the Champ bee is flagged champ and seats the strongest seven; Easy, Medium and Hard are not flagged;
     2. a bot that never misses is always champion, but a Champ bee runs at least 14 rounds on average — 5 more than Easy;
     3. a bot right 9 times in 10 wins at most 30% of 120 Champ bees, and at least 20 points fewer than at Easy;
     4. a random tapper never reaches the Champ podium in 120 bees;
     5. every Champ turn: an analogy of level 6–9, five answers wherever the analogy has four wrong ones, none whose answer
        can be spotted by its shape (worked out here, not read from the code), none twice in a bee;
     6. two Champ bees back to back: the second repeats at most 2 of the first's analogies;
     7. the lobby says what Champ is at Champ, and not at Easy;
     8. a Bee Hall (Bridge Peaks, which asks at Champ's level) is not a Champ bee — the halls keep their own pace.
   Proved by breaking (28 Nov 2026; a scratch root of symlinks with ONE file — analogy.js — replaced, SB_ROOT; run the
   breaks one at a time — three browsers at once hung two of them):
     · the old field (champP = the plain rule) → 3 fail (rounds 9.7; the 9-in-10 bot wins 50%; the tapper 6 podiums);
     · byShape answering false → 2 fail (583 analogies spotted by shape asked; the second bee repeats 6);
     · four answers as before (no Champ five) → 1 fails (505 turns of 4 where 5 were there);
     · no step down (thin top levels fall back to the whole pool) → 3 fail (172 below level 6, 44 by shape, 11 repeats);
     · no fresh-first preference → 1 fails (the second bee repeats 6).
   ~1.5 min.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/analogy-champ.cjs                                            */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const W = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const KID = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 0, lists: { journey: { xp: 30 } }, activeList: 'journey' };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript((k) => { if (!localStorage.getItem('t_seed')) {
    localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [k] }));
    localStorage.setItem('sb_splash', '0'); localStorage.setItem('sb_tester', '1'); localStorage.setItem('t_seed', '1'); } }, KID);
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto('file://' + ROOT + '/index.html'); await W.booted(pg);
  await pg.clock.setFixedTime(new Date('2026-11-28T12:00:00'));
  await pg.evaluate(() => new Promise((r) => SB_LAZY.need(['analogy', 'mockbee', 'arcade'], r)));

  /* every bee is played through the bee's own actions; `acc` is the bot's chance of picking the right answer, from a
     seeded generator — the same answers every run */
  const play = (level, acc, n, seed) => pg.evaluate(([level, acc, n, seed]) => {
    let s = seed >>> 0; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    SB_LEVEL.set('mockAnalogy', level); const out = [];
    for (let t = 0; t < n; t++) { app.openAnlBee(); app.anlBee('start'); let bb = state.anlBee, g = 0; const turns = [];
      const champ = !!bb.champ, field = bb.field.map((r) => r.name);
      while (bb && bb.phase === 'turn' && g++ < 60) { const q = bb.q, it = SB_ANALOGY.items[q.id];
        turns.push({ id: q.id, lv: q.lv, opts: q.opts.length, wrong: it.length - 4, c: it[2], d: it[3], w: it.slice(4).map((x) => String(x).split('|')[0]) });
        const pick = acc >= 1 || rnd() < acc ? q.ans : (q.ans + 1 + Math.floor(rnd() * (q.opts.length - 1))) % q.opts.length;
        app.anlBee('pick:' + pick); bb = state.anlBee; if (bb.phase === 'result') app.anlBee('next'); bb = state.anlBee; }
      out.push({ place: bb.place, rounds: turns.length, champ, field, turns }); }
    return out; }, [level, acc, n, seed]);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const winPct = (bees) => Math.round(bees.filter((x) => x.place === 1).length / bees.length * 100);

  /* 1. who is flagged and seated */
  const flags = {};
  for (const L of ['easy', 'medium', 'hard', 'champ']) { const [x] = await play(L, 1, 1, 7); flags[L] = x; }
  ok(flags.champ.champ && !flags.easy.champ && !flags.medium.champ && !flags.hard.champ, `only the Champ bee is a championship (champ ${flags.champ.champ}, easy ${flags.easy.champ}, medium ${flags.medium.champ}, hard ${flags.hard.champ})`);
  ok(flags.champ.field.join() === 'Suki,Dax,Theo,Mira,Ines,Kwame,Vesper', `Champ seats the strongest seven of the cast (${flags.champ.field.join(', ')})`);

  /* 2–4. the race */
  const pE = await play('easy', 1, 40, 11), pC = await play('champ', 1, 40, 11);
  const rE = mean(pE.map((x) => x.rounds)), rC = mean(pC.map((x) => x.rounds));
  ok(pC.every((x) => x.place === 1) && rC >= 14 && rC >= rE + 5, `a bot that never misses is always champion, after ${rC.toFixed(1)} rounds at Champ (${rE.toFixed(1)} at Easy)`);
  const nE = await play('easy', 0.9, 120, 23), nC = await play('champ', 0.9, 120, 23);
  ok(winPct(nC) <= 30 && winPct(nC) <= winPct(nE) - 20, `a bot right 9 times in 10 wins ${winPct(nC)}% of Champ bees (${winPct(nE)}% at Easy)`);
  const rnd = await play('champ', 0.25, 120, 31);
  ok(rnd.every((x) => x.place > 3), `a random tapper never reaches the Champ podium (${rnd.filter((x) => x.place <= 3).length} of ${rnd.length})`);

  /* 5. every Champ turn */
  const lcp = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
  const shape = (t) => { const s = lcp(t.d, t.c); return s >= 4 && t.w.every((x) => lcp(x, t.c) < s); };
  const all = pC.concat(nC).flatMap((x) => x.turns), bad = { low: [], five: [], shape: [], twice: [] };
  all.forEach((t) => { if (t.lv < 6 || t.lv > 9) bad.low.push(t.c + ' (level ' + t.lv + ')'); if (t.opts !== Math.min(5, 1 + t.wrong)) bad.five.push(t.c + ` (${t.opts} of ${1 + t.wrong})`); if (shape(t)) bad.shape.push(t.c + ' → ' + t.d); });
  pC.concat(nC).forEach((x) => { const seen = new Set(); x.turns.forEach((t) => { if (seen.has(t.id)) bad.twice.push(t.c); seen.add(t.id); }); });
  ok(!bad.low.length, `every Champ analogy is level 6–9 (${all.length} turns)` + (bad.low.length ? ' — ' + bad.low.length + ': ' + bad.low.slice(0, 4).join(', ') : ''));
  ok(!bad.five.length, `five answers wherever the analogy has four wrong ones` + (bad.five.length ? ' — ' + bad.five.length + ': ' + bad.five.slice(0, 4).join(', ') : ''));
  ok(!bad.shape.length, `no Champ analogy gives its answer away by its shape` + (bad.shape.length ? ' — ' + bad.shape.length + ': ' + bad.shape.slice(0, 4).join(', ') : ''));
  ok(!bad.twice.length, `no analogy twice in one bee` + (bad.twice.length ? ' — ' + bad.twice.slice(0, 4).join(', ') : ''));

  /* 6. fresh first: a new child, two Champ bees back to back */
  await pg.evaluate(() => { const c = state.children[state.activeIdx]; if (c.anl) c.anl.seen = {}; });
  const two = await play('champ', 1, 2, 41), first = new Set(two[0].turns.map((t) => t.id)), rep = two[1].turns.filter((t) => first.has(t.id)).length;
  ok(rep <= 2, `two Champ bees back to back: the second repeats ${rep} of the first's ${first.size} analogies`);

  /* 7. the lobby */
  const lobby = async (L) => { await pg.evaluate((L) => { SB_LEVEL.set('mockAnalogy', L); app.openAnlBee(); }, L); await W.until(pg, () => !!document.querySelector('.anl-lobby'), null, 10000); return pg.evaluate(() => document.querySelector('.anl-lobby').innerText); };
  const lc = await lobby('champ'), le = await lobby('easy');
  ok(/strongest spellers/.test(lc) && /Five answers/.test(lc) && !/strongest spellers/.test(le), 'the lobby says what Champ is at Champ, and not at Easy');

  /* 8. a hall is not a Champ bee */
  /* the hall's lobby state, started through the bee's own action (with the Champ level chosen, so a hall that read it
     would be a Champ bee): hallStart builds its own record */
  const hall = await pg.evaluate(() => { try { SB_LEVEL.set('mockAnalogy', 'champ'); state.nav = 'anlbee'; state.anlBee = { phase: 'lobby', hall: 'peaks' }; app.anlBee('start');
    const b = state.anlBee; if (!b || b.hall !== 'peaks' || b.phase !== 'turn') return 'did not start (' + (b && b.phase) + ')';
    return (b.champ ? 'champ' : 'own') + ', ' + b.q.opts.length + ' answers in round 1'; } catch (e) { return 'err ' + e.message; } });
  ok(/^own, 4 answers/.test(hall), `the Bridge Peaks hall keeps its own pace (${hall})`);

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})();
