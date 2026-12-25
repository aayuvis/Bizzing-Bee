/* forge.js — WORD FORGE (games spec §5.1), on the Play tab in for Spell Scene.
   Promise: spell any word, even one you have never seen, by knowing its parts.

   A screen in the shell (nav 'forge', #/forge, app.openForge in app3.js), drawn into #fg-host by
   render() exactly like Daily Buzz: the game's state lives HERE, so a render that rebuilds #root
   only re-draws the same moment (mount() is idempotent). The HUD carries .sg-hud, so flash()
   paints its toast instead of rebuilding the app under a game.

   Rules live in forge-core.js (join, racks, reasons, grading — shared with the build and the
   tests); the words are forge-data.js, a CITED table the owner signs off. The card and the route
   stay shut while SB_FORGE.signedOff is false, except in tester mode (app3 testerOn: the testing unlock or the
   grown-up's Tester mode, owner 10 Oct 2026), for review.

   Levels (SB_LEVEL key 'wordForge'):
     Easy   exact parts as tiles                     — practice: no coins (tiles alone never pay)
     Medium parts + family decoys (-able/-ible…)     — 1 coin per first-forge right, paid at the
                                                       round's end only if the round reaches 50%
                                                       (a random placer lands under 5%; it earns 0)
     Hard   root fixed; prefix/suffix from decoys;   — 1 coin per word forged right first time AND
            then spell it from memory                   spelt right
     Champ  no tiles: spell it, then mark the parts  — 1 coin per word spelt and split right
   Mastery (the Codex): a root is mastered when three different words containing it are SPELT
   right (typed — Hard or Champ; picking tiles never masters) on a later day than they were first
   spelt. addCoins('mastery') fires once per root, only from that record (c.forge.codex). */
