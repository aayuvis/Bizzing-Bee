/* bee-feed.js — THE CARDS BEHIND THE SWIPE PILE. It was My Feed's screen; the owner merged the two (25 Dec 2026: "my feed and
   swipe must be merged"), so the page, its styles and its session are gone and what is left is what it knew: which of the
   21,000 cards are for this child today. app3-swipe.js asks for a hand of them. Lazy: boot-lazy's `feed` group brings it with
   the family engine (bizzing-feed.js, BZ_FEED) and the list of card groups (feed/feed-meta.js, cut by tools/build-feed.cjs).

   What this file decides, and nothing else:
     · the child's LEVEL — the Word Atlas region their next stop is in — and each region's name for "Coming up on …";
     · the SIGNALS: the stop they are at, the stop they just finished, the region they are in,
       each with its plain-words why;
     · what is DUE: a word whose mastery record slipped and whose gap is over (c.mast, the
       Leitner record), and a revision-pile word missed on an earlier day;
     · what was SHOWN on which day and which questions have PAID, kept per child (c.feed) through the Store seam. Nothing
       leaves the device.
   The engine (feedFor, order) is the family's, unchanged.

   A card never counts views, likes or streaks and never plays a sound before a tap; only a right answer pays, once, as the
   standard 'answer' (addCoins → BZ_WALLET.earn). Reading a card is not evidence: nothing here writes c.mast. */
