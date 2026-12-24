/* THE GRAND PRIX RUNS SMOOTHLY, AND WHAT YOU SEE IS WHAT HAPPENS (23 Dec 2026).

   Owner: "Check the racing game please … improve it 100x … it is not the best and it glitches."
   Played for real and measured, the glitches had causes, and each one has a check here:
     1  CONTACT   a kart level with yours on screen was 21 bands ahead in the race (0.45 s at speed), so
                  every box, oil slick and overtake landed after the picture had gone by
     2  LAP TWO   the band under the kart was not wrapped: from lap 2 on no bend pushed at all
     3  STEPS     each frame drew the kart at its last physics step, not where it was at that moment
     4  POPPING   rivals and boxes blinked out and back whenever the frame rate moved the draw range
     5  THE HUD   was torn down and rebuilt six times a second
     6  REDRAWS   a file landing redrew the app behind a running race
     7  INPUT     a key and a thumb both answer at once, and let go at once
     8  CONTROLS  on a 1280×800 window the steer and brake buttons ran off the bottom
     9  THE GRID  the field stands ahead of you at the lamps and pulls away; it does not leap to full speed
    10  RIVALS    drive round each other and round you, never through
    11  THE BOX   a right word puts the race back in motion at once, with no second countdown
    12  THE LINE  the finish is seen: the kart rolls on, then the card; less movement → the card at once
   Frame checks read the frame's own clock, never a guess at a frame rate, so a loaded machine can only make
   them slower. Run:  NODE_PATH=$(npm root -g) node tests/gp-smooth.cjs     (GP_ONLY=1,4 for one or two)
   Proved by breaking (SB_ROOT = a root of symlinks with one file changed), each watched to fail:
     1 rivals drawn 21 bands back, as they were → never on screen when level · 2 the band read without its wrap →
     "-1.20 on lap 1, -0.01 on lap 2" · 3 no drawing between steps → 61 units out (at 60 Hz it PASSED: a frame there is
     exactly two steps, hence __hz) · a 0.14 sideways kick every 40th frame → 3.96 px/ms · 4 rivals tied to the draw range →
     gone at 70 · a rival blinked out one frame in nine → 35 missing of 371 · 5 the speed written with innerHTML → 93 nodes ·
     6 render()'s guard out of app3.js → 1 redraw · the owed redraw never paid → 0 · 7 the wheel let go 0.4 s late · a
     wheel that takes 0.9 s to turn (key and thumb) · 8 the road 20px taller than the window → all three windows ·
     9 rivals leaving at full speed → 95% · a one-second count · 10 no going round, no nudge → 26 of 317 inside another ·
     11 the second countdown back → 1,025 ms · 12 the card on the crossing frame · less movement ignored → 2.64 s ·
     the HUD's place not held → "5th" */
const { chromium } = require('playwright');
const path = require('path');
const { booted, until, lazy, raceTime } = require('./lib/wait.cjs');
const ROOT = path.resolve(process.env.SB_ROOT || path.join(__dirname, '..'));
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const ONLY = process.env.GP_ONLY ? process.env.GP_ONLY.split(',') : null;
const want = k => !ONLY || ONLY.includes(String(k));
const CHROME = process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p));
/* A 60 Hz frame is exactly two physics steps, so on a 60 Hz test machine a race that forgets to draw between steps looks
   perfect. window.__hz(k) stretches the frame clock the page is handed: the race then runs as on a 75 or 90 Hz screen. */
const SEED = () => { window.SB_DEBUG = true;
  { const raf = window.requestAnimationFrame.bind(window); let k = 1, real0 = 0, seen0 = 0, real = 0, seen = 0;
    window.__hz = q => { real0 = real; seen0 = seen; k = q; };
    window.requestAnimationFrame = cb => raf(t => { real = t; seen = seen0 + (t - real0) * k; cb(seen); }); }
  try { if (!localStorage.getItem('gps-seeded')) {
  localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', activeIdx: 0,
    children: [{ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 0, unlockedThemes: ['spellbound'], xp: 40, level: 3 }] }));
  localStorage.setItem('gps-seeded', '1'); localStorage.setItem('sb_splash', '0'); } } catch (e) {} };