(function () {
  'use strict';
  var CORE = function () { return window.SB_FORGE_CORE; };
  var LV = ['easy', 'medium', 'hard', 'champ'], LVN = { easy: 'Easy', medium: 'Medium', hard: 'Hard', champ: 'Champ' };
  var ROUND = 8;
  var G = null;            // the round in play
  var host = null;
  var drag = null;

  function data() { return window.SB_FORGE || { rows: [], roots: [] }; }
  function kid() { try { return active(); } catch (e) { return null; } }
  function dev() { try { return !!state.devUnlock; } catch (e) { return false; } }
  function tester() { try { return window.SB_TESTER_ON ? !!SB_TESTER_ON() : dev(); } catch (e) { return false; } }
  function signed() { return !!(window.SB_FORGE && SB_FORGE.signedOff); }
  function open() { return signed() || tester(); }
  function today() { try { if (typeof mastDay === 'function') return mastDay(); } catch (e) {} var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function em(t) { return esc(t).replace(/\*([^*]+)\*/g, '<b>$1</b>'); }
  function fst(c) { c = c || kid() || {}; var f = c.forge = c.forge || {}; f.seen = f.seen || {}; f.codex = f.codex || {}; f.mastered = f.mastered || {}; f.met = f.met || {}; return f; }
  function snd(k) { try { if (typeof sfx === 'function') sfx(k); } catch (e) {} }
  /* P3.15: the forge's own sting on a right word and when the round ends (SGUI.ding / SGUI.fanfare; the plain tones when
     stings are off) — the same for every right word, never for a run */
  function ding(ok) { if (window.SGUI && SGUI.ding) SGUI.ding('forge', ok); else snd(ok ? 'correct' : 'wrong'); }
  function fanfare(good) { if (window.SGUI && SGUI.fanfare) SGUI.fanfare('forge', good); else snd(good ? 'win' : 'level'); }
  function persist() { try { if (typeof save === 'function') save(); } catch (e) {} }
  function sayW(w) { try { if (typeof say === 'function') say(w); } catch (e) {} }
  function mask(d, w) { try { return typeof maskTxt === 'function' ? maskTxt(d, w) : d; } catch (e) { return d; } }
  function reduced() { try { return document.documentElement.getAttribute('data-motion') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  /* ------------------------------------------------------------------ level */
  /* the Forge's levels are ways to build a word, not word steps: Auto reads the step the child has proven (c.dial, 1–6), else the old nine-step band, else Medium */
  function autoLevel() { var c = kid() || {}, b = c.band || 3, d = c.dial || (b <= 2 ? 1 : b <= 5 ? 2 : b <= 7 ? 4 : 6); return d <= 1 ? 'easy' : d <= 3 ? 'medium' : d <= 5 ? 'hard' : 'champ'; }
  function level() {
    var v = null;
    try { if (window.SB_LEVEL && SB_LEVEL.get) v = SB_LEVEL.get('wordForge'); } catch (e) {}
    if (v == null) v = fst().lv || 'auto';
    return LV.indexOf(v) >= 0 ? v : autoLevel();
  }
  function chip() {
    try { if (window.SB_LEVEL && SB_LEVEL.chip) return SB_LEVEL.chip('wordForge', 'Word Forge'); } catch (e) {}
    return '<button type="button" class="fg-chip" data-fg="lvl" aria-label="Level: ' + LVN[level()] + '. Tap to change">' + LVN[level()] + '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>';
  }
  function cycleLevel() { var f = fst(); var i = LV.indexOf(level()); f.lv = LV[(i + 1) % LV.length]; persist(); }
  /* the §1.7 rule: 50% or more keeps the level, under 50% drops one (floor Easy) */
  function after(pct) {
    try { if (window.SB_LEVEL && SB_LEVEL.after) return SB_LEVEL.after('wordForge', pct) || {}; } catch (e) {}
    var f = fst(), cur = (G && G.lv) || level(), out = { level: cur, dropped: false };
    if (pct < 0.5 && cur !== 'easy') { out.level = LV[LV.indexOf(cur) - 1]; out.dropped = true; f.lv = out.level; }
    f.hist = (f.hist || []).concat([Math.round(pct * 100)]).slice(-6); persist();
    return out;
  }

  /* ------------------------------------------------------------------ words */
  function rowsFor(lv) {
    var rows = data().rows || [];
    if (lv === 'medium') { var r3 = rows.filter(function (r) { return r.parts.length >= 3 || Object.keys(r.confusable || {}).length; }); if (r3.length >= ROUND) rows = r3; }
    if (lv === 'hard') { var rh = rows.filter(function (r) { return r.kinds.some(function (k) { return k !== 'root'; }); }); if (rh.length >= ROUND) rows = rh; }
    return rows;
  }
  /* The contract door (nextWords purpose 'forge') when g-found's picker is here; otherwise the
     least-seen rows, ordered by a seed of the day and the child — never Math.random. */
  function pick(lv) {
    var rows = rowsFor(lv), by = {}; rows.forEach(function (r) { by[r.w] = r; });
    var out = [];
    try { if (typeof window.nextWords === 'function') (window.nextWords(kid(), ROUND, { purpose: 'forge' }) || []).forEach(function (rec) { var r = rec && by[rec.w]; if (r && out.indexOf(r) < 0) out.push(r); }); } catch (e) {}
    if (out.length < ROUND) {
      var f = fst(), C = CORE(), seed = C.hash((kid() && kid().name || '') + '|' + today() + '|' + (f.rounds || 0));
      var rest = rows.filter(function (r) { return out.indexOf(r) < 0; })
        .map(function (r) { return { r: r, n: f.seen[r.w] || 0, h: C.hash(r.w + seed) }; })
        .sort(function (a, b) { return a.n - b.n || a.h - b.h; });
      for (var i = 0; out.length < ROUND && i < rest.length; i++) out.push(rest[i].r);
    }
    return out;
  }

  /* ------------------------------------------------------------------ round */
  function start(lv) {
    var C = CORE(); if (!C) return;
    lv = lv || level();
    var f = fst();
    G = { lv: lv, words: pick(lv), i: 0, log: [], right: 0, owed: 0, paid: 0, phase: 'howto', seed: (f.rounds || 0) + 1, heat: 0 };
    G.bonus = 0;
    if (!G.words.length) { G.phase = 'empty'; }
    draw();
  }
  function begin() { if (!G) start(); G.phase = 'forge'; setWord(0); }
  function cur() { return G && G.words[G.i]; }
  function setWord(i) {
    var C = CORE(); G.i = i; var r = cur();
    G.tries = 0; G.hinted = false; G.typed = ''; G.cuts = {}; G.msg = null; G.fx = null; G.typeTries = 0;
    G.slots = r.parts.map(function () { return null; });
    G.rack = C.rack(r, G.lv, data().rows, G.seed).map(function (t, k) { return Object.assign({ id: k, used: false }, t); });
    if (G.lv === 'hard') r.parts.forEach(function (p, k) { if (r.kinds[k] === 'root') G.slots[k] = { s: p, m: r.partMeanings[k], k: 'root', fixed: true }; });
    G.phase = G.lv === 'champ' ? 'type' : 'forge';
    var f = fst(); f.seen[r.w] = (f.seen[r.w] || 0) + 1;
    draw();
    setTimeout(function () { if (G && cur() === r) sayW(r.w); }, 280);
  }
  function nextEmpty() { for (var k = 0; k < G.slots.length; k++) if (!G.slots[k]) return k; return -1; }
  function place(tileId, slot) {
    if (!G || G.phase !== 'forge') return;
    var t = G.rack.find(function (x) { return x.id === tileId; }); if (!t || t.used) return;
    if (slot == null || slot < 0 || G.slots[slot]) slot = nextEmpty();
    if (slot < 0) return;
    if (G.slots[slot] && G.slots[slot].fixed) return;
    t.used = true; G.slots[slot] = { s: t.s, m: t.m, k: t.k, tile: t.id }; G.msg = null; snd('tick'); draw();
  }
  function unplace(slot) {
    if (!G || G.phase !== 'forge') return;
    var s = G.slots[slot]; if (!s || s.fixed) return;
    var t = G.rack.find(function (x) { return x.id === s.tile; }); if (t) t.used = false;
    G.slots[slot] = null; draw();
  }
  function undo() { if (!G || G.phase !== 'forge') return; for (var k = G.slots.length - 1; k >= 0; k--) if (G.slots[k] && !G.slots[k].fixed) { unplace(k); return; } }

  function forge() {
    if (!G || G.phase !== 'forge') return;
    var r = cur(), C = CORE();
    if (nextEmpty() >= 0) { G.msg = { kind: 'info', text: 'Fill every slot first: this word has ' + r.parts.length + ' parts.' }; draw(); return; }
    G.tries++;
    var res = C.grade(r, G.slots);
    if (res.ok) {
      G.firstForge = G.tries === 1 && !G.hinted;
      G.phase = 'fused'; G.fx = 'fuse'; ding(true); draw();
      setTimeout(function () { if (!G || cur() !== r || G.phase !== 'fused') return;
        if (G.lv === 'hard') { G.phase = 'type'; G.fx = null; G.typed = ''; draw(); focusType(); return; }
        resolve(G.firstForge, true);
      }, reduced() ? 900 : 1700);
      return;
    }
    /* wrong: each misplaced part cracks back to the rack, with the reason for THAT error */
    snd('wrong');
    G.cracked = res.wrong.map(function (x) { return x.slot; });
    G.msg = { kind: 'bad', list: res.wrong.map(function (x) { return x.reason; }) };
    res.wrong.forEach(function (x) { var s = G.slots[x.slot]; if (s && !s.fixed) { var t = G.rack.find(function (q) { return q.id === s.tile; }); if (t) t.used = false; G.slots[x.slot] = null; } });
    if (G.tries >= 2) { missCard(res.wrong.map(function (x) { return x.reason; }).join(' ')); return; }
    draw();
    setTimeout(function () { if (G) { G.cracked = null; draw(); } }, 700);
  }

  function hint() {
    if (!G) return; var r = cur();
    G.hinted = true;
    if (G.phase === 'forge') {
      var k = nextEmpty(); if (k < 0) { for (k = 0; k < r.parts.length && G.slots[k] && G.slots[k].s === r.parts[k]; k++); if (k >= r.parts.length) return; unplace(k); }
      var t = G.rack.find(function (x) { return !x.used && x.s === r.parts[k]; });
      if (t) { t.used = true; G.slots[k] = { s: t.s, m: t.m, k: t.k, tile: t.id, hint: true }; }
      G.msg = { kind: 'info', text: 'Slot ' + (k + 1) + ' is *' + r.parts[k] + '* — "' + r.partMeanings[k] + '".' };
    } else if (G.phase === 'type' || G.phase === 'mark') {
      /* never the spelling: the shape of the word and what its parts mean */
      G.msg = { kind: 'info', text: r.parts.length + ' parts: ' + r.partMeanings.map(function (m) { return '"' + m + '"'; }).join(' + ') + (r.origin ? ' — from ' + r.origin : '') + '.' };
    }
    draw();
  }

  function typeKey(ch) { if (!G || G.phase !== 'type') return; if (!/^[a-z]$/i.test(ch)) return; G.typed = (G.typed + ch.toLowerCase()).slice(0, 24); drawType(); }
  function typeBack() { if (!G || G.phase !== 'type') return; G.typed = G.typed.slice(0, -1); drawType(); }
  function typeEnter() {
    if (!G || G.phase !== 'type') return;
    var r = cur(), t = (G.typed || '').trim().toLowerCase(); if (!t) return;
    if (t === r.w) {
      record(r);
      if (G.lv === 'champ') { G.phase = 'mark'; G.cuts = {}; G.caret = 1; G.msg = { kind: 'info', text: 'Right! Now mark where the parts join: tap between the letters, or use the arrow keys and Space.' }; ding(true); draw(); return; }
      resolve(G.firstForge, true);
      return;
    }
    snd('wrong');
    missCard(typeNote(r, t), t);
  }
  /* the note for a typed miss: name the part the child's letters broke, with its meaning */
  function typeNote(r, t) {
    var C = CORE(), b = [0].concat(C.boundaries(r)).concat([r.w.length]);
    for (var k = 0; k < r.parts.length; k++) {
      var seg = r.w.slice(b[k], b[k + 1]);
      if (t.indexOf(seg) < 0) return 'The part *' + seg + '* ("' + r.partMeanings[k] + '") is where it slipped — ' + C.order(r) + '.';
    }
    return 'Built from ' + C.order(r) + '.';
  }
  function toggleCut(i) { if (!G || G.phase !== 'mark') return; if (G.cuts[i]) delete G.cuts[i]; else G.cuts[i] = 1; G.caret = i; draw(); }
  function checkCuts() {
    if (!G || G.phase !== 'mark') return;
    var r = cur(), want = CORE().boundaries(r);
    var got = Object.keys(G.cuts).map(Number).sort(function (a, b) { return a - b; });
    var ok = want.length === got.length && want.every(function (x, k) { return x === got[k]; });
    if (ok) { resolve(true, true); return; }
    G.phase = 'markwrong'; G.msg = { kind: 'bad', text: 'The parts are ' + CORE().order(r) + ' — ' + r.partMeanings.join(' + ') + '.' };
    snd('wrong'); draw();
  }

  /* a word is RESOLVED once: right on the first forge (and, from Hard up, spelt right) or not */
  function resolve(firstRight, spelt) {
    var r = cur(); if (!r || G.done === G.i) return; G.done = G.i;
    var ok = !!firstRight;
    G.log.push({ w: r.w, ok: ok });
    if (ok) {
      G.right++;
      if (CORE().payNow(G.lv)) { try { if (typeof payG === 'function') G.paid += payG(G) || 0; } catch (e) {} }
    }
    var f = fst(); r.roots.forEach(function (id) { f.met[id] = (f.met[id] || 0) + 1; });
    G.heat = G.right / Math.max(1, G.words.length);
    G.phase = 'done'; G.fx = ok ? 'fuse' : null; draw();
    persist();
  }
  function next() {
    if (!G) return;
    if (G.i + 1 < G.words.length) { setWord(G.i + 1); return; }
    finish();
  }
  function finish() {
    var pct = G.words.length ? G.right / G.words.length : 0;
    var f = fst(); f.rounds = (f.rounds || 0) + 1;
    var owed = CORE().roundPay(G.lv, G.right, G.words.length);
    for (var k = 0; k < owed; k++) { try { if (typeof payG === 'function') G.paid += payG(G) || 0; } catch (e) {} }
    G.after = after(pct);
    G.phase = 'result'; G.doneAt = Date.now(); persist(); fanfare(pct >= 0.5); draw();
  }

  /* ------------------------------------------------------------------ the Codex (mastery) */
  function record(r) {
    var f = fst(), d = today();
    r.roots.forEach(function (id) {
      var R = f.codex[id] = f.codex[id] || {}, e = R[r.w] = R[r.w] || {};
      if (!e.f) e.f = d; else if (d > e.f && !e.l) e.l = d;
      var later = Object.keys(R).filter(function (w) { return R[w].l; }).length;
      if (later >= 3 && !f.mastered[id]) {
        f.mastered[id] = d;
        try { if (typeof addCoins === 'function') addCoins('mastery'); } catch (e2) {}
        G.newMastery = (G.newMastery || []).concat([id]);
      }
    });
    persist();
  }
  function codexHTML() {
    var f = fst(), roots = data().roots || [];
    var shelf = function (lang) {
      return '<div class="fg-shelf"><div class="fg-shelf-h">' + lang + ' roots</div><div class="fg-plaques">' + roots.filter(function (r) { return r.lang === lang; }).map(function (r) {
        var R = f.codex[r.id] || {}, later = Object.keys(R).filter(function (w) { return R[w].l; }).length, m = f.mastered[r.id], met = f.met[r.id];
        return '<div class="fg-plaque' + (m ? ' gold' : met ? ' met' : '') + '" title="' + esc(r.forms.join(' / ') + ' — ' + r.meanFull) + '"><b>' + esc(r.id) + '</b><span>' + esc(r.mean) + '</span><i>' + (m ? 'mastered' : later ? later + ' right' : '') + '</i></div>';
      }).join('') + '</div></div>';
    };
    return '<div class="fg-codex" role="region" aria-label="The Codex">' +
      '<p class="fg-codex-sub">A root is mastered when you spell three different words with it right on a later day. Spelling counts from Hard and Champ.</p>' +
      shelf('Latin') + shelf('Greek') + '</div>';
  }

  /* ------------------------------------------------------------------ the miss card */
  function missCard(note, typed) {
    var r = cur(); G.phase = 'miss';
    var attempt = typed != null ? typed : G.slots.map(function (s) { return s ? s.s : '_'; }).join('');
    G.missNote = note; G.missTyped = attempt;
    var cont = function () { if (!G || G.phase !== 'miss') return; G.phase = 'forge'; resolve(false, false); next(); };
    draw();
    sayW(r.w);
    var h = host && host.querySelector('.fg-play');
    try {
      if (window.SGUI && typeof SGUI.miss === 'function' && h) { G.sguiMiss = true; SGUI.miss(h, r.w, attempt, { onContinue: cont, note: note.replace(/\*/g, ''), stays: true });   /* Forge redraws its stage around the card */ return; }
    } catch (e) {}
    G.sguiMiss = false; G.missCont = cont; draw();
  }

  /* ------------------------------------------------------------------ drawing */
  function plate() { try { if (window.SB_PLATE) return SB_PLATE('forge'); } catch (e) {} return 'app-art/stage/forge-' + (/dusk/.test(document.documentElement.getAttribute('data-mode') || '') ? 'night' : 'day') + '.webp'; }
  /* THE LOOK (24 Dec 2026, saga2.css "THE LOOK"): the way out · the name and the round as blocks · how many forged */
  var X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  function inPlay() { return !!G && G.phase !== 'howto' && G.phase !== 'result' && G.phase !== 'codex' && G.phase !== 'empty'; }
  function hudHTML() {
    var play = inPlay(), end = G && G.phase === 'result';
    return { left: '<button type="button" class="sg-exit fg-back" data-fg="back" aria-label="Close Word Forge">' + X + '</button>',
      center: '<div class="sg-mid"><h1 class="sg-st-title">' + (G && G.phase === 'codex' ? 'The Codex' : 'Word Forge') + '</h1>' + (play ? SGUI.prog(G.i, G.words.length) : end ? '' : chip()) + '</div>',
      right: play ? '<span class="sg-st-n fg-heat">' + G.right + '</span><span class="sg-st-t">forged</span>' : end ? '<span class="sg-st-n fg-heat">' + LVN[G.lv] + '</span>' : '' };
  }
  function meaningHTML() {
    var r = cur(); if (!r || !inPlay()) return '';
    return '<div class="fg-mean"><p class="fg-mean-t" data-live-prompt>' + esc(mask(r.d, r.w)) + '</p>' + (r.origin ? '<span class="fg-org">from ' + esc(r.origin) + '</span>' : '') + '</div>';
  }
  function ember(cls) { return '<div class="' + (cls || 'sg-pal fg-pal') + '" aria-hidden="true">' + SGUI.hero('forge') + '</div>'; }
  function tileHTML(t, k) {
    return '<button type="button" class="fg-tile ' + t.k + (t.used ? ' used' : '') + '" data-fg="tile" data-id="' + t.id + '" ' + (t.used ? 'disabled aria-hidden="true"' : '') + ' aria-label="' + esc(t.s + ', ' + t.m) + ' (key ' + (k + 1) + ')"><span class="fg-key">' + (k + 1) + '</span><b>' + esc(t.s) + '</b><span class="fg-tm">' + esc(t.m) + '</span></button>';
  }
  function slotHTML(s, k, r) {
    var cr = G.cracked && G.cracked.indexOf(k) >= 0;
    return '<button type="button" class="fg-slot ' + (s ? 'full ' + s.k : 'empty') + (s && s.fixed ? ' fixed' : '') + (cr ? ' crack' : '') + '" data-fg="slot" data-slot="' + k + '" aria-label="Slot ' + (k + 1) + (s ? ': ' + esc(s.s) : ', empty') + '">' +
      (s ? '<b>' + esc(s.s) + '</b><span class="fg-tm">' + esc(s.m) + '</span>' : '<span class="fg-slot-n">' + (r.kinds[k] === 'pre' ? 'front' : r.kinds[k] === 'suf' ? 'end' : 'root') + '</span>') + '</button>';
  }
  function anvilHTML() {
    var r = cur(), C = CORE(); if (!r) return '';
    var fused = G.phase === 'fused' || (G.phase === 'done' && G.log[G.log.length - 1] && G.log[G.log.length - 1].ok);
    var showWord = fused && G.lv !== 'hard' || (G.phase === 'done');
    var j = C.join(r.parts, r.kinds);
    var slots = G.phase === 'type' || G.phase === 'mark' || G.phase === 'markwrong' ? '' : '<div class="fg-slots n' + r.parts.length + (fused ? ' fused' : '') + '">' + G.slots.map(function (s, k) { return slotHTML(G.phase === 'done' ? { s: r.parts[k], m: r.partMeanings[k], k: r.kinds[k] } : s, k, r); }).join('') + '</div>';
    var beat = (fused || G.phase === 'done') ? '<div class="fg-fuse" data-live-prompt>' +
      (showWord ? '<div class="fg-word">' + esc(r.w) + '</div>' : '') +
      '<div class="fg-combine">' + esc(r.partMeanings.join(' + ')) + (showWord ? ' = <b>' + esc(r.w) + '</b>' : '') + '</div>' +
      (j.changes.length ? '<div class="fg-change">' + j.changes.map(function (c) { return esc(C.changeNote(c)); }).join(' · ') + '</div>' : '') + '</div>' : '';
    return '<div class="fg-anvil-wrap' + (G.fx === 'fuse' && !reduced() ? ' sparks' : '') + '">' + slots + beat + (G.msg && G.phase === 'forge' ? msgHTML() : '') + '</div>';
  }
  function typeHTML() {
    var r = cur(); var coarse = false; try { coarse = matchMedia('(pointer:coarse)').matches; } catch (e) {}
    return '<div class="fg-typebox"><label class="fg-typel" for="fg-type">' + (G.lv === 'hard' ? 'Now spell it from memory' : 'Spell the word you hear') + '</label>' +
      '<input id="fg-type" class="fg-type" data-fkey="fgtype" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="' + (coarse && window.SGUI && SGUI.keys ? 'none' : 'text') + '" value="' + esc(G.typed) + '" aria-label="Type the word">' +
      '<div class="fg-keys-host"></div></div>';
  }
  function markHTML() {
    var r = cur(), w = r.w, out = '';
    for (var i = 0; i < w.length; i++) {
      out += '<span class="fg-ml">' + esc(w[i]) + '</span>';
      if (i < w.length - 1) out += '<button type="button" class="fg-gap' + (G.cuts[i + 1] ? ' on' : '') + (G.caret === i + 1 ? ' caret' : '') + '" data-fg="cut" data-i="' + (i + 1) + '" aria-label="Split after letter ' + (i + 1) + (G.cuts[i + 1] ? ', marked' : '') + '"></button>';
    }
    var right = G.phase === 'markwrong' ? '<div class="fg-markright">' + CORE().order(r) + '</div>' : '';
    return '<div class="fg-mark" role="group" aria-label="Mark the parts">' + out + '</div>' + right;
  }
  function msgHTML() {
    if (!G || !G.msg) return '<div class="fg-msg"></div>';
    var m = G.msg;
    return '<div class="fg-msg ' + m.kind + '" data-live-prompt>' + (m.list ? m.list.map(function (t) { return '<div class="fg-why">' + em(t) + '</div>'; }).join('') : em(m.text)) + '</div>';
  }
  function playHTML() {
    if (!G || G.phase === 'empty') return '<div class="fg-door"><div class="sg-big">The forge is cold</div><p class="sg-lead">No words are ready for this level yet.</p>' + ember('sg-herobox') + '</div>';
    if (G.phase === 'codex') return codexHTML();
    if (G.phase === 'howto') {
      return '<div class="fg-door fg-howto"><div class="sg-big">Build it from its parts</div><p class="sg-lead">Know the parts and you can spell a word you have never seen.</p>' + ember('sg-herobox') +
        '<ol class="sg-panel fg-steps"><li><b class="sg-ans-k">1</b><span>Hear the word and read what it means.</span></li><li><b class="sg-ans-k">2</b><span>Tap or drag its parts into place, or press 1 to 9.</span></li><li><b class="sg-ans-k">3</b><span>Forge it. A wrong part cracks off and says why.</span></li></ol>' +
        '<p class="fg-note">' + (G.lv === 'easy' ? 'Easy is practice: the parts are all yours to place. Coins start at Medium.' : G.lv === 'medium' ? 'Medium mixes in look-alike parts. Forge most words first time to earn the round\'s coins.' : G.lv === 'hard' ? 'Hard: the root is in place. Choose the front and end, then spell the word from memory.' : 'Champ: no parts to pick. Spell the word, then mark where its parts join.') + '</p></div>';
    }
    if (G.phase === 'result') {
      var pct = G.words.length ? G.right / G.words.length : 0, good = pct >= 0.5, coins = Math.max(0, G.paid | 0);
      var title = good ? 'Well forged' : 'Keep the fire going', of = G.right + ' of ' + G.words.length + ' forged first time';
      var sub = G.after && G.after.dropped ? 'Let\'s warm up on ' + LVN[G.after.level] + '. You can move back up any time.' : G.lv === 'easy' ? 'Easy is practice. Coins start at Medium.' : G.lv === 'medium' && !good ? 'Forge half the words first time to earn the round\'s coins.' : '';
      var mast = (G.newMastery || []).length ? '<p class="fg-mastery">Root mastered: ' + G.newMastery.map(esc).join(', ') + '</p>' : '';
      return '<div class="fg-result sg-endcard' + (G.doneAt && Date.now() - G.doneAt < 900 ? ' sg-fx-done' : '') + '" data-live-prompt="' + esc(title + '. ' + of + '.') + '"><div class="fg-rh">' + title + '</div>' +
        '<div class="sg-score" role="img" aria-label="' + esc(of) + '"><b>' + G.right + '</b><span>of ' + G.words.length + '<br>forged</span></div><div class="sg-pal fg-cup" aria-hidden="true">' + SGUI.hero(good ? 'trophy' : 'forge') + '</div>' +
        '<div class="sg-panel fg-log">' + (coins ? '<div class="sg-pay">+' + coins + ' coin' + (coins === 1 ? '' : 's') + '</div>' : '') + (sub ? '<p class="fg-sub">' + sub + '</p>' : '') + mast +
        '<div class="fg-chips">' + G.log.map(function (x) { return '<button type="button" class="fg-chipw' + (x.ok ? '' : ' no') + '" data-say="' + esc(x.w) + '" aria-label="' + esc(x.w) + (x.ok ? ', forged first time' : ', look again') + '. Hear it">' + esc(x.w) + '</button>'; }).join('') + '</div></div></div>';
    }
    var r = cur();
    var body = '';
    if (G.phase === 'type') body = anvilHTML() + typeHTML();
    else if (G.phase === 'mark' || G.phase === 'markwrong') body = markHTML();
    else body = anvilHTML();
    var rack = (G.phase === 'forge' || G.phase === 'fused') && G.lv !== 'champ' ? '<div class="fg-rack" role="group" aria-label="Parts">' + G.rack.map(tileHTML).join('') + '</div>' : '';
    var miss = G.phase === 'miss' && !G.sguiMiss ? '<div class="fg-miss sb-miss sg-panel" role="dialog" aria-label="Not quite"><div class="fg-h">It is <b>' + esc(r.w) + '</b></div>' +
      '<div class="fg-miss-cmp"><span>You made</span><b>' + esc(G.missTyped) + '</b></div>' +
      '<div class="fg-miss-parts">' + r.parts.map(function (p, k) { return '<span class="fg-mp ' + r.kinds[k] + '"><b>' + esc(p) + '</b><i>' + esc(r.partMeanings[k]) + '</i></span>'; }).join('<em>+</em>') + '</div>' +
      '<div class="fg-why">' + em(G.missNote || '') + '</div><div class="fg-row"><button type="button" class="sg-btn fg-btn go" data-fg="cont">Continue</button></div></div>' : '';
    var inAnvil = G.phase === 'forge' && G.msg;
    /* P3.12: what to do now goes to the one live region (#sb-live) with the count — never the word; the meaning line
       beside it is masked and says itself (data-live-prompt) */
    var task = G.phase === 'type' ? (G.lv === 'hard' ? 'Now spell it from memory.' : 'Spell the word you hear.')
      : G.phase === 'mark' ? 'Mark where the parts join, then check the parts.'
      : G.phase === 'forge' ? (G.lv === 'champ' ? 'Spell the word you hear.' : G.lv === 'hard' ? 'The root is on the anvil. Choose the front and the end, then Forge.' : 'Listen, then build the word from its parts: drag them onto the anvil, or press their numbers, then Forge.') : '';
    return '<div class="fg-count"' + (task ? ' data-live-prompt="' + esc('Word ' + (G.i + 1) + ' of ' + G.words.length + '. ' + task) + '"' : '') + '>Word ' + (G.i + 1) + ' of ' + G.words.length + ' · ' + LVN[G.lv] + '</div>' + meaningHTML() + body + (inAnvil ? '' : msgHTML()) + ember() + rack + miss;
  }
  function controlsHTML() {
    var p = G && G.phase;
    var b = function (act, label, go, dis) { return '<button type="button" class="sg-btn' + (go ? ' go' : ' alt') + ' fg-btn" data-fg="' + act + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>'; };
    if (p === 'howto') return '<div class="fg-ctl stack">' + b('begin', 'Start', true) + b('codex', 'Roots you know', false) + '</div>';
    if (p === 'codex') return '<div class="fg-ctl stack">' + b('codexClose', 'Back to the forge', true) + '</div>';
    if (p === 'result') return '<div class="fg-ctl stack"><button type="button" id="sg-again" class="sg-btn fg-btn go">Play again</button><div class="fg-alts">' + b('codex', 'Roots you know', false) + '<button type="button" id="sg-cont" class="sg-btn alt fg-btn">Done</button></div></div>';
    if (!G || p === 'empty') return '<div class="fg-ctl"></div>';
    var main = p === 'done' || p === 'markwrong' ? b('next', G.i + 1 < G.words.length ? 'Next word' : 'Finish', true)
      : p === 'type' ? b('typeOk', 'Check', true) : p === 'mark' ? b('checkCuts', 'Check parts', true) : b('forge', 'Forge', true, p !== 'forge');
    return '<div class="fg-ctl"><button type="button" class="fg-round" data-fg="hear" aria-label="Hear it again">' + ICO.hear + '</button>' +
      '<button type="button" class="fg-round" data-fg="hint" aria-label="Hint"' + (p === 'forge' || p === 'type' || p === 'mark' ? '' : ' disabled') + '>' + ICO.hint + '</button>' + main + '</div>';
  }
  var ICO = { hear: (typeof iconSVG === 'function' ? iconSVG('volume', 24) : X), hint: (typeof iconSVG === 'function' ? iconSVG('bulb', 24) : X) };
  function stageHTML() {
    /* the kit is in this door's group; until it has run, the hive loader (mount draws again when it lands) */
    if (!window.SGUI || typeof SGUI.stage !== 'function') { try { SB_LAZY.need('arcade', function () { if (host && document.body.contains(host)) draw(); }); } catch (e) {} return typeof hiveLoader === 'function' ? hiveLoader('lighting the forge…') : ''; }
    var well = G && (G.phase === 'fused' || (G.phase === 'done' && (G.log[G.log.length - 1] || {}).ok));
    return '<div class="fg-stage-wrap fg-on-sgui">' + SGUI.stage({ plate: plate(), name: 'forge', cls: 'fg-kit' + (well ? ' is-right' : '') + (G && G.phase === 'result' ? ' sg-end' : ''), region: false, hud: hudHTML(), play: '<div class="fg-play">' + playHTML() + '</div>', controls: controlsHTML() }) + '</div>';
  }

  function size() {
    if (!host) return;
    try {
      var root = document.getElementById('root'), z = parseFloat(getComputedStyle(root).zoom) || 1;
      var top = host.getBoundingClientRect().top + (window.scrollY || 0);
      var bar = document.querySelector('nav.sb-tabbar'), bh = 0;
      if (bar && getComputedStyle(bar).display !== 'none') bh = bar.getBoundingClientRect().height;
      var h = Math.max(420, (window.innerHeight - top - bh) / z);
      host.style.height = Math.floor(h) + 'px';
    } catch (e) {}
  }
  function draw() {
    if (!host || !document.body.contains(host)) { host = document.getElementById('fg-host'); if (!host) return; }
    if (!G) start();
    var active = document.activeElement, wasType = active && active.id === 'fg-type';
    host.innerHTML = stageHTML();
    /* the kit only refits a stage when #root's children change; this one is drawn inside its own host, so fit it
       between the shell bar and the tab bar now, or on a phone it runs under the tab bar until something re-renders */
    try { if (window.SGUI && typeof SGUI.stageFit === 'function') SGUI.stageFit(); } catch (e) {}
    if (window.SGUI && SGUI.bind) try { SGUI.bind(host); } catch (e) {}
    var ag = host.querySelector('#sg-again'), cn = host.querySelector('#sg-cont');
    if (ag) ag.onclick = function () { start(G.after && G.after.level); };
    if (cn) cn.onclick = function () { leave(); };
    var inp = host.querySelector('#fg-type');
    if (inp) {
      inp.oninput = function () { G.typed = inp.value.toLowerCase().replace(/[^a-z]/g, ''); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); G.typed = inp.value.toLowerCase().replace(/[^a-z]/g, ''); typeEnter(); } };
      var kh = host.querySelector('.fg-keys-host'), coarse = false; try { coarse = matchMedia('(pointer:coarse)').matches; } catch (e) {}
      if (coarse && kh && window.SGUI && SGUI.keys) { try { if (G.keys) G.keys.destroy(); G.keys = SGUI.keys(kh, { onKey: typeKey, onBack: typeBack, onEnter: typeEnter }); } catch (e) {} }
      if (wasType || G.phase === 'type') focusType();
    }
    size();
    /* P3.12: the forge draws into its own host between renders, so it hands its prompt to the one live region itself */
    try { if (window.SB_LIVE && SB_LIVE.scan) SB_LIVE.scan(host); } catch (e) {}
  }
  function drawType() { var inp = host && host.querySelector('#fg-type'); if (inp) inp.value = G.typed; else draw(); }
  function focusType() { setTimeout(function () { var i = host && host.querySelector('#fg-type'); if (i) { try { i.focus({ preventScroll: true }); var n = i.value.length; i.setSelectionRange(n, n); } catch (e) {} } }, 30); }

  function leave() { G = null; try { app.openGames(); } catch (e) {} }

  /* ------------------------------------------------------------------ input */
  function onClick(e) {
    var b = e.target.closest && e.target.closest('[data-fg]'); if (!b || !host || !host.contains(b)) return;
    var a = b.getAttribute('data-fg');
    e.preventDefault(); e.stopPropagation();
    if (a === 'tile') { if (drag && drag.moved) return; place(+b.getAttribute('data-id')); }
    else if (a === 'slot') unplace(+b.getAttribute('data-slot'));
    else if (a === 'forge') forge();
    else if (a === 'hint') hint();
    else if (a === 'hear') { var r = cur(); if (r) sayW(r.w); }
    else if (a === 'begin') begin();
    else if (a === 'next') next();
    else if (a === 'cont') { if (G && G.missCont) G.missCont(); }
    else if (a === 'typeOk') { var i = host.querySelector('#fg-type'); if (i) G.typed = i.value.toLowerCase().replace(/[^a-z]/g, ''); typeEnter(); }
    else if (a === 'cut') toggleCut(+b.getAttribute('data-i'));
    else if (a === 'checkCuts') checkCuts();
    else if (a === 'codex') { G.prev = G.phase; G.phase = 'codex'; draw(); }
    else if (a === 'codexClose') { G.phase = G.prev || 'howto'; draw(); }
    else if (a === 'lvl') { cycleLevel(); start(); }
    else if (a === 'back') leave();
  }
  function onKey(e) {
    if (!host || !document.body.contains(host) || !G) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('[data-pin-dlg],.sb-modal-open')) return;
    var k = e.key, p = G.phase, handled = true;
    if (p === 'type') {
      if (e.target && e.target.id === 'fg-type') return;   // the input handles its own letters and Enter
      if (/^[a-z]$/i.test(k)) typeKey(k); else if (k === 'Backspace') typeBack(); else if (k === 'Enter') typeEnter(); else handled = false;
    } else if (p === 'forge') {
      if (/^[1-9]$/.test(k)) { var t = G.rack.filter(function () { return true; })[+k - 1]; if (t) place(t.id); }
      else if (k === 'Enter') forge(); else if (k === 'Backspace') undo(); else if (k === 'h' || k === 'H') hint(); else if (k === 'r' || k === 'R' || k === ' ') { var r = cur(); if (r) sayW(r.w); } else handled = false;
    } else if (p === 'mark') {
      var w = cur().w.length;
      if (k === 'ArrowRight') { G.caret = Math.min(w - 1, (G.caret || 1) + 1); draw(); } else if (k === 'ArrowLeft') { G.caret = Math.max(1, (G.caret || 1) - 1); draw(); }
      else if (k === ' ') toggleCut(G.caret || 1); else if (k === 'Enter') checkCuts(); else handled = false;
    } else if (p === 'done' || p === 'markwrong') { if (k === 'Enter' || k === ' ') next(); else handled = false; }
    else if (p === 'miss') { if (k === 'Enter' || k === ' ') { if (G.missCont) G.missCont(); else handled = false; } else handled = false; }
    else if (p === 'howto') { if (k === 'Enter') begin(); else handled = false; }
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }
  /* drag a tile to a slot (mouse, pen or finger); a tap without movement places it in the next slot */
  function onDown(e) {
    var t = e.target.closest && e.target.closest('.fg-tile'); if (!t || !host || !host.contains(t) || t.disabled) return;
    drag = { id: +t.getAttribute('data-id'), x: e.clientX, y: e.clientY, moved: false, el: null, src: t };
    try { t.setPointerCapture(e.pointerId); } catch (x) {}
  }
  function onMove(e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
    if (!drag.el) { drag.moved = true; drag.el = drag.src.cloneNode(true); drag.el.classList.add('fg-ghost'); document.body.appendChild(drag.el); drag.src.classList.add('lift'); }
    drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
    var over = slotAt(e.clientX, e.clientY); host.querySelectorAll('.fg-slot').forEach(function (s) { s.classList.toggle('over', s === over); });
  }
  function onUp(e) {
    if (!drag) return; var d = drag; drag = null;
    if (d.el) { d.el.remove(); var s = slotAt(e.clientX, e.clientY); if (s) place(d.id, +s.getAttribute('data-slot')); else draw(); drag = { moved: true }; setTimeout(function () { if (drag && drag.moved && !drag.id) drag = null; }, 0); }
  }
  function slotAt(x, y) { var els = host ? host.querySelectorAll('.fg-slot.empty') : []; for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8) return els[i]; } return null; }

  var wired = false;
  function wire() {
    if (wired) return; wired = true;
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointermove', onMove, true);
    document.addEventListener('pointerup', onUp, true);
    document.addEventListener('pointercancel', function () { if (drag && drag.el) drag.el.remove(); drag = null; }, true);
    window.addEventListener('resize', size);
  }

  /* render() calls this after every rebuild of #root while nav is 'forge' */
  function mount(h) {
    host = h; wire(); css();
    if (!open()) { h.innerHTML = '<div class="fg-card"><div class="fg-h">Word Forge is being checked</div><p>Its word table is waiting for a grown-up to sign it off.</p></div>'; return; }
    if (!G || (G.phase === 'howto' && G.lv !== level())) start();
    draw();
  }

  /* ------------------------------------------------------------------ style (tokens only) */
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style'); s.id = 'fg-css';
    s.textContent = [
      '#fg-host{position:relative;overflow:hidden}',
      '.sb-forge-on .sb-content{padding-bottom:0!important;padding-top:8px!important}',
      '.sb-forge-on #root div[style*="min-height:100dvh"]{min-height:0!important}',
      '.fg-on-sgui{position:absolute;inset:0}',
      '.fg-kit p{margin:0}',
      '.fg-kit .fg-play{position:relative;width:min(100%,760px);height:100%;min-height:0;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:14px;overflow:hidden;padding:4px 2px 6px;box-sizing:border-box}',
      '.fg-count{align-self:flex-start;font:800 15px/1.2 var(--sans);color:var(--gi);opacity:.82}',
      '.fg-mean{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:8px}',
      '.fg-mean-t{font:900 clamp(24px,6.4cqw,38px)/1.08 var(--display);letter-spacing:-.035em;color:var(--gi);text-wrap:balance}',
      '.fg-org{padding:5px 12px;border-radius:12px;background:var(--soft);font:800 14px/1.1 var(--sans);color:var(--gi)}',
      '.fg-anvil-wrap{position:relative;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}',
      '.fg-slots{display:flex;gap:8px;width:100%;transition:gap .5s}.fg-slots.fused{gap:0}',
      '.fg-slot{flex:1;min-width:0;min-height:88px;padding:8px 6px;border:0;border-radius:22px;background:var(--soft);color:var(--gi);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:inherit;cursor:pointer;transition:border-radius .5s,transform .2s}',
      '.fg-slot.full{background:var(--sg-grain),var(--k1);color:#14161A;box-shadow:0 5px 0 var(--edge)}',
      '.fg-slot b,.fg-tile b{font:900 clamp(21px,5.4cqw,32px)/1 var(--sans);letter-spacing:-.02em}',
      '.fg-tm{font:700 14px/1.12 var(--sans);text-align:center}',
      '.fg-slot-n{font:800 16px/1 var(--sans);opacity:.75}',
      '.fg-slots.fused .fg-slot{border-radius:0;background:var(--sg-grain),var(--block);color:var(--text)}.fg-slots.fused .fg-slot:first-child{border-radius:22px 0 0 22px}.fg-slots.fused .fg-slot:last-child{border-radius:0 22px 22px 0}',
      '.fg-slot.over{transform:scale(1.05);background:var(--block);color:var(--text)}',
      '.fg-slot.crack{animation:fg-crack .5s}',
      '@keyframes fg-crack{0%,100%{transform:none}25%{transform:translateX(-6px) rotate(-2deg)}75%{transform:translateX(6px) rotate(2deg)}}',
      '.fg-fuse{width:100%;display:flex;flex-direction:column;gap:8px;color:var(--gi)}',
      '.fg-word{font:900 clamp(40px,12.5cqw,84px)/1 var(--sans);letter-spacing:-.045em;overflow-wrap:anywhere}',
      '.fg-combine{font:700 17px/1.3 var(--sans)}.fg-combine b{font-weight:900}.fg-change{align-self:flex-start;padding:7px 13px;border-radius:14px;background:var(--soft);font:800 16px/1.2 var(--sans)}',
      '.fg-anvil-wrap.sparks::before,.fg-anvil-wrap.sparks::after{content:"";position:absolute;z-index:1;left:50%;top:44px;width:10px;height:10px;border-radius:50%;pointer-events:none;box-shadow:0 0 0 2px var(--k1),50px -34px 0 2px var(--k5),-56px -28px 0 2px var(--k1),88px 12px 0 1px var(--k2),-92px 8px 0 1px var(--k3),26px -62px 0 1px var(--k6),-30px -66px 0 1px var(--k5);animation:fg-spark .8s ease-out 2;opacity:0}',
      '.fg-anvil-wrap.sparks::after{animation-delay:.25s;transform:scale(1.4)}',
      '@keyframes fg-spark{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.8) translateY(-14px)}}',
      ':root[data-motion="off"] .fg-anvil-wrap.sparks::before,:root[data-motion="off"] .fg-anvil-wrap.sparks::after,:root[data-motion="off"] .fg-slot.crack{animation:none!important}',
      '@media (prefers-reduced-motion:reduce){.fg-anvil-wrap.sparks::before,.fg-anvil-wrap.sparks::after,.fg-slot.crack{animation:none!important}}',
      '.fg-rack{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:10px;width:100%;flex:none}',
      '.fg-tile{position:relative;min-width:0;min-height:72px;padding:9px 8px 9px 30px;border:0;border-radius:20px;background:var(--sg-grain),var(--block);color:#14161A;box-shadow:0 5px 0 var(--edge);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font:inherit;cursor:grab;touch-action:none}',
      '.fg-tile.pre,.fg-slot.pre,.fg-ghost.pre{background:var(--sg-grain),var(--k3)}.fg-tile.root,.fg-slot.root,.fg-ghost.root{background:var(--sg-grain),var(--k1)}.fg-tile.suf,.fg-slot.suf,.fg-ghost.suf{background:var(--sg-grain),var(--k4)}',
      '.fg-tile.used{opacity:.22;box-shadow:none;cursor:default}.fg-tile.lift{opacity:.4}',
      '.fg-key{position:absolute;left:8px;top:8px;width:22px;height:22px;display:grid;place-items:center;border-radius:8px;background:rgba(20,22,26,.14);font:900 13px/1 var(--sans)}',
      '.fg-ghost{position:fixed;z-index:400;pointer-events:none;transform:translate(-50%,-50%) scale(1.06);width:120px;font-family:\'Hanken Grotesk\',system-ui,sans-serif;--k3:#9DB8FF;--k1:#FFC233;--k4:#C6F065}.fg-ghost b{font:900 24px/1 \'Hanken Grotesk\',system-ui,sans-serif}',
      '.fg-msg:empty{display:none}',
      '.fg-msg{width:100%;font:700 16px/1.3 var(--sans);color:var(--gi)}',
      '.fg-msg.info,.fg-msg.bad .fg-why,.fg-msg.bad:not(:has(.fg-why)){box-sizing:border-box;padding:11px 15px;border-radius:18px;background:var(--sg-grain),var(--block);color:var(--text)}',
      '.fg-msg.bad{display:flex;flex-direction:column;gap:7px}.fg-msg.bad .fg-why{background:var(--sg-grain),var(--fix-tint)}',
      '.fg-pal{flex:1 1 0}',
      '.fg-ctl{display:flex;gap:10px;align-items:center;justify-content:center;width:min(100%,560px)}.fg-ctl.stack{flex-direction:column}',
      '.fg-ctl>.fg-btn{flex:1;width:auto}.fg-ctl.stack>.fg-btn{flex:none;width:min(100%,460px)}',
      '.fg-alts{display:flex;gap:10px;width:min(100%,460px)}.fg-alts .fg-btn{flex:1;min-width:0;padding:8px 10px;font-size:17px}',
      '.fg-btn:disabled,.fg-round:disabled{opacity:.42;cursor:default}',
      '.fg-round{flex:none;width:60px;height:60px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--soft);color:var(--gi);cursor:pointer}',
      '.fg-btn:focus-visible,.fg-round:focus-visible,.fg-tile:focus-visible,.fg-slot:focus-visible,.fg-gap:focus-visible{outline:3px solid var(--gi);outline-offset:2px}',
      '.fg-door{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:12px}',
      '.fg-kit .fg-door .sg-big{font-size:clamp(42px,12.6cqw,84px)}.fg-door .sg-lead{margin:0}.fg-door .sg-herobox{min-height:90px}',
      '.fg-steps{list-style:none;margin:0;width:100%;box-sizing:border-box;padding:14px;display:grid;gap:10px}.fg-steps li{display:flex;align-items:center;gap:12px;font:700 16px/1.25 var(--sans)}',
      '.fg-steps li:nth-child(2) .sg-ans-k{background:var(--k3)}.fg-steps li:nth-child(3) .sg-ans-k{background:var(--k4)}',
      '.fg-note{font:700 15px/1.35 var(--sans);color:var(--gi)}',
      '.fg-miss{position:absolute;inset:auto 0 0;z-index:5;padding:20px;display:flex;flex-direction:column;gap:12px}.fg-h{font:900 28px/1.05 var(--display);letter-spacing:-.035em}',
      '.fg-miss-cmp{display:flex;gap:8px;align-items:baseline;font:700 16px/1.2 var(--sans)}.fg-miss-cmp b{font-size:20px;text-decoration:line-through}',
      '.fg-miss-parts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.fg-mp{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 13px;border-radius:14px;background:var(--k1);color:#14161A}.fg-mp.pre{background:var(--k3)}.fg-mp.suf{background:var(--k4)}.fg-mp b{font:900 21px/1 var(--sans)}.fg-mp i{font:700 14px/1.1 var(--sans)}',
      '.fg-why{font:600 16px/1.35 var(--sans)}',
      '.fg-typebox{width:100%;display:flex;flex-direction:column;gap:10px}.fg-typel{font:900 22px/1.1 var(--display);letter-spacing:-.03em;color:var(--gi)}',
      '.fg-type{width:100%;box-sizing:border-box;height:72px;padding:0 20px;border:0;border-radius:24px;background:var(--sg-grain),var(--block);color:var(--text);box-shadow:0 6px 0 var(--edge);font:900 32px/1 var(--sans);letter-spacing:.02em}',
      '.fg-type:focus{outline:4px solid var(--k1);outline-offset:0}.fg-keys-host{width:100%}',
      '.fg-mark{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;width:100%;box-sizing:border-box;padding:18px 10px;border-radius:24px;background:var(--sg-grain),var(--block);color:var(--text);box-shadow:0 6px 0 var(--edge)}',
      '.fg-ml{font:900 clamp(27px,7.6cqw,48px)/1 var(--sans)}',
      '.fg-gap{position:relative;width:22px;height:56px;padding:0;border:0;background:none;cursor:pointer}.fg-gap::after{content:"";position:absolute;left:50%;top:12px;bottom:12px;width:4px;margin-left:-2px;border-radius:2px;background:var(--line)}',
      '.fg-gap.on::after{top:0;bottom:0;width:7px;margin-left:-3.5px;background:var(--k5)}.fg-gap.caret{border-radius:8px;box-shadow:inset 0 0 0 3px var(--k1)}',
      '.fg-markright{font:900 24px/1.15 var(--sans);color:var(--gi)}',
      '.fg-result{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}',
      '.fg-rh{font:900 clamp(26px,8cqw,44px)/1 var(--display);letter-spacing:-.045em;color:var(--gi)}.fg-cup{flex:1 1 0;min-height:0;max-height:220px;justify-content:center;margin:0}',
      '.fg-log{width:100%;box-sizing:border-box;padding:16px;display:flex;flex-direction:column;align-items:center;gap:12px}.fg-sub,.fg-mastery{font:700 16px/1.3 var(--sans)}',
      '.fg-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.fg-chipw{min-height:44px;padding:6px 14px;border:0;border-radius:14px;background:var(--ok);color:#14161A;font:800 17px/1.1 var(--sans);cursor:pointer}.fg-chipw.no{background:var(--fix-tint);color:var(--text)}',
      '.fg-codex{flex:1;min-height:0;width:100%;overflow:auto;padding-bottom:8px}.fg-codex-sub{font:700 16px/1.35 var(--sans);color:var(--gi)}',
      '.fg-shelf{margin-top:18px}.fg-shelf-h{font:900 24px/1 var(--display);letter-spacing:-.035em;color:var(--gi);margin-bottom:10px}',
      '.fg-plaques{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:9px}',
      '.fg-plaque{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:76px;padding:9px 6px;border-radius:18px;background:var(--soft);color:var(--gi);text-align:center}',
      '.fg-plaque.met{background:var(--sg-grain),var(--block);color:var(--text)}.fg-plaque.gold{background:var(--sg-grain),var(--k1);color:#14161A}',
      '.fg-plaque b{font:900 20px/1 var(--sans)}.fg-plaque span{font:700 14px/1.12 var(--sans)}.fg-plaque i{font:800 13px/1 var(--sans)}.fg-plaque i:empty{display:none}',
      '@container sgstage (max-width:600px){',
      '.fg-kit .fg-play{gap:11px}.fg-slot{min-height:76px;border-radius:19px}.fg-rack{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.fg-tile{min-height:64px;padding:7px 5px 7px 24px;border-radius:17px}.fg-key{left:5px;top:5px;width:20px;height:20px}',
      '.fg-kit .fg-tile b{font-size:20px}.fg-tm{font-size:13px}.fg-type{height:62px;font-size:28px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  window.SB_FORGE_UI = {
    mount: mount, open: open, signed: signed, start: start, begin: begin,
    /* the test hook: the round's state, and the same actions a tap or a key reaches */
    state: function () { return G; }, useWords: function (ws) { if (!G) start(); G.words = ws.slice(); G.log = []; G.right = 0; G.done = undefined; setWord(0); }, place: place, unplace: unplace, forge: forge, hint: hint, next: next,
    typeKey: typeKey, typeEnter: typeEnter, toggleCut: toggleCut, checkCuts: checkCuts, cur: cur
  };
})();
