/* wordband.js — ONE WORD SCALE, ONE CHILD MODEL. window.SB_BAND.

   Owner, 24 Dec 2026: "Check and validate the difficulty level of words, feels like lots of easy words in the hard category", then "Make
   changes as proposed by the artifact and ensure that these changes are reflected across". Until then a word had one of four bands cut from its
   rarity, and on a nine-year-old's Hard more than half of the words were ones most children know by grade 4.

   THE WORDS. Every word has a STEP, 1 (first words) to 6 (championship): the school grade that knows the word plus how hard it is to spell.
   wordband-data.js (lazy, boot-lazy `wordband`) carries them; tools/wordband/build.cjs writes it from tools/wordband/steps.tsv, where 21,600 of
   the words were read one by one. How a step is made, and how a new word gets one: tools/wordband/STEPS.md. A word the file does not list is step 6
   (no evidence, never Easy). Until the file lands, of() answers with a careful guess from the record (`guess`): too hard rather than too easy.

   THE CHILD. child(c) is the ONE difficulty model the games, My Feed and the word of the hour share. `band` is the child's own step, the one
   Medium asks:
     age      8–10 → 2 · 11–13 → 3 · 14–18 → 4 (the low end of the age band, as kid-safe.js reads it);
     Atlas    the region the child has reached sets a floor: the grade map (grade-map.json, sourced per region) puts The Sprints and The Big
              Stage at US Grades 6–8, so a child there is at least 3; the floors ride in wordband-data.js (`atlas`), cut from the map by the build;
     accuracy the last 120 graded answers (c.attempts), once there are 30: 90% or better moves the step up one, under 60% down one.
     band = clamp(max(age, Atlas floor) + accuracy, 2, 4). Two is the lowest because Easy needs a step below it: no level ever repeats another.

   A LEVEL IS ITS OWN STEPS (win): Easy → band − 1 · Medium → band · Hard → band + 1 · Champ → band + 2 and band + 3 (6 is the top) · Auto →
   Easy's and Medium's together (Easy's alone for a child at 2 who is getting fewer than 60% right).
     8–10   Easy 1 · Medium 2 · Hard 3 · Champ 4–5      11–13   2 · 3 · 4 · 5–6      14–18   3 · 4 · 5 · 6
   THE IN-ROUND CLIMB (3 right → tier +1, 2 misses → tier −1) stays inside the level: it takes the trickier or the gentler half of the level's words
   by spelling trickiness (SB_TRICK.diff). A child who asked for Easy is never climbed into Medium.
   TOO FEW WORDS (pick's o.min; a small theme): the pool borrows from the nearest step, below first, then ONE above, then further below.

   ONE DOOR (owner, 10 Oct 2026: "the band model lives INSIDE nextWords — there is no second door"). pick() FILTERS a pool it is handed and never
   reads the corpus. nextWords (app3 nwPool / nwDaily), the word of the hour, bee-feed.js and analogy.js call it; tools/build-feed.cjs tags each
   card with its word's step at build time. Review (a child's own missed and due words) is not filtered: a word is due because it was met.
   Guard: tests/word-band.cjs (node, the deploy's data gate). */
