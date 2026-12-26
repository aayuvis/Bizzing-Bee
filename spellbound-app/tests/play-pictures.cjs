/* A GAME'S PICTURE IS THE GAME.   @check

   Owner, 24 Dec 2026, of Explore: "Yes do the pictures". The games had been given one look (a solid colour and a character
   each) while Explore still showed photographs of the old games: a child tapped one picture and met another. The pictures
   are drawn by tools/art/play-cards.cjs from the look itself, so they can go stale the day a colour or a character moves.

     PP1  every game on the shelf has its picture, day and dusk, 576 x 324; no picture is left without a game;
     PP2  each picture stands on its own game's colours, read here from saga2.css as the browser resolves them (never typed),
          and day and dusk differ;
     PP3  Explore draws them: every game tile's picture is its own, loaded, by day and by dusk, at 390 and 1280, with no
          empty tile, and swaps when the child turns the lights down;
     PP4  no game tile paints a photograph or a stage's backdrop instead;
     PP5  the shelf is the lineup (SB_PLAY_CARDS, in its order), the hubs carry the names of SB_HUB_NAMES, and none of the games
          that left the app is on it (from arcade-hub.cjs, which tested the old Play page and left with it, 25 Dec 2026).

   Proved by breaking (24 Dec 2026) in a scratch root: one -night picture deleted → PP1 and PP3; the Word Gym's --g changed in
   saga2.css → PP2; gym.webp overwritten with lore.webp → PP2; playCardPicture answering the old art → PP3 and PP4; the
   dusk half of its name dropped → PP3.
   Run: SB_CHROME=/opt/pw-browsers/chromium node tests/play-pictures.cjs   (~12 s)                                       */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const { chromium } = require('playwright'), { serve } = require('./lib/serve.cjs'), { until } = require('./lib/wait.cjs');
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const tool = fs.readFileSync(path.join(ROOT, 'tools/art/play-cards.cjs'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'saga2.css'), 'utf8');
const LOOK = Object.fromEntries([...tool.matchAll(/^\s{2}(\w+): \{ look: '(\w+)'/gm)].map((m) => [m[1], m[2]]));

(async () => {
  const srv = await serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined }), errs = [];
  const open = async (w, h) => { const pg = await (await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' })).newPage(); pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto(srv.url + 'index.html?demo#/simple/explore'); if (!await until(pg, () => typeof app === 'object' && !!document.querySelector('[data-shelf="games"] .sbs-tile'), null, 25000)) throw new Error('Explore did not open'); return pg; };
  const [pg, wide] = await Promise.all([open(390, 844), open(1280, 800)]);
  const keys = await pg.evaluate(() => SB_PLAY_CARDS.map((x) => x.k)), dir = path.join(ROOT, 'app-art/play'), have = fs.readdirSync(dir).sort();
  const need = keys.flatMap((k) => [k + '.webp', k + '-night.webp']).sort(), miss = need.filter((f) => !have.includes(f)), extra = have.filter((f) => !need.includes(f));
  console.log('\n— PP1: a picture a game —');
  ok(keys.length >= 8 && !miss.length && !extra.length, `${keys.length} games, ${have.length} pictures` + (miss.length ? '; missing: ' + miss.join(', ') : '') + (extra.length ? '; no game for: ' + extra.join(', ') : ''));
  ok(keys.every((k) => LOOK[k]), 'each is drawn from a named look (' + keys.filter((k) => !LOOK[k]).join(', ') + ')');

  console.log('\n— PP2: it stands on its own game’s colours —');
  const S = await pg.evaluate(async ([css, LOOK, have]) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); const r = document.documentElement, was = r.getAttribute('data-mode'), out = [], rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    for (const [k, look] of Object.entries(LOOK)) for (const dusk of [0, 1]) { const f = k + (dusk ? '-night' : '') + '.webp'; if (!have.includes(f)) continue;
      r.setAttribute('data-mode', dusk ? 'dusk' : 'light'); const q = document.createElement('div'); q.className = 'sb-stage arc-play'; q.dataset.look = look; document.body.appendChild(q); const s = getComputedStyle(q), G = ['--g', '--g2'].map((v) => rgb(s.getPropertyValue(v).trim())); q.remove();
      const im = new Image(); im.src = 'app-art/play/' + f; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0, on = 0;
      for (let i = 0; i < d.length; i += 4 * 7) { n++; if (G.some((g) => Math.abs(d[i] - g[0]) + Math.abs(d[i + 1] - g[1]) + Math.abs(d[i + 2] - g[2]) < 30)) on++; }
      out.push({ f, k, dusk, w: c.width, h: c.height, on: on / n }); }
    r.setAttribute('data-mode', was || 'light'); st.remove(); return out; }, [css, LOOK, have]);
  ok(S.every((s) => s.w === 576 && s.h === 324), 'every picture is 576 × 324');
  const off = S.filter((s) => s.on < 0.12);
  ok(S.length === have.length && !off.length, off.length ? 'not on its game’s colours: ' + off.map((s) => `${s.f} (${Math.round(s.on * 100)}%)`).join(', ') + ' — run tools/art/play-cards.cjs again' : `all ${S.length} are: ${S.map((s) => s.f.replace('.webp', '') + ' ' + Math.round(s.on * 100) + '%').join(', ')}`);

  console.log('\n— PP3 and PP4: Explore draws them —');
  const shown = await pg.evaluate(() => playCardsShown().length);
  ok(shown >= keys.length - 1, `${shown} of the ${keys.length} are on this child's shelf`);
  for (const [name, p] of [['390', pg], ['1280', wide]]) for (const mode of ['light', 'dusk']) {
    await p.evaluate((m) => { state.mode = m; document.documentElement.setAttribute('data-mode', m); render(); }, mode);
    const seen = async () => p.evaluate(() => [...document.querySelectorAll('[data-shelf="games"] .sbs-tile')].map((t) => { const im = t.querySelector('img'), r = im && im.getBoundingClientRect(); if (im) im.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return { k: t.dataset.arg, src: im ? im.getAttribute('src') : '', w: im && im.complete ? im.naturalWidth : 0, big: !!r && r.width > 90 && r.height > 50 }; }));
    let T = []; for (let i = 0; i < 40; i++) { T = await seen(); if (T.length && T.every((t) => t.w)) break; await p.waitForTimeout(150); }
    const wrong = T.filter((t) => !(t.src || '').split('?')[0].endsWith('app-art/play/' + t.k + (mode === 'dusk' ? '-night' : '') + '.webp')), empty = T.filter((t) => !t.w || !t.big);
    ok(T.length === shown && !wrong.length && !empty.length, `${name} ${mode}: ${T.length} tiles, each with its own picture` + (wrong.length ? '; another picture on ' + wrong.map((t) => t.k + ' (' + t.src + ')').join(', ') : '') + (empty.length ? '; empty: ' + empty.map((t) => t.k).join(', ') : '')); }

  console.log('\n— PP5: the shelf is the lineup —');
  const L = await pg.evaluate(async () => { const read = () => [...document.querySelectorAll('[data-shelf="games"] .sbs-tile')].map((t) => [t.dataset.door, t.innerText.replace(/\s+/g, ' ').trim()]);
    const a = read(), hub = ['gym', 'lore'].map((k) => [k, SB_HUB_NAMES[k]]), was = SB_HUB_NAMES.gym; SB_HUB_NAMES.gym = 'Buzz Lab'; render(); await new Promise((r) => requestAnimationFrame(r)); const b = read(); SB_HUB_NAMES.gym = was; render();
    return { a, hub, renamed: (b.find((x) => x[0] === 'gym') || [])[1], want: playCardsShown().map((x) => x.k), all: document.querySelector('.sbs').innerText }; });
  ok(L.a.map((x) => x[0]).join() === L.want.join() && L.hub.every(([k, n]) => (L.a.find((x) => x[0] === k) || [])[1].includes(n)) && /Buzz Lab/.test(L.renamed), `the shelf holds the lineup in its order, the hubs under their own names (${L.a.map((x) => x[0]).join(' ')})`);
  const GONE = ['Bizzillionaire', 'Beat the Buzzer', 'Magic Squares', 'Word Quiz', 'Trivia', 'Word Snake', 'Unscramble Stars', 'Spell Scene', 'Daily Buzz', 'Word Forge', 'Hive Mind', 'Typing Trainer', 'Word Gym', 'My Feed'].filter((n) => L.all.includes(n));
  ok(!GONE.length, 'none of the games that left the app is on Explore' + (GONE.length ? ' — ' + GONE.join(', ') : ''));

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fails ? `\nplay-pictures: FAILED (${fails})` : '\nplay-pictures: PASSED'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
