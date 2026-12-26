/* trail-home.js — THE ATLAS'S ROAD, AND WHERE A CHILD STANDS ON IT (road to 4.5, P1.13 step 3 — first-load JS ≤ 400 KB).

   A boot script, a few KB. Today, Learn and family-shell's nextStep() read the child's place on the Word Atlas from here:
     SB_TRAIL_NEXT()     the frontier: {kind, title, sub, act, world, done, total, lap, allDone, go, arg, crs, actId,
                         node, stop, stops, stopsDone} — "Stop n of N" is the board's own count (trail-road.js);
     SB_TRAIL_STOPS(c)   how many stops a child has finished.
   They used to live in trail.js (~49 KB gz) and to wait for trail-data.js (~75 KB gz); both are lazy now (boot-lazy
   `atlas`). They read only the ROAD, so they run here on whichever curriculum is in hand: the whole one (SB_TRAIL)
   once it has landed, and until then SB_TRAIL_HOME — the road cut from it by tools/build-trail-home.cjs
   (trail-home-data.js, a boot script). The same answer either way; tests/trail-home.cjs holds them to it.

   THE ARITHMETIC IS ONE COPY. SB_TRAIL_FRONT(T) returns the road's helpers over a curriculum getter T — the lap, the
   walked maps, seq() (trail-road.js nodes), passedNode, the start line (startIdx), reachIn / reach / frontier — and
   trail.js builds its own from it (over the whole curriculum) instead of carrying a second copy. Change the frontier
   here, and only here.
   Uses app3 globals at call time: state, active. */