(function () {
  'use strict';
  var W = window, TOP = 6, LOW = 2, HIGH = 4;
  var K = { EV_MIN: 30, EV_WIN: 120, UP: 0.9, DOWN: 0.6 };
  function AGE_BAND(a) { return a <= 10 ? 2 : a <= 13 ? 3 : 4; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function key(w) { return String(w && typeof w === 'object' ? w.w : w || '').toLowerCase().trim(); }

  /* ---------------------------------------------------------------- the words */
  var map = null, mapV = '';
  function data() { var D = W.SB_WORDBAND; return D && D.b ? D : null; }
  function ready() { return !!data(); }
  /* a step's list is sorted and front-coded: a capital says how many letters a word shares with the one before it (A none, B one …), then the rest */
  function words(s, fn) { var p = ''; String(s || '').replace(/([A-Z])([^A-Z]*)/g, function (_, n, r) { fn(p = p.slice(0, n.charCodeAt(0) - 65) + r); return ''; }); }
  function idx() {
    var D = data(); if (!D) return null;
    if (map && mapV === D.v) return map;
    var m = Object.create(null);                 /* 'constructor' is a library word: nothing on a prototype may match */
    for (var b = 1; b < TOP; b++) words(D.b[b], function (w) { m[w] = b; });
    map = m; mapV = D.v; return m;
  }
  /* before the file lands: nine words in ten are at or below this (tests/word-band.cjs measures it) */
  function guess(r) { var y = clamp(+r.y || 3, 1, 9), n = key(r).length; return Math.min(TOP, y < 2 ? (n > 8 ? 4 : n > 5 ? 3 : 2) : y < 5 ? (n > 8 ? 5 : 4) : TOP); }
  /* a word's step, 1–6 */
  function of(w) {
    var M = idx(), k = key(w); if (!k) return TOP;
    return M ? M[k] || TOP : w && typeof w === 'object' && w.y != null ? guess(w) : TOP;
  }
  /* several words shown together (an analogy item): the highest of their steps */
  function most(ws) { var b = 1; (ws || []).forEach(function (x) { b = Math.max(b, of(x)); }); return b; }

  /* ---------------------------------------------------------------- the child */
  function ageLo(c) {
    try { if (typeof ageBandOf === 'function') { var b = ageBandOf(c); if (b && b.lo) return b.lo; } } catch (e) {}
    return +(c && c.age) || 9;
  }
  /* the Word Atlas region the child is in (1–9), on the road as the board counts it; 0 before the trail lands */
  function region(c) {
    var T = W.SB_TRAIL || W.SB_TRAIL_HOME, R = W.SB_TRAIL_ROAD; if (!T || !T.honey || !T.honey.acts || !R) return 0;   /* the road: a boot script since P1.13 step 3 */
    var tr = (c && c.trail) || {}, done = tr.done || {}, acts = T.honey.acts.map(function (a) { return a.id; });
    if ((tr.lap || 1) > 1) return acts.length;   /* a later lap: the whole road has been walked once */
    var ns = R.nodes(T, 'honey', 1);
    for (var i = 0; i < ns.length; i++) if (ns[i].kind === 'unit' && !done[ns[i].u.id]) return acts.indexOf(ns[i].act) + 1;
    return acts.length;
  }
  function accuracy(c) {
    var at = ((c && c.attempts) || []).slice(-K.EV_WIN), n = 0, ok = 0;
    for (var i = 0; i < at.length; i++) { var a = at[i] || {}, wt = +a.wt || 0; n += wt; ok += (a.ok ? 1 : 0) * wt; }
    return { n: Math.round(n * 10) / 10, acc: n >= K.EV_MIN ? ok / n : null };
  }
  function child(c) {
    if (!c) { try { c = active(); } catch (e) { c = null; } }
    var age = AGE_BAND(ageLo(c)), r = region(c), D = data(), T = W.SB_TRAIL || W.SB_TRAIL_HOME;
    var id = r && T ? (T.honey.acts[r - 1] || {}).id : '', floor = (D && D.atlas && id && +D.atlas[id]) || 0;
    var ac = accuracy(c), step = ac.acc == null ? 0 : ac.acc >= K.UP ? 1 : ac.acc < K.DOWN ? -1 : 0, want = Math.max(age, floor) + step;
    return { band: clamp(want, LOW, HIGH), age: age, region: r, floor: floor, acc: ac.acc, n: ac.n, step: step, low: want < LOW };
  }

  /* ---------------------------------------------------------------- a level's steps */
  function win(c, level, tier) {
    var C = child(c), B = C.band, lv = /^(easy|medium|hard|champ)$/.test(level) ? level : 'auto';
    var lo = lv === 'medium' ? B : lv === 'hard' ? B + 1 : lv === 'champ' ? B + 2 : B - 1;
    var hi = lv === 'champ' ? Math.min(TOP, B + 3) : lv === 'auto' && !C.low ? B : lo;
    return { lo: lo, hi: hi, band: B, level: lv, half: clamp(Math.round(+tier || 0), -1, 1) };
  }
  function tricky(w) { try { if (W.SB_TRICK && typeof SB_TRICK.diff === 'function') return SB_TRICK.diff(w); } catch (e) {} return String(w && w.w || '').length; }
  /* pick(child, pool, n): the words of `pool` in this child's steps for o.level and o.tier. n > 0 → the first n; 0 → all of them (nextWords samples).
     o.min: fewer than that → the nearest steps join, below first, never more than one above. */
  function pick(c, pool, n, o) {
    o = o || {};
    var w = win(c, o.level, o.tier), lo = w.lo, hi = w.hi, top = Math.min(TOP, hi + 1);
    var take = function () { return (pool || []).filter(function (x) { if (!x || !x.w) return false; var b = of(x); return b >= lo && b <= hi; }); };
    var out = take();
    while (o.min && out.length < o.min && (lo > 1 || hi < top)) { if (lo > 1 && (lo === w.lo || hi === top)) lo--; else hi = top; out = take(); }
    if (w.half && out.length >= 16) {
      var s = out.map(function (x, i) { return { i: i, d: tricky(x) }; }).sort(function (a, b) { return a.d - b.d || a.i - b.i; });
      var m = Math.floor(s.length / 2), keep = (w.half > 0 ? s.slice(m) : s.slice(0, m)).map(function (e) { return e.i; }).sort(function (a, b) { return a - b; });
      out = keep.map(function (i) { return out[i]; });
    }
    return n ? out.slice(0, n) : out;
  }

  W.SB_BAND = { K: K, TOP: TOP, AGE_BAND: AGE_BAND, ready: ready, words: words, guess: guess, of: of, most: most,
    child: child, region: region, win: win, pick: pick,
    need: function (cb) { try { if (W.SB_LAZY) return SB_LAZY.need('wordband', cb); } catch (e) {} if (cb) cb(); } };
})();
