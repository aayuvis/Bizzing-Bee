/* BEE GRAND PRIX — WHAT THE RACE KNOWS, THE ROAD SHOWS.   @check

   Owner, 24 Dec 2026: "In the bee gran prix i cannot see oil police or power ups on the road". They were there: the kart
   slipped, was pulled over and won power-ups. The road rebuilt the day before drew each band's own `haz` and `box`, and nothing
   had ever put one on a band. Every race test asked the race, and none asked the picture.

     IT1  every track (four places x four difficulties) has oil, at least one police car and its box zones, on every lap;
     IT2  each hazard and each box of two tracks is IN THE PICTURE when the kart comes to it: its shape is drawn on the road,
          inside the canvas, and most of what is there is not road (so nothing painted it over either);
     IT3  with all three pictures refused by the network, something is still drawn in each one's place;
     IT4  a picture lost once is asked for again and arrives.

   Proved by breaking (24 Dec 2026) in a scratch root: the line that puts them on their bands taken out → IT2 (every one) and IT3;
   hazards alone left off → IT2; the kinds rolled from the seed again → IT1 (Easy, Sunny Meadow: no police); the stand-in
   drawings taken out → IT3; the second request taken out → IT4.
   Run: SB_CHROME=/opt/pw-browsers/chromium node tests/gp-items.cjs   (~25 s)                                              */
'use strict';
const path = require('path'), ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
const { chromium } = require('playwright'), { serve } = require('./lib/serve.cjs'), { booted, lazy, until } = require('./lib/wait.cjs');
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };

(async () => {
  const srv = await serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const errs = [], ART = /\/gart\/(oil|cop|item-box)\.webp/;
  const open = async (route) => { const cx = await b.newContext({ viewport: { width: 900, height: 620 }, serviceWorkers: 'block' }), pg = await cx.newPage(); pg.on('pageerror', (e) => errs.push(e.message));
    if (route) await pg.route(ART, route);
    await pg.addInitScript(() => { window.SB_DEBUG = true; });
    await pg.goto(srv.url + 'index.html?demo'); await booted(pg); await lazy(pg, 'arcade');
    await pg.evaluate(() => { window.__race = (diff, scene) => { document.querySelectorAll('.gpi').forEach((n) => n.remove()); const h = document.createElement('div'); h.className = 'gpi'; h.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#111'; document.body.appendChild(h);
        if (window.__eng) try { __eng.destroy(); } catch (e) {} window.__eng = SB_SAGA_ENGINES.beeGrandPrix(h, { diff, drive: diff, scene, kart: 'kart', autoGo: true }, () => {}); };
      /* stand still seven bands before a thing, a lane away from it, let two frames draw, and read the picture where it stands:
         the band's own projection is the race's (segs[..].p1), so the place is asked of the road, never of the drawing */
      window.__look = async (seg, off) => { const L = 200, R = window._race, F = () => new Promise((r) => requestAnimationFrame(r)); R.setRival(0, 1e6); R.setRival(1, 1e6); R.setRival(2, 1e6); R.setRival(3, 1e6);
        R.jump((seg - 7) * L); R.steerTo(off > 0 ? off - 0.62 : off + 0.62); R.setV(0); await F(); await F(); R.jump((seg - 7) * L); R.setV(0); await F();
        const at = R.at(seg, off), c = document.getElementById('sg-cv'), k = c.width / R.state().size[0], w = at.hw * 0.2, g = c.getContext('2d').getImageData(Math.round((at.x - w / 2) * k), Math.round((at.y - w * 0.95) * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(w * 0.95 * k))), d = g.data;
        /* tarmac is grey: a pixel whose channels are close together and dark is road */
        let n = 0, not = 0; for (let i = 0; i < d.length; i += 4) { n++; const hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]); if (!(hi - lo < 24 && hi > 70 && hi < 150)) not++; }
        return { not: n ? not / n : 0, inside: at.x > 0 && at.x < R.state().size[0] && at.y > 0 && at.y < R.state().size[1] }; }; });
    return pg; };
  const pg = await open();

  console.log('\n— IT1: every track —');
  const T = await pg.evaluate(() => { const o = []; for (const d of ['easy', 'medium', 'hard', 'champ']) for (const s of ['meadow', 'sunset', 'city', 'bazaar']) { __race(d, s); const h = _race.hazs(); o.push({ t: d + ' ' + s, oil: h.filter((x) => x.kind === 'oil').length, cop: h.filter((x) => x.kind === 'cop').length, box: _race.boxes().length, z: _race.zones().length }); } return o; });
  const thin = T.filter((x) => x.oil < 3 || x.cop < 1 || x.z < 4 || x.box !== x.z * 3);
  ok(T.length === 16 && !thin.length, thin.length ? 'a track is short of something: ' + JSON.stringify(thin) : `all 16 have oil (${Math.min(...T.map((x) => x.oil))}–${Math.max(...T.map((x) => x.oil))} a lap), police (${Math.min(...T.map((x) => x.cop))}–${Math.max(...T.map((x) => x.cop))}) and ${Math.min(...T.map((x) => x.z))}–${Math.max(...T.map((x) => x.z))} box zones of three`);

  const tour = async (pg, diff, scene, few) => { await pg.evaluate(([d, s]) => __race(d, s), [diff, scene]); if (!await until(pg, () => _race.state().mode === 'race', null, 15000)) throw new Error('the race did not start');
    return pg.evaluate(async (few) => { const H = _race.hazs(), B = _race.boxes().map((x) => ({ ...x, kind: 'box' })), pick = few ? ['oil', 'cop'].map((k) => H.find((h) => h.kind === k)).concat(B.slice(0, 3)) : H.concat(B), out = [];
      for (const x of pick) { const r = await __look(x.seg, x.off); out.push({ k: x.kind, seg: x.seg, not: +r.not.toFixed(2), inside: r.inside }); } return out; }, few); };
  console.log('\n— IT2: each one is in the picture —');
  for (const [d, s] of [['easy', 'meadow'], ['medium', 'city']]) { const r = await tour(pg, d, s), bad = r.filter((x) => !x.inside || x.not < 0.45), n = (k) => r.filter((x) => x.k === k).length;
    ok(r.length > 15 && !bad.length, bad.length ? `${d} ${s}: ${bad.length} of ${r.length} are not on the road — ${JSON.stringify(bad.slice(0, 4))}` : `${d} ${s}: ${n('oil')} oil, ${n('cop')} police and ${n('box')} boxes, each seen on the road (at least ${Math.round(Math.min(...r.map((x) => x.not)) * 100)}% of its place is not tarmac)`); }
  /* the measure itself: the same place with nothing on it reads as road */
  const bare = await pg.evaluate(async () => { const H = _race.hazs(), Z = _race.zones(), S = []; for (let n = 80; n < 1500 && S.length < 6; n += 61) if (![...H.map((h) => h.seg), ...Z].some((q) => Math.abs(q - n) < 12)) S.push(n); const o = []; for (const n of S) o.push((await __look(n, 0.25)).not); return o; });
  ok(bare.length === 6 && Math.max(...bare) < 0.3, `an empty stretch reads as road (at most ${Math.round(Math.max(...bare) * 100)}% is not tarmac)`);

  console.log('\n— IT3 and IT4: a picture that does not come —');
  /* anything the page fetches ahead of the race is refused too; then the RACE's own first request for each is the one that is lost */
  let asked = 0, racing = false; const lost = {};
  const [none, once] = await Promise.all([open((r) => { asked++; r.abort(); }), open((r) => { const u = r.request().url(); if (!racing) r.abort(); else if (!lost[u]) { lost[u] = 1; r.abort(); } else r.continue(); })]);
  const r3 = await tour(none, 'easy', 'meadow', true), bad3 = r3.filter((x) => !x.inside || x.not < 0.45);
  ok(asked >= 3 && r3.length === 5 && !bad3.length, bad3.length ? 'refused pictures leave the road empty: ' + JSON.stringify(bad3) : 'with the pictures refused, oil, police and boxes are still drawn');
  await once.evaluate(() => { window.__drawn = {}; const D = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (im) { const m = /gart\/(oil|cop|item-box)\.webp/.exec(im && im.src || ''); if (m && im.naturalWidth) __drawn[m[1]] = 1; return D.apply(this, arguments); }; });
  racing = true; await tour(once, 'easy', 'meadow', true);
  const came = await once.evaluate(async () => { const X = ['oil', 'cop'].map((k) => _race.hazs().find((h) => h.kind === k)).concat(_race.boxes()[0]), t0 = Date.now();
    while (Date.now() - t0 < 9000 && Object.keys(__drawn).length < 3) for (const x of X) await __look(x.seg, x.off); return Object.keys(__drawn).sort(); });
  ok(Object.keys(lost).length === 3 && came.length === 3, `each picture lost once came the second time (${came.join(', ') || 'none did'})`);

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fails ? `\ngp-items: FAILED (${fails})` : '\ngp-items: PASSED'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
