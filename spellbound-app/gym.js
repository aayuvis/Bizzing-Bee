/* gym.js — THE SPELLING GYM (games spec §4.2 + §4.2.1, 4 Oct 2026).

   ONE hub card on the Play tab replaces Beat the Buzzer, Magic Squares and Word Quiz's spelling
   rounds. The hub's name is the owner's to choose, so it is read from window.SB_HUB_NAMES.gym and
   never typed here (the default name is only the fallback). The Practice tab is the WORD Gym — a
   different thing; nothing here renames it.

   Seven modes, in a FIXED order (simplest first, never reordered by play):
     Warm-up · Sprint · Champ Dictation · Spot the Error · Squares · Word Doctor · Level Challenge

   The rules every mode keeps (§4.2 "Across all modes"):
     · words come through nextWords (purpose 'drill'; Word Doctor 'review') — the guarded fallback is
       the old gameWordsD + pickFresh, filtered kid-safe;
     · the library a mode needs is LOADED BEFORE ANY CLOCK STARTS (a timed mode waits on its ready
       card with Start disabled; the old loading modal sat over a running clock);
     · an empty Enter is never an answer;
     · a held miss (SGUI.miss, or the app's own miss panel) PAUSES every clock until Continue;
     · adaptive within a round: 3 right in a row → the next word from tier +1, 2 misses → tier −1,
       and a small chip says which level the words are coming from;
     · one clock: real time at a fixed step (sgLoop, or the same shape here), and the timer PATCHES
       textContent in place — the view is never re-rendered each second (phone keyboard focus);
     · every mode runs inside the stage (SGUI.stage, or a tiny token-gradient fallback) on the gym
       plate — no white form card;
     · the level per mode is SB_LEVEL('gym/<mode>'), and SB_LEVEL.after runs once at round end;
     · pay per §6: payG per right (Champ Dictation: at most 20 a round), Squares pays addCoins('stop')
       per claimed square and NOTHING per answer, the Level Challenge pays addCoins('contest') only at
       its 80% pass. Nothing is paid for finishing, and no Math.random() decides anything paid.

   The module keeps its own DOM (EL) and re-attaches it into the shell's #gym-host after every app
   render, so a toast, a lazy file landing or a coin never wipes a half-typed word.
   Guards: tests/spelling-gym.cjs (T1 T2 T3 T9 T11 T13 T14 T15, Word Doctor's later-day discharge)
   and tests/gym-clock.cjs (T4: Sprint at 4x CPU throttle takes a real 60 s). */