(function () {
  'use strict';
  window.SB_TRAIL_FRONT = function (T) {
    const tr = c => c.trail || (c.trail = { lap: 1, done: {}, chk: {}, seen: {}, elap: 1, edone: {}, echk: {} });
    /* Both courses live on ONE map; the active course follows the unit being worked (x-prefixed ids are the Advanced
       Rounds), set by trail.js's unit/checkpoint actions. */
    const course = () => state.trailCourse === 'exp' ? 'exp' : 'honey';
    const courseOfId = id => (String(id || '')[0] === 'x') ? 'exp' : 'honey';
    const unitsOf = tab => tab === 'exp' ? T().expedition.units : T().honey.units;
    const actsOf = tab => tab === 'exp' ? T().expedition.expeds : T().honey.acts;
    const lapOf = c => course() === 'exp' ? tr(c).elap : tr(c).lap;
    const doneMap = c => course() === 'exp' ? tr(c).edone : tr(c).done;
    const chkMap = c => course() === 'exp' ? tr(c).echk : tr(c).chk;
    const PGATE = 70;                       // practice % that opens the next stop
    /* ordered nodes for the current lap: units + checkpoint markers every 4th. The road is trail-road.js's
       (SB_TRAIL_ROAD.nodes) — the ONE count the board, Home's "Stop n of N" and My Feed's place cards all
       read (the 4.5 brief, P0.14), so no two of them can disagree about how long a region is. */
    function seq(c) { return window.SB_TRAIL_ROAD.nodes(T(), course(), lapOf(c)); }
    /* a UNIT opens the road behind it at Practice >= PGATE (or a legacy quiz pass);
       a CHECKPOINT is still its quiz — the every-4th-stop consolidation stays a quiz */
    const passedNode = (c, node) => node.kind === 'unit'
      ? (!!(doneMap(c)[node.u.id] || {})[lapOf(c)] || (((tr(c).st || {})[node.u.id + ':' + lapOf(c)] || {}).p || 0) >= PGATE)
      : !!chkMap(c)[lapOf(c) + ':' + node.id];
    /* THE START LINE (road to 4.5, P1.7 — owner, 10 Oct 2026: placement "only chooses where Continue starts").
       A child placed in onboarding carries `tr(c).start = {u, act, pick, rec, n, ok, at}`: the entry stop of
       the region they chose. It never changes the route, the stops, their order or the rule that opens them —
       a stop still opens when the one before it is walked — it moves only where the walk BEGINS, on Tier 1 of
       the Honey course. Nothing before the start line is marked walked (no evidence is invented); those stops
       stay open behind the child, and the lap still needs every stop walked (seq().every(passed) below).
         reach(c)    — the furthest open node: the first one not walked at or after the start line.
                       Every lock reads this. With no start line it IS the old frontier, so nothing changes
                       for a child who was never placed.
         frontier(c) — where Continue goes: reach, or — once the road from the start line is walked to its end
                       — the first stop still unwalked behind it.
       Guard: tests/placement-step.cjs (the route and the open rule unchanged, the earlier stops open and not
       walked, Continue at the chosen stop) and tests/placement.cjs. */
    function startIdx(c, s) {
      if (course() !== 'honey' || lapOf(c) !== 1) return 0;
      const st = tr(c).start; if (!st || !st.u) return 0;
      const i = s.findIndex(n => n.kind === 'unit' && n.u.id === st.u); return i > 0 ? i : 0;
    }
    function reachIn(c, s) { for (let i = startIdx(c, s); i < s.length; i++) if (!passedNode(c, s[i])) return i; return s.length; }
    function reach(c) { return reachIn(c, seq(c)); }
    function frontier(c) { const s = seq(c); const e = reachIn(c, s); if (e < s.length) return e;
      for (let i = 0; i < s.length; i++) if (!passedNode(c, s[i])) return i; return s.length; }
    return { tr, course, courseOfId, unitsOf, actsOf, lapOf, doneMap, chkMap, PGATE, seq, passedNode, startIdx, reachIn, reach, frontier };
  };

  const T = () => window.SB_TRAIL || window.SB_TRAIL_HOME;
  const F = window.SB_TRAIL_FRONT(T);
  const { tr, course, actsOf, lapOf, PGATE, seq, passedNode, reachIn, frontier } = F;

  /* The Home screen shows the next stop on the Atlas, so the frontier has to be
     readable from outside this file. Everything is derived here rather than
     re-implemented in app3 — the lap filter in seq() is the only truth about
     which stop comes next. Null only with no child (or no road at all): the road is in hand from first paint. */
  window.SB_TRAIL_NEXT = function () {
    try {
      const c = active(); if (!c || !T()) return null;
      const s = seq(c); if (!s.length) return null;
      const i = frontier(c), atEnd = i >= s.length;
      const node = s[atEnd ? s.length - 1 : i];
      const act = (actsOf(course()) || []).find(a => a.id === node.act) || {};
      const raw = node.kind === 'unit' ? String(node.u.title || '') : 'Checkpoint';
      const cut = raw.indexOf(' — ');
      /* where the stop sits in its OWN region, counted the way the region's board counts it
         ("Stop 3 of 13": this tier's stops AND its checkpoints) — Home quotes these */
      const inAct = s.map((n, k) => k).filter(k => s[k].act === node.act);
      /* `done` counts the stops WALKED before this one: a placed child's start line skips stops it never
         marks walked, so the index alone would report them cleared (the report card prints this number) */
      let skipped = 0; for (let k = 0; k < Math.min(i, s.length); k++) if (!passedNode(c, s[k])) skipped++;
      return {
        kind: node.kind,
        title: cut > 0 ? raw.slice(0, cut) : raw,
        sub: node.kind === 'chk' ? 'mixed quiz — no new words' : (cut > 0 ? raw.slice(cut + 3) : ''),
        act: act.title || '', world: act.world || 'meadow',
        done: Math.min(i, s.length) - skipped, total: s.length, lap: lapOf(c), allDone: atEnd,
        go: node.kind === 'unit' ? 'trailUnit' : 'trailChk',
        arg: node.kind === 'unit' ? node.u.id : (course() + '|' + node.id),
        crs: course(), actId: node.act, node: atEnd ? null : i,
        stop: inAct.indexOf(atEnd ? s.length - 1 : i) + 1, stops: inAct.length,
        stopsDone: inAct.filter(k => passedNode(c, s[k])).length,
      };
    } catch (e) { return null; }
  };
  /* STOPS FINISHED, every course and lap, counted once per stop — the evidence behind the
     Atlas medals and some avatar milestones (FIX-BEE I3/I4). A stop is finished the way the
     map itself decides it: a quiz pass on any lap, or Practice at PGATE. */
  window.SB_TRAIL_STOPS = function (c) { try { c = c || active(); const t = tr(c); const ids = new Set();
      [t.done || {}, t.edone || {}].forEach(m => Object.keys(m).forEach(id => { if (Object.keys(m[id] || {}).length) ids.add(id); }));
      Object.keys(t.st || {}).forEach(k => { if (((t.st[k] || {}).p || 0) >= PGATE) ids.add(k.split(':')[0]); });
      return ids.size; } catch (e) { return 0; } };
})();