(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const errs = [];
  const open = async (o) => { const ctx = await b.newContext(o); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(SEED); await pg.goto('file://' + ROOT + '/index.html'); await booted(pg); await lazy(pg, 'arcade'); return pg; };
  const launch = async (pg, o = {}, mode = 'race') => { await pg.evaluate(o => { window._race = null; app.arcadePlay('beeGrandPrix', { opts: { scene: o.scene || 'meadow', drive: o.drive || 'medium', kart: 'kart' }, fromMenu: true }); }, o);
    return until(pg, m => window._race && window._race.state().mode === m, mode, 30000); };
  const S = pg => pg.evaluate(() => window._race.state());
  const DESK = { viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 };
  const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

  const pg = await open(DESK);

  /* ---------------- 9: the grid ---------------- */
  await launch(pg, {}, 'count');
  if (want(9)) {
    const g = await pg.evaluate(async () => { const R = window._race, out = { seen: [], v: [], t: [] }; let gone = 0;
      const wait = () => new Promise(r => requestAnimationFrame(r)); await wait(); await wait();
      const t0 = performance.now(); let s = R.state(); out.seen = s.rivScr.map(x => !!x); out.ahead = s.riv.map(r => r[0] - s.pos > 0);
      while (R.state().mode === 'count' && performance.now() - t0 < 9000) await wait(); out.count = (performance.now() - t0) / 1000;
      const z0 = R.state().riv.map(r => r[0]), r0 = R.state().raceT; while (R.state().raceT < r0 + 0.5) await wait(); s = R.state(); out.v = s.riv.map(r => r[2] / (46 * 200)); out.me = s.vf; return out; });
    ok(g.seen.length === 4 && g.seen.every(Boolean) && g.ahead.every(Boolean), `the whole field is on screen ahead of you at the lamps (${g.seen.map(x => x ? 'seen' : 'NOT seen').join(', ')})`);
    ok(g.count > 2 && g.count < 6, `the lamps take a breath: ${g.count.toFixed(1)} s from the grid to green (it was 1.0)`);
    ok(g.v.every(v => v > 0.03 && v < 0.35), `rivals pull away as you do — half a second after green they are at ${g.v.map(v => Math.round(v * 100) + '%').join(', ')} of top speed, you at ${Math.round(g.me * 100)}%`);
  }
  await until(pg, () => window._race.state().mode === 'race', null, 9000);
  await pg.evaluate(() => { window._race.clearBoxes(); window._race.hazards(false); window._race.rivalPowers(false); });

  /* ---------------- 1: contact ---------------- */
  if (want(1)) {
    /* a rival comes from two bands behind and goes past: the two karts must be level on the screen at the moment they are
       level in the race (read between the frame before and the frame after, so a slow machine measures the same thing) */
    const c = await pg.evaluate(async () => { const R = window._race, wait = () => new Promise(r => requestAnimationFrame(r)), out = [];
      for (let k = 0; k < 3; k++) { R.toStraight(110); R.setV(0.5); R.steerTo(-0.5); for (let i = 1; i < 4; i++) R.pace(i, 40000 + i * 900); R.pace(0, -500, 0.45); let was = null;
        for (let i = 0; i < 90; i++) { await wait(); R.setV(0.5); const s = R.state(), dz = s.riv[0][0] - s.pos, now = s.rivScr[0] ? [dz, s.rivScr[0][1] - s.kart.y] : null;
          if (was && now && was[0] < 0 && now[0] >= 0) { const f = -was[0] / (now[0] - was[0]); out.push(was[1] + (now[1] - was[1]) * f); break; } was = now; } }
      return { out, h: R.state().size[1] }; });
    ok(c.out.length === 3 && c.out.every(y => Math.abs(y) < 5), `a rival draws level on the screen when it draws level in the race — ${c.out.length < 3 ? 'it was not on the screen' : c.out.map(y => y.toFixed(1)).join(', ') + ' px'} apart on a ${c.h}px road (it was 21 bands, 0.45 s, out)`);
  }

  /* ---------------- 2: lap two ---------------- */
  if (want(2)) {
    const r = await pg.evaluate(async () => { const R = window._race, wait = () => new Promise(r => requestAnimationFrame(r)); const out = [];
      for (const lap of [0, 1]) { const c = R.toBend(4); const s0 = R.state(); if (lap) R.jump(s0.pos + s0.trackLen); R.setV(1); R.steerTo(0); R.steerLine(false); const t0 = R.state().raceT; let mx = 0;
        while (R.state().raceT < t0 + 0.9) { R.setV(1); mx = Math.max(mx, Math.abs(R.state().push)); await wait(); } const s = R.state(); out.push({ lap: s.lap, x: s.x, push: mx, c }); } return out; });
    ok(r[0].lap === 1 && r[1].lap === 2 && Math.abs(r[0].x) > 0.4 && Math.abs(Math.abs(r[1].x) - Math.abs(r[0].x)) < 0.25,
      `the same bend pushes on both laps — hands off for 0.9 s: ${r[0].x.toFixed(2)} on lap ${r[0].lap}, ${r[1].x.toFixed(2)} on lap ${r[1].lap}`);
  }

  /* ---------------- 3: steady steps · 4: no popping · 5: the HUD ---------------- */
  if (want(3) || want(4) || want(5)) {
    await pg.evaluate(() => { const R = window._race; R.jump(0); R.bot({ drive: 'line' }); R.setV(1); [0, 1, 2, 3].forEach(i => R.pace(i, 200 * (6 + 14 * i), 0.4 - 0.25 * i)); });
    await pg.evaluate(() => window.__hz(0.87)); await raceTime(pg, 0.6);
    const m = await pg.evaluate(async () => { const R = window._race, F = []; let made = 0; const hud = document.querySelector('.arc-play .sg-racehud');
      const mo = new MutationObserver(l => l.forEach(x => { made += x.addedNodes.length; })); mo.observe(hud, { childList: true, subtree: true });
      await new Promise(done => { const t0 = performance.now(); let f0 = -1; const tick = now => { const s = R.state(); if (s.frame !== f0) { f0 = s.frame; F.push({ t: now, d: s.drawn && s.drawn[0], x: s.drawn && s.drawn[1], kx: s.kart.x, v: s.v, pos: s.pos, dd: s.drawDist, riv: s.riv, scr: s.rivScr.map(q => q && q[0]) }); }
          if (performance.now() - t0 < 9000) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
      mo.disconnect(); return { F, made }; });
    const F = m.F; let worst = 0, stall = 0, n = 0, kj = 0;
    for (let i = 1; i < F.length; i++) { const dt = (F[i].t - F[i - 1].t) / 1000; if (dt > 0.2) continue;
      if (Math.abs(F[i].v - F[i - 1].v) < 1 && F[i].v > 4000) { n++; const e = Math.abs((F[i].d - F[i - 1].d) - F[i].v * dt); worst = Math.max(worst, e); }
      if (F[i].d - F[i - 1].d <= 0) stall++;
      kj = Math.max(kj, Math.abs(F[i].kx - F[i - 1].kx) / (dt * 1000)); }
    if (want(3)) {
      ok(n > 60 && worst < 12, `every frame moves the kart by exactly the time it took — worst ${worst.toFixed(1)} units off over ${n} steady frames (one physics step is 77)`);
      ok(stall === 0, `no frame stands still or goes back (${stall} of ${F.length})`);
      ok(kj < 1.6, `the kart never jumps sideways — at most ${kj.toFixed(2)}px a millisecond on a 1000px road`);
    }
    if (want(4)) { let pop = 0, look = 0; F.forEach(f => f.riv.forEach((r, i) => { const d = (r[0] - f.pos) / 200; if (d > 3 && d < 88) { look++; if (f.scr[i] == null) pop++; } }));
      const pin = await pg.evaluate(async () => { const R = window._race, wait = () => new Promise(r => requestAnimationFrame(r)); const out = {}; for (const dd of [100, 70]) { R.toStraight(110); R.pinDraw(dd); R.pace(0, 200 * 80, 0); await wait(); await wait(); out[dd] = !!R.state().rivScr[0]; } R.pinDraw(0); return out; });
      ok(look > 200 && pop === 0, `a rival in front of you is on screen in every frame (${pop} missing of ${look} looked at)`);
      ok(pin[100] && pin[70], `and the frame rate's draw range does not decide it: 80 bands ahead it is drawn at range 100 (${pin[100]}) and at 70 (${pin[70]})`); }
    if (want(5)) ok(m.made === 0, `nine seconds of racing rebuilt nothing in the HUD (${m.made} nodes made; it was about 45 a second)`);
    await pg.evaluate(() => { window.__hz(1); window._race.bot(null); });
  }

  /* ---------------- 6: a file landing never redraws under the race ---------------- */
  if (want(6)) {
    const r = await pg.evaluate(async () => { const root = document.getElementById('root'); let n = 0; const mo = new MutationObserver(l => { n += l.length; }); mo.observe(root, { childList: true });
      const c = active(); const xp0 = c.coins; state._gps = 1; c.name = 'Ahanaa'; window.SB_RENDER_SOFT = 1; render(); window.SB_RENDER_SOFT = 0; await new Promise(r => setTimeout(r, 60)); const under = n;
      return { under, playing: window._race.state().mode }; });
    ok(r.under === 0, `a file landing during a race leaves the page behind it alone (${r.under} redraws, race ${r.playing})`);
    const after = await pg.evaluate(async () => { const root = document.getElementById('root'); let n = 0; const mo = new MutationObserver(l => { n += l.length; }); mo.observe(root, { childList: true });
      arcadeClose(); await new Promise(r => setTimeout(r, 60)); const c = active(); c.name = 'Ahana'; return n; });
    ok(after > 0, `and the redraw it owes is paid when the race closes (${after})`);
    await launch(pg, {}); await pg.evaluate(() => { window._race.clearBoxes(); window._race.hazards(false); window._race.rivalPowers(false); });
  }

  /* ---------------- 10: rivals drive round each other ---------------- */
  if (want(10)) {
    const r = await pg.evaluate(() => { const R = window._race; R.bot({ drive: 'line' }); let look = 0, thru = 0, xs = [0, 0, 0, 0].map(() => [9, -9]), still = 0, lead = {}; R.hazards(true);
      for (let i = 0; i < 420; i++) { R.fast(0.1); const s = R.state(); if (s.mode !== 'race') break; const K = s.riv.map(q => [q[0], q[1]]).concat([[s.pos, s.x]]);
        s.riv.forEach((q, j) => { xs[j][0] = Math.min(xs[j][0], q[1]); xs[j][1] = Math.max(xs[j][1], q[1]); });
        for (let a = 0; a < K.length; a++) for (let c = a + 1; c < K.length; c++) { if (Math.abs(K[a][0] - K[c][0]) < 200 * 2.5) { look++; if (Math.abs(K[a][1] - K[c][1]) < 0.16) thru++; } } }
      R.bot(null); return { look, thru, xs }; });
    ok(r.look > 40 && r.thru / r.look < 0.06, `karts side by side stay side by side: ${r.thru} of ${r.look} close looks found one inside another`);
    ok(r.xs.every(x => x[1] - x[0] > 0.35 && x[0] > -0.95 && x[1] < 0.95), `every rival uses the road and none leaves it (${r.xs.map(x => x[0].toFixed(2) + '…' + x[1].toFixed(2)).join(', ')})`);
  }

  /* ---------------- 7: input answered, by a key and by a thumb ---------------- */
  const answer = async (p, down, up) => { await p.evaluate(() => { const R = window._race; R.bot(null); R.toStraight(110); R.setV(1); R.steerTo(0); [0, 1, 2, 3].forEach(i => R.pace(i, -9000 - i * 900)); }); await raceTime(p, 0.25);
    await p.evaluate(() => { window.__in = []; const R = window._race; const t = now => { if (!window.__in) return; const s = R.state(); window.__in.push([s.raceT, s.x, s.kart.x - s.mid, s.steer]); requestAnimationFrame(t); }; requestAnimationFrame(t); });
    await until(p, () => window.__in && window.__in.length > 3, null, 8000);   // the kart is watched BEFORE it is steered: a press on the first sample has nothing to be measured from
    await down(); await raceTime(p, 0.35); await up(); await raceTime(p, 0.35);
    return p.evaluate(() => { const L = window.__in; window.__in = null; const i0 = L.findIndex(q => q[3] !== 0); let i1 = -1; for (let i = i0; i < L.length; i++) if (L[i][3] === 0) { i1 = i; break; } if (i0 < 1 || i1 < 0) return null;
      const t0 = L[i0][0], x0 = L[i0 - 1][1], moved = L.find((q, i) => i >= i0 && Math.abs(q[1] - x0) > 0.012); const tail = L[L.length - 1][1] - L[i1][1];
      return { lag: moved ? moved[0] - t0 : 9, px: L[i1][2] - L[i0 - 1][2], tail, went: L[i1][1] - x0 }; }); };
  if (want(7)) {
    const k = await answer(pg, () => pg.keyboard.down('ArrowRight'), () => pg.keyboard.up('ArrowRight'));
    ok(k && k.lag < 0.1 && k.went > 0.3 && k.px > 8, `a key is answered: the kart is moving ${k ? Math.round(k.lag * 1000) : '—'} ms of race later and goes ${k ? k.went.toFixed(2) : '—'} of a half-road in 0.35 s`);
    ok(k && Math.abs(k.tail) < 0.09, `and let go of, it stops (${k ? k.tail.toFixed(3) : '—'} further)`);
  }

  /* ---------------- 11: a right word gives the race straight back ---------------- */
  if (want(11)) {
    await pg.evaluate(() => { const R = window._race; R.steerTo(0); R.setV(0.9); R.hazards(false); R.gateNow(); });
    const up = await until(pg, () => window._race.state().mode === 'spell', null, 9000);
    const r = await pg.evaluate(async () => { const R = window._race, p0 = R.state().pos, t0 = performance.now(); R.spell(); const modes = []; let tMove = null; while (performance.now() - t0 < 2500) { await new Promise(r => requestAnimationFrame(r)); const s = R.state(); if (modes[modes.length - 1] !== s.mode) modes.push(s.mode); if (tMove == null && s.pos > p0 + 60) tMove = performance.now() - t0; }
      const s = R.state(); return { modes, tMove, held: s.held, v: s.vf, ban: s.ban, card: getComputedStyle(document.querySelector('.arc-play #sg-card')).display }; });
    ok(up && r.modes.join() === 'race' && r.tMove != null && r.tMove < 700, `spelled right, the race moves again ${r.tMove == null ? 'never' : 'in ' + Math.round(r.tMove) + ' ms'} (${r.modes.join(' → ')}; it was 2,100 ms and a second countdown)`);
    ok(r.held && r.card === 'none', `the power-up is in the slot (${r.held}) and the card is gone`);
  }

  /* ---------------- 12: the finish is seen ---------------- */
  if (want(12)) {
    const near = p => p.evaluate(() => { const R = window._race; R.bot(null); const s = R.state(); R.jump(s.TOTAL - 200 * 40); R.setV(1); R.steerTo(0); R.clearBoxes(); R.hazards(false); [0, 1, 2, 3].forEach(i => R.pace(i, -200 * (8 + 7 * i), 0.3)); });
    const watch = p => p.evaluate(async () => { const R = window._race; let t0 = null, tCard = null, roll = 0, pos0 = 0; const beg = performance.now(), modes = []; let place = null; while (performance.now() - beg < 15000) { await new Promise(r => requestAnimationFrame(r)); const s = R.state(); if (modes[modes.length - 1] !== s.mode) modes.push(s.mode);
        if (s.over && t0 == null) { t0 = performance.now(); pos0 = s.pos; } if (t0 != null) { roll = Math.max(roll, s.pos - pos0); place = document.querySelector('.arc-play #sg-pos').textContent; } if (document.querySelector('.arc-play .sg-endcard')) { tCard = performance.now(); break; } } return { gap: t0 && tCard ? (tCard - t0) / 1000 : null, roll: roll / 200, modes, place, res: R.result() && R.result().place }; });
    await near(pg); const f = await watch(pg);
    ok(f.gap != null && f.gap > 1.2 && f.gap < 7 && f.roll > 20, `over the line the kart rolls on ${f.roll.toFixed(0)} bands before the card comes up (${f.gap == null ? 'no card' : f.gap.toFixed(1) + ' s'}; the card used to land on that very frame)`);
    ok(f.res === 1 && /^1st/.test(f.place || ''), `the HUD holds the place you finished in (${f.place}, result ${f.res})`);
    const q = await open({ ...DESK, reducedMotion: 'reduce' }); await launch(q, {}); const st0 = await S(q); await near(q); const g = await watch(q);
    ok(st0.still && g.gap != null && g.gap < 0.5 && !g.modes.includes('finish'), `with less movement asked for, the card comes at once (${g.gap == null ? 'never' : g.gap.toFixed(2) + ' s'})`); await q.context().close();
  }

  /* ---------------- 8: every control is on the screen, and a thumb steers ---------------- */
  if (want(8) || want(7)) {
    const rects = p => p.evaluate(() => { const vh = innerHeight, vw = innerWidth; return [...document.querySelectorAll('.arc-play .sg-steer .sg-sbtn, .arc-play #sg-hold')].map(n => { const r = n.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { id: n.id || n.dataset.s, w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom), inside: r.top >= 0 && r.left >= 0 && r.bottom <= vh && r.right <= vw, hit: !!e && n.contains(e) }; }); });
    if (want(8)) for (const [name, o] of [['1280×800', { viewport: { width: 1280, height: 800 } }], ['1366×768', { viewport: { width: 1366, height: 768 } }], ['1024×600', { viewport: { width: 1024, height: 600 } }], ['768×1024 touch', { viewport: { width: 768, height: 1024 }, hasTouch: true }]]) {
      const p = await open(o); await launch(p, {}, 'count'); const r = await rects(p); const cv = await p.evaluate(() => { const r = document.querySelector('.arc-play #sg-cv').getBoundingClientRect(); return { b: Math.round(r.bottom), vh: innerHeight }; });
      ok(r.length === 4 && r.every(x => x.inside && x.hit && x.w >= 44 && x.h >= 44) && cv.b <= cv.vh, `${name}: the road and all four controls are inside the window (road ends ${cv.b} of ${cv.vh}; ${r.map(x => x.id + ':' + x.b).join(' ')})`); await p.context().close(); }
    const p = await open(PHONE); await launch(p, {}); await p.evaluate(() => { window._race.clearBoxes(); window._race.hazards(false); });
    if (want(8)) { const r = await rects(p); ok(r.length === 4 && r.every(x => x.inside && x.hit && x.w >= 44 && x.h >= 44), `390×844 by touch: all four controls are on the screen (${r.map(x => x.id + ' ' + x.w + '×' + x.h).join(', ')})`); }
    if (want(7)) { const box = await p.evaluate(() => { const r = document.querySelector('.arc-play .sg-sbtn[data-s="1"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); const cdp = await p.context().newCDPSession(p);
      const k = await answer(p, () => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y, id: 1 }] }), () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }));
      ok(k && k.lag < 0.1 && k.went > 0.3 && Math.abs(k.tail) < 0.09, `a thumb on Steer Right is answered in ${k ? Math.round(k.lag * 1000) : '—'} ms of race, goes ${k ? k.went.toFixed(2) : '—'} and stops when lifted (${k ? k.tail.toFixed(3) : '—'} further)`); }
    await p.context().close();
  }

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''));
  await b.close();
  if (ONLY) { console.log(fails ? `\n${fails} FAILED (GP_ONLY)` : '\nall good so far, but only ' + ONLY.join(',') + ' ran — not a pass'); process.exit(fails ? 1 : 3); }
  console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