(function () {
  'use strict';
  var DAY = 864e5;
  var rows = {};                 /* id -> its index row, from the level indexes loaded so far */

  /* THE DATA ARRIVES IN GROUPS (tools/build-feed.cjs): feed/feed-meta.js names them; an INDEX per
     level (feed/fi<L>.js, fi0 = the level-free cards) is what the ranking reads, and the words of
     a card live in a BODY chunk (feed/fb<L>-<n>.js) fetched only when that card is on today's feed. */
  function D() { return window.SB_FEED_META || null; }
  function reg(kind, g) {
    var d = D(), f = d && d[kind][g], name = (kind === 'index' ? 'feedI' : 'feedB') + g;
    if (f && window.SB_LAZY && !SB_LAZY.reg[name]) SB_LAZY.reg[name] = 'feed/' + f;
    return name;
  }
  function decoded(g) {
    var I = window.SB_FEED_IDX && SB_FEED_IDX[g], d = D(); if (!I || !d) return null;
    if (!I._items) I._items = I.map(function (r) { var o = {}; d.keys.forEach(function (k, i) { if (r[i] != null) o[k] = r[i]; }); rows[o.id] = o; return o; });
    return I._items;
  }
  /* the index groups a child on level L can be shown: the level-free cards, every level passed, theirs and the next */
  function groupsFor(L) { var g = [0], n = D().levels.length; for (var i = 1; i <= Math.min(L + 1, n); i++) g.push(i); return g; }
  function missingIdx(L) { return groupsFor(L).filter(function (g) { return !decoded(g); }); }
  function index() { return rows; }
  function bodyOf(id) { var b = window.SB_FEED_BODY && SB_FEED_BODY[id], r = rows[id]; if (!b || !r) return null; var o = {}; for (var k in r) o[k] = r[k]; for (var k2 in b) o[k2] = b[k2]; return o; }
  function kid() { return active(); }
  function rec(c) {
    c = c || kid(); var F = c.feed;
    if (!F || typeof F !== 'object') F = c.feed = {};
    F.seen = F.seen || {}; F.paid = F.paid || {};
    if (F.ids) ['ids', 'sig', 'vis', 'day'].forEach(function (k) { delete F[k]; });   // My Feed's own session, from before the merge
    return F;
  }
  function on() { return !state.feedOff; }

  /* ------------------------------------------------------------ the level: the Atlas region */
  function levelName(n) { var d = D(), l = d && d.levels[n - 1]; return l ? l.name : 'Level ' + n; }
  function levelOf(nx) {
    var d = D(); if (!d) return 1;
    if (!nx) return 1;
    var arg = String(nx.arg || '');
    if (nx.kind === 'unit' && d.units[arg]) return d.units[arg];
    var m = arg.match(/^honey\|([a-z]+):/);
    if (m) for (var i = 0; i < d.levels.length; i++) if (d.levels[i].id === m[1]) return d.levels[i].n;
    /* the Advanced Rounds come after the whole road */
    return d.levels.length;
  }
  function bandOf(c) { try { return ageBandOf(c).k; } catch (e) { return '8-10'; } }

  /* ------------------------------------------------------------ signals and what is due */
  function signals(c, nx, L) {
    var out = [];   /* the region itself needs no signal: its cards are the "now" tier, and the engine says "For <region>" */
    if (nx && nx.kind === 'unit' && !nx.allDone) out.push({ topic: 'stop:' + nx.arg, w: 5, why: 'You are at “' + nx.title + '”' });
    /* the stop finished most recently: the one before the frontier on the road, when it is done */
    try {
      var T = window.SB_TRAIL, done = (c.trail || {}).done || {};
      if (T && nx && nx.kind === 'unit') {
        var units = []; T.honey.acts.forEach(function (a) { units = units.concat(a.units); });
        var i = units.indexOf(nx.arg);
        for (var j = i - 1; j >= 0 && j >= i - 3; j--) if (done[units[j]]) {
          var u = T.honey.units.filter(function (x) { return x.id === units[j]; })[0];
          var t = String((u && u.title) || '').split(' — ')[0];
          out.push({ topic: 'stop:' + units[j], w: 4, why: 'Because you finished “' + t + '”' }); break;
        }
      }
    } catch (e) {}
    /* EVERY STOP SAYS WHICH IT IS (audit v4, V5: 16 of 20 cards read "For the Meadow"). A card from
       another stop of the child's region, or from any stop they have finished, names that stop —
       and says only what is true of it: finished, further along this road, or simply in the region.
       Light weights, so the two signals above and a slipped word still lead. */
    try {
      var T2 = window.SB_TRAIL, M = D(), dn = (c.trail || {}).done || {}, road = [];
      if (T2 && M) {
        T2.honey.acts.forEach(function (a) { road = road.concat(a.units); });
        var at = nx && nx.kind === 'unit' ? road.indexOf(nx.arg) : -1;
        T2.honey.units.forEach(function (u) {
          var lv = M.units[u.id]; if (!lv || lv > L) return;
          var t2 = String(u.title || '').split(' — ')[0];
          if (dn[u.id]) out.push({ topic: 'stop:' + u.id, w: 1, why: 'From “' + t2 + '”, a stop you finished' });
          else if (lv === L) out.push({ topic: 'stop:' + u.id, w: 0.5, why: (at >= 0 && road.indexOf(u.id) > at ? 'Further along this road: “' : 'In ' + levelName(L) + ': “') + t2 + '”' });
        });
      }
    } catch (e) {}
    /* a word the child has spelled right before (the mastery record, c.mast) — seen again on purpose */
    try {
      var MS = c.mast || {};
      Object.keys(MS).forEach(function (k) { var r = MS[k]; if (r && r.ok > 0) out.push({ topic: 'word:' + k, w: 2, why: 'A word you have spelled right before' }); });
    } catch (e) {}
    return out;
  }
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dueOf(c, now) {
    var due = {};
    /* the mastery record: a word that slipped (a miss on record) and is due again */
    try {
      var M = c.mast || {}, today = mastDay(now);
      Object.keys(M).forEach(function (k) {
        var r = M[k]; if (!r || !(r.miss > 0 || r.lp > 0)) return;
        if (!(r.b >= 1 ? today >= r.due : today > r.d)) return;
        var when = r.sl || r.at; due['word:' + k] = 'A word that slipped' + (when ? ' on ' + WD[new Date(when).getDay()] : '') + ' — its gap is over';
      });
    } catch (e) {}
    /* the revision pile: a word missed on an earlier day */
    try {
      (c.missed || []).forEach(function (m) {
        if (!m || !m.w || !m.ts || now - m.ts < DAY) return;
        var k = 'word:' + String(m.w).toLowerCase();
        if (!due[k]) due[k] = 'A word that slipped on ' + WD[new Date(m.ts).getDay()] + ' — its gap is over';
      });
    } catch (e) {}
    return due;
  }
  var KIND_WHY = { game: 'A game from the arcade', story: 'From your avatars’ stories', fun: 'From the idioms and similes shelf',
    analogy: 'From the Analogy Atlas', sounds: 'Words that sound the same', saying: 'A word with two ways to say it' };
  function extra(it) {
    if (KIND_WHY[it.kind]) return { s: 0.5, why: KIND_WHY[it.kind] };
    if (it.kind === 'play' && it.level == null) return { s: 0.5, why: 'A word story' };
    /* a question about a word that lives in a region, with no stop of its own to name */
    if (it.kind === 'play') return { s: 0.01, why: 'A question on a word from ' + levelName(it.level) };
    return null;
  }

  /* ------------------------------------------------------------ the pool a hand is ranked from */
  /* THE ANALOGY GATE (app3 anlOpen; owner, 10 Oct 2026): the 1,576 `analogy` cards ask about analogy-data.js items, which
     reach a child only once they are released (three review passes each) — until then only in tester mode. They are
     left out of the pool a hand is ranked from, so they are never shown, and never paid. */
  function anlOk() { try { return typeof window.SB_ANL_OPEN === 'function' && !!window.SB_ANL_OPEN(); } catch (e) { return false; } }
  var ANL_ROUTE = /^#\/(analogies|anlbee|links)(\/|$)/;
  /* THE WORD SCALE (the 4.5 brief, P1.5, P1.4; six steps since 24 Dec 2026): a card about a word carries that word's
     step (`wb`, cut by tools/build-feed.cjs from wordband-data.js). A child's feed holds word cards of THEIR step and
     the one below — never above — and ranks their own step first (the audit's 14–15 feed showed government, loyal,
     satisfactory). The step is SB_BAND.child: the one model the games and the word of the hour read. A window holding
     fewer than MIN_WORD word cards on the levels a child can be shown widens DOWNWARD to step 1, never up. Cards with
     no word (a lesson, a place, a game, a story) carry no step. */
  var MIN_WORD = 60, TOP = 0.75;
  function wordBand(c) { try { if (window.SB_BAND) return SB_BAND.child(c).band; } catch (e) {} return 0; }
  function bandWin(items, B) {
    if (!B) return { lo: 1, hi: 6 };
    var lo = Math.max(1, B - 1), n = items.filter(function (it) { return it.wb && it.wb >= lo && it.wb <= B; }).length;
    return { lo: n >= MIN_WORD ? lo : 1, hi: B };
  }
  function pool(L, B) {
    var items = [], ok = anlOk(); groupsFor(L).forEach(function (g) { items = items.concat(decoded(g) || []); });
    if (!ok) items = items.filter(function (it) { return it.kind !== 'analogy'; });
    if (B == null) B = wordBand(kid());
    var w = bandWin(items, B);
    return items.filter(function (it) { return !it.wb || (it.wb >= w.lo && it.wb <= w.hi); });
  }
  /* a place card counts the road the way its board does (trail-road.js place(), the 4.5 brief P0.14): the
     build cut it for the first walk; a child on a later lap walks a different set of stops, so the same
     function re-cuts the words for THEIR lap whenever the trail data is on the page */
  function lapCut(it) {
    if (it.kind !== 'place' || !window.SB_TRAIL_ROAD || !window.SB_TRAIL) return it;
    var lap = 1; try { lap = ((kid().trail || {}).lap) || 1; } catch (e) {}
    if (lap === 1) return it;
    var p = SB_TRAIL_ROAD.place(SB_TRAIL, String(it.src || '').replace(/^act:/, ''), lap);
    return p ? Object.assign({}, it, { body: p.body }) : it;
  }
  /* ART FOR ITS KIND (road to 4.5, P3.3 / P3.4 — the audit's "My Feed text-only"). Every card wears a painted band
     (y.art): a PLACE card its region's own map, a LESSON or a stop's QUIZ the painted banner of the region
     its stop is in (the strip the Atlas shows over that region), and everything else the plate of its kind —
     app-art/feed/<plate>.webp, 720x240, cut from the app's own paintings by tools/art/p3-gen.py and repainted in place
     when the bespoke plates are made. A card that already names art keeps it. tests/p3-art.cjs holds every kind the
     build cuts to a plate that ships, and every region to its map and banner. */
  var KIND_ART = { word: 'word', spotlight: 'word', usage: 'usage', hook: 'hook', origin: 'origin', play: 'quiz', quiz: 'quiz',
    sounds: 'sounds', saying: 'saying', fun: 'fun', analogy: 'analogy', story: 'story', character: 'story', game: 'game',
    lesson: 'lesson', place: 'lesson' };
  function road() { return window.SB_TRAIL || window.SB_TRAIL_HOME || null; }
  function actOf(id) { var T = road(), a = T && T.honey && T.honey.acts; if (!a) return null; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function stopAct(it) {
    var T = road(), U = T && T.honey && T.honey.units; if (!U) return null;
    var st = (it.topics || []).filter(function (t) { return /^stop:/.test(t); })[0]; if (!st) return null;
    var id = st.slice(5); for (var i = 0; i < U.length; i++) if (U[i].id === id) return actOf(U[i].act);
    return null;
  }
  function artFor(it) {
    if (it.art) return it.art;
    if (it.kind === 'place') { var a = actOf(String(it.src || '').replace(/^act:/, '')); if (a) return 'app-art/map-' + a.id + '.webp'; }
    if (it.kind === 'lesson' || it.kind === 'quiz') { var s = stopAct(it); if (s && s.world) return 'app-art/w-' + s.world + '-r2.webp'; }
    return 'app-art/feed/' + (KIND_ART[it.kind] || 'word') + '.webp';
  }
  /* a right answer to a card pays the standard 'answer' once per card; returns the coins that arrived */
  function pay(id) { var F = rec(), n = 0; if (F.paid[id]) return 0; F.paid[id] = Math.floor(Date.now() / DAY); try { n = addCoins('answer') || 0; } catch (e) {} try { save(); } catch (e) {} return n; }
  /* A HAND OF CARDS for the swipe pile (app3-swipe.js): the family's ranking — the child's level,
     word band, signals, what slipped and what was seen this week — over the kinds asked for. The whole card comes back (words,
     question, picture), so the surface can keep it. null while the files are on their way: they are asked for, and the app renders
     when they land. Nothing is marked shown until the surface says so (`shown`), so a hand that is not dealt costs nothing. */
  function hand(o) {
    if (!D() || !window.BZ_FEED || !on()) return null;
    var c = kid(), now = Date.now(), again = function () { render(); }, nx = null; try { nx = SB_SHELL.nextStep(); if (nx && !nx.ready) nx = null; } catch (e) {}
    var L = levelOf(nx), miss = missingIdx(L);
    if (miss.length) { lazyNeed(miss.map(function (g) { return reg('index', g); }), again); return null; }
    var B = wordBand(c), items = pool(L, B).filter(function (it) { return o.kinds.indexOf(it.kind) >= 0 && (!it.play || !ANL_ROUTE.test(it.route || '') || anlOk()); });
    var top = function (it) { var e = extra(it); return it.wb && it.wb === B ? { s: ((e && e.s) || 0) + TOP, why: e && e.why } : e; };
    var list = BZ_FEED.feedFor({ items: items, band: bandOf(c), now: now, signals: signals(c, nx, L), due: dueOf(c, now), seen: rec(c).seen, extra: top,
      level: L, levelName: levelName, limit: o.n, maxPlay: o.n, maxKind: o.each || o.n, maxWhy: o.n });
    var need = []; list.forEach(function (x) { var g = (rows[x.id] || {}).g; if (g && !(window.SB_FEED_BODY && SB_FEED_BODY[x.id]) && need.indexOf(g) < 0) need.push(g); });
    if (need.length) { lazyNeed(need.map(function (g) { return reg('body', g); }), again); return null; }
    return list.map(function (x) { var it = bodyOf(x.id); return it && Object.assign({}, lapCut(it), { why: x.why, art: artFor(it) }); }).filter(Boolean);
  }
  function shown(ids) { var F = rec(), day = Math.floor(Date.now() / DAY); (ids || []).forEach(function (id) { F.seen[id] = day; });
    /* what was shown is kept a month, so the record never grows without end */
    Object.keys(F.seen).forEach(function (k) { if (day - F.seen[k] > 30) delete F.seen[k]; }); try { save(); } catch (e) {} }
  window.SB_FEED = { levelOf: levelOf, levelName: levelName, dueOf: dueOf, signals: signals, groupsFor: groupsFor, lapCut: lapCut, pool: pool, artFor: artFor,
    KIND_ART: KIND_ART, wordBand: wordBand, bandWin: bandWin, hand: hand, shown: shown, pay: pay };
})();