(function () {
  'use strict';
  const W = window;

  /* ------------------------------------------------------------------ the modes */
  const MODES = [
    { id: 'warmup', title: 'Warm-up', icon: 'flame', promise: 'Ten words. No clock. Hints on hand.', n: 10, hints: true, adapt: true },
    { id: 'sprint', title: 'Sprint', icon: 'timer', promise: 'Sixty seconds. Spell all you can.', clock: 60, adapt: true },
    { id: 'dictation', title: 'Champ Dictation', icon: 'bolt', promise: 'Ninety seconds of the hardest words.', clock: 90, cap: 20, adapt: true, adv: true },
    { id: 'spot', title: 'Spot the Error', icon: 'search', promise: 'Find the misspelt word, then fix it.', n: 10, adapt: true },
    { id: 'squares', title: 'Squares', icon: 'grid', promise: 'Spell 4 of 5 to claim a square.' },
    { id: 'doctor', title: 'Word Doctor', icon: 'heart', promise: 'Your missed words: diagnose, then cure.' },
    { id: 'challenge', title: 'Level Challenge', icon: 'trophy', promise: '8 of 10 at the next level moves you up.', n: 10 }
  ];
  const BY = {}; MODES.forEach(m => { BY[m.id] = m; });
  /* the names the Play card shows for a best ("Best 9/10 · Warm-up") live in app3 (SB_HUB_MODES.gym), so
     the card can name a mode before this file has loaded; the hub reads the same table */
  try { const T = (W.SB_HUB_MODES || {}).gym || {}; MODES.forEach(m => { if (T[m.id]) m.title = T[m.id]; }); } catch (e) {}
  const LV = ['easy', 'medium', 'hard', 'champ'];
  const LV_NAME = { auto: 'Auto', easy: 'Easy', medium: 'Medium', hard: 'Hard', champ: 'Champ' };
  const hubName = () => { let n = ''; try { n = W.SB_HUB_NAMES && W.SB_HUB_NAMES.gym; } catch (e) {} return n || 'Spelling Gym'; };

  /* ------------------------------------------------------------------ small helpers */
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const EA = s => (typeof escA === 'function' ? escA(s) : E(s).replace(/"/g, '&quot;'));
  const ic = (n, s) => { try { return iconSVG(n, s || 18); } catch (e) { return ''; } };
  const K = w => String((w && w.w) || w || '').toLowerCase().trim();
  const kid = () => { try { return active(); } catch (e) { return null; } };
  const persist = () => { try { save(); } catch (e) {} };
  const touch = () => { try { return W.matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } };
  const today = () => { try { return mastDay(); } catch (e) { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); } };
  /* the gym's own corner of the child's record: bests, the last mode, which modes were ever played,
     the Word Doctor's ward, the typed form of a miss, and (fallback only) the per-mode level */
  function gs() { const c = kid() || {}; const g = c.gym || (c.gym = {});
    g.best = g.best || {}; g.seen = g.seen || {}; g.lv = g.lv || {}; g.typo = g.typo || {}; return g; }
  /* presentation-only randomness, seeded (never a reward, a grade or a word's fate) */
  function hash(s) { let h = 2166136261 >>> 0; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffled(a, seed) { const r = rng(seed), o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  const say1 = (w, rate) => { try { say(w, rate); } catch (e) {} };
  const live = t => { try { if (W.SB_LIVE && SB_LIVE.say) SB_LIVE.say([t]); } catch (e) {} };
  const sound = k => { try { sfx(k); } catch (e) {} };
  /* THE JUICE (road to 4.5, P3.14/P3.15): the gym's own sting on a right answer and when a round ends (SGUI.ding /
     SGUI.fanfare; the plain tones when stings are off), a card that flips in with each new word and a "right" count that
     pops — classes put on the painted DOM once (never in the HTML, which paint() compares to skip a repaint that would
     wipe a half-typed word), off under Reduce motion (saga2.css). NEVER FOR A RUN: the same for every right answer. */
  const ding = ok => { if (W.SGUI && SGUI.ding) SGUI.ding('gym', ok); else sound(ok ? 'correct' : 'wrong'); };
  const fanfare = good => { if (W.SGUI && SGUI.fanfare) SGUI.fanfare('gym', good); else sound(good ? 'win' : 'level'); };
  function juice(sel, cls) { try { const e = EL && EL.querySelector(sel); if (e) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); } } catch (e) {} }

  /* ------------------------------------------------------------------ levels (SB_LEVEL contract) */
  function lvResolve(l) { if (LV.indexOf(l) >= 0) return l;
    try { return SB_BAND.levelAt(kid(), beeBand(kid()).band); } catch (e) { return 'medium'; } }
  const shiftLv = (l, t) => LV[Math.max(0, Math.min(LV.length - 1, LV.indexOf(lvResolve(l)) + (t | 0)))];
  /* the tiny local stand-in until g-found's SB_LEVEL is merged: the owner's rule, nothing more —
     50% or more keeps the level, under 50% drops one (floor Easy), a hand-set level sticks */
  const FB = {
    get(k) { const r = gs().lv[k]; return (r && r.level) || 'auto'; },
    set(k, l) { const L = gs().lv; L[k] = { level: l, history: (L[k] && L[k].history) || [] }; persist(); },
    after(k, pct) { const L = gs().lv; const r = L[k] || (L[k] = { level: 'auto', history: [] });
      r.history = (r.history || []).concat([pct]).slice(-10); let dropped = false;
      if (pct < 50) { const i = LV.indexOf(lvResolve(r.level)); if (i > 0) { r.level = LV[i - 1]; dropped = true; } else r.level = 'easy'; }
      const h = r.history; persist();
      return { level: r.level, dropped, offerUp: h.length >= 2 && h[h.length - 1] >= 80 && h[h.length - 2] >= 80 }; },
    chip(k, label) { const l = FB.get(k);
      return '<button class="gym-lvl" data-g="lvl" data-arg="' + EA(k) + '" aria-label="' + EA('Level for ' + (label || k) + ': ' + LV_NAME[l] + '. Tap to change') + '">' + LV_NAME[l] + ' ▾</button>'; }
  };
  const LVL = () => (W.SB_LEVEL && typeof W.SB_LEVEL.get === 'function') ? W.SB_LEVEL : FB;
  const lvKey = m => 'gym/' + m;
  const lvGet = m => { try { return LVL().get(lvKey(m)) || 'auto'; } catch (e) { return 'auto'; } };
  const lvChip = m => { try { return LVL().chip ? LVL().chip(lvKey(m), BY[m].title) : ''; } catch (e) { return ''; } };

  /* ------------------------------------------------------------------ words */
  function kidSafeW(w) { try { if (typeof W.kidSafe === 'function') return !!W.kidSafe(w); } catch (e) {}
    try { return typeof safeWord !== 'function' || safeWord(w); } catch (e) { return true; } }
  const typable = w => !!(w && w.w && /^[a-z]+$/i.test(w.w) && w.w.length >= 3 && kidSafeW(w));
  /* n words at a level and tier, through the one door (nextWords). The level is handed over the
     way every game hands it today — c.gameDiff for the duration of the draw — and put back. */
  function draw(n, o) { o = o || {}; const c = kid(); if (!c) return []; const keep = c.gameDiff; let out = [];
    try {
      c.gameDiff = lvResolve(o.level);
      if (typeof W.nextWords === 'function') {
        try { out = W.nextWords(c, Math.max(n * 3, 6), { purpose: o.purpose || 'drill', tier: o.tier || 0, minLen: 3, ahead: 0 }) || []; } catch (e) { out = []; } }
      if (!out.length && typeof gameWordsD === 'function') {
        c.gameDiff = shiftLv(o.level, o.tier); out = pickFresh(gameWordsD(o.needSent ? { needSent: true } : {}), Math.max(n * 4, 12)); }
    } finally { c.gameDiff = keep; }
    out = out.filter(typable).filter(w => !o.need || o.need(w)).filter(w => !(o.skip && o.skip.has(K(w))));
    out = out.slice(0, n); out.forEach(w => { try { logGameWord(K(w)); } catch (e) {} });
    ready(out); return out; }
  const ready = ws => { try { voiceReady(ws); } catch (e) {} };      /* their recordings, fetched before they are asked */
  /* the word after this one, at the tier she is on */
  const drawNext = () => (R.mode === 'dictation' ? champDraw(R.level, R.tier, R.seen) : draw(1, { level: R.level, tier: R.m.adapt ? R.tier : 0, skip: R.seen }))[0];
  /* Champ Dictation is Rapid Dictation's hard list: the 130k library ranked trickiest-first
     (advanced.js hardPool, read through ADV.pool()). The round keeps the words of that ranking that are on the
     level (SB_BAND.pick), and of those the trickier half, at least 400; the climb stays inside them. (Until 24 Dec 2026
     it cut the ranking first, at its top 2,000: with Champ one step of real traps, a nine-year-old was left 136 words.) */
  let hardK = '', hardL = [];
  function hardOn(P, level) { const w = SB_BAND.win(kid(), level, 0), k = [P.length, w.lo, w.hi, w.need, SB_BAND.ready()].join('|');
    if (k !== hardK) { hardK = k; const L = SB_BAND.pick(kid(), P, 0, { level }); hardL = L.slice(0, Math.max(400, Math.ceil(L.length / 2))); } return hardL; }
  function champDraw(level, tier, skip) { let P = []; try { if (W.ADV && typeof ADV.pool === 'function') P = ADV.pool() || []; } catch (e) {}
    if (!P.length) return draw(1, { level: 'champ', tier, skip });
    let slice = []; try { slice = hardOn(P, lvResolve(level)).filter(w => typable(w) && !skip.has(K(w))); } catch (e) {}
    /* the word scale (wordband.js): a dictionary-tail word has no step and no level deals it, so with nothing left the
       word comes through the door below */
    try { if (W.SB_BAND && typeof SB_BAND.pick === 'function') slice = SB_BAND.pick(kid(), slice, 0, { level: lvResolve(level), tier: tier }) || []; } catch (e) {}
    if (!slice.length) return draw(1, { level: level, tier, skip });
    const pick = (typeof pickFresh === 'function' ? pickFresh(slice, 1) : slice.slice(0, 1));
    pick.forEach(w => { try { logGameWord(K(w)); } catch (e) {} }); return pick; }

  /* ------------------------------------------------------------------ loading BEFORE the clock */
  function libReady(mode) {
    if (mode === 'dictation') { let st = ''; try { st = _fullState; } catch (e) {} return st === 'loaded'; }   // the library's own loader state
    return true; }
  function loadLib(mode, cb) {
    let n = 2; const one = () => { if (--n === 0) cb(); };
    try { if (typeof lazyNeed === 'function') lazyNeed(mode === 'spot' || mode === 'warmup' ? ['arcade', 'sents', 'lore'] : ['arcade', 'sents'], one); else one(); } catch (e) { one(); }
    if (mode !== 'dictation' || libReady('dictation')) { one(); return; }
    /* loadFullLibrary returns early (without its callback) while a load is already running, so
       the door watches the library itself rather than trusting one callback */
    try { if (typeof loadFullLibrary === 'function') loadFullLibrary(() => {}); } catch (e) {}
    let tries = 0; const t = setInterval(() => { tries++;
      let st = ''; try { st = _fullState; } catch (e) {}
      if (libReady('dictation') || st === 'error' || tries > 1200) { clearInterval(t); one(); } }, 100); }

  /* ------------------------------------------------------------------ the clock */
  /* REAL TIME, held by a miss card, a hidden tab or the Settings sheet. The seconds left are read off
     performance.now() — never summed from clamped frame steps — so a long frame (a word drawn from the
     library, a phone at 4x slower) costs the child nothing: a 60-second round is 60 real seconds.
     The frames only paint it (sgLoop when the engine kit is in, a plain rAF otherwise). One gap over a
     second is a suspended device, not play, and counts as one second at most. */
  function clock(secs, onTick, onEnd) {
    if (W.SGUI && typeof SGUI.clock === 'function') {
      const el = document.createElement('span'); el.id = 'gym-clock'; el.className = 'sg-st-n'; el.textContent = String(Math.ceil(secs));
      const C = { total: secs, el, held: false, over: false, t0: performance.now(), t1: 0 };
      const k = SGUI.clock(secs, { el, onTick: () => { try { onTick(C); } catch (e) {} }, onEnd: () => { C.over = true; C.t1 = performance.now(); onEnd(); } });
      Object.defineProperty(C, 'left', { get: () => k.left() });
      C.hold = v => { C.held = !!v; k.hold(!!v); }; C.stop = () => { C.over = true; k.stop(); }; C.add = x => k.add(x);
      return C; }
    const C = { left: secs, total: secs, held: false, over: false, used: 0, last: performance.now(), t0: performance.now(), t1: 0 };
    const paused = () => { if (C.held || document.hidden) return true; try { return !!(state.settingsOpen || state.pinDlg); } catch (e) { return false; } };
    const tick = () => { if (C.over) return; const now = performance.now(); const d = Math.min(1000, now - C.last); C.last = now;
      if (!paused()) C.used += d;
      C.left = Math.max(0, secs - C.used / 1000);
      try { onTick(C); } catch (e) {}
      if (C.left <= 0) { C.over = true; C.t1 = now; stopLoop(); setTimeout(onEnd, 0); } };
    const vis = () => { C.last = performance.now(); }; document.addEventListener('visibilitychange', vis);
    let stopLoop;
    if (typeof W.sgLoop === 'function') { const L = W.sgLoop(() => {}, tick); stopLoop = () => { try { L.stop(); } catch (e) {} }; }
    else { let raf = 0; const f = () => { raf = requestAnimationFrame(f); tick(); }; raf = requestAnimationFrame(f); stopLoop = () => cancelAnimationFrame(raf); }
    /* a backstop for a page with no frames at all (a background tab that is somehow still "visible") */
    const iv = setInterval(tick, 250);
    const stop0 = stopLoop; stopLoop = () => { stop0(); clearInterval(iv); document.removeEventListener('visibilitychange', vis); };
    C.hold = v => { tick(); C.held = !!v; C.last = performance.now(); };
    C.stop = () => { C.over = true; stopLoop(); };
    return C; }

  /* ------------------------------------------------------------------ the round */
  let R = null;        // the live round (null on the hub)
  let EL = null;       // the gym's own DOM, re-attached into #gym-host after every app render
  let KEYS = null;     // the on-screen keyboard handle
  let VIEW = 'hub';    // hub | ready | play | done | board | ward | locked
  let lastH = null;    // the last picture painted into EL (anything written around paint() clears it)

  function stop() { try { if (R && R.clock) R.clock.stop(); } catch (e) {} if (KEYS) { try { KEYS.destroy(); } catch (e) {} KEYS = null; }
    if (R) R.phase = 'gone'; R = null; }

  function newRound(mode) { const m = BY[mode];
    return { mode, m, key: lvKey(mode), level: lvResolve(lvGet(mode)), tier: 0, streak: 0, misses: 0, asked: 0, right: 0, paid: 0,
      log: [], seen: new Set(), cur: null, phase: 'answer', hint: 0, e0: (typeof earnedSoFar === 'function' ? earnedSoFar() : 0), bonus: 0, t0: Date.now() }; }

  function open(mode) {
    stop(); mode = BY[mode] ? mode : null;
    try { state.game = null; } catch (e) {}
    state.gymMode = mode;
    if (!mode) VIEW = 'hub';
    else if (BY[mode].adv && !advOn()) VIEW = 'locked';
    else if (mode === 'squares') { VIEW = 'board'; R = boardRound(); }
    else if (mode === 'doctor') { VIEW = 'ward'; R = wardRound(); }
    else { VIEW = 'ready'; R = newRound(mode); R.phase = 'loading'; loadLib(mode, () => { if (!R || R.mode !== mode || R.phase !== 'loading') return; R.phase = 'ready';
        if (!BY[mode].clock && mode !== 'challenge') begin(); else paint(); }); }
    try { if (state.nav !== 'gym' || state.screen !== 'app') { state.screen = 'app'; state.nav = 'gym'; } } catch (e) {}
    try { scrollTo(0, 0); } catch (e) {}
    paint(); try { render(); } catch (e) {} }
  function advOn() { try { return typeof advModeOn === 'function' && !!advModeOn(); } catch (e) { return false; } }

  /* Start (tap or Enter on the ready card): the words are already in hand */
  function begin() { if (!R || (R.phase !== 'ready' && R.phase !== 'done')) return;
    const mode = R.mode; if (R.phase === 'done') { R = newRound(mode); if (!libReady(mode)) { R.phase = 'loading'; VIEW = 'ready'; paint(); loadLib(mode, () => { if (R && R.mode === mode) { R.phase = 'ready'; begin(); } }); return; } }
    if (mode === 'challenge') R.level = chTarget();
    R.phase = 'answer'; VIEW = 'play'; R.started = performance.now();
    nextItem();
    if (R.m.clock) { const secs = R.m.clock * (W.SB_CALM ? 1.5 : 1);
      R.clock = clock(secs, paintClock, () => finish()); seatClock(); } }

  /* the next word: adaptive tier, never a repeat inside the round */
  function nextItem() { if (!R) return; R.hint = 0;
    if ((R.m.n && R.asked >= R.m.n)) { finish(); return; }
    let w = null;
    if (R.mode === 'spot') { const s = spotItem(); if (s) { R.spot = s; w = s.w; } }
    else { const A = R.next; R.next = null; w = A && A.tier === R.tier && A.level === R.level && !R.seen.has(K(A.w)) ? A.w : drawNext(); }
    if (!w) { if (!R.asked) { R.phase = 'empty'; paint(); return; } finish(); return; }
    R.cur = w; R.seen.add(K(w)); R.phase = R.mode === 'spot' ? 'tap' : 'answer';
    paint();
    juice('.gym-card', 'sg-fx-in'); if (R.okAt && Date.now() - R.okAt < 600) { juice('#gym-right', 'sg-fx-pop'); juice('.gym-lift', 'gym-up'); }
    if (R.mode !== 'spot') setTimeout(() => { if (R && R.cur === w) say1(w.w); }, 220);
    /* AND THE ONE AFTER IT, now (owner, 25 Dec 2026: "word pronunciations are laggy"): a word drawn as it was asked had its recording still to come.
       It is asked only if she is still on the tier it was drawn for. */
    if (R.mode !== 'spot' && !(R.m.n && R.asked + 1 >= R.m.n)) setTimeout(() => { if (!R || R.cur !== w || R.next) return; const n = drawNext(); if (n) { R.next = { w: n, tier: R.tier, level: R.level }; ready([n]); } }, 300);
    live(R.mode === 'spot' ? 'Find the word that is spelt wrong.' : ('Word ' + (R.asked + 1) + (R.m.n ? ' of ' + R.m.n : '') + '. Listen, then spell it.')); }

  function adapt(ok) { if (!R || !R.m.adapt) return;
    if (ok) { R.misses = 0; if (++R.streak >= 3) { R.streak = 0; R.tier = Math.min(1, R.tier + 1); } }
    else { R.streak = 0; if (++R.misses >= 2) { R.misses = 0; R.tier = Math.max(-1, R.tier - 1); } } }

  /* pay per §6 — the ONLY place a gym answer pays */
  function payRight() { if (!R) return;
    if (R.mode === 'squares') return;                             // Squares pays a claimed square, never an answer
    if (R.mode === 'dictation' && R.paid >= (R.m.cap || 20)) return;  // Champ Dictation: at most 20 a round
    const n = (typeof payG === 'function') ? payG(R) : 0; if (n) R.paid++; }

  /* one typed answer. An empty Enter is never an answer. */
  function submit(raw) { if (!R || R.phase !== 'answer' || !R.cur) return;
    const typed = String(raw == null ? '' : raw).trim();
    if (!typed) { nudge(); return; }
    const w = R.cur, ok = (typeof sameSpelling === 'function') ? sameSpelling(typed, w.w) : typed.toLowerCase() === K(w);
    R.asked++; R.log.push({ w: w.w, ok });
    try { logBand(w, ok); } catch (e) {}
    if (ok) { R.right++; R.okAt = Date.now(); ding(true); payRight(); try { markMastered(K(w)); } catch (e) {} try { clearMiss(w.w); } catch (e) {} }
    else { sound('wrong'); recordMiss(w, typed); }
    adapt(ok);
    if (R.mode === 'squares') return squareAnswered(ok, typed);
    if (R.mode === 'doctor') return cureAnswered(ok, typed);
    if (ok) { R.flash = true; nextItem(); }
    else miss(w, typed, () => nextItem()); }
  function recordMiss(w, typed) { try { addMiss(w); } catch (e) {}
    const c = kid(); const k = K(w);
    try { const e = (c.missed || []).find(x => K(x) === k); if (e) e.t = typed; } catch (e) {}
    try { const T = gs().typo; T[k] = String(typed).slice(0, 40); const ks = Object.keys(T); if (ks.length > 300) delete T[ks[0]]; } catch (e) {} }

  /* A MISS HOLDS. The word, letter by letter, and why — and every clock waits until Continue. */
  function miss(w, typed, then) { if (!R) return; R.phase = 'miss'; if (R.clock) R.clock.hold(true);
    if (KEYS) { try { KEYS.destroy(); } catch (e) {} KEYS = null; }
    paint();
    const host = EL && EL.querySelector('.gym-card');
    const go = () => { if (!R || R.phase !== 'miss') return; R.phase = 'answer'; if (R.clock) R.clock.hold(false); detach(); then(); };
    let detach = () => {};
    say1(w.w);
    if (host && W.SGUI && typeof SGUI.miss === 'function') { try { lastH = null; SGUI.miss(host, w, typed, { onContinue: go }); return; } catch (e) {} }
    lastH = null;
    if (host) host.innerHTML = missHTML(w, typed);
    /* Enter or tap continues — wired on the next tick, so the Enter that submitted cannot also dismiss */
    setTimeout(() => { const kd = e => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); go(); } };
      document.addEventListener('keydown', kd, true); detach = () => document.removeEventListener('keydown', kd, true);
      const b = EL && EL.querySelector('[data-g="cont"]'); if (b) { b.onclick = go; try { b.focus({ preventScroll: true }); } catch (e) {} } }, 0); }
  function missHTML(w, typed, head) { let panel = '';
    try { panel = missFeedbackHTML(w, typed, head ? { head } : {}); } catch (e) { panel = '<div class="sb-miss"><b>' + E(w.w) + '</b></div>'; }
    return panel + '<button class="gym-btn go" data-g="cont">Continue →</button>'; }
  function nudge() { const n = EL && EL.querySelector('.gym-nudge'); if (n) { n.textContent = 'Type the word first, then Enter.'; } }

  /* the end of a round: the level rule, the best, the record — never a coin for finishing */
  function finish() { if (!R || R.phase === 'done' || R.phase === 'gone') return;
    if (R.clock) { R.clock.stop(); R.ended = performance.now(); }
    if (KEYS) { try { KEYS.destroy(); } catch (e) {} KEYS = null; }
    R.phase = 'done'; VIEW = 'done';
    const asked = R.mode === 'spot' ? Math.max(R.asked, R.m.n || 0) : R.asked;
    const pct = asked ? Math.round(R.right / asked * 100) : 0;
    R.pct = pct;
    if (R.mode === 'challenge') { R.pass = asked >= (R.m.n || 10) && pct >= 80;
      if (R.pass) { try { R.bonus = (R.bonus || 0) + addCoins('contest'); } catch (e) {} promote(R.level); } }
    else if (asked) { try { R.lv = LVL().after(R.key, pct) || null; } catch (e) { R.lv = null; } }
    const g = gs(); g.seen[R.mode] = 1; g.last = R.mode;
    /* the best goes where the Play card and the bests migration read it: SB_BESTS['gym/<mode>'] —
       right of asked, or right alone for a timed round (of: null); Word Doctor's is cures of patients */
    const of = R.m.clock ? null : R.mode === 'doctor' ? (R.patients || []).length : asked;
    if (asked || R.mode === 'doctor') putBest(R.mode, R.mode === 'doctor' ? (R.cures || 0) : R.right, of);
    if (R.mode === 'challenge' && R.pass) g.passed = R.level;
    R.coins = (typeof earnedSoFar === 'function' ? earnedSoFar() : 0) - R.e0;
    try { logActivity('gym', hubName() + ' · ' + R.m.title, { done: asked, right: R.right, coins: R.coins }, R.log.filter(x => !x.ok).map(x => x.w)); } catch (e) {}
    persist();
    fanfare(pct >= 80); if (pct >= 80) { try { burstConfetti(90); } catch (e) {} }
    paint(); juice('.sg-endcard', 'sg-fx-done'); }

  /* ------------------------------------------------------------------ Level Challenge: the way up */
  function chTarget() { const cur = lvResolve(lvGet('challenge')); return LV[Math.min(LV.length - 1, LV.indexOf(cur) + 1)]; }
  /* a pass moves the gym up: the Challenge's own level, and every mode below it (a level the child
     set higher by hand stays where they put it) */
  function promote(to) { const L = LVL(); const ti = LV.indexOf(to);
    MODES.forEach(m => { const k = lvKey(m.id); let cur = 'auto'; try { cur = L.get(k); } catch (e) {}
      if (m.id === 'challenge' || LV.indexOf(lvResolve(cur)) < ti) { try { L.set(k, to); } catch (e) {} } }); }

  /* ------------------------------------------------------------------ Spot the Error */
  /* a wrong spelling a child might really write: the library's recorded misspelling first, then
     one honest slip (a dropped double, a doubled letter, ie/ei, a vowel swap), chosen by a seed */
  function misspell(w) { const s = K(w);
    if (w.m && K(w.m) !== s && /^[a-z]+$/i.test(w.m)) return String(w.m).toLowerCase();
    const r = rng(hash(s)); const cands = [];
    const dbl = s.match(/([b-df-hj-np-tv-z])\1/); if (dbl) cands.push(s.replace(dbl[0], dbl[1]));
    if (/ie/.test(s)) cands.push(s.replace('ie', 'ei')); else if (/ei/.test(s)) cands.push(s.replace('ei', 'ie'));
    for (let i = 1; i < s.length - 2; i++) if (/[bcdfglmnprst]/.test(s[i]) && s[i] !== s[i + 1] && s[i] !== s[i - 1] && /[aeiou]/.test(s[i - 1])) { cands.push(s.slice(0, i + 1) + s[i] + s.slice(i + 1)); break; }
    const vi = [...s].map((ch, i) => /[aeiou]/.test(ch) && i > 0 && i < s.length - 1 ? i : -1).filter(i => i >= 0);
    if (vi.length) { const i = vi[Math.floor(r() * vi.length)]; const sub = { a: 'e', e: 'a', i: 'e', o: 'a', u: 'o' }[s[i]]; cands.push(s.slice(0, i) + sub + s.slice(i + 1)); }
    const ok = cands.filter(x => x && x !== s); return ok.length ? ok[Math.floor(r() * ok.length)] : null; }
  function spotItem() { if (!R) return null;
    const hasSent = w => { if (!w.s || w.s.length > 160) return false; try { return new RegExp('\\b' + K(w) + '\\b', 'i').test(w.s); } catch (e) { return false; } };
    for (let t = 0; t < 4; t++) {
      const ws = draw(6, { level: R.level, tier: R.tier, skip: R.seen, needSent: true, need: hasSent });
      for (const w of ws) { const bad = misspell(w); if (!bad) continue;
        const re = new RegExp('\\b' + K(w) + '\\b', 'i'); const m = re.exec(w.s); if (!m) continue;
        const keepCase = m[0][0] === m[0][0].toUpperCase() ? bad[0].toUpperCase() + bad.slice(1) : bad;
        const before = w.s.slice(0, m.index), after = w.s.slice(m.index + m[0].length);
        const toks = []; const push = (txt, isBad) => { txt.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { toks.push({ sp: p }); return; }
          const mm = /^([^A-Za-z']*)([A-Za-z'][A-Za-z'\-]*)([^A-Za-z']*)$/.exec(p);
          if (mm) toks.push({ pre: mm[1], t: mm[2], post: mm[3], bad: !!isBad }); else toks.push({ sp: p }); }); };
        push(before); push(keepCase, true); push(after);
        return { w, bad, toks }; } }
    return null; }
  function spotTap(i) { if (!R || R.phase !== 'tap' || !R.spot) return; const tok = R.spot.toks[i]; if (!tok || tok.sp) return;
    R.tapped = i;
    if (tok.bad) { R.phase = 'answer'; paint(); say1(R.cur.w); return; }
    /* the wrong word was tapped: the error was not found, so the item is over — the misspelt word is
       shown, then the word as it should be, and it holds until Continue */
    const w = R.cur; R.asked++; R.log.push({ w: w.w, ok: false }); sound('wrong'); recordMiss(w, R.spot.bad); adapt(false);
    miss(w, R.spot.bad, () => nextItem()); }

  /* ------------------------------------------------------------------ Squares */
  const BAND_RANK = { '6-7': 0, '8-10': 1, '11-15': 2 };
  /* §1.2: these three wait for the 11–15 band, whatever the theme data says (minBand wins when set) */
  const GATED = { pharmacy: '11-15', war: '11-15', disease: '11-15' };
  function childBand() { const c = kid() || {}; if (c.ageBand && BAND_RANK[c.ageBand] != null) return c.ageBand; const a = c.age || 9; return a <= 7 ? '6-7' : a <= 10 ? '8-10' : '11-15'; }
  function themeOpen(t) { try { if (typeof W.SB_THEME_OPEN === 'function') return !!W.SB_THEME_OPEN(t, kid()); } catch (e) {}
    const need = t.minBand || GATED[t.id]; return !need || BAND_RANK[childBand()] >= (BAND_RANK[need] || 0); }
  /* a theme's words come through the one door too: nextWords with the theme (it gates minBand, keeps the
     level window and the kid-safe filter); nextWords.pool reads the same pool without drawing from it */
  function themeList(t, level) { let ws = [];
    try { if (typeof W.nextWords === 'function' && typeof W.nextWords.pool === 'function') ws = W.nextWords.pool(kid(), { purpose: 'drill', theme: t.id, level: lvResolve(level), minLen: 3 }) || []; } catch (e) {}
    return ws.filter(typable); }
  function boardRound() { const r = newRound('squares'); r.phase = 'board'; r.claimed = 0; r.lines = 0; r.lineSet = {};
    let defs = []; try { defs = themeDefs() || []; } catch (e) {}
    const g = gs(); g.boards = (g.boards || 0) + 1;
    const ok = defs.filter(t => themeOpen(t) && themeList(t, r.level).length >= 10);
    r.board = shuffled(ok, hash(today() + ':' + g.boards)).slice(0, 9).map(t => ({ id: t.id, label: t.label, done: false, best: 0, tried: 0 }));
    return r; }
  function squareOpen(i) { if (!R || R.mode !== 'squares' || R.phase !== 'board') return; const cell = R.board[i]; if (!cell || cell.done) return;
    const t = (themeDefs() || []).find(x => x.id === cell.id); if (!t) return;
    let ws = themeList(t, R.level).filter(w => !R.seen.has(K(w)));
    ws = (typeof pickFresh === 'function' ? pickFresh(ws, 5) : ws.slice(0, 5));
    if (ws.length < 5) { flashMsg('Not enough words in that square yet'); return; }
    ws.forEach(w => { R.seen.add(K(w)); try { logGameWord(K(w)); } catch (e) {} });
    R.cell = i; R.cellQ = ws; R.cellI = 0; R.cellRight = 0; VIEW = 'play';
    R.cur = ws[0]; R.phase = 'answer'; paint(); setTimeout(() => { if (R && R.cur === ws[0]) say1(ws[0].w); }, 220); }
  function squareAnswered(ok, typed) { if (ok) R.cellRight++;
    const next = () => { R.cellI++; if (R.cellI < R.cellQ.length) { R.cur = R.cellQ[R.cellI]; R.phase = 'answer'; paint(); const w = R.cur; setTimeout(() => { if (R && R.cur === w) say1(w.w); }, 200); return; } squareDone(); };
    if (ok) next(); else miss(R.cur, typed, next); }
  const LINES = [[0, 1, 2, 'Row 1'], [3, 4, 5, 'Row 2'], [6, 7, 8, 'Row 3'], [0, 3, 6, 'Column 1'], [1, 4, 7, 'Column 2'], [2, 5, 8, 'Column 3'], [0, 4, 8, 'A diagonal'], [2, 4, 6, 'The other diagonal']];
  function squareDone() { const cell = R.board[R.cell]; cell.tried++; cell.best = Math.max(cell.best, R.cellRight);
    const won = R.cellRight >= 4; R.celeb = []; R.cellWon = won;
    if (won && !cell.done) { cell.done = true; R.claimed++;
      try { R.bonus = (R.bonus || 0) + addCoins('stop'); } catch (e) {}   // a claimed square is a finished round: 'stop', and nothing per answer
      LINES.forEach(L => { const id = L.slice(0, 3).join(''); if (!R.lineSet[id] && L.slice(0, 3).every(j => R.board[j].done)) { R.lineSet[id] = 1; R.lines++; R.celeb.push(L[3]); } });
      fanfare(!!R.celeb.length); if (R.celeb.length) { try { burstConfetti(110); } catch (e) {} } }
    else sound('lose');
    R.phase = 'board'; VIEW = 'board'; R.cur = null;
    if (R.board.every(c => c.done)) { finish(); return; }
    paint(); }

  /* ------------------------------------------------------------------ Word Doctor (§4.2.1) */
  const TYPES = [['double', 'Doubled letter'], ['silent', 'Silent letter'], ['vowel', 'Vowel sound (schwa)'], ['suffix', 'Suffix'], ['sound', 'A sound with several spellings']];
  const TYPE_WHY = {
    double: 'A letter in this word comes twice — or it does not, and it was doubled. The short vowel before it is the clue.',
    silent: 'This word has a letter you cannot hear. Say it the "spelling way" to keep the silent letter in.',
    vowel: 'An unstressed vowel sounds like "uh" — the schwa — so the ear cannot tell you which vowel to write.',
    suffix: 'The ending is the tricky part: endings that sound alike, like -able and -ible or -ance and -ence, are spelt differently.',
    sound: 'One sound, several spellings — like f and ph, or c, k and ck. This word uses the less obvious one.'
  };
  /* the true type of THIS child's mistake, from what they typed against the word (missWhy finds
     where the letters differ); without a recorded attempt, the library's own common misspelling,
     then the word's trickiest feature */
  function docType(w, typed) { let t = typed; if (!t && w.m && K(w.m) !== K(w)) t = String(w.m);
    let k = null;
    try { if (t && typeof missWhy === 'function') k = (missWhy(w, t) || {}).k; } catch (e) {}
    if (!k || k === 'plain') { try { k = { dbl: 'double', silent: 'silent', end: 'endings' }[trickAnal(w).cls] || k; } catch (e) {} }
    return { double: 'double', silent: 'silent', endings: 'suffix', schwa: 'vowel' }[k] || 'sound'; }
  /* four options, always the true type, in the fixed order — so where it sits says nothing */
  function docOptions(w, type) { const others = TYPES.filter(x => x[0] !== type); const drop = others[hash(K(w)) % others.length][0];
    return TYPES.filter(x => x[0] !== drop); }
  function ward() { const g = gs(); const D = g.doc || (g.doc = { ward: {}, rec: {}, day: -1, seen: [] });
    D.ward = D.ward || {}; D.rec = D.rec || {}; D.seen = D.seen || []; const d = today(); if (D.day !== d) { D.day = d; D.seen = []; } return D; }
  function wardRound() { const r = newRound('doctor'); r.phase = 'ward'; const D = ward(), d = today(), c = kid() || {};
    const room = Math.max(0, 10 - D.seen.length); const q = [], have = new Set(D.seen);
    const add = (w, src) => { const k = K(w); if (!k || have.has(k) || D.rec[k] || q.length >= room || !kidSafeW(w) || !/^[a-z]+$/i.test(w.w || '')) return; have.add(k); q.push(Object.assign({}, w, { _src: src })); };
    /* patients treated on an earlier day come back first: they are the ones who can go home */
    Object.keys(D.ward).filter(k => D.ward[k].cur != null && D.ward[k].cur < d).forEach(k => add(D.ward[k].rec || { w: D.ward[k].w }, 'back'));
    Object.keys(D.ward).filter(k => D.ward[k].cur == null).forEach(k => add(D.ward[k].rec || { w: D.ward[k].w }, 'ward'));
    let rev = [];
    try { if (typeof W.nextWords === 'function') rev = W.nextWords(c, 10, { purpose: 'review' }) || []; } catch (e) { rev = []; }
    if (!rev.length) { /* fallback: the child's own missed words, the ones whose Leitner check is up first */
      const M = c.mast || {}; const due = x => { const m = M[K(x)]; return !m || !(m.b >= 1) || d >= (m.due || 0); };
      rev = (c.missed || []).slice().sort((a, b) => (due(b) - due(a)) || ((b.ts || 0) - (a.ts || 0))).filter(due); }
    rev.forEach(w => add(w, 'new'));
    r.patients = q; r.pi = 0; r.cures = 0; return r; }
  function patientRec(w) { const D = ward(); const k = K(w); const c = kid() || {};
    let typed = ''; try { const e = (c.missed || []).find(x => K(x) === k); typed = (e && e.t) || gs().typo[k] || ''; } catch (e) {}
    const p = D.ward[k] || (D.ward[k] = { w: w.w, adm: today(), cur: null, t: typed, rec: { w: w.w, d: w.d || '', s: w.s || '', m: w.m || '', o: w.o || '', y: w.y || 3 } });
    if (typed && !p.t) p.t = typed; p.k = docType(Object.assign({}, p.rec, w), p.t); return p; }
  function docStart() { if (!R || R.mode !== 'doctor') return; if (!R.patients.length) return;
    R.pi = 0; R.asked = 0; docNext(); }
  function docNext() { if (!R) return; if (R.pi >= R.patients.length) { finish(); return; }
    const w = R.patients[R.pi]; R.cur = w; R.pat = patientRec(w); R.opts = docOptions(w, R.pat.k); R.dpick = null;
    const D = ward(); if (D.seen.indexOf(K(w)) < 0) D.seen.push(K(w)); R.pat.seen = today(); persist();
    R.phase = 'diag'; VIEW = 'play'; paint(); setTimeout(() => { if (R && R.cur === w) say1(w.w); }, 220);
    live('Patient ' + (R.pi + 1) + ' of ' + R.patients.length + '. What went wrong?'); }
  function docPick(i) { if (!R || R.phase !== 'diag') return; const o = R.opts[+i]; if (!o) return; R.dpick = o[0];
    const right = o[0] === R.pat.k; ding(right);
    if (right) { R.phase = 'diagok'; paint(); setTimeout(() => { if (R && R.phase === 'diagok') { R.phase = 'answer'; paint(); say1(R.cur.w); } }, 1100); return; }
    /* a wrong diagnosis holds: the true type and why, until Continue */
    R.phase = 'diagno'; paint();
    setTimeout(() => { const go = () => { document.removeEventListener('keydown', kd, true); if (R && R.phase === 'diagno') { R.phase = 'answer'; paint(); say1(R.cur.w); } };
      const kd = e => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); go(); } };
      document.addEventListener('keydown', kd, true); const b = EL && EL.querySelector('[data-g="cont"]'); if (b) { b.onclick = go; try { b.focus({ preventScroll: true }); } catch (e) {} } }, 0); }
  /* THE CURE, and the family's later-day rule: spelt right today treats the patient; spelt right on a
     LATER day than the last treatment discharges them to the Recovered ward. Never the same day. */
  function cureAnswered(ok, typed) { const p = R.pat, d = today(), k = K(R.cur), D = ward();
    if (ok) { R.cures++;
      if (p.cur != null && p.cur < d) { D.rec[k] = { w: p.w, adm: p.adm, out: d }; delete D.ward[k]; R.out = (R.out || 0) + 1; R.verdict = 'out'; }
      else { p.cur = d; R.verdict = 'treated'; }
      persist(); R.phase = 'cured'; paint();
      setTimeout(() => { if (R && R.phase === 'cured') { R.pi++; docNext(); } }, 1400); return; }
    p.cur = null; p.t = typed; persist();
    miss(R.cur, typed, () => { R.pi++; docNext(); }); }

  /* ------------------------------------------------------------------ the stage */
  /* the painted plate comes with SB_PLATE (the engine kit ships the paintings and the function
     together); without it the stage wears its token gradient, and never asks for a file that 404s */
  function plate(name) { return name; }   // the kit takes a plate's NAME and swaps day/night itself
  /* THE LOOK (24 Dec 2026, saga2.css "THE LOOK"): the way out · the name and how far along · one number, on one solid colour, with the
     panda. `hud.back` is where the X goes ("hub" or the way out of the game); without the kit the tiny fallback keeps a back arrow. */
  const kit = () => !!(W.SGUI && typeof SGUI.stage === 'function' && SGUI.exit);
  const mid = (title, under) => '<div class="sg-mid"><h1 class="sg-st-title gym-title">' + E(title) + '</h1>' + (under || '') + '</div>';
  const midHub = () => '<div class="sg-mid"><h1 class="sg-st-title">' + E(hubName()) + '</h1></div>';   // over a door: the door's own big name is the title
  const under = t => '<div class="sg-under">' + t + '</div>';
  const prog = (i, n) => kit() ? SGUI.prog(i, n) : under(Math.min(i + 1, n) + ' of ' + n);
  function stage(o) { const hud = o.hud || {};
    if (kit()) { try { return SGUI.stage({ plate: o.plate, name: 'gym', cls: 'gym-st' + (o.cls ? ' ' + o.cls : ''), label: hubName(), hud: { left: hud.left, center: hud.center, right: hud.right },
        play: '<div class="gym-fill">' + (o.play || '') + '</div>', controls: o.controls || '' }); } catch (e) {} }
    let url = ''; try { if (o.plate && typeof W.SB_PLATE === 'function') url = W.SB_PLATE(o.plate) || ''; } catch (e) {}
    return '<div class="gym-stage"' + (url ? ' style="--gym-plate:url(\'' + EA(url) + '\')"' : '') + '><div class="gym-hud">' +
      '<div class="gym-hl">' + (hud.left || '') + '</div><div class="gym-hc">' + (hud.center || '') + '</div><div class="gym-hr">' + (hud.right || '') + '</div></div>' +
      '<div class="gym-play"><div class="gym-fill">' + (o.play || '') + '</div></div><div class="gym-ctl">' + (o.controls || '') + '</div></div>'; }
  const out = () => kit() ? SGUI.exit('Back to ' + hubName(), 'data-g="hub"') : back(hubName(), 'hub');
  /* THE BAR THE PANDA LIFTS: a plate a right word, inside out, the two sides in turn. It is the round's score as a picture (it never empties
     on a miss and never counts a run); past twelve it is a full bar. Drawn in the painting's own ink line. */
  const PLATE = ['#FFC233', '#FF8FB1', '#9DB8FF', '#FFB07A', '#C9A7FF', '#7FE3F2'];
  function barbell(n) { n = Math.max(0, Math.min(12, n | 0)); let h = '';
    for (let i = 0; i < n; i++) { const k = i >> 1, tall = 52 - k * 4, x = i % 2 ? 78 - k * 13 : 190 + k * 13;
      h += '<rect x="' + (x) + '" y="' + (32 - tall / 2) + '" width="12" height="' + tall + '" rx="5" fill="' + PLATE[k] + '" stroke="#14161A" stroke-width="3"/>'; }
    return '<svg class="gym-bb" viewBox="0 0 280 64" aria-hidden="true"><rect x="4" y="28.5" width="272" height="7" rx="3.5" fill="#F4F1EA" stroke="#14161A" stroke-width="3"/>' +
      '<rect x="90.5" y="24" width="6" height="16" rx="2" fill="#14161A"/><rect x="183.5" y="24" width="6" height="16" rx="2" fill="#14161A"/>' + h + '</svg>'; }
  const lift = n => kit() ? '<div class="gym-pal" aria-hidden="true"><div class="gym-lift">' + barbell(n) + SGUI.hero('gym') + '</div></div>' : '';
  const back = (label, g) => '<button class="gym-back" data-g="' + g + '" aria-label="Back to ' + EA(label) + '" title="Back to ' + EA(label) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button>';
  /* a HUD stat in the kit's own markup (number, then its label), so both sides of the HUD are one shape */
  const stat = (n, l, id) => '<span class="sg-st-ic">' + ic(l === 'seconds' ? 'timer' : l === 'coins today' ? 'coin' : 'check', 18) + '</span><span class="sg-st-n"' + (id ? ' id="' + id + '"' : '') + '>' + n + '</span><span class="sg-st-t">' + E(l) + '</span>';
  function coinsToday() { try { const c = kid(); if (W.SB_DEMO || !W.BZ_WALLET) return 0; const who = walletWho(c); if (!who) return 0;
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      return BZ_WALLET.ledger(who).filter(x => x.a === BEE_APP && x.n > 0 && x.why !== 'migrated' && x.t >= d0.getTime()).reduce((a, x) => a + x.n, 0); } catch (e) { return 0; } }
  function getBest(id) { try { if (W.SB_BESTS) return W.SB_BESTS.get('gym/' + id); } catch (e) {} return (gs().best || {})[id] || null; }
  function putBest(id, right, of) { try { if (W.SB_BESTS) return W.SB_BESTS.put('gym/' + id, right, of); } catch (e) {}
    const B = gs().best, o = B[id], r = x => x.of ? x.right / x.of : x.right; const n = { right, of, at: Date.now() };
    if (!o || r(n) > r(o)) B[id] = n; persist(); }
  function bestText(id) { const g = gs();
    if (id === 'doctor') { const n = Object.keys((g.doc && g.doc.rec) || {}).length; return n ? n + ' recovered' : ''; }
    if (id === 'challenge' && g.passed) return 'Passed ' + LV_NAME[g.passed];
    const b = getBest(id); if (!b || !b.right) return '';
    return 'Best ' + (b.of ? b.right + '/' + b.of : b.right); }

  /* ------------------------------------------------------------------ painting */
  function el() { if (EL) return EL; EL = document.createElement('div'); EL.className = 'gym-root'; bind(EL); css(); return EL; }
  function paint() { if (!EL) return; let h = '';
    try { h = VIEW === 'hub' ? hubView() : VIEW === 'locked' ? lockedView() : VIEW === 'board' ? boardView() : VIEW === 'ward' ? wardView() : modeView(); }
    catch (e) { try { console.error(e); } catch (_) {} h = stage({ plate: plate('gym'), hud: { back: back(hubName(), 'hub'), center: '' }, play: '<div class="sg-panel gym-card">Something went wrong here.</div>' }); }
    /* the same picture is not painted twice: an app render (a lazy file landing) re-mounts the gym, and
       a hub repainted on every one would never hold still under a finger or a screenshot */
    if (h === lastH && EL.firstChild) { size(); return; }
    lastH = h; EL.innerHTML = h; size();
    try { if (W.SGUI && typeof SGUI.stageFit === 'function') SGUI.stageFit(); } catch (e) {}   // a new stage element is fitted to the shell at once
    if (KEYS) { try { KEYS.destroy(); } catch (e) {} KEYS = null; }
    const inp = EL.querySelector('.gym-in');
    if (inp && R && R.phase === 'answer') {
      const kh = EL.querySelector('.gym-keys');
      if (kh && (touch() || (W.SGUI && typeof SGUI.keys === 'function'))) KEYS = keys(kh, inp);
      if (!touch()) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
    }
    seatClock();
    if (EL.querySelector('.sg-endcard')) { const a = EL.querySelector('#sg-again'), b = EL.querySelector('#sg-cont');
      if (a) a.onclick = () => again(); if (b) b.onclick = () => app.openGym(); try { (a || b).focus({ preventScroll: true }); } catch (e) {} } }
  function again() { if (!R) return; const mode = R.mode; if (mode === 'squares' || mode === 'doctor') { open(mode); return; } R.phase = 'done'; begin(); }

  function hubView() { const c = kid() || {}; const g = gs();
    const tiles = MODES.map(m => { const locked = m.adv && !advOn(); const best = bestText(m.id);
      return { id: m.id, title: m.title, promise: locked ? 'Comes with the Advanced Pack' : m.promise, art: '<span class="gym-art">' + (W.SB_ICON_ART && typeof SB_ICON_ART[m.icon] === 'string' ? SB_ICON_ART(m.icon, { size: 64 }) : ic(m.icon, 30)) + '</span>', best, isNew: !g.seen[m.id], last: g.last === m.id, locked }; });
    const hud = { left: back('Play', 'play'), right: stat(coinsToday(), 'coins today') };
    if (typeof W.SB_HUB === 'function') { try { return W.SB_HUB({ key: 'gym', title: hubName(), plate: plate('gym'), modes: tiles, last: g.last || '' }); } catch (e) {} }
    const grid = tiles.map(t => '<div class="gym-tile' + (t.id === 'challenge' ? ' wide' : '') + (t.locked ? ' locked' : '') + '">' +
      '<button class="gym-tile-go" data-act="hubMode" data-arg="gym/' + t.id + '" aria-label="' + EA(t.title + '. ' + t.promise) + '">' +
      '<span class="gym-tile-art">' + t.art + (t.isNew ? '<i class="gym-new" aria-label="new"></i>' : '') + '</span>' +
      '<span class="gym-tile-t">' + E(t.title) + (t.last ? ' <small class="gym-lastm">last played</small>' : '') + '</span>' +
      '<span class="gym-tile-p">' + E(t.promise) + '</span>' +
      (t.best ? '<span class="gym-tile-b">' + E(t.best) + '</span>' : '') + '</button>' +
      (t.locked || t.id === 'doctor' ? '' : '<span class="gym-tile-lv">' + lvChip(t.id) + '</span>') + '</div>').join('');
    return stage({ plate: plate('gym'), hud: Object.assign({ center: '<h1 class="sg-st-title gym-title">' + E(hubName()) + '</h1>' }, hud), play: '<div class="gym-hub">' + grid + '</div>', controls: '' }); }

  function hudFor(extraRight) { const m = R.m; let u = '', right = extraRight;
    const n = '<span id="gym-right">' + (R.right | 0) + '</span> right';
    if (R.mode === 'squares') u = VIEW === 'board' ? under(R.lines === 1 ? '1 line' : (R.lines || 0) + ' lines') : prog(R.cellI | 0, 5);
    else if (R.mode === 'doctor') u = R.phase === 'ward' || !R.patients.length ? '' : prog(R.pi, R.patients.length);
    else if (m.clock) u = '<div class="sg-prog bar gym-bar" aria-hidden="true"><i></i></div>' + under(n);
    else if (m.n) u = prog(R.asked, m.n);
    if (right == null) {
      if (m.clock) { const left2 = R.clock ? Math.ceil(R.clock.left) : Math.round(m.clock * (W.SB_CALM ? 1.5 : 1)); right = stat('<span id="gym-clock">' + left2 + '</span>', 'seconds'); }
      else if (R.mode === 'squares') right = stat(R.claimed | 0, 'squares');
      else if (R.mode === 'doctor') right = stat(R.cures | 0, 'cured');
      else right = stat(R.right | 0, 'right', 'gym-right'); }
    return { left: out(), center: mid(m.title, u), right }; }
  /* the round's clock element is ONE node all round: every repaint seats it back where the HUD asks */
  function seatClock() { const C = R && R.clock; if (!C || !C.el || !EL) return; const ph = EL.querySelector('#gym-clock'); if (ph && ph !== C.el) ph.replaceWith(C.el); }
  function paintClock(C) { const e = (C && C.el) || (EL && EL.querySelector('#gym-clock')); if (!e) return; const s = String(Math.ceil(C.left)); if (e.textContent !== s) e.textContent = s;
    const bar = EL.querySelector('.gym-bar > i'); if (bar) bar.style.transform = 'scaleX(' + Math.max(0, C.left / C.total).toFixed(4) + ')'; }

  /* a word being spelled: hear it, its meaning, the panda and the bar, then the box */
  const sayRow = extra => '<div class="gym-say"><button class="gym-hear" data-g="hear" aria-label="Hear the word">' + ic('volume', 34) + '</button>' + (extra || '') + '</div>';
  function modeView() { const m = R.m;
    if (R.phase === 'loading' || R.phase === 'ready') { if (R.mode !== 'challenge') R.level = lvResolve(lvGet(R.mode));
      const lines = { sprint: 'The clock starts when you press Start. A miss stops it while you read the word.', dictation: 'Ninety seconds of championship words. Up to 20 coins a round.', challenge: 'Ten words at ' + LV_NAME[chTarget()] + '. Spell 8 right and every mode in the gym moves up to ' + LV_NAME[chTarget()] + '.' };
      const ready = R.phase === 'ready';
      return stage({ plate: plate('gym'), hud: { left: out(), center: midHub(), right: stat(coinsToday(), 'coins today') }, play: door(m.title, lines[R.mode] || m.promise),
        controls: (R.mode !== 'challenge' ? '<div class="gym-readylv">' + lvChip(R.mode) + '</div>' : '') +
          '<button class="sg-btn gym-go" data-g="start" ' + (ready ? '' : 'disabled aria-disabled="true"') + '>' + (ready ? 'Start' : 'Getting the words ready…') + '</button>' }); }
    if (R.phase === 'empty') return stage({ plate: plate('gym'), hud: hudFor(''), play: door('No words here yet', 'Try another level.'), controls: '<button class="sg-btn gym-go" data-g="hub">Back to the gym</button>' });
    if (R.phase === 'done') return doneStage();
    if (R.mode === 'doctor') return doctorPlay();
    const w = R.cur || {};
    let card = '';
    if (R.mode === 'spot' && R.spot) {
      const toks = R.spot.toks.map((t, i) => '<span class="gym-w">' + (t.sp ? E(t.sp) : (E(t.pre) + '<button class="gym-tok' + (R.phase !== 'tap' && t.bad ? ' bad' : '') + '" data-g="tok" data-arg="' + i + '"' + (R.phase === 'tap' ? '' : ' disabled') + '>' + E(t.t) + '</button>' + E(t.post))) + '</span>').join('');
      card = '<div class="gym-card gym-spot" data-live-prompt><p class="gym-ask">' + (R.phase === 'tap' ? 'One word is spelt wrong. Tap it.' : 'Now type it the right way.') + '</p><p class="gym-sent">' + toks + '</p>' +
        lift(R.right) + (R.phase === 'answer' ? inputHTML() : '') + '</div>';
    } else {
      const def = w.d ? (typeof blankHTML === 'function' ? blankHTML(w.d.length > 110 ? w.d.slice(0, 108).replace(/\s+\S*$/, '') + '…' : w.d, w.w) : '') : '';
      const hints = m.hints ? hintHTML(w) : '';
      card = '<div class="gym-card" data-live-prompt>' + (R.mode === 'squares' ? '<p class="gym-ask">' + E(R.board[R.cell].label) + '</p>' : '') + sayRow(toolsHTML()) +
        (def ? '<p class="gym-def">' + def + '</p>' : '') + hints + lift(R.mode === 'squares' ? R.cellRight | 0 : R.right) + inputHTML() + '</div>'; }
    return stage({ plate: plate('gym'), hud: hudFor(), play: card, controls: controlsHTML() }); }
  /* a door: the name in the largest type, one line, the panda */
  const door = (title, line, more) => '<div class="gym-card gym-door"><div class="sg-big gym-title">' + E(title) + '</div><p class="sg-lead">' + E(line) + '</p>' + (more || '') + '<div class="sg-herobox">' + (kit() ? SGUI.hero('gym') : '') + '</div></div>';
  function inputHTML() { const t = touch();
    return '<div class="gym-box"><input class="gym-in" data-fkey="gymIn" aria-label="Type the word" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" ' +
      (t ? 'inputmode="none" readonly ' : '') + 'placeholder="type the word"><div class="gym-nudge" aria-live="polite"></div></div>'; }
  /* a long word gets smaller letters, never a box that scrolls sideways under them */
  function fitIn(i) { try { if (!i) return; i.style.fontSize = ''; const n = i.value.length; if (n < 8) return; const w = i.clientWidth - 28, f = parseFloat(getComputedStyle(i).fontSize); let k = f; while (k > 16 && n * k * .68 > w) k--; if (k < f) i.style.fontSize = k + 'px'; } catch (e) {} }
  /* the controls row: the on-screen keys (a phone) and Enter. On a phone the keyboard's own ⏎ is Enter, so
     the row is the keys alone and sits in the stage's bottom 38%; Slowly and Hint live on the card */
  const kitKeys = () => !!(W.SGUI && typeof SGUI.keys === 'function');
  function controlsHTML() { if (!R || R.phase !== 'answer') return '';
    const row = (touch() && kitKeys()) ? '' : '<button class="sg-btn gym-go" data-g="enter">Enter</button>';
    return '<div class="gym-keys"></div>' + row; }
  function toolsHTML() { if (!R || R.phase !== 'answer') return '';
    const t = (R.mode === 'spot' ? '' : '<button class="gym-pill" data-g="slow">' + ic('volume', 15) + ' Slowly</button>') +
      (R.m.hints ? '<button class="gym-pill" data-g="hint">' + ic('bulb', 15) + ' Hint</button>' : '');
    return t ? '<div class="gym-tools">' + t + '</div>' : ''; }
  /* graduated hints, least to most: the sentence, then the letter count, then the first letter —
     never the word */
  function hintHTML(w) { const n = R.hint | 0; if (!n) return ''; const out = [];
    if (n >= 1) out.push(w.s ? '<p class="gym-hint">' + (typeof blankHTML === 'function' ? blankHTML(w.s, w.w) : '') + '</p>' : '<p class="gym-hint">No sentence for this one.</p>');
    if (n >= 2) out.push('<p class="gym-hint">' + w.w.length + ' letters</p>');
    if (n >= 3) out.push('<p class="gym-hint">It starts with <b>' + E(w.w[0].toLowerCase()) + '</b></p>');
    return out.join(''); }
  /* the end: one huge number, the panda with the bar the round loaded, what it paid, the words to look at again, then again or out */
  function doneStage() { const m = R.m; const asked = R.mode === 'spot' ? Math.max(R.asked, m.n || 0) : R.asked;
    let title = 'Round done', num = R.right, unit = m.clock ? 'spelled<br>right' : 'of ' + asked + '<br>right', sub = '', say = R.right + (m.clock ? '' : ' of ' + asked) + ' right';
    if (R.mode === 'challenge') { title = R.pass ? 'Challenge passed!' : 'Not this time'; sub = R.pass ? 'The gym moves up to ' + LV_NAME[R.level] + '.' : 'You need 8 of 10. Try again when you are ready.'; }
    if (R.mode === 'squares') { title = R.board.every(c => c.done) ? 'The whole board!' : 'Board finished'; num = R.claimed; unit = R.claimed === 1 ? 'square<br>claimed' : 'squares<br>claimed';
      sub = R.lines + ' line' + (R.lines === 1 ? '' : 's') + ', ' + R.right + ' of ' + R.asked + ' words right'; say = num + ' squares claimed'; }
    if (R.mode === 'doctor') { title = 'Rounds done'; num = R.cures || 0; unit = 'of ' + R.patients.length + '<br>cured'; sub = R.out ? R.out + ' went home' : ''; say = num + ' of ' + R.patients.length + ' cured'; }
    const coins = Math.max(0, R.coins | 0); const names = R.log.filter(x => !x.ok).map(x => x.w).filter((w, i, a) => a.indexOf(w) === i).slice(0, 6);
    const again2 = names.length ? '<div class="gym-again"><span>Look at these again</span>' + names.map(w => '<button class="gym-chipw" data-g="sayw" data-arg="' + EA(w) + '" aria-label="' + EA(w) + '. Hear it">' + ic('volume', 16) + E(w) + '</button>').join('') + '</div>' : '';
    const up = R.lv && R.lv.offerUp && R.mode !== 'challenge' ? '<button class="gym-offer" data-act="hubMode" data-arg="gym/challenge">Ready for ' + LV_NAME[chTarget()] + '? Take the Level Challenge</button>' : '';
    const low = R.lv && R.lv.dropped ? E(R.lv.line || ('Let’s warm up on ' + LV_NAME[R.lv.level] + '. You can move back up any time.')) : '';
    const play = '<div class="gym-card gym-done sg-endcard" data-live-prompt="' + EA(title + '. ' + say + '. ' + sub) + '"><div class="gym-dh">' + E(title) + '</div>' +
      '<div class="sg-score" role="img" aria-label="' + EA(say) + '"><b>' + num + '</b><span>' + unit + '</span></div>' +
      lift(R.mode === 'squares' ? R.claimed : R.mode === 'doctor' ? R.cures : R.right) + (sub ? '<div class="gym-sub">' + E(sub) + '</div>' : '') +
      (coins ? '<div class="sg-pay">+' + coins + ' coin' + (coins === 1 ? '' : 's') + '</div>' : '') + (low ? '<div class="gym-sub">' + low + '</div>' : '') + again2 + up + '</div>';
    return stage({ plate: plate('gym'), cls: 'sg-end', hud: { left: out(), center: mid(m.title), right: stat(coinsToday(), 'coins today') }, play,
      controls: '<button class="sg-btn gym-go" id="sg-again">Play again</button><button class="sg-btn alt" id="sg-cont">All of ' + E(hubName()) + '</button>' }); }

  function lockedView() { const m = BY[state.gymMode] || BY.dictation;
    return stage({ plate: plate('gym'), hud: { left: out(), center: midHub(), right: '' }, play: door(m.title, m.promise, '<p class="gym-quiet">' + ic('lock', 15) + ' Comes with the Advanced Pack</p>'),
      controls: '<button class="sg-btn alt" data-act="openAdvanced">Show a grown-up</button>' }); }

  function boardView() { if (R.phase === 'done') return modeView();
    const cells = R.board.map((c, i) => '<button class="gym-sq' + (c.done ? ' done' : '') + '" data-g="sq" data-arg="' + i + '" aria-label="' + EA(c.label + (c.done ? ', claimed' : c.tried ? ', best ' + c.best + ' of 5' : '')) + '">' +
      (c.done ? ic('check', 30) : '') + '<span>' + E(c.label) + '</span>' + (!c.done && c.tried ? '<small>best ' + c.best + ' of 5</small>' : '') + '</button>').join('');
    const note = R.cellWon == null ? 'Pick a square. Spell four of its five words to claim it.' : R.celeb && R.celeb.length ? R.celeb.map(x => x + ', a line!').join(' ') : R.cellWon ? 'Square claimed!' : R.cellRight + ' of 5. You need 4 to claim it. Try that square again any time.';
    const play = '<div class="gym-board-wrap"><p class="gym-note">' + E(note) + '</p><div class="gym-board">' + cells + '</div></div>';
    return stage({ plate: plate('gym'), hud: hudFor(), play, controls: R.asked ? '<button class="sg-btn alt" data-g="endboard">Finish the board</button>' : '' }); }

  function wardView() { if (R.phase === 'done') return modeView(); const n = R.patients.length, back1 = R.patients.filter(w => w._src === 'back').length, nRec = Object.keys(ward().rec).length;
    const line = n ? n + (n === 1 ? ' word you missed is waiting. ' : ' words you missed are waiting. ') + 'Find what went wrong, then cure ' + (n === 1 ? 'it' : 'each one') + '.' : 'No patients today. Words you miss anywhere in the app come here when it is time to look at them again.';
    const facts = [back1 ? back1 + ' back for a check-up' : '', nRec ? nRec + ' went home' : ''].filter(Boolean).map(t => '<span>' + E(t) + '</span>').join('');
    return stage({ plate: plate('clinic'), hud: { left: out(), center: mid(R.m.title), right: stat(n, 'today') }, play: door('The clinic', line, facts ? '<div class="gym-facts">' + facts + '</div>' : ''),
      controls: n ? '<button class="sg-btn gym-go" data-g="docgo">See the first patient</button>' : '<button class="sg-btn alt" data-g="hub">All of ' + E(hubName()) + '</button>' }); }
  function doctorPlay() { const p = R.pat || {}, ph = R.phase; const ty = TYPES.find(x => x[0] === p.k) || TYPES[0];
    const wrote = p.t ? '<p class="gym-ask">You wrote</p><div class="gym-wrote"><s>' + E(p.t) + '</s></div>' : '<p class="gym-ask">You missed this word before</p>';
    let body = '', ctl = '';
    if (ph === 'diag') { body = sayRow('<p class="gym-q">What went wrong?</p>') + wrote + lift(R.cures || 0);
      ctl = '<div class="sg-anss gym-dx">' + R.opts.map((o, i) => '<button class="sg-ans" data-g="dx" data-arg="' + i + '"><span class="sg-ans-k" aria-hidden="true">' + (i + 1) + '</span><span>' + E(o[1]) + '</span></button>').join('') + '</div>'; }
    else if (ph === 'diagok') body = '<div class="sg-big">Yes!</div><p class="gym-q">' + E(ty[1]) + '</p><p class="gym-def">' + E(TYPE_WHY[p.k]) + '</p>' + lift(R.cures || 0);
    else if (ph === 'diagno') { body = '<p class="gym-ask">It was this</p><p class="gym-q">' + E(ty[1]) + '</p><p class="gym-def sb-miss">' + E(TYPE_WHY[p.k]) + '</p>' + wrote + lift(R.cures || 0); ctl = '<button class="sg-btn gym-go" data-g="cont">Continue</button>'; }
    else if (ph === 'answer') { body = '<p class="gym-ask">The cure: type the word</p>' + sayRow(toolsHTML()) + lift(R.cures || 0) + inputHTML(); ctl = controlsHTML(); }
    else if (ph === 'cured') body = '<div class="sg-big">' + (R.verdict === 'out' ? 'Cured!' : 'Treated!') + '</div><p class="gym-def">' + (R.verdict === 'out' ? 'Spelt right on a later day. Off home it goes.' : 'Spell it right on another day and it goes home.') + '</p>' + lift(R.cures || 0);
    return stage({ plate: plate('clinic'), cls: ph === 'diagok' || ph === 'cured' ? 'is-right' : '', hud: hudFor(), play: '<div class="gym-card gym-doc" data-live-prompt>' + body + '</div>', controls: ctl }); }

  /* ------------------------------------------------------------------ keyboard + touch */
  /* the on-screen keyboard for touch (SGUI.keys when it is there; this tiny one until then) —
     keys at least 44px tall, inside the stage's controls, never under the tab bar */
  function keys(host, inp) { const on = { onKey: ch => { inp.value += ch; fitIn(inp); clearNudge(); }, onBack: () => { inp.value = inp.value.slice(0, -1); fitIn(inp); }, onEnter: () => submit(inp.value) };
    if (W.SGUI && typeof SGUI.keys === 'function') { try { return SGUI.keys(host, on); } catch (e) {} }
    const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    host.innerHTML = rows.map((r, i) => '<div class="gym-krow">' + (i === 2 ? '<button class="gym-k wide" data-k="back" aria-label="Delete">⌫</button>' : '') + [...r].map(ch => '<button class="gym-k" data-k="' + ch + '">' + ch + '</button>').join('') + (i === 2 ? '<button class="gym-k wide go" data-k="enter" aria-label="Enter">↵</button>' : '') + '</div>').join('');
    const h = e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); const k = b.getAttribute('data-k');
      if (k === 'back') on.onBack(); else if (k === 'enter') on.onEnter(); else on.onKey(k); };
    host.addEventListener('click', h);
    return { destroy() { host.removeEventListener('click', h); host.innerHTML = ''; } }; }
  function clearNudge() { const n = EL && EL.querySelector('.gym-nudge'); if (n && n.textContent) n.textContent = ''; }
  function bind(root) {
    root.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || !root.contains(b)) return; const g = b.getAttribute('data-g'), a = b.getAttribute('data-arg');
      if (g === 'hub') { app.openGym(); return; }
      if (g === 'play') { app.openGames(); return; }
      if (g === 'start') { begin(); return; }
      if (g === 'sayw') { say1(a); return; }
      if (g === 'hear') { if (R && R.cur) say1(R.cur.w); return; }
      if (g === 'slow') { if (R && R.cur) say1(R.cur.w, 0.6); return; }
      if (g === 'hint') { if (R && R.m.hints && R.phase === 'answer') { R.hint = Math.min(3, (R.hint | 0) + 1); const v = (EL.querySelector('.gym-in') || {}).value || ''; paint(); const i = EL.querySelector('.gym-in'); if (i) { i.value = v; fitIn(i); } } return; }
      if (g === 'enter') { const i = EL.querySelector('.gym-in'); submit(i ? i.value : ''); return; }
      if (g === 'tok') { spotTap(+a); return; }
      if (g === 'sq') { squareOpen(+a); return; }
      if (g === 'endboard') { if (R && R.mode === 'squares' && R.phase === 'board') finish(); return; }
      if (g === 'docgo') { docStart(); return; }
      if (g === 'dx') { docPick(+a); return; }
      if (g === 'lvl') { const k = a; const cur = FB.get(k); const order = ['auto'].concat(LV); FB.set(k, order[(order.indexOf(cur) + 1) % order.length]);
        if (R && R.key === k && (R.phase === 'ready' || R.phase === 'loading')) R.level = lvResolve(FB.get(k)); paint(); return; }
    });
    root.addEventListener('input', e => { if (e.target && e.target.classList && e.target.classList.contains('gym-in')) fitIn(e.target); });
    root.addEventListener('keydown', e => { const t = e.target;
      if (t && t.classList && t.classList.contains('gym-in') && e.key === 'Enter') { e.preventDefault(); submit(t.value); return; }
      if (t && t.classList && t.classList.contains('gym-in')) { clearNudge(); }
    });
  }
  /* desktop: Enter on a ready card starts; the number keys 1–4 pick a diagnosis */
  document.addEventListener('keydown', e => { try {
    if (!EL || !EL.isConnected || state.nav !== 'gym' || e.ctrlKey || e.metaKey || e.altKey || state.pinDlg || state.settingsOpen) return;
    if (!R) return;
    if (e.key === 'Enter' && R.phase === 'ready' && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); begin(); return; }
    if (R.phase === 'diag' && /^[1-4]$/.test(e.key)) { e.preventDefault(); docPick(+e.key - 1); return; }
    if (R.phase === 'answer' && touch() && !(W.SGUI && typeof SGUI.keys === 'function')) { const i = EL.querySelector('.gym-in'); if (!i) return;
      if (/^[a-z]$/i.test(e.key)) { i.value += e.key.toLowerCase(); e.preventDefault(); } else if (e.key === 'Backspace') { i.value = i.value.slice(0, -1); e.preventDefault(); } else if (e.key === 'Enter') { e.preventDefault(); submit(i.value); } }
  } catch (_) {} });
  const flashMsg = t => { try { flash(t); } catch (e) {} };

  /* ------------------------------------------------------------------ the host */
  function size() { try { if (!EL || !EL.parentNode) return; const host = EL.parentNode;
      if (EL.querySelector('.sb-stage')) { if (host.style.height) host.style.height = ''; return; }
      const r = host.getBoundingClientRect();
      const rootEl = document.getElementById('root'); const z = parseFloat(getComputedStyle(rootEl).zoom) || 1;
      const bar = document.querySelector('nav.sb-tabbar'); const bb = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect() : null;
      const bottom = (bb && bb.height > 0 && bb.top < innerHeight) ? bb.top : innerHeight;
      const top = r.top + (W.scrollY || 0) - (W.scrollY || 0);
      const h = Math.max(360, Math.floor((bottom - top - 8) / z));
      if (Math.abs((parseFloat(host.style.height) || 0) - h) > 1) host.style.height = h + 'px';
      /* the shell is at least 100dvh tall INSIDE #root's zoom, i.e. 9% taller than the screen, which
         is a scroll on every page; the gym's play must not scroll, so its page is exactly one screen */
      if (z !== 1) for (let a = host.parentNode; a && a !== rootEl; a = a.parentNode) if (a.style && a.style.minHeight) a.style.minHeight = (innerHeight / z) + 'px'; } catch (e) {} }
  addEventListener('resize', () => { if (EL && EL.isConnected) size(); });
  function mount(host) { const e = el(); if (e.parentNode !== host) host.appendChild(e);
    if (!e.innerHTML || VIEW === 'hub' || (R && (R.phase === 'ready' || R.phase === 'board' || R.phase === 'ward'))) paint(); else size();
    const i = e.querySelector('.gym-in'); if (i && !touch() && R && R.phase === 'answer' && document.activeElement !== i) { try { i.focus({ preventScroll: true }); } catch (_) {} } }

  function css() { if (document.getElementById('gym-css')) return; const s = document.createElement('style'); s.id = 'gym-css'; s.textContent = `
.gym-host{position:relative;width:100%;max-width:1280px;margin:0 auto}
.sb-content:has(> .sb-gympage){padding-bottom:0!important}
.gym-root{height:100%}
.gym-root .sg-st-play{padding:6px var(--sg-gut) 0}.gym-root .sg-st-region{width:100%;height:100%}
.gym-fill{width:100%;height:100%;min-height:0;display:flex;justify-content:center}
.gym-art{display:grid;place-items:center;width:100%;height:100%;color:#14161A}.gym-art svg{width:100%;height:100%}
/* a screen of the gym is one column on the colour itself: the question at the top, the panda in what is left, the box at the foot */
.gym-card{position:relative;width:min(640px,100%);height:100%;min-height:0;display:flex;flex-direction:column;align-items:flex-start;gap:clamp(8px,1.6cqh,14px);text-align:left;color:var(--gi)}
.gym-card p{margin:0}
.gym-door{align-items:flex-start}.gym-door .sg-lead{margin:0}
.gym-ask{font-weight:800;font-size:17px;line-height:1.2;opacity:.85}
.gym-q{font:900 clamp(26px,7cqw,40px)/1.02 var(--display);letter-spacing:-.04em}
.gym-def{font:800 clamp(20px,5.6cqw,30px)/1.16 var(--sans);letter-spacing:-.02em;text-wrap:pretty}
.gym-hint{font-weight:700;font-size:16px;line-height:1.3}
.gym-quiet{display:inline-flex;gap:7px;align-items:center;font-weight:800;font-size:15px}
.gym-say{display:flex;align-items:center;gap:12px;width:100%;flex:none}
.gym-hear{flex:none;width:76px;height:76px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--sg-grain),var(--block);color:var(--text);box-shadow:0 6px 0 var(--edge);cursor:pointer}
.gym-hear:active,.gym-pill:active,.gym-tok:active,.gym-sq:active,.gym-chipw:active{transform:translateY(3px)}
.gym-tools{display:flex;gap:8px;flex-wrap:wrap}
.gym-pill{display:inline-flex;align-items:center;gap:7px;min-height:48px;padding:6px 18px;border:0;border-radius:24px;background:var(--soft);color:var(--gi);font-weight:800;font-size:16px;cursor:pointer}
/* the panda and its bar take what the words leave, and step aside when that is not enough to stand in */
.gym-pal{flex:1 1 0;min-height:0;width:100%;container-type:size;display:flex;align-items:flex-end;justify-content:center;margin-bottom:-12px}
.gym-lift{position:relative;display:flex;flex-direction:column;align-items:center;height:min(100cqh,330px)}
.gym-lift .gym-bb{flex:none;height:22%;width:auto;margin-bottom:-3%;position:relative;z-index:1;filter:drop-shadow(0 6px 6px rgba(20,22,26,.18))}.gym-lift .sg-hero{height:81%;width:auto;min-height:0}
@container (max-height:104px){.gym-lift{display:none}}
.gym-lift.gym-up .gym-bb{animation:gym-press .62s cubic-bezier(.3,1.5,.5,1)}.gym-lift.gym-up .sg-hero{animation:gym-hop .62s cubic-bezier(.3,1.4,.5,1)}
@keyframes gym-press{0%{transform:none}38%{transform:translateY(-34%)}100%{transform:none}}@keyframes gym-hop{0%{transform:none}30%{transform:scale(1.03,.97)}55%{transform:scale(.98,1.03)}100%{transform:none}}
.gym-box{position:relative;width:100%;flex:none}
.gym-in{display:block;width:100%;height:clamp(64px,10cqh,82px);box-sizing:border-box;text-align:center;padding:0 14px;border-radius:22px;background:var(--sg-grain),var(--block);border:0;box-shadow:0 6px 0 var(--edge);color:var(--text);font-family:var(--entry,var(--sans));font-weight:900;font-size:34px;letter-spacing:.03em;outline:none}
.gym-in::placeholder{color:var(--muted);opacity:1;font-weight:700;font-size:20px;letter-spacing:0}
.gym-in:focus-visible{outline:3px solid var(--gi);outline-offset:3px}
.gym-nudge{min-height:22px;padding-top:9px;box-sizing:content-box;text-align:center;font-size:15px;line-height:1.2;font-weight:800}.gym-nudge:empty{min-height:0}
.gym-root .gym-keys{width:100%;max-width:640px;display:flex;flex-direction:column;gap:6px}.gym-root .gym-keys:empty{display:none}
.gym-readylv{display:flex;justify-content:center}
.gym-root .sg-btn[disabled]{opacity:.6}
/* Spot the Error: every word of the sentence is a tile to tap */
.gym-sent{display:flex;flex-wrap:wrap;gap:8px 7px;align-items:center;font-weight:800;font-size:clamp(20px,5.4cqw,28px);line-height:1.1}
.gym-w{display:inline-flex;align-items:center;white-space:pre}.gym-w:not(:has(.gym-tok)):empty{display:none}
.gym-tok{min-height:48px;min-width:44px;padding:4px 12px;border:0;border-radius:14px;background:var(--sg-grain),var(--block);box-shadow:0 4px 0 var(--edge);color:var(--text);font:inherit;cursor:pointer}
.gym-tok[disabled]{cursor:default}.gym-tok.bad{background:var(--fix-tint);color:var(--bad)}
/* Squares: nine solid tiles, a claimed one turns green */
.gym-board-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;width:100%;height:100%;container-type:size}
.gym-note{margin:0;font-weight:800;font-size:18px;line-height:1.25;text-align:center;max-width:30ch;text-wrap:balance}
.gym-board{width:min(560px,100cqw,100cqh - 74px);display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.gym-sq{aspect-ratio:1;min-width:0;border:0;border-radius:22px;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font:900 clamp(15px,4.1cqw,20px)/1.08 var(--display);letter-spacing:-.02em;color:#14161A;background:var(--sg-grain),var(--k1);box-shadow:0 6px 0 var(--edge);cursor:pointer}
.gym-sq:nth-child(5n+2){background:var(--sg-grain),var(--k3)}.gym-sq:nth-child(5n+3){background:var(--sg-grain),var(--k2)}.gym-sq:nth-child(5n+4){background:var(--sg-grain),var(--k6)}.gym-sq:nth-child(5n){background:var(--sg-grain),var(--k5)}
.gym-sq.done{background:#14161A;color:#C6F065;box-shadow:none}.gym-sq small{font:700 13px/1 var(--sans);letter-spacing:0;color:#33373F}
/* Word Doctor */
.gym-wrote{padding:10px 18px;border-radius:18px;background:var(--sg-grain),var(--block);box-shadow:0 5px 0 var(--edge);color:var(--bad);font:900 26px/1.1 var(--sans);letter-spacing:.03em}.gym-wrote s{text-decoration-thickness:3px}
.gym-dxmiss,.gym-doc .sb-miss{background:none;border:0;padding:0;color:inherit}
.gym-facts{display:flex;gap:8px;flex-wrap:wrap}.gym-facts span{padding:8px 16px;border-radius:20px;background:var(--soft);font-weight:800;font-size:15px}
/* the end */
.gym-done{align-items:center;text-align:center}
.gym-dh{font:900 clamp(24px,6.6cqw,36px)/1.02 var(--display);letter-spacing:-.04em}
.gym-sub{font-weight:700;font-size:17px;line-height:1.3;max-width:34ch;text-wrap:balance}
.gym-again{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}.gym-again>span{flex:1 0 100%;font-weight:800;font-size:15px}
.gym-chipw{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:4px 16px;border:0;border-radius:22px;background:var(--sg-grain),var(--block);box-shadow:0 4px 0 var(--edge);color:var(--text);font-weight:800;font-size:17px;cursor:pointer}
.gym-offer{min-height:48px;padding:8px 20px;border:0;border-radius:24px;background:var(--soft);color:var(--gi);font-weight:800;font-size:16px;cursor:pointer}
.gym-bar>i{display:block;width:100%;transform-origin:left center}
/* a wide, low window: the words and the box on the left, the panda beside them */
@container sgstage (min-width:900px){.gym-card{width:min(900px,100%)}.gym-door,.gym-done{width:min(760px,100%)}.gym-door{align-items:center;text-align:center}.gym-root .gym-dx{grid-template-columns:1fr 1fr;width:min(900px,100%)}.gym-in{font-size:40px}}
@container sgstage (max-height:560px){.gym-hear{width:56px;height:56px}.gym-in{height:54px}.gym-def{font-size:18px}.gym-pal{display:none}}
/* without the kit (it did not load): a plain board, every control still there */
.gym-stage{--gi:var(--text);--block:var(--bg2);--soft:var(--surface2);--edge:var(--line);--k1:#FFC233;--k2:#FF8FB1;--k3:#9DB8FF;--k5:#FFB07A;--k6:#C9A7FF;--sg-gut:12px;height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:#CDEC72;color:#14161A;border-radius:20px;container-type:size;container-name:sgstage}
.gym-hud{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:8px 12px}.gym-hr{text-align:right}.gym-play{padding:12px;min-height:0;overflow:auto}.gym-ctl{padding:8px 12px 10px;display:flex;flex-direction:column;align-items:center;gap:8px}
.gym-back{width:44px;height:44px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--soft);color:var(--text)}
.gym-krow{display:flex;gap:4px;justify-content:center}.gym-k{flex:1 1 0;min-width:0;max-width:52px;height:44px;border-radius:9px;background:var(--surface);border:0;color:var(--text);font-weight:800;font-size:18px}
@media (prefers-reduced-motion:reduce){.gym-root .gym-lift *{animation:none!important}}
:root[data-motion="off"] .gym-root .gym-lift *{animation:none!important}
`; document.head.appendChild(s); }

  /* ------------------------------------------------------------------ the doors */
  W.SB_HUB_OPEN = W.SB_HUB_OPEN || {};
  W.SB_HUB_OPEN.gym = id => app.openGym(id);
  if (typeof app.hubMode !== 'function') app.hubMode = arg => { const p = String(arg || '').split('/'); const f = (W.SB_HUB_OPEN || {})[p[0]]; if (typeof f === 'function') f(p[1]); };
  W.SB_GYM = {
    open, mount, stop, MODES: MODES.map(m => m.id),
    live: () => !!(R && /^(answer|tap|miss|diag|diagno)$/.test(R.phase) && VIEW === 'play'),
    /* for the tests: what is on screen and where the round stands — never drawn */
    peek: () => R ? { mode: R.mode, phase: R.phase, view: VIEW, word: R.cur && R.cur.w, asked: R.asked, right: R.right, level: R.level, tier: R.tier,
      left: R.clock ? R.clock.left : null, held: R.clock ? R.clock.held : null, t0: R.started || null, t1: R.ended || null, pct: R.pct, lv: R.lv, pass: R.pass,
      bad: R.spot ? R.spot.toks.findIndex(t => t.bad) : -1, claimed: R.claimed, board: R.board ? R.board.map(c => c.done) : null,
      pat: R.pat ? { k: R.pat.k, cur: R.pat.cur, opts: R.opts && R.opts.map(o => o[0]) } : null, patients: R.patients ? R.patients.length : null, coins: R.coins } : { view: VIEW },
    hubName, docType, misspell, TYPES: TYPES.map(t => t[0]),
    /* for the tests only: bring a timed round's end close (the clock itself is what T4 measures) */
    _clock: s => { const C = R && R.clock; if (!C || C.over) return; if (C.add) C.add(-Math.max(0, C.left - (+s || 0))); else C.used = Math.max(C.used, (C.total - (+s || 0)) * 1000); }
  };
})();
